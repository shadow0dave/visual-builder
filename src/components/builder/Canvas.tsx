import React, { useState } from 'react';
import { v4 as uuidv4 } from 'uuid';
import { useBuilderStore, type Element as BuilderElement, type Breakpoint, type ElementType } from '../../store/builderStore';

interface CanvasElementProps {
  element: BuilderElement;
  isSelected: boolean;
  isHovered: boolean;
  onSelect: () => void;
  onHover: () => void;
  onHoverLeave: () => void;
}

const elementTemplates: Record<ElementType, Omit<BuilderElement, 'id'>> = {
  container: {
    type: 'container',
    children: [],
    styles: {
      display: 'flex',
      flexDirection: 'column',
      padding: '20px',
      gap: '10px',
      backgroundColor: '#f5f5f5',
      borderRadius: '8px',
      minHeight: '100px'
    }
  },
  text: {
    type: 'text',
    content: 'Edit this text',
    children: [],
    styles: {
      fontSize: '16px',
      color: '#333',
      lineHeight: '1.5'
    }
  },
  heading: {
    type: 'heading',
    content: 'Heading',
    children: [],
    styles: {
      fontSize: '32px',
      fontWeight: '700',
      color: '#000',
      marginBottom: '10px'
    }
  },
  button: {
    type: 'button',
    content: 'Click me',
    children: [],
    styles: {
      padding: '12px 24px',
      backgroundColor: '#146ef5',
      color: '#fff',
      border: 'none',
      borderRadius: '6px',
      fontSize: '16px',
      cursor: 'pointer',
      fontWeight: '600'
    }
  },
  image: {
    type: 'image',
    children: [],
    styles: {
      width: '100%',
      maxWidth: '400px',
      height: 'auto',
      borderRadius: '8px'
    },
    attributes: {
      src: 'https://via.placeholder.com/400x300',
      alt: 'Placeholder image'
    }
  }
};

function CanvasElement({ element, isSelected, isHovered, onSelect, onHover, onHoverLeave }: CanvasElementProps) {
  const [isDragOver, setIsDragOver] = useState(false);
  const addElement = useBuilderStore(state => state.addElement);

  const handleClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    onSelect();
  };

  const handleMouseEnter = (e: React.MouseEvent) => {
    e.stopPropagation();
    onHover();
  };

  const handleMouseLeave = (e: React.MouseEvent) => {
    e.stopPropagation();
    onHoverLeave();
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (element.type === 'container' || element.type === 'button') {
      setIsDragOver(true);
    }
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragOver(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragOver(false);

    const elementType = e.dataTransfer.getData('elementType') as ElementType;
    if (elementType) {
      const template = elementTemplates[elementType];
      const newElement: BuilderElement = {
        ...template,
        id: uuidv4()
      };
      
      // Add to this element if it's a container
      if (element.type === 'container') {
        addElement(newElement, element.id);
      }
    }
  };

  const baseStyles: React.CSSProperties = {
    ...(element.styles as React.CSSProperties),
    position: 'relative',
    outline: isSelected ? '2px solid #146ef5' : isHovered ? '1px dashed #146ef5' : isDragOver ? '2px dashed #146ef5' : 'none',
    outlineOffset: isSelected ? '2px' : '0px',
    cursor: 'pointer',
    transition: 'outline 0.1s ease'
  };

  const Tag = element.type === 'heading' ? 'h2' : 
             element.type === 'text' ? 'p' : 
             element.type === 'button' ? 'button' : 
             element.type === 'image' ? 'img' : 
             'div';

  if (element.type === 'image') {
    return (
      <Tag
        id={element.id}
        style={baseStyles}
        onClick={handleClick}
        onMouseEnter={handleMouseEnter}
        onMouseLeave={handleMouseLeave}
        {...(element.attributes || {})}
      />
    );
  }

  return (
    <Tag
      id={element.id}
      style={baseStyles}
      onClick={handleClick}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
      {...(element.attributes || {})}
    >
      {element.content}
      {element.children.map(child => (
        <ConnectedCanvasElement key={child.id} element={child} />
      ))}
      {isSelected && (
        <div className="absolute top-0 left-0 -translate-y-full bg-[#146ef5] text-white text-xs px-2 py-1 rounded-t-md font-medium pointer-events-none whitespace-nowrap z-50">
          {element.type}
        </div>
      )}
      {isDragOver && (
        <div className="absolute inset-0 bg-[#146ef5]/10 pointer-events-none flex items-center justify-center">
          <span className="text-xs font-medium text-[#146ef5] bg-white px-2 py-1 rounded shadow-lg">
            Drop here
          </span>
        </div>
      )}
    </Tag>
  );
}

function ConnectedCanvasElement({ element }: { element: BuilderElement }) {
  const selectedElementId = useBuilderStore(state => state.selectedElementId);
  const hoveredElementId = useBuilderStore(state => state.hoveredElementId);
  const selectElement = useBuilderStore(state => state.selectElement);
  const hoverElement = useBuilderStore(state => state.hoverElement);

  return (
    <CanvasElement
      element={element}
      isSelected={selectedElementId === element.id}
      isHovered={hoveredElementId === element.id}
      onSelect={() => selectElement(element.id)}
      onHover={() => hoverElement(element.id)}
      onHoverLeave={() => hoverElement(null)}
    />
  );
}

export function Canvas() {
  const elements = useBuilderStore(state => state.elements);
  const breakpoint = useBuilderStore(state => state.breakpoint);
  const selectElement = useBuilderStore(state => state.selectElement);
  const addElement = useBuilderStore(state => state.addElement);
  const [isDragOver, setIsDragOver] = useState(false);

  const getCanvasWidth = (breakpoint: Breakpoint) => {
    switch (breakpoint) {
      case 'mobile':
        return '375px';
      case 'tablet':
        return '768px';
      case 'desktop':
      default:
        return '100%';
    }
  };

  const handleCanvasClick = () => {
    selectElement(null);
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    if (e.currentTarget === e.target) {
      setIsDragOver(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);

    const elementType = e.dataTransfer.getData('elementType') as ElementType;
    if (elementType) {
      const template = elementTemplates[elementType];
      const newElement: BuilderElement = {
        ...template,
        id: uuidv4()
      };
      
      addElement(newElement, undefined);
    }
  };

  return (
    <div 
      className="flex-1 bg-[#252525] overflow-auto p-8" 
      onClick={handleCanvasClick}
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
    >
      <div 
        className={`mx-auto bg-white min-h-full shadow-2xl transition-all duration-300 ${isDragOver ? 'ring-2 ring-[#146ef5]' : ''}`}
        style={{ 
          width: getCanvasWidth(breakpoint),
          maxWidth: '100%'
        }}
      >
        {elements.length === 0 ? (
          <div className="flex items-center justify-center h-96 text-[#999]">
            <div className="text-center">
              <div className="text-6xl mb-4">📐</div>
              <p className="text-lg font-medium mb-2 text-[#ef4444]">Build your site</p>
              <p className="text-sm text-[#999]">Drag elements from the left panel to get started</p>
            </div>
          </div>
        ) : (
          elements.map(element => (
            <ConnectedCanvasElement key={element.id} element={element} />
          ))
        )}
      </div>
    </div>
  );
}
