import React, { useState, useRef } from 'react';
import Sidebar from './components/Sidebar';
import CanvasBoard from './components/CanvasBoard';
import { ToolType, BrushSettings, BrushType, HSV, Layer } from './types';
import { hsvToHex } from './utils';

function App() {
  // --- Application State ---
  const [color, setColor] = useState<HSV>({ h: 0, s: 80, v: 90 }); // Kleki default redish
  const [tool, setTool] = useState<ToolType>(ToolType.BRUSH);
  const [brushSettings, setBrushSettings] = useState<BrushSettings>({
    size: 20,
    opacity: 100,
    scatter: 0,
    type: BrushType.HARD,
    lockAlpha: false,
    stabilizer: 0
  });
  
  const [layers, setLayers] = useState<Layer[]>([
    { id: 1, name: "Layer 1", visible: true, opacity: 100 }
  ]);
  const [activeLayerId, setActiveLayerId] = useState(1);

  // --- Bridge for Canvas Actions ---
  const undoRef = useRef<() => void>(() => {});
  const redoRef = useRef<() => void>(() => {});
  const saveRef = useRef<() => void>(() => {});

  const handleUndo = () => undoRef.current();
  const handleRedo = () => redoRef.current();
  const handleSave = () => saveRef.current();

  // Detect Zoom tool clicks to perform instant zoom from sidebar?
  // Sidebar buttons just set tool state. The Canvas handles clicks.
  // However, for Zoom In/Out buttons, typical behavior is "Click to activate tool" OR "Click to zoom immediately".
  // In Kleki, they are tools. You select Zoom tool then click canvas.
  // The implementation in CanvasBoard supports this.

  return (
    <div className="flex h-screen w-screen overflow-hidden bg-[#222]">
      <CanvasBoard 
        tool={tool}
        brushSettings={brushSettings}
        colorHex={hsvToHex(color.h, color.s, color.v)}
        onUndoRef={undoRef}
        onRedoRef={redoRef}
        onSaveRef={saveRef}
      />
      <Sidebar 
        currentColor={color}
        setColor={setColor}
        tool={tool}
        setTool={setTool}
        brushSettings={brushSettings}
        setBrushSettings={setBrushSettings}
        onUndo={handleUndo}
        onRedo={handleRedo}
        onSave={handleSave}
        layers={layers}
        activeLayerId={activeLayerId}
        setLayers={setLayers}
      />
    </div>
  );
}

export default App;