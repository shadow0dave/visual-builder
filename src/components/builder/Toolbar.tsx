import { useBuilderStore, type Breakpoint } from '../../store/builderStore';
import { Monitor, Tablet, Smartphone, Undo2, Redo2, Download, Trash2 } from 'lucide-react';

export function Toolbar() {
  const breakpoint = useBuilderStore(state => state.breakpoint);
  const setBreakpoint = useBuilderStore(state => state.setBreakpoint);
  const undo = useBuilderStore(state => state.undo);
  const redo = useBuilderStore(state => state.redo);
  const clearCanvas = useBuilderStore(state => state.clearCanvas);
  const exportProject = useBuilderStore(state => state.exportProject);
  const historyIndex = useBuilderStore(state => state.historyIndex);
  const history = useBuilderStore(state => state.history);

  const handleExport = () => {
    const { html } = exportProject();
    const blob = new Blob([html], { type: 'text/html' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'project.html';
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleClear = () => {
    if (confirm('Are you sure you want to clear the canvas? This cannot be undone.')) {
      clearCanvas();
    }
  };

  return (
    <div className="h-14 bg-[#181818] border-b border-[#2d2d2d] flex items-center justify-between px-4">
      <div className="flex items-center gap-3">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 bg-gradient-to-br from-[#146ef5] to-[#8b5cf6] rounded-lg flex items-center justify-center">
            <span className="text-white font-bold text-sm">W</span>
          </div>
          <h1 className="text-[#f0f0f0] font-semibold text-sm">Visual Builder</h1>
        </div>
      </div>

      {/* Breakpoint Controls */}
      <div className="flex items-center gap-2 bg-[#252525] rounded-lg p-1">
        <button
          onClick={() => setBreakpoint('desktop')}
          className={`p-2 rounded transition-colors ${
            breakpoint === 'desktop'
              ? 'bg-[#146ef5] text-white'
              : 'text-[#a0a0a0] hover:text-[#f0f0f0] hover:bg-[#2d2d2d]'
          }`}
          title="Desktop view"
        >
          <Monitor className="w-4 h-4" />
        </button>
        <button
          onClick={() => setBreakpoint('tablet')}
          className={`p-2 rounded transition-colors ${
            breakpoint === 'tablet'
              ? 'bg-[#146ef5] text-white'
              : 'text-[#a0a0a0] hover:text-[#f0f0f0] hover:bg-[#2d2d2d]'
          }`}
          title="Tablet view"
        >
          <Tablet className="w-4 h-4" />
        </button>
        <button
          onClick={() => setBreakpoint('mobile')}
          className={`p-2 rounded transition-colors ${
            breakpoint === 'mobile'
              ? 'bg-[#146ef5] text-white'
              : 'text-[#a0a0a0] hover:text-[#f0f0f0] hover:bg-[#2d2d2d]'
          }`}
          title="Mobile view"
        >
          <Smartphone className="w-4 h-4" />
        </button>
      </div>

      {/* Action Controls */}
      <div className="flex items-center gap-2">
        <button
          onClick={undo}
          disabled={historyIndex <= 0}
          className="p-2 rounded transition-colors text-[#a0a0a0] hover:text-[#f0f0f0] hover:bg-[#2d2d2d] disabled:opacity-30 disabled:cursor-not-allowed"
          title="Undo"
        >
          <Undo2 className="w-4 h-4" />
        </button>
        <button
          onClick={redo}
          disabled={historyIndex >= history.length - 1}
          className="p-2 rounded transition-colors text-[#a0a0a0] hover:text-[#f0f0f0] hover:bg-[#2d2d2d] disabled:opacity-30 disabled:cursor-not-allowed"
          title="Redo"
        >
          <Redo2 className="w-4 h-4" />
        </button>
        
        <div className="w-px h-6 bg-[#2d2d2d] mx-1" />
        
        <button
          onClick={handleClear}
          className="p-2 rounded transition-colors text-[#a0a0a0] hover:text-red-400 hover:bg-[#2d2d2d]"
          title="Clear canvas"
        >
          <Trash2 className="w-4 h-4" />
        </button>
        <button
          onClick={handleExport}
          className="flex items-center gap-2 px-3 py-2 bg-[#146ef5] hover:bg-[#0f5fd4] text-white rounded-lg transition-colors text-sm font-medium"
          title="Export HTML"
        >
          <Download className="w-4 h-4" />
          Export
        </button>
      </div>
    </div>
  );
}
