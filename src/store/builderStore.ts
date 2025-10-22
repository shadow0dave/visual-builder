import { create } from 'zustand';

export type ElementType = 'container' | 'text' | 'image' | 'button' | 'heading';

export interface StyleProperties {
  // Layout
  display?: string;
  flexDirection?: string;
  justifyContent?: string;
  alignItems?: string;
  gap?: string;
  
  // Sizing
  width?: string;
  height?: string;
  minWidth?: string;
  minHeight?: string;
  maxWidth?: string;
  maxHeight?: string;
  
  // Spacing
  padding?: string;
  paddingTop?: string;
  paddingRight?: string;
  paddingBottom?: string;
  paddingLeft?: string;
  margin?: string;
  marginTop?: string;
  marginRight?: string;
  marginBottom?: string;
  marginLeft?: string;
  
  // Typography
  fontSize?: string;
  fontWeight?: string;
  fontFamily?: string;
  lineHeight?: string;
  textAlign?: string;
  color?: string;
  
  // Background
  backgroundColor?: string;
  backgroundImage?: string;
  backgroundSize?: string;
  backgroundPosition?: string;
  
  // Border
  border?: string;
  borderRadius?: string;
  borderWidth?: string;
  borderColor?: string;
  borderStyle?: string;
  
  // Position
  position?: string;
  top?: string;
  right?: string;
  bottom?: string;
  left?: string;
  zIndex?: string;
  
  // Effects
  boxShadow?: string;
  opacity?: string;
  transform?: string;
  transition?: string;
  
  // Misc
  overflow?: string;
  cursor?: string;
}

export interface Element {
  id: string;
  type: ElementType;
  content?: string;
  children: Element[];
  styles: StyleProperties;
  className?: string;
  attributes?: Record<string, string>;
}

export type Breakpoint = 'desktop' | 'tablet' | 'mobile';

interface BuilderState {
  elements: Element[];
  selectedElementId: string | null;
  hoveredElementId: string | null;
  breakpoint: Breakpoint;
  history: Element[][];
  historyIndex: number;
  
  // Actions
  addElement: (element: Element, parentId?: string) => void;
  updateElement: (id: string, updates: Partial<Element>) => void;
  deleteElement: (id: string) => void;
  selectElement: (id: string | null) => void;
  hoverElement: (id: string | null) => void;
  setBreakpoint: (breakpoint: Breakpoint) => void;
  updateElementStyles: (id: string, styles: Partial<StyleProperties>) => void;
  reorderElement: (elementId: string, newParentId: string | null, newIndex: number) => void;
  undo: () => void;
  redo: () => void;
  clearCanvas: () => void;
  exportProject: () => { html: string; css: string };
}

const findElementById = (elements: Element[], id: string): Element | null => {
  for (const element of elements) {
    if (element.id === id) return element;
    const found = findElementById(element.children, id);
    if (found) return found;
  }
  return null;
};

const removeElementById = (elements: Element[], id: string): Element[] => {
  return elements
    .filter(el => el.id !== id)
    .map(el => ({
      ...el,
      children: removeElementById(el.children, id)
    }));
};

const addElementToParent = (elements: Element[], parentId: string | null, newElement: Element): Element[] => {
  if (!parentId) {
    return [...elements, newElement];
  }
  
  return elements.map(el => {
    if (el.id === parentId) {
      return { ...el, children: [...el.children, newElement] };
    }
    return { ...el, children: addElementToParent(el.children, parentId, newElement) };
  });
};

const insertElementAtIndex = (elements: Element[], parentId: string | null, newElement: Element, index: number): Element[] => {
  if (!parentId) {
    const newElements = [...elements];
    newElements.splice(index, 0, newElement);
    return newElements;
  }
  
  return elements.map(el => {
    if (el.id === parentId) {
      const newChildren = [...el.children];
      newChildren.splice(index, 0, newElement);
      return { ...el, children: newChildren };
    }
    return { ...el, children: insertElementAtIndex(el.children, parentId, newElement, index) };
  });
};

const updateElementInTree = (elements: Element[], id: string, updates: Partial<Element>): Element[] => {
  return elements.map(el => {
    if (el.id === id) {
      return { ...el, ...updates };
    }
    return { ...el, children: updateElementInTree(el.children, id, updates) };
  });
};

const generateCSS = (elements: Element[], indent = ''): string => {
  let css = '';
  
  for (const element of elements) {
    if (Object.keys(element.styles).length > 0) {
      css += `${indent}#${element.id} {\n`;
      for (const [key, value] of Object.entries(element.styles)) {
        const cssKey = key.replace(/([A-Z])/g, '-$1').toLowerCase();
        css += `${indent}  ${cssKey}: ${value};\n`;
      }
      css += `${indent}}\n\n`;
    }
    
    if (element.children.length > 0) {
      css += generateCSS(element.children, indent);
    }
  }
  
  return css;
};

