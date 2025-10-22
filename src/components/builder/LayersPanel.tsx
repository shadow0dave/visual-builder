import React, { useState } from 'react';
import { useBuilderStore, type Element } from '../../store/builderStore';
import { ChevronRight, ChevronDown, Trash2, GripVertical } from 'lucide-react';

interface LayerItemProps {
  element: Element;
  depth: number;
  index: number;
  parentId: string | null;
}

function LayerItem({ element, depth, index, parentId }: LayerItemProps) {
  const [isExpanded, setIsExpanded] = useState(true);
  const [isDragging, setIsDragging] = useState(false);
  const [isDragOver, setIsDragOver] = useState(false);
  
  const selectedElementId = useBuilderStore(state => state.selectedElementId);
  const selectElement = useBuilderStore(state => state.selectElement);
  const deleteElement = useBuilderStore(state => state.deleteElement);
  const reorderElement = useBuilderStore(state => state.reorderElement);

  const isSelected = selectedElementId === element.id;
  const hasChildren = element.children.length > 0;

  const handleSelect = (e: React.MouseEvent) => {
    e.stopPropagation();
    selectElement(element.id);
  };

  const handleToggle = (e: React.MouseEvent) => {
    e.stopPropagation();
    setIsExpanded(!isExpanded);
  };

  const handleDelete = (e: React.MouseEvent) => {
    e.stopPropagation();
    deleteElement(element.id);
  };

  const handleDragStart = (e: React.DragEvent) => {
    e.stopPropagation();
    setIsDragging(true);
    e.dataTransfer.effectAllowed = 'move';
    e.dataTransfer.setData('elementId', element.id);
    e.dataTransfer.setData('sourceParentId', parentId || 'root');
    e.dataTransfer.setData('sourceIndex', index.toString());
  };

  const handleDragEnd = () => {
    setIsDragging(false);
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    const elementId = e.dataTransfer.getData('elementId');
    if (elementId && elementId !== element.id) {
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

    const draggedElementId = e.dataTransfer.getData('elementId');
    const sourceParentId = e.dataTransfer.getData('sourceParentId');
    const sourceIndex = parseInt(e.dataTransfer.getData('sourceIndex'));

    if (draggedElementId && draggedElementId !== element.id) {
      // Determine drop position based on mouse position
      const rect = e.currentTarget.getBoundingClientRect();
      const mouseY = e.clientY - rect.top;
      const isTop = mouseY < rect.height / 2;

      if (element.type === 'container' && !isTop) {
        // Drop inside container
        reorderElement(draggedElementId, element.id, 0);
      } else {
        // Drop before or after
        const targetIndex = isTop ? index : index + 1;
        reorderElement(draggedElementId, parentId || null, targetIndex);
      }
    }
  };

  const getIcon = (type: string) => {
    switch (type) {
      case 'container':
        return '□';
      case 'text':
        return 'T';
      case 'heading':
        return 'H';
      case 'button':
        return '▭';
      case 'image':
        return '🖼';
      default:
        return '◆';
    }
  };

  return (
    <div>
      <div
        draggable
        onDragStart={handleDragStart}
        onDragEnd={handleDragEnd}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        onClick={handleSelect}
        className={`
          flex items-center gap-2 px-2 py-1.5 cursor-pointer rounded-md group
          hover:bg-[#2d2d2d] transition-colors
          ${isSelected ? 'bg-[#146ef5]/20 text-[#146ef5]' : 'text-[#f0f0f0]'}
          ${isDragging ? 'opacity-50' : ''}
          ${isDragOver ? 'border-t-2 border-[#146ef5]' : ''}
        `}
        style={{ paddingLeft: `${depth * 16 + 8}px` }}
      >
        <GripVertical className="w-3 h-3 opacity-0 group-hover:opacity-50 cursor-grab active:cursor-grabbing flex-shrink-0 text-[#a0a0a0]" />
        
        {hasChildren ? (
          <button
            onClick={handleToggle}
            className="flex items-center justify-center w-4 h-4 hover:bg-[#3d3d3d] rounded flex-shrink-0"
          >
            {isExpanded ? (
              <ChevronDown className="w-3 h-3" />
            ) : (
              <ChevronRight className="w-3 h-3" />
            )}
          </button>
        ) : (
          <div className="w-4 flex-shrink-0" />
        )}
        
        <span className="text-sm mr-1 flex-shrink-0">{getIcon(element.type)}</span>
        
        <span className="flex-1 text-sm truncate">
          {element.content ? element.content.substring(0, 20) + (element.content.length > 20 ? '...' : '') : element.type}
        </span>
        
        <button
          onClick={handleDelete}
          className="opacity-0 group-hover:opacity-100 p-1 hover:bg-red-500/10 hover:text-red-400 rounded transition-opacity flex-shrink-0"
        >
          <Trash2 className="w-3 h-3" />
        </button>
      </div>
      
      {hasChildren && isExpanded && (
        <div>
          {element.children.map((child, idx) => (
            <LayerItem key={child.id} element={child} depth={depth + 1} index={idx} parentId={element.id} />
          ))}
        </div>
      )}
    </div>
  );
}

export function LayersPanel() {
  const elements = useBuilderStore(state => state.elements);

  return (
    <div className="h-full bg-[#1e1e1e] border-t border-[#2d2d2d] overflow-y-auto">
      <div className="p-4 border-b border-[#2d2d2d]">
        <h3 className="text-sm font-semibold text-[#f0f0f0] uppercase tracking-wide">Layers</h3>
        <p className="text-xs text-[#a0a0a0] mt-1">Drag to reorder</p>
      </div>
      
      <div className="p-2">
        {elements.length === 0 ? (
          <div className="text-center py-8 text-[#a0a0a0] text-sm">
            No elements yet
          </div>
        ) : (
          elements.map((element, idx) => (
            <LayerItem key={element.id} element={element} depth={0} index={idx} parentId={null} />
          ))
        )}
      </div>
    </div>
  );
}
