import React from 'react';
import { CanvasBackground } from '@/types/drawingTypes';

interface DrawingCanvasProps {
  canvasRef: React.RefObject<HTMLCanvasElement | null>;
  background: CanvasBackground;
  onMouseDown: (e: React.MouseEvent<HTMLCanvasElement>) => void;
  onMouseMove: (e: React.MouseEvent<HTMLCanvasElement>) => void;
  onMouseUp: () => void;
  onMouseLeave: () => void;
  onTouchStart: (e: React.TouchEvent<HTMLCanvasElement>) => void;
  onTouchMove: (e: React.TouchEvent<HTMLCanvasElement>) => void;
  onTouchEnd: () => void;
  className?: string;
  spatialCursor?: { x: number; y: number; isDrawing: boolean } | null;
}

export const DrawingCanvas: React.FC<DrawingCanvasProps> = ({
  canvasRef,
  background,
  onMouseDown,
  onMouseMove,
  onMouseUp,
  onMouseLeave,
  onTouchStart,
  onTouchMove,
  onTouchEnd,
  className = '',
  spatialCursor,
}) => {
  return (
    <div
      className={`relative w-full h-[520px] sm:h-[600px] lg:h-[680px] rounded-3xl overflow-hidden border border-border/80 shadow-md flex items-center justify-center select-none ${
        background === 'dark' ? 'bg-[#0b192c]' : background === 'icy-blue' ? 'bg-sky-50/50' : 'bg-white'
      } ${className}`}
    >
      <canvas
        ref={canvasRef}
        onMouseDown={onMouseDown}
        onMouseMove={onMouseMove}
        onMouseUp={onMouseUp}
        onMouseLeave={onMouseLeave}
        onTouchStart={onTouchStart}
        onTouchMove={onTouchMove}
        onTouchEnd={onTouchEnd}
        className="w-full h-full block cursor-crosshair touch-none"
      />

      {/* Real-time Hand-Tracking Spatial Fingertip Cursor */}
      {spatialCursor && (
        <div
          className="absolute pointer-events-none transform -translate-x-1/2 -translate-y-1/2 transition-transform duration-75 ease-out z-20"
          style={{ left: `${spatialCursor.x}px`, top: `${spatialCursor.y}px` }}
        >
          <div
            className={`w-6 h-6 rounded-full border-2 flex items-center justify-center ${
              spatialCursor.isDrawing
                ? 'border-emerald-400 bg-emerald-400/20 shadow-lg ring-4 ring-emerald-400/30'
                : 'border-accent bg-accent/20 ring-2 ring-accent/30'
            }`}
          >
            <div
              className={`w-2 h-2 rounded-full ${
                spatialCursor.isDrawing ? 'bg-emerald-400' : 'bg-accent'
              }`}
            />
          </div>
        </div>
      )}

      {/* Subtle Spatial Coordinate Watermark */}
      <div className="absolute bottom-3 right-4 pointer-events-none flex items-center gap-2 text-[10px] font-mono text-foreground-muted/40 uppercase tracking-widest">
        <span>Spatial Vector Canvas</span>
        <span>•</span>
        <span>AiR v1.0</span>
      </div>
    </div>
  );
};
