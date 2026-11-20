import React from 'react';
import {
  Paintbrush,
  Eraser,
  Undo2,
  Redo2,
  Trash2,
  Download,
  Save,
  Grid,
} from 'lucide-react';
import { DrawingTool, CanvasBackground } from '@/types/drawingTypes';
import { ColorPicker } from './ColorPicker';
import { BrushSizeSelector } from './BrushSizeSelector';

interface DrawingToolbarProps {
  tool: DrawingTool;
  onSelectTool: (tool: DrawingTool) => void;
  color: string;
  onSelectColor: (color: string) => void;
  brushSize: number;
  onSelectBrushSize: (size: number) => void;
  canUndo: boolean;
  canRedo: boolean;
  onUndo: () => void;
  onRedo: () => void;
  onClear: () => void;
  onSave: () => void;
  onExport: () => void;
  background: CanvasBackground;
  onSelectBackground: (bg: CanvasBackground) => void;
  showGrid: boolean;
  onToggleGrid: () => void;
  className?: string;
}

export const DrawingToolbar: React.FC<DrawingToolbarProps> = ({
  tool,
  onSelectTool,
  color,
  onSelectColor,
  brushSize,
  onSelectBrushSize,
  canUndo,
  canRedo,
  onUndo,
  onRedo,
  onClear,
  onSave,
  onExport,
  background,
  onSelectBackground,
  showGrid,
  onToggleGrid,
  className = '',
}) => {
  return (
    <div className={`p-4 sm:p-5 rounded-2xl bg-surface border border-border/80 shadow-xs space-y-6 ${className}`}>
      {/* Primary Tool Switcher: Brush vs Eraser */}
      <div className="space-y-2">
        <span className="text-[11px] font-mono font-bold uppercase tracking-wider text-foreground-muted block">
          Drawing Tool
        </span>
        <div className="grid grid-cols-2 gap-2 p-1 rounded-xl bg-surface-muted border border-border/60">
          <button
            onClick={() => onSelectTool('brush')}
            className={`flex items-center justify-center gap-2 py-2 px-3 rounded-lg text-xs font-bold transition-all cursor-pointer ${
              tool === 'brush'
                ? 'bg-surface text-accent shadow-xs border border-border/80'
                : 'text-foreground-muted hover:text-foreground'
            }`}
          >
            <Paintbrush className="w-4 h-4" />
            Brush
          </button>
          <button
            onClick={() => onSelectTool('eraser')}
            className={`flex items-center justify-center gap-2 py-2 px-3 rounded-lg text-xs font-bold transition-all cursor-pointer ${
              tool === 'eraser'
                ? 'bg-surface text-accent shadow-xs border border-border/80'
                : 'text-foreground-muted hover:text-foreground'
            }`}
          >
            <Eraser className="w-4 h-4" />
            Eraser
          </button>
        </div>
      </div>

      {/* Brush Size Selector */}
      <BrushSizeSelector
        brushSize={brushSize}
        onSelectSize={onSelectBrushSize}
        currentColor={color}
      />

      {/* Color Palette (disabled if eraser is selected) */}
      <div className={tool === 'eraser' ? 'opacity-40 pointer-events-none' : ''}>
        <ColorPicker selectedColor={color} onSelectColor={onSelectColor} />
      </div>

      {/* Canvas Paper Background & Grid Options */}
      <div className="space-y-2 pt-2 border-t border-border/60">
        <div className="flex items-center justify-between">
          <span className="text-[11px] font-mono font-bold uppercase tracking-wider text-foreground-muted">
            Canvas Style
          </span>
          <button
            onClick={onToggleGrid}
            className={`text-[11px] font-medium flex items-center gap-1 cursor-pointer transition-colors ${
              showGrid ? 'text-accent font-bold' : 'text-foreground-muted hover:text-foreground'
            }`}
          >
            <Grid className="w-3 h-3" />
            Grid {showGrid ? 'On' : 'Off'}
          </button>
        </div>

        <div className="grid grid-cols-3 gap-1.5 p-1 rounded-xl bg-surface-muted border border-border/60">
          {[
            { id: 'white', label: 'Pure White' },
            { id: 'icy-blue', label: 'Icy Blue' },
            { id: 'dark', label: 'Deep Navy' },
          ].map((bg) => (
            <button
              key={bg.id}
              onClick={() => onSelectBackground(bg.id as CanvasBackground)}
              className={`py-1.5 px-2 rounded-lg text-[10px] font-bold transition-all cursor-pointer ${
                background === bg.id
                  ? 'bg-surface text-accent shadow-xs border border-border/80'
                  : 'text-foreground-muted hover:text-foreground'
              }`}
            >
              {bg.label}
            </button>
          ))}
        </div>
      </div>

      {/* Undo / Redo & Clear Actions */}
      <div className="space-y-2 pt-2 border-t border-border/60">
        <div className="grid grid-cols-3 gap-2">
          <button
            onClick={onUndo}
            disabled={!canUndo}
            className={`py-2 px-2.5 rounded-xl border text-xs font-semibold flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
              canUndo
                ? 'border-border text-foreground hover:bg-surface-muted'
                : 'border-border/40 text-foreground-muted/40 cursor-not-allowed'
            }`}
            title="Undo last stroke"
          >
            <Undo2 className="w-3.5 h-3.5" />
            Undo
          </button>
          <button
            onClick={onRedo}
            disabled={!canRedo}
            className={`py-2 px-2.5 rounded-xl border text-xs font-semibold flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
              canRedo
                ? 'border-border text-foreground hover:bg-surface-muted'
                : 'border-border/40 text-foreground-muted/40 cursor-not-allowed'
            }`}
            title="Redo stroke"
          >
            <Redo2 className="w-3.5 h-3.5" />
            Redo
          </button>
          <button
            onClick={onClear}
            className="py-2 px-2.5 rounded-xl border border-rose-200 dark:border-rose-900/40 text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/30 text-xs font-semibold flex items-center justify-center gap-1 transition-all cursor-pointer"
            title="Clear entire canvas"
          >
            <Trash2 className="w-3.5 h-3.5" />
            Clear
          </button>
        </div>

        {/* Primary Save & Export */}
        <div className="grid grid-cols-2 gap-2 pt-1">
          <button
            onClick={onSave}
            className="py-2.5 px-3 rounded-xl bg-accent text-accent-foreground text-xs font-bold hover:brightness-105 active:scale-95 transition-all shadow-xs flex items-center justify-center gap-1.5 cursor-pointer"
          >
            <Save className="w-3.5 h-3.5" />
            Save Artwork
          </button>
          <button
            onClick={onExport}
            className="py-2.5 px-3 rounded-xl border border-border bg-surface hover:bg-surface-muted text-foreground text-xs font-bold transition-all shadow-xs flex items-center justify-center gap-1.5 cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            Export PNG
          </button>
        </div>
      </div>
    </div>
  );
};
