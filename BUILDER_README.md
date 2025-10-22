# Visual Website Builder

A browser-based visual website builder similar to Webflow, built with React, TypeScript, and Astro.

## Features

### ✅ Core Features Implemented

1. **Visual Canvas Editor**
   - Click elements to select and edit
   - Hover to preview selection
   - Real-time rendering
   - Responsive preview modes (Desktop, Tablet, Mobile)

2. **Elements Panel** (Left Sidebar)
   - Container (Flex container)
   - Text (Paragraph)
   - Heading (H2)
   - Button
   - Image
   - Click to add to canvas or inside selected element

3. **Style Panel** (Right Sidebar)
   - **Content Tab**: Edit text, image URLs, and attributes
   - **Layout Tab**: Display, flexbox properties, sizing
   - **Spacing Tab**: Padding and margin controls
   - **Style Tab**: Typography, colors, borders, shadows

4. **Layers Panel** (Bottom Left)
   - Visual tree of all elements
   - Expand/collapse nested elements
   - Click to select
   - Delete button on hover

5. **Toolbar** (Top)
   - Undo/Redo functionality
   - Responsive breakpoint toggles
   - Clear canvas
   - Preview generated code
   - Export HTML file

6. **Project Management**
   - History tracking (undo/redo)
   - State management with Zustand
   - Real-time updates

## How to Use

### Getting Started

1. **Add Elements**: Click any element in the left panel to add it to the canvas
2. **Select Elements**: Click on elements in the canvas to select them
3. **Edit Styles**: Use the right panel to modify layout, spacing, and styles
4. **Nest Elements**: Select a container, then add elements inside it
5. **Organize**: View and manage your element tree in the layers panel

### Tips

- **Containers**: Use containers to group elements and create layouts with flexbox
- **Responsive Design**: Toggle between Desktop/Tablet/Mobile views to see your design at different breakpoints
- **Keyboard Shortcuts**: Undo (Ctrl+Z) and Redo (Ctrl+Y) work in the toolbar
- **Export**: Click "Export" to download clean HTML with embedded CSS

### Element Types

| Element | Description | Use Case |
|---------|-------------|----------|
| Container | Flexbox container | Layout sections, grouping elements |
| Text | Paragraph text | Body content |
| Heading | Large heading (H2) | Section titles |
| Button | Call-to-action button | Interactive elements |
| Image | Image element | Photos, graphics |

### Style Controls

**Layout**
- Display mode (block, flex, inline-block, grid)
- Flexbox properties (direction, justify, align, gap)
- Width and height

**Spacing**
- Individual padding controls (top, right, bottom, left)
- Individual margin controls (top, right, bottom, left)

**Style**
- Font size, weight, alignment
- Text and background colors (with color picker)
- Border radius and borders
- Box shadows

## Technical Details

### Architecture

- **Frontend**: React with TypeScript
- **State Management**: Zustand
- **Framework**: Astro
- **Styling**: Tailwind CSS + shadcn/ui components
- **Build**: Vite

### File Structure

```
src/
├── components/
│   └── builder/
│       ├── BuilderApp.tsx       # Main app component
│       ├── Toolbar.tsx           # Top toolbar
│       ├── ElementsPanel.tsx     # Left sidebar
│       ├── Canvas.tsx            # Center canvas
│       ├── StylePanel.tsx        # Right sidebar
│       └── LayersPanel.tsx       # Bottom left panel
├── store/
│   └── builderStore.ts          # Zustand state management
└── pages/
    └── index.astro              # Entry point
```

### State Management

The builder uses Zustand for global state with the following key features:

- **Element tree**: Nested structure supporting unlimited depth
- **History**: Full undo/redo support with state snapshots
- **Selection**: Track selected and hovered elements
- **Breakpoints**: Responsive preview modes

### Export Format

Exported HTML includes:
- Clean, semantic HTML structure
- Embedded CSS with element IDs
- Responsive-ready markup
- No dependencies required

## Future Enhancements

Possible improvements for the future:

- Drag-and-drop element positioning
- More element types (form inputs, navigation, footer, etc.)
- CSS classes and reusable styles
- Project save/load functionality
- Firebase/Supabase backend integration
- Real-time collaboration
- Publishing to hosting providers
- Custom breakpoint configuration
- Responsive style overrides per breakpoint
- Component library
- Template system

## Development

```bash
# Install dependencies
npm install

# Start dev server
npm run dev

# Build for production
npm run build

# Preview production build
npm run preview
```

## License

MIT