const generateHTML = (elements: Element[], indent = ''): string => {
  let html = '';
  
  for (const element of elements) {
    const tag = element.type === 'heading' ? 'h2' : 
                element.type === 'text' ? 'p' : 
                element.type === 'button' ? 'button' : 
                element.type === 'image' ? 'img' : 
                'div';
    
    const attrs = element.attributes ? 
      Object.entries(element.attributes).map(([k, v]) => `${k}="${v}"`).join(' ') : '';
    
    if (element.type === 'image') {
      html += `${indent}<${tag} id="${element.id}" ${attrs} />\n`;
    } else {
      html += `${indent}<${tag} id="${element.id}" ${attrs}>\n`;
      if (element.content) {
        html += `${indent}  ${element.content}\n`;
      }
      if (element.children.length > 0) {
        html += generateHTML(element.children, indent + '  ');
      }
      html += `${indent}</${tag}>\n`;
    }
  }
  
  return html;
};

export const useBuilderStore = create<BuilderState>((set, get) => ({
  elements: [],
  selectedElementId: null,
  hoveredElementId: null,
  breakpoint: 'desktop',
  history: [[]],
  historyIndex: 0,
  
  addElement: (element, parentId) => set(state => {
    const newElements = addElementToParent(state.elements, parentId || null, element);
    const newHistory = [...state.history.slice(0, state.historyIndex + 1), newElements];
    return {
      elements: newElements,
      history: newHistory,
      historyIndex: newHistory.length - 1
    };
  }),
  
  updateElement: (id, updates) => set(state => {
    const newElements = updateElementInTree(state.elements, id, updates);
    const newHistory = [...state.history.slice(0, state.historyIndex + 1), newElements];
    return {
      elements: newElements,
      history: newHistory,
      historyIndex: newHistory.length - 1
    };
  }),
  
  deleteElement: (id) => set(state => {
    const newElements = removeElementById(state.elements, id);
    const newHistory = [...state.history.slice(0, state.historyIndex + 1), newElements];
    return {
      elements: newElements,
      selectedElementId: state.selectedElementId === id ? null : state.selectedElementId,
      history: newHistory,
      historyIndex: newHistory.length - 1
    };
  }),
  
  selectElement: (id) => set({ selectedElementId: id }),
  
  hoverElement: (id) => set({ hoveredElementId: id }),
  
  setBreakpoint: (breakpoint) => set({ breakpoint }),

  reorderElement: (elementId, newParentId, newIndex) => set(state => {
    const element = findElementById(state.elements, elementId);
    if (!element) return state;
    
    const newElements = removeElementById(state.elements, elementId);
    const finalElements = insertElementAtIndex(newElements, newParentId, element, newIndex);
    const newHistory = [...state.history.slice(0, state.historyIndex + 1), finalElements];
    
    return {
      elements: finalElements,
      history: newHistory,
      historyIndex: newHistory.length - 1
    };
  }),
  
  updateElementStyles: (id, styles) => set(state => {
    const element = findElementById(state.elements, id);
    if (!element) return state;
    
    const updatedElement = {
      ...element,
      styles: { ...element.styles, ...styles }
    };
    
    const newElements = updateElementInTree(state.elements, id, updatedElement);
    const newHistory = [...state.history.slice(0, state.historyIndex + 1), newElements];
    
    return {
      elements: newElements,
      history: newHistory,
      historyIndex: newHistory.length - 1
    };
  }),
  
  undo: () => set(state => {
    if (state.historyIndex > 0) {
      return {
        historyIndex: state.historyIndex - 1,
        elements: state.history[state.historyIndex - 1]
      };
    }
    return state;
  }),
  
  redo: () => set(state => {
    if (state.historyIndex < state.history.length - 1) {
      return {
        historyIndex: state.historyIndex + 1,
        elements: state.history[state.historyIndex + 1]
      };
    }
    return state;
  }),
  
  clearCanvas: () => set({
    elements: [],
    selectedElementId: null,
    hoveredElementId: null,
    history: [[]],
    historyIndex: 0
  }),
  
  exportProject: () => {
    const state = get();
    const css = generateCSS(state.elements);
    const html = generateHTML(state.elements);
    
    return {
      html: `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Exported Project</title>
  <style>
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body { font-family: system-ui, -apple-system, sans-serif; }
${css}
  </style>
</head>
<body>
${html}
</body>
</html>`,
      css
    };
  }
}));
