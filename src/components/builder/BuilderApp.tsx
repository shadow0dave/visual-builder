import { ElementsPanel } from './ElementsPanel';
import { Canvas } from './Canvas';
import { StylePanel } from './StylePanel';
import { LayersPanel } from './LayersPanel';
import { Toolbar } from './Toolbar';

export function BuilderApp() {
  return (
    <div className="h-screen flex flex-col bg-[#1a1a1a]">
      <Toolbar />
      <div className="flex-1 flex overflow-hidden">
        {/* Left Sidebar - Elements */}
        <div className="w-60 flex flex-col bg-[#1e1e1e] border-r border-[#2d2d2d]">
          <ElementsPanel />
        </div>

        {/* Main Canvas Area */}
        <div className="flex-1 flex flex-col">
          <Canvas />
          {/* Bottom Layers Panel */}
          <div className="h-64 border-t border-[#2d2d2d]">
            <LayersPanel />
          </div>
        </div>

        {/* Right Sidebar - Styles */}
        <div className="w-80 bg-[#1e1e1e] border-l border-[#2d2d2d]">
          <StylePanel />
        </div>
      </div>
    </div>
  );
}
