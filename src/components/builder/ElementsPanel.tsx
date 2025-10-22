import React from 'react';
import { v4 as uuidv4 } from 'uuid';
import { useBuilderStore, type Element, type ElementType } from '../../store/builderStore';

const elementTemplates: Record<ElementType, Omit<Element, 'id'>> = {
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

export function ElementsPanel() {
  const addElement = useBuilderStore(state => state.addElement);
  const selectedElementId = useBuilderStore(state => state.selectedElementId);

  const handleAddElement = (type: ElementType) => {
    const template = elementTemplates[type];
    const newElement: Element = {
      ...template,
      id: uuidv4()
    };
    
    addElement(newElement, selectedElementId || undefined);
  };

  const handleDragStart = (e: React.DragEvent, type: ElementType) => {
    e.dataTransfer.effectAllowed = 'copy';
    e.dataTransfer.setData('elementType', type);
  };

  const elements = [
    { type: 'container' as ElementType, icon: '□', label: 'Container', description: 'Flex container' },
    { type: 'text' as ElementType, icon: 'T', label: 'Text', description: 'Paragraph text' },
    { type: 'heading' as ElementType, icon: 'H', label: 'Heading', description: 'Large heading' },
    { type: 'button' as ElementType, icon: '▭', label: 'Button', description: 'Call to action' },
    { type: 'image' as ElementType, icon: '🖼', label: 'Image', description: 'Image element' }
  ];

  return (
    <div className="h-full bg-[#1e1e1e] overflow-y-auto">
      <div className="p-4">
        <h2 className="text-sm font-semibold mb-4 text-[#f0f0f0] uppercase tracking-wide">Add Elements</h2>
        <div className="space-y-2">
          {elements.map(element => (
            <button
              key={element.type}
              onClick={() => handleAddElement(element.type)}
              draggable
              onDragStart={(e) => handleDragStart(e, element.type)}
              className="w-full flex items-start gap-3 p-3 rounded-lg bg-[#252525] hover:bg-[#2d2d2d] transition-colors text-left group cursor-grab active:cursor-grabbing border border-[#3d3d3d] hover:border-[#146ef5]"
            >
              <div className="flex items-center justify-center w-10 h-10 rounded-md bg-[#146ef5]/10 text-[#146ef5] text-xl flex-shrink-0 group-hover:bg-[#146ef5] group-hover:text-white transition-colors">
                {element.icon}
              </div>
              <div className="flex-1 min-w-0">
                <div className="font-medium text-sm text-[#f0f0f0]">{element.label}</div>
                <div className="text-xs text-[#a0a0a0]">{element.description}</div>
              </div>
            </button>
          ))}
        </div>
      </div>
      
      <div className="p-4 border-t border-[#2d2d2d]">
        <p className="text-xs text-[#a0a0a0]">
          {selectedElementId 
            ? '🖱 Click or drag to add inside selected element' 
            : '🖱 Click or drag to add to canvas'}
        </p>
      </div>
    </div>
  );
}
