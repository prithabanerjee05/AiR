import React from 'react';
import { motion } from 'framer-motion';
import { Check } from 'lucide-react';

export const CURATED_PALETTE = [
  { name: 'Black', hex: '#000000' },
  { name: 'Navy', hex: '#0b192c' },
  { name: 'Electric Blue', hex: '#00b4d8' },
  { name: 'Sky Blue', hex: '#38bdf8' },
  { name: 'Purple', hex: '#8b5cf6' },
  { name: 'Pink', hex: '#ec4899' },
  { name: 'Red', hex: '#ef4444' },
  { name: 'Green', hex: '#10b981' },
  { name: 'Yellow', hex: '#f59e0b' },
  { name: 'White', hex: '#ffffff', border: true },
];

interface ColorPickerProps {
  selectedColor: string;
  onSelectColor: (hex: string) => void;
  className?: string;
}

export const ColorPicker: React.FC<ColorPickerProps> = ({
  selectedColor,
  onSelectColor,
  className = '',
}) => {
  return (
    <div className={`space-y-2 ${className}`}>
      <div className="flex items-center justify-between">
        <span className="text-[11px] font-mono font-bold uppercase tracking-wider text-foreground-muted">
          Palette
        </span>
        <div className="flex items-center gap-1.5">
          <span
            className="w-3.5 h-3.5 rounded-full border border-border/80 shadow-xs"
            style={{ backgroundColor: selectedColor }}
          />
          <span className="text-[11px] font-mono text-foreground font-semibold">
            {selectedColor.toUpperCase()}
          </span>
        </div>
      </div>

      <div className="grid grid-cols-5 gap-1.5 sm:gap-2">
        {CURATED_PALETTE.map((c) => {
          const isSelected = selectedColor.toLowerCase() === c.hex.toLowerCase();
          return (
            <motion.button
              key={c.name}
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => onSelectColor(c.hex)}
              className={`relative w-8 h-8 rounded-xl flex items-center justify-center transition-all cursor-pointer shadow-xs ${
                c.border ? 'border border-border' : ''
              } ${
                isSelected
                  ? 'ring-2 ring-accent ring-offset-2 ring-offset-surface scale-105'
                  : 'hover:opacity-90'
              }`}
              style={{ backgroundColor: c.hex }}
              title={c.name}
            >
              {isSelected && (
                <Check
                  className={`w-3.5 h-3.5 stroke-[3] ${
                    c.hex === '#ffffff' || c.hex === '#f59e0b' || c.hex === '#38bdf8'
                      ? 'text-slate-900'
                      : 'text-white'
                  }`}
                />
              )}
            </motion.button>
          );
        })}
      </div>

      {/* Optional Custom Hex Picker */}
      <div className="pt-1.5 flex items-center gap-2">
        <label className="relative flex items-center gap-2 text-[11px] text-foreground-muted hover:text-foreground cursor-pointer font-medium">
          <input
            type="color"
            value={selectedColor}
            onChange={(e) => onSelectColor(e.target.value)}
            className="w-6 h-6 rounded-lg cursor-pointer border border-border p-0 bg-transparent"
          />
          <span>Custom colour</span>
        </label>
      </div>
    </div>
  );
};
