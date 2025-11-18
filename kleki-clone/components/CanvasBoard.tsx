import React, { useRef, useEffect, useState, useCallback } from 'react';
import { BrushSettings, ToolType, BrushType } from '../types';

interface CanvasBoardProps {
  tool: ToolType;
  brushSettings: BrushSettings;
  colorHex: string;
  onUndoRef: React.MutableRefObject<() => void>;
  onRedoRef: React.MutableRefObject<() => void>;
  onSaveRef: React.MutableRefObject<() => void>;
}

const CanvasBoard: React.FC<CanvasBoardProps> = ({ 
  tool, 
  brushSettings, 
  colorHex, 
  onUndoRef, 
  onRedoRef,
  onSaveRef
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [ctx, setCtx] = useState<CanvasRenderingContext2D | null>(null);
  
  // Viewport state
  const [scale, setScale] = useState(1);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const isPanning = useRef(false);
  const lastPanPos = useRef({ x: 0, y: 0 });

  // Drawing state
  const isDrawing = useRef(false);
  const lastPos = useRef<{ x: number, y: number } | null>(null);
  
  // Undo/Redo Stacks (In-memory implementation for simplicity)
  const undoStack = useRef<ImageData[]>([]);
  const redoStack = useRef<ImageData[]>([]);
  
  // --- History Management ---
  const saveState = useCallback(() => {
    if (!canvasRef.current || !ctx) return;
    const w = canvasRef.current.width;
    const h = canvasRef.current.height;
    if(undoStack.current.length > 20) undoStack.current.shift(); // Limit history
    undoStack.current.push(ctx.getImageData(0, 0, w, h));
    redoStack.current = []; // Clear redo on new action
  }, [ctx]);

  const handleUndo = useCallback(() => {
    if (undoStack.current.length === 0 || !ctx || !canvasRef.current) return;
    const currentState = ctx.getImageData(0, 0, canvasRef.current.width, canvasRef.current.height);
    redoStack.current.push(currentState);
    
    const previousState = undoStack.current.pop();
    if (previousState) {
      ctx.putImageData(previousState, 0, 0);
    }
  }, [ctx]);

  const handleRedo = useCallback(() => {
    if (redoStack.current.length === 0 || !ctx || !canvasRef.current) return;
    const currentState = ctx.getImageData(0, 0, canvasRef.current.width, canvasRef.current.height);
    undoStack.current.push(currentState);

    const nextState = redoStack.current.pop();
    if (nextState) {
      ctx.putImageData(nextState, 0, 0);
    }
  }, [ctx]);
  
  const handleSave = useCallback(() => {
    if (!canvasRef.current) return;
    const link = document.createElement('a');
    link.download = 'kleki-clone-art.png';
    link.href = canvasRef.current.toDataURL();
    link.click();
  }, []);

  // Expose history methods to parent via refs
  useEffect(() => {
    onUndoRef.current = handleUndo;
    onRedoRef.current = handleRedo;
    onSaveRef.current = handleSave;
  }, [handleUndo, handleRedo, handleSave, onUndoRef, onRedoRef, onSaveRef]);

  // --- Initialization ---
  useEffect(() => {
    if (canvasRef.current) {
      // Initialize canvas size
      const canvas = canvasRef.current;
      canvas.width = window.innerWidth - 300; // Sidebar buffer approx
      canvas.height = window.innerHeight;
      
      const context = canvas.getContext('2d', { willReadFrequently: true });
      if (context) {
        context.fillStyle = '#ffffff';
        context.fillRect(0, 0, canvas.width, canvas.height);
        context.lineCap = 'round';
        context.lineJoin = 'round';
        setCtx(context);
        // Save initial blank state
        undoStack.current.push(context.getImageData(0, 0, canvas.width, canvas.height));
      }
    }
    
    const handleResize = () => {
      // In a real app, we'd handle resize gracefully (copy image data, resize, paste back)
      // For this MVP, we will just center the existing canvas
    };
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  // --- Tool Helpers ---
  const getCoordinates = (e: React.MouseEvent | React.TouchEvent) => {
    if (!canvasRef.current) return { x: 0, y: 0 };
    
    const rect = canvasRef.current.getBoundingClientRect();
    const clientX = 'touches' in e ? e.touches[0].clientX : (e as React.MouseEvent).clientX;
    const clientY = 'touches' in e ? e.touches[0].clientY : (e as React.MouseEvent).clientY;
    
    // Calculate raw pixel coordinates relative to canvas top-left, accounting for scale
    // Since CSS transforms scale the element, the internal pixel grid matches the visual if we inverse map
    // However, standard canvas behavior with CSS transform is tricky.
    // We will assume the canvas is physically scaled by CSS 'transform'
    
    // Basic approach: (Client - Rect) / Scale
    // Since we apply transform translate to the CONTAINER, rect is already shifted.
    // But we apply Scale to the Container too.
    
    // Let's use simple offset logic if we were just using relative positioning, 
    // but with transform logic:
    
    return {
      x: (clientX - rect.left) / scale,
      y: (clientY - rect.top) / scale
    };
  };

  const draw = (x: number, y: number, isDown: boolean) => {
    if (!ctx) return;
    
    if (isDown) {
      ctx.beginPath();
      if (lastPos.current) {
        ctx.moveTo(lastPos.current.x, lastPos.current.y);
      } else {
        ctx.moveTo(x, y);
      }
      ctx.lineTo(x, y);
      
      // Apply Brush Styles
      ctx.globalAlpha = brushSettings.opacity / 100;
      ctx.strokeStyle = colorHex;
      ctx.lineWidth = brushSettings.size;
      
      if (brushSettings.type === BrushType.SOFT) {
        ctx.shadowBlur = brushSettings.size / 2;
        ctx.shadowColor = colorHex;
      } else {
        ctx.shadowBlur = 0;
      }
      
      if (brushSettings.type === BrushType.SKETCHY) {
          // Simple scratchy effect
           ctx.shadowBlur = 0;
           ctx.lineWidth = 1;
           for(let i=0; i< (brushSettings.size / 2); i++) {
              const offsetX = (Math.random() - 0.5) * brushSettings.size;
              const offsetY = (Math.random() - 0.5) * brushSettings.size;
              ctx.strokeRect(x + offsetX, y + offsetY, 1, 1);
           }
           // Main line faint
           ctx.globalAlpha = 0.1;
      }

      ctx.stroke();
      ctx.closePath();
      
      // Reset context for next frame optimization
      ctx.shadowBlur = 0;
      ctx.globalAlpha = 1.0;
    }
    
    lastPos.current = { x, y };
  };

  // --- Event Handlers ---

  const handleMouseDown = (e: React.MouseEvent | React.TouchEvent) => {
    if (tool === ToolType.HAND) {
      isPanning.current = true;
      const clientX = 'touches' in e ? e.touches[0].clientX : (e as React.MouseEvent).clientX;
      const clientY = 'touches' in e ? e.touches[0].clientY : (e as React.MouseEvent).clientY;
      lastPanPos.current = { x: clientX, y: clientY };
      return;
    }

    if (tool === ToolType.BRUSH) {
        isDrawing.current = true;
        saveState(); // Save state before starting new stroke
        const { x, y } = getCoordinates(e);
        lastPos.current = { x, y }; // Set start pos to avoid jumping
        draw(x, y, true);
    }
  };

  const handleMouseMove = (e: React.MouseEvent | React.TouchEvent) => {
    if (tool === ToolType.HAND && isPanning.current) {
       const clientX = 'touches' in e ? e.touches[0].clientX : (e as React.MouseEvent).clientX;
       const clientY = 'touches' in e ? e.touches[0].clientY : (e as React.MouseEvent).clientY;
       
       const dx = clientX - lastPanPos.current.x;
       const dy = clientY - lastPanPos.current.y;
       
       setPan(p => ({ x: p.x + dx, y: p.y + dy }));
       lastPanPos.current = { x: clientX, y: clientY };
       return;
    }

    if (isDrawing.current && tool === ToolType.BRUSH) {
      const { x, y } = getCoordinates(e);
      draw(x, y, true);
    }
  };

  const handleMouseUp = () => {
    isDrawing.current = false;
    isPanning.current = false;
    lastPos.current = null;
  };

  // --- Zoom Logic ---
  useEffect(() => {
    if (tool === ToolType.ZOOM_IN) {
      setScale(s => Math.min(s * 1.2, 5));
      // Reset tool immediately to prevent getting stuck? Or keep it for multiple clicks
      // Kleki keeps tool active. We'll leave it.
    } else if (tool === ToolType.ZOOM_OUT) {
      setScale(s => Math.max(s / 1.2, 0.1));
    }
  }, [tool]); // This triggers only when tool changes. For repeated clicks, we'd need a button handler.
  // Since tool is a state, clicking the button sets the state.
  // Better implementation: The sidebar buttons for zoom shouldn't just set state, they should trigger action.
  // But for this architecture, let's assume the user clicks the sidebar button multiple times or we add canvas click handler for zoom tool.

  const handleCanvasClick = (e: React.MouseEvent) => {
      if (tool === ToolType.ZOOM_IN) {
          setScale(s => Math.min(s * 1.2, 5));
      } else if (tool === ToolType.ZOOM_OUT) {
          setScale(s => Math.max(s / 1.2, 0.1));
      }
  }

  return (
    <div 
      className="flex-1 overflow-hidden bg-[#666] relative flex items-center justify-center"
      style={{ 
          cursor: tool === ToolType.HAND ? (isPanning.current ? 'grabbing' : 'grab') : 
                  tool === ToolType.BRUSH ? 'crosshair' : 
                  tool === ToolType.ZOOM_IN ? 'zoom-in' : 
                  tool === ToolType.ZOOM_OUT ? 'zoom-out' : 'default'
      }}
    >
      <div 
        ref={containerRef}
        style={{ 
          transform: `translate(${pan.x}px, ${pan.y}px) scale(${scale})`,
          transformOrigin: 'center center',
          transition: isPanning.current ? 'none' : 'transform 0.1s ease-out',
          boxShadow: '0 0 20px rgba(0,0,0,0.5)'
        }}
      >
        <canvas
          ref={canvasRef}
          className="block bg-white touch-none"
          onMouseDown={handleMouseDown}
          onMouseMove={handleMouseMove}
          onMouseUp={handleMouseUp}
          onMouseLeave={handleMouseUp}
          onTouchStart={handleMouseDown}
          onTouchMove={handleMouseMove}
          onTouchEnd={handleMouseUp}
          onClick={handleCanvasClick}
        />
      </div>
      
      {/* Zoom Indicator overlay */}
      <div className="absolute bottom-4 left-4 bg-black/50 text-white px-2 py-1 rounded text-sm pointer-events-none">
        {Math.round(scale * 100)}%
      </div>
    </div>
  );
};

export default CanvasBoard;