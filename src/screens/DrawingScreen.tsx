import React, { useRef, useState, useEffect } from 'react';
import { ArrowLeft, Check, Trash2, Undo2 } from 'lucide-react';
import { DoodleButton } from '../components/DoodleButton';
import { BRUSH_COLORS, DEFAULT_BRUSH_SIZE, MAX_BRUSH_SIZE, MIN_BRUSH_SIZE } from '../constants';
import { getTouchPos, getMousePos } from '../utils/canvasUtils';
import type { Point } from '../types';

interface DrawingScreenProps {
  onSave: (imageData: string, name: string) => void;
  onCancel: () => void;
  initialName?: string;
  initialImage?: string | null;
}

export const DrawingScreen: React.FC<DrawingScreenProps> = ({ 
  onSave, 
  onCancel, 
  initialName = '', 
  initialImage = null 
}) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [isDrawing, setIsDrawing] = useState(false);
  const [color, setColor] = useState(BRUSH_COLORS[0]);
  const [brushSize, setBrushSize] = useState(DEFAULT_BRUSH_SIZE);
  const [name, setName] = useState(initialName);
  const [history, setHistory] = useState<ImageData[]>([]);
  const lastPos = useRef<Point | null>(null);

  // Initialize Canvas
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    // Handle high DPI displays
    const dpr = window.devicePixelRatio || 1;
    // We want a square canvas that fits the width
    const size = Math.min(window.innerWidth - 40, 500); 
    
    canvas.width = size * dpr;
    canvas.height = size * dpr;
    canvas.style.width = `${size}px`;
    canvas.style.height = `${size}px`;

    const ctx = canvas.getContext('2d');
    if (ctx) {
      ctx.scale(dpr, dpr);
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(0, 0, size, size);

      // Restore if editing
      if (initialImage) {
        const img = new Image();
        img.onload = () => {
           ctx.drawImage(img, 0, 0, size, size);
           saveState(); // Save initial state to history
        };
        img.src = initialImage;
      } else {
        saveState(); // Save blank state
      }
    }
  }, []);

  const saveState = () => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (canvas && ctx) {
      // We store the full resolution data
      const data = ctx.getImageData(0, 0, canvas.width, canvas.height);
      setHistory(prev => [...prev.slice(-10), data]); // Keep last 10 states
    }
  };

  const undo = () => {
    if (history.length <= 1) return; // Don't undo the blank/initial state
    const newHistory = [...history];
    newHistory.pop(); // Remove current
    const previousState = newHistory[newHistory.length - 1];
    setHistory(newHistory);

    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (canvas && ctx && previousState) {
      ctx.putImageData(previousState, 0, 0);
    }
  };

  const startDrawing = (pos: Point) => {
    setIsDrawing(true);
    lastPos.current = pos;
  };

  const draw = (pos: Point) => {
    if (!isDrawing || !lastPos.current || !canvasRef.current) return;
    const ctx = canvasRef.current.getContext('2d');
    if (!ctx) return;

    ctx.beginPath();
    ctx.moveTo(lastPos.current.x, lastPos.current.y);
    ctx.lineTo(pos.x, pos.y);
    ctx.strokeStyle = color;
    ctx.lineWidth = brushSize;
    ctx.stroke();
    
    lastPos.current = pos;
  };

  const stopDrawing = () => {
    if (isDrawing) {
      setIsDrawing(false);
      lastPos.current = null;
      saveState();
    }
  };

  const handleFinish = () => {
    if (!name.trim()) {
      alert("Please sign your masterpiece!");
      return;
    }
    if (canvasRef.current) {
      onSave(canvasRef.current.toDataURL(), name);
    }
  };

  const clearCanvas = () => {
    if(confirm("Clear drawing?")) {
      const canvas = canvasRef.current;
      const ctx = canvas?.getContext('2d');
      if (canvas && ctx) {
        // Use logic size for clearing rect
        const size = parseFloat(canvas.style.width); 
        ctx.fillStyle = '#FFFFFF';
        ctx.fillRect(0, 0, size, size);
        saveState();
      }
    }
  }

  return (
    <div className="flex flex-col h-full items-center p-4">
      {/* Header */}
      <div className="w-full flex justify-between items-center mb-4 max-w-lg">
        <button onClick={onCancel} className="p-2 hover:bg-gray-100 rounded-full">
          <ArrowLeft size={28} />
        </button>
        <h2 className="text-2xl font-bold">Draw Your Face</h2>
        <div className="w-10"></div> {/* Spacer */}
      </div>

      {/* Canvas Area */}
      <div className="relative doodle-border overflow-hidden bg-white touch-none">
        <canvas
          ref={canvasRef}
          onMouseDown={(e) => startDrawing(getMousePos(canvasRef.current!, e))}
          onMouseMove={(e) => draw(getMousePos(canvasRef.current!, e))}
          onMouseUp={stopDrawing}
          onMouseLeave={stopDrawing}
          onTouchStart={(e) => {
             e.preventDefault(); // Stop scroll
             startDrawing(getTouchPos(canvasRef.current!, e))
          }}
          onTouchMove={(e) => {
             e.preventDefault();
             draw(getTouchPos(canvasRef.current!, e))
          }}
          onTouchEnd={stopDrawing}
        />
      </div>

      {/* Tools */}
      <div className="w-full max-w-lg mt-6 space-y-4">
        
        {/* Colors & Undo */}
        <div className="flex justify-between items-center bg-white p-3 doodle-border-loose">
          <div className="flex gap-2 overflow-x-auto p-1 no-scrollbar">
            {BRUSH_COLORS.map(c => (
              <button
                key={c}
                onClick={() => setColor(c)}
                className={`w-8 h-8 rounded-full border-2 border-black transition-transform ${color === c ? 'scale-110 ring-2 ring-gray-300' : ''}`}
                style={{ backgroundColor: c }}
              />
            ))}
          </div>
          <div className="w-px h-8 bg-gray-300 mx-2"></div>
          <div className="flex gap-2">
             <button onClick={undo} className="p-2 bg-yellow-100 border-2 border-black rounded-lg hover:bg-yellow-200 active:translate-y-1">
              <Undo2 size={20} />
            </button>
            <button onClick={clearCanvas} className="p-2 bg-red-100 border-2 border-black rounded-lg hover:bg-red-200 active:translate-y-1">
              <Trash2 size={20} />
            </button>
          </div>
        </div>

        {/* Brush Size */}
        <div className="flex items-center gap-3 bg-white p-3 doodle-border-loose">
           <span className="font-bold text-sm">Size:</span>
           <input 
             type="range" 
             min={MIN_BRUSH_SIZE} 
             max={MAX_BRUSH_SIZE} 
             value={brushSize}
             onChange={(e) => setBrushSize(Number(e.target.value))}
             className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-black"
           />
           <div 
             className="rounded-full bg-black flex-shrink-0" 
             style={{ width: brushSize, height: brushSize }} 
           />
        </div>

        {/* Name Input */}
        <div className="relative">
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Sign your name..."
            className="w-full p-4 font-hand text-xl doodle-input shadow-doodle-sm focus:ring-2 focus:ring-accent-blue"
            maxLength={15}
          />
        </div>

        {/* Finish Button */}
        <DoodleButton onClick={handleFinish} fullWidth>
           I'm Done! <Check className="inline ml-2" />
        </DoodleButton>

      </div>
    </div>
  );
};