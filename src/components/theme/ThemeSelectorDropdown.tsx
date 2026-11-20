import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Palette, Check } from 'lucide-react';
import { useTheme } from '@/context/ThemeContext';
import { PASTEL_THEMES, PastelThemeId } from '@/types/themeTypes';

interface ThemeSelectorDropdownProps {
  className?: string;
  align?: 'left' | 'right';
}

export const ThemeSelectorDropdown: React.FC<ThemeSelectorDropdownProps> = ({
  className = '',
  align = 'right',
}) => {
  const { currentTheme, setTheme } = useTheme();
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement | null>(null);

  // Close on outside click
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };
    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isOpen]);

  return (
    <div className={`relative ${className}`} ref={dropdownRef}>
      {/* Palette Icon Trigger Button */}
      <button
        onClick={() => setIsOpen((prev) => !prev)}
        className="p-2 rounded-xl border border-border text-foreground-muted hover:text-foreground hover:bg-surface-muted transition-colors cursor-pointer flex items-center justify-center relative shadow-xs"
        aria-label="Customize pastel theme"
        title="Personalize Color Theme"
      >
        <Palette className="w-4 h-4 text-accent" />
        {/* Tiny theme indicator dot */}
        <span
          className="absolute -top-1 -right-1 w-2.5 h-2.5 rounded-full border-2 border-surface"
          style={{
            backgroundColor:
              PASTEL_THEMES.find((t) => t.id === currentTheme)?.previewColor || '#0070f3',
          }}
        />
      </button>

      {/* Dropdown Menu */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 6 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 6 }}
            transition={{ duration: 0.16 }}
            className={`absolute top-full mt-2 w-56 p-3 rounded-2xl bg-surface border border-border shadow-xl z-50 space-y-2.5 ${
              align === 'right' ? 'right-0' : 'left-0'
            }`}
          >
            <div className="flex items-center justify-between pb-2 border-b border-border/60">
              <span className="text-[11px] font-mono font-bold uppercase tracking-wider text-foreground-muted">
                Pastel Theme
              </span>
              <span className="text-[10px] text-accent font-semibold">Instant Preview</span>
            </div>

            <div className="space-y-1">
              {PASTEL_THEMES.map((theme) => {
                const isSelected = currentTheme === theme.id;
                return (
                  <button
                    key={theme.id}
                    onClick={() => {
                      setTheme(theme.id as PastelThemeId);
                      setIsOpen(false);
                    }}
                    className={`w-full flex items-center justify-between px-2.5 py-1.5 rounded-xl text-xs font-medium transition-all cursor-pointer ${
                      isSelected
                        ? 'bg-accent-subtle text-foreground font-bold'
                        : 'text-foreground-muted hover:text-foreground hover:bg-surface-muted'
                    }`}
                  >
                    <div className="flex items-center gap-2.5">
                      {/* Swatch Circle */}
                      <span
                        className="w-4 h-4 rounded-full border border-black/10 shadow-xs flex items-center justify-center shrink-0"
                        style={{ backgroundColor: theme.previewColor }}
                      />
                      <span>{theme.name}</span>
                    </div>

                    {isSelected && <Check className="w-3.5 h-3.5 text-accent stroke-[3]" />}
                  </button>
                );
              })}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
