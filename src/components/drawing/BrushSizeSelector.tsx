import React from 'react';

const BRUSH_SIZES = [
  { size: 2, label: 'Fine' },
  { size: 5, label: 'Standard' },
  { size: 10, label: 'Bold' },
  { size: 18, label: 'Broad' },
  { size: 30, label: 'Marker' },
];

interface BrushSizeSelectorProps {
  brushSize: number;
  onSelectSize: (size: number) => void;
  currentColor: string;
  className?: string;
}

export const BrushSizeSelector: React.FC<BrushSizeSelectorProps> = ({
  brushSize,
  onSelectSize,
  currentColor,
  className = '',
}) => {
  return (
    <div className={`space-y-2.5 ${className}`}>
      <div className="flex items-center justify-between">
        <span className="text-[11px] font-mono font-bold uppercase tracking-wider text-foreground-muted">
          Stroke Weight
        </span>
        <span className="text-[11px] font-mono font-bold text-accent">
          {brushSize}px
        </span>
      </div>

      <div className="flex items-center justify-between gap-1 p-1 rounded-xl bg-surface-muted border border-border/60">
        {BRUSH_SIZES.map((b) => {
          const isSelected = brushSize === b.size;
          return (
            <button
              key={b.size}
              onClick={() => onSelectSize(b.size)}
              className={`flex-1 py-1.5 px-2 rounded-lg flex flex-col items-center gap-1.5 transition-all cursor-pointer ${
                isSelected
                  ? 'bg-surface text-accent shadow-xs border border-border/80 font-bold'
                  : 'text-foreground-muted hover:text-foreground'
              }`}
              title={`${b.label} (${b.size}px)`}
            >
              {/* Stroke Preview Dot */}
              <div className="h-6 flex items-center justify-center">
                <span
                  className="rounded-full transition-all"
                  style={{
                    width: `${Math.min(20, Math.max(3, b.size))}px`,
                    height: `${Math.min(20, Math.max(3, b.size))}px`,
                    backgroundColor: currentColor === '#ffffff' ? '#94a3b8' : currentColor,
                  }}
                />
              </div>
              <span className="text-[9px] font-mono">{b.size}</span>
            </button>
          );
        })}
      </div>

      {/* Slider for smooth arbitrary size */}
      <div className="pt-1">
        <input
          type="range"
          min="1"
          max="50"
          value={brushSize}
          onChange={(e) => onSelectSize(Number(e.target.value))}
          className="w-full accent-accent h-1.5 bg-border rounded-lg appearance-none cursor-pointer"
        />
      </div>
    </div>
  );
};
