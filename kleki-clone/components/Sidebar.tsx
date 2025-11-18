import React, { useRef, useEffect } from 'react';
import { ToolType, BrushType, HSV, BrushSettings, Layer } from '../types';
import { hsvToHex, hexToHsv } from '../utils';
import { LayersIcon, SoftBrushIcon, HardBrushIcon, SketchyBrushIcon, SquareBrushIcon, StabilizerIcon } from './Icons';
import { 
  Save, Download, Share2, HelpCircle, 
  Hand, ZoomIn, ZoomOut, Undo, Redo, 
  Eye, MoreHorizontal, Plus, Files, Settings, Pipette, MousePointer2, Brush
} from 'lucide-react';

interface SidebarProps {
  currentColor: HSV;
  setColor: (c: HSV) => void;
  tool: ToolType;
  setTool: (t: ToolType) => void;
  brushSettings: BrushSettings;
  setBrushSettings: (b: BrushSettings) => void;
  onUndo: () => void;
  onRedo: () => void;
  onSave: () => void;
  layers: Layer[];
  activeLayerId: number;
  setLayers: (l: Layer[]) => void;
}

const Sidebar: React.FC<SidebarProps> = ({
  currentColor, setColor,
  tool, setTool,
  brushSettings, setBrushSettings,
  onUndo, onRedo, onSave,
  layers, activeLayerId, setLayers
}) => {
  
  const satValRef = useRef<HTMLDivElement>(null);
  const hueRef = useRef<HTMLDivElement>(null);
  const isDraggingSV = useRef(false);
  const isDraggingHue = useRef(false);

  const hexColor = hsvToHex(currentColor.h, currentColor.s, currentColor.v);

  // Handle Saturation/Value Area Interaction
  const handleSVChange = (e: React.MouseEvent | MouseEvent | React.TouchEvent | TouchEvent) => {
    if (!satValRef.current) return;
    const rect = satValRef.current.getBoundingClientRect();
    
    const clientX = 'touches' in e ? e.touches[0].clientX : (e as MouseEvent).clientX;
    const clientY = 'touches' in e ? e.touches[0].clientY : (e as MouseEvent).clientY;

    let x = Math.max(0, Math.min(1, (clientX - rect.left) / rect.width));
    let y = Math.max(0, Math.min(1, (clientY - rect.top) / rect.height));

    // HSV Saturation is X axis, Value is 1 - Y axis
    setColor({ ...currentColor, s: Math.round(x * 100), v: Math.round((1 - y) * 100) });
  };

  // Handle Hue Slider Interaction
  const handleHueChange = (e: React.MouseEvent | MouseEvent | React.TouchEvent | TouchEvent) => {
    if (!hueRef.current) return;
    const rect = hueRef.current.getBoundingClientRect();
    const clientX = 'touches' in e ? e.touches[0].clientX : (e as MouseEvent).clientX;
    let x = Math.max(0, Math.min(1, (clientX - rect.left) / rect.width));
    setColor({ ...currentColor, h: Math.round(x * 360) });
  };

  useEffect(() => {
    const handleUp = () => {
      isDraggingSV.current = false;
      isDraggingHue.current = false;
    };
    const handleMove = (e: MouseEvent | TouchEvent) => {
      if (isDraggingSV.current) handleSVChange(e);
      if (isDraggingHue.current) handleHueChange(e);
    };
    window.addEventListener('mouseup', handleUp);
    window.addEventListener('mousemove', handleMove);
    window.addEventListener('touchend', handleUp);
    window.addEventListener('touchmove', handleMove);
    return () => {
      window.removeEventListener('mouseup', handleUp);
      window.removeEventListener('mousemove', handleMove);
      window.removeEventListener('touchend', handleUp);
      window.removeEventListener('touchmove', handleMove);
    };
  }, [currentColor]); // Dependencies might need optimization, but sufficient for this scope

  return (
    <div className="w-[280px] h-full bg-[#333] text-[#ddd] flex flex-col border-l border-[#444] shrink-0 select-none z-10 shadow-xl">
      
      {/* --- Top Bar --- */}
      <div className="h-12 flex items-center justify-between px-2 bg-[#2a2a2a] border-b border-[#444]">
        <div className="flex items-center gap-2">
            <span className="font-serif text-xl text-[#ccc] font-bold tracking-wide flex items-center gap-1">
             <svg width="24" height="24" viewBox="0 0 24 24" fill="white"><path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-1 17.93c-3.95-.49-7-3.85-7-7.93 0-.62.08-1.21.21-1.79L9 15v1c0 1.1.9 2 2 2v1.93zm6.9-2.54c-.26-.81-1-1.39-1.9-1.39h-1v-3c0-.55-.45-1-1-1H8v-2h2c.55 0 1-.45 1-1V7h2c1.1 0 2-.9 2-2v-.41c2.93 1.19 5 4.06 5 7.41 0 2.08-.8 3.97-2.1 5.39z"/></svg>
             Kleki
            </span>
        </div>
        
        <div className="flex items-center gap-3">
            <div 
              className="w-6 h-6 border border-[#666] shadow-sm"
              style={{ backgroundColor: hexColor }}
            ></div>
            <button onClick={onSave} className="hover:text-white transition-colors"><Save size={18} /></button>
            <button className="hover:text-white transition-colors"><Download size={18} /></button>
            <button className="hover:text-white transition-colors"><Share2 size={18} /></button>
            <button className="hover:text-white transition-colors"><HelpCircle size={18} /></button>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-3 flex flex-col gap-4 custom-scrollbar">
        
        {/* --- Tools --- */}
        <div className="grid grid-cols-4 gap-2 bg-[#3a3a3a] p-2 rounded">
            <button 
              className={`p-2 rounded flex justify-center ${tool === ToolType.BRUSH ? 'bg-[#555] text-white shadow-inner' : 'hover:bg-[#444]'}`}
              onClick={() => setTool(ToolType.BRUSH)}
            >
                <Brush size={20} />
            </button>
            <button 
              className={`p-2 rounded flex justify-center ${tool === ToolType.HAND ? 'bg-[#555] text-white shadow-inner' : 'hover:bg-[#444]'}`}
              onClick={() => setTool(ToolType.HAND)}
            >
                <Hand size={20} />
            </button>
            <button className="p-2 rounded flex justify-center hover:bg-[#444]" onClick={() => setTool(ToolType.ZOOM_IN)}><ZoomIn size={20} /></button>
            <button className="p-2 rounded flex justify-center hover:bg-[#444]" onClick={() => setTool(ToolType.ZOOM_OUT)}><ZoomOut size={20} /></button>
            <button className="p-2 rounded flex justify-center hover:bg-[#444]" onClick={onUndo}><Undo size={20} /></button>
            <button className="p-2 rounded flex justify-center hover:bg-[#444]" onClick={onRedo}><Redo size={20} /></button>
        </div>

        {/* --- Layers --- */}
        <div className="bg-[#3a3a3a] p-2 rounded flex flex-col gap-2">
           <div className="flex items-center justify-between bg-[#4a4a4a] p-2 rounded border-l-4 border-white">
              <div className="flex items-center gap-2">
                <button className="text-white"><Eye size={16} /></button>
                <div className="w-8 h-8 bg-white border border-neutral-600"></div>
                <span className="text-xs font-medium">Layer 1</span>
              </div>
              <div className="text-xs text-neutral-400">100%</div>
           </div>
           <div className="flex items-center gap-2 mt-1">
              <input 
                type="range" 
                className="flex-1 h-1 bg-gray-600 rounded-lg appearance-none cursor-pointer"
                min="0" max="100" defaultValue="100"
              />
              <button className="p-1 hover:bg-[#555] rounded"><LayersIcon className="w-4 h-4" /></button>
              <button className="p-1 hover:bg-[#555] rounded"><Settings className="w-4 h-4" /></button>
              <button className="p-1 hover:bg-[#555] rounded"><Files className="w-4 h-4" /></button>
              <button className="p-1 hover:bg-[#555] rounded"><MoreHorizontal className="w-4 h-4" /></button>
           </div>
        </div>

        {/* --- Color Picker --- */}
        <div className="flex flex-col gap-2">
            {/* Sat/Val Box */}
            <div 
              ref={satValRef}
              className="w-full aspect-video bg-red-500 relative cursor-crosshair rounded border border-neutral-600 shadow-inner overflow-hidden"
              style={{
                backgroundColor: `hsl(${currentColor.h}, 100%, 50%)`,
                backgroundImage: `
                  linear-gradient(to right, #fff, rgba(255,255,255,0)),
                  linear-gradient(to top, #000, rgba(0,0,0,0))
                `
              }}
              onMouseDown={(e) => { isDraggingSV.current = true; handleSVChange(e); }}
              onTouchStart={(e) => { isDraggingSV.current = true; handleSVChange(e); }}
            >
                <div 
                  className="absolute w-3 h-3 border-2 border-white rounded-full -translate-x-1/2 -translate-y-1/2 shadow-md pointer-events-none"
                  style={{ 
                    left: `${currentColor.s}%`, 
                    top: `${100 - currentColor.v}%`,
                    backgroundColor: hexColor 
                  }}
                ></div>
            </div>

            {/* Hue Slider */}
            <div 
               ref={hueRef}
               className="h-4 w-full rounded cursor-pointer relative border border-neutral-600"
               style={{ 
                 background: 'linear-gradient(to right, #f00 0%, #ff0 17%, #0f0 33%, #0ff 50%, #00f 67%, #f0f 83%, #f00 100%)' 
               }}
               onMouseDown={(e) => { isDraggingHue.current = true; handleHueChange(e); }}
               onTouchStart={(e) => { isDraggingHue.current = true; handleHueChange(e); }}
            >
               <div 
                 className="absolute top-0 bottom-0 w-2 bg-white border border-gray-400 -ml-1 rounded shadow-sm pointer-events-none"
                 style={{ left: `${(currentColor.h / 360) * 100}%` }}
               ></div>
            </div>

            {/* Color Controls Row */}
            <div className="flex items-center gap-2 mt-1">
                <button className="p-1.5 bg-[#444] rounded hover:bg-[#555] border border-[#555]">
                  <Pipette size={14} />
                </button>
                <div className="flex-1 bg-[#222] rounded border border-[#444] flex items-center px-1">
                    <span className="text-[#666] text-xs px-1">#</span>
                    <input 
                      type="text" 
                      value={hexColor.replace('#','')}
                      onChange={(e) => {
                         const val = e.target.value;
                         if(/^[0-9A-Fa-f]{6}$/.test(val)) setColor(hexToHsv(val));
                      }}
                      className="bg-transparent text-xs w-full outline-none text-[#ccc] font-mono uppercase"
                    />
                </div>
                 <div className="w-6 h-6 border border-[#555] bg-white cursor-pointer"></div>
                 <div className="flex items-center gap-1 bg-[#222] rounded px-1 border border-[#444]">
                    <span className="text-xs text-[#777] font-bold">S</span>
                    <input 
                      type="number" 
                      value={brushSettings.stabilizer}
                      onChange={(e) => setBrushSettings({...brushSettings, stabilizer: parseInt(e.target.value) || 0})}
                      className="bg-transparent w-6 text-xs outline-none text-center text-white"
                    />
                 </div>
            </div>
        </div>

        {/* --- Brush Settings --- */}
        <div className="flex flex-col gap-3 bg-[#3a3a3a] p-3 rounded">
            {/* Brush Type Selection */}
            <div className="flex justify-between items-center mb-1">
               <button onClick={() => setBrushSettings({...brushSettings, type: BrushType.HARD})} className="hover:scale-110 transition-transform"><HardBrushIcon active={brushSettings.type === BrushType.HARD} /></button>
               <button onClick={() => setBrushSettings({...brushSettings, type: BrushType.SOFT})} className="hover:scale-110 transition-transform"><SoftBrushIcon active={brushSettings.type === BrushType.SOFT} /></button>
               <button onClick={() => setBrushSettings({...brushSettings, type: BrushType.SQUARE})} className="hover:scale-110 transition-transform"><SquareBrushIcon active={brushSettings.type === BrushType.SQUARE} /></button>
               <button onClick={() => setBrushSettings({...brushSettings, type: BrushType.SKETCHY})} className="hover:scale-110 transition-transform"><SketchyBrushIcon active={brushSettings.type === BrushType.SKETCHY} /></button>
            </div>

            {/* Size Slider */}
            <div className="flex flex-col gap-1">
                <div className="flex justify-between text-xs text-[#aaa]">
                    <span>Size</span>
                    <span>{brushSettings.size}</span>
                </div>
                <input 
                  type="range" min="1" max="100" 
                  value={brushSettings.size} 
                  onChange={(e) => setBrushSettings({...brushSettings, size: parseInt(e.target.value)})} 
                />
            </div>

            {/* Opacity Slider */}
            <div className="flex flex-col gap-1">
                <div className="flex justify-between text-xs text-[#aaa]">
                    <span>Opacity</span>
                    <span>{brushSettings.opacity}</span>
                </div>
                <input 
                  type="range" min="0" max="100" 
                  value={brushSettings.opacity} 
                  onChange={(e) => setBrushSettings({...brushSettings, opacity: parseInt(e.target.value)})} 
                />
            </div>
            
             {/* Scatter Slider */}
            <div className="flex flex-col gap-1">
                <div className="flex justify-between text-xs text-[#aaa]">
                    <span>Scatter</span>
                    <span>{brushSettings.scatter}</span>
                </div>
                <input 
                  type="range" min="0" max="100" 
                  value={brushSettings.scatter} 
                  onChange={(e) => setBrushSettings({...brushSettings, scatter: parseInt(e.target.value)})} 
                />
            </div>

             <div className="flex items-center gap-2 mt-2">
                <input 
                  type="checkbox" 
                  id="lockAlpha"
                  checked={brushSettings.lockAlpha}
                  onChange={(e) => setBrushSettings({...brushSettings, lockAlpha: e.target.checked})}
                  className="w-4 h-4 rounded border-gray-600 bg-[#222] text-blue-500 focus:ring-0"
                />
                <label htmlFor="lockAlpha" className="text-xs text-[#ccc] select-none">Lock Alpha</label>
             </div>

        </div>

        {/* --- Footer --- */}
        <div className="mt-auto flex justify-between items-end text-[10px] text-[#666] border-t border-[#444] pt-2">
            <div className="flex gap-2">
                <a href="#" className="hover:text-[#999]">Blog</a>
            </div>
            <span>updated 2025-11-13</span>
        </div>
      </div>
    </div>
  );
};

export default Sidebar;