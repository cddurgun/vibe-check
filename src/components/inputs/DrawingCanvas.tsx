'use client';

import { useRef, useState, useEffect } from 'react';
import { motion } from 'framer-motion';

interface DrawingCanvasProps {
  onDrawingCapture: (imageData: string) => void;
  isAnalyzing?: boolean;
}

export default function DrawingCanvas({ onDrawingCapture, isAnalyzing }: DrawingCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [isDrawing, setIsDrawing] = useState(false);
  const [hasDrawing, setHasDrawing] = useState(false);
  const [brushSize, setBrushSize] = useState(3);
  const [brushColor, setBrushColor] = useState('#ffffff');

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Set canvas size
    canvas.width = canvas.offsetWidth;
    canvas.height = canvas.offsetHeight;

    // Fill with dark background
    ctx.fillStyle = '#1a1a1a';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
  }, []);

  const startDrawing = (e: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>) => {
    if (isAnalyzing) return;
    setIsDrawing(true);
    setHasDrawing(true);
    draw(e);
  };

  const stopDrawing = () => {
    setIsDrawing(false);
  };

  const draw = (e: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>) => {
    if (!isDrawing && e.type !== 'mousedown' && e.type !== 'touchstart') return;

    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const rect = canvas.getBoundingClientRect();
    let clientX: number, clientY: number;

    if ('touches' in e) {
      clientX = e.touches[0].clientX;
      clientY = e.touches[0].clientY;
    } else {
      clientX = e.clientX;
      clientY = e.clientY;
    }

    const x = clientX - rect.left;
    const y = clientY - rect.top;

    ctx.strokeStyle = brushColor;
    ctx.lineWidth = brushSize;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    if (!isDrawing && (e.type === 'mousedown' || e.type === 'touchstart')) {
      ctx.beginPath();
      ctx.moveTo(x, y);
    } else {
      ctx.lineTo(x, y);
      ctx.stroke();
    }
  };

  const clearCanvas = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.fillStyle = '#1a1a1a';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    setHasDrawing(false);
  };

  const handleAnalyze = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const imageData = canvas.toDataURL('image/png');
    onDrawingCapture(imageData);
  };

  return (
    <div className="flex flex-col items-center justify-center h-full">
      <div className="text-6xl mb-4">🎨</div>
      <h3 className="text-2xl font-semibold mb-4">Drawing Input</h3>
      <p className="text-muted-foreground mb-8 text-center max-w-md">
        Draw a quick scribble or abstract shape. We'll analyze the flow, intensity,
        and patterns.
      </p>

      <div className="w-full max-w-md">
        {/* Canvas */}
        <motion.div
          className="border-2 border-border rounded-lg overflow-hidden mb-4"
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
        >
          <canvas
            ref={canvasRef}
            onMouseDown={startDrawing}
            onMouseMove={draw}
            onMouseUp={stopDrawing}
            onMouseLeave={stopDrawing}
            onTouchStart={startDrawing}
            onTouchMove={draw}
            onTouchEnd={stopDrawing}
            className="w-full h-64 cursor-crosshair touch-none"
            style={{ touchAction: 'none' }}
          />
        </motion.div>

        {/* Brush controls */}
        <div className="flex items-center gap-4 mb-4 p-4 bg-secondary/30 rounded-lg">
          <div className="flex-1">
            <label className="text-sm text-muted-foreground mb-2 block">
              Brush Size: {brushSize}px
            </label>
            <input
              type="range"
              min="1"
              max="20"
              value={brushSize}
              onChange={(e) => setBrushSize(Number(e.target.value))}
              disabled={isAnalyzing}
              className="w-full"
            />
          </div>
          <div>
            <label className="text-sm text-muted-foreground mb-2 block">Color</label>
            <div className="flex gap-2">
              {['#ffffff', '#ff6b6b', '#4ecdc4', '#ffe66d', '#a8e6cf'].map((color) => (
                <button
                  key={color}
                  onClick={() => setBrushColor(color)}
                  disabled={isAnalyzing}
                  className={`w-8 h-8 rounded-full border-2 transition-all ${
                    brushColor === color ? 'border-primary scale-110' : 'border-border'
                  }`}
                  style={{ backgroundColor: color }}
                />
              ))}
            </div>
          </div>
        </div>

        {/* Action buttons */}
        <div className="flex gap-4">
          <button
            onClick={clearCanvas}
            disabled={!hasDrawing || isAnalyzing}
            className="flex-1 px-6 py-3 bg-secondary rounded-lg hover:bg-secondary/80 transition-colors disabled:opacity-50"
          >
            Clear
          </button>
          <button
            onClick={handleAnalyze}
            disabled={!hasDrawing || isAnalyzing}
            className="flex-1 px-6 py-3 bg-primary text-primary-foreground rounded-lg font-semibold hover:opacity-90 transition-opacity disabled:opacity-50"
          >
            {isAnalyzing ? (
              <span className="flex items-center justify-center gap-2">
                <span className="animate-pulse-glow">Analyzing</span>
                <span className="animate-pulse">...</span>
              </span>
            ) : (
              'Analyze Drawing'
            )}
          </button>
        </div>

        <p className="text-xs text-muted-foreground text-center mt-4">
          Draw freely - abstract shapes, patterns, or anything that feels right
        </p>
      </div>
    </div>
  );
}
