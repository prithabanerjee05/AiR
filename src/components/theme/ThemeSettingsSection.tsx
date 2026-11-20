import React from 'react';
import { Check, Sparkles } from 'lucide-react';
import { useTheme } from '@/context/ThemeContext';
import { PASTEL_THEMES, PastelThemeId } from '@/types/themeTypes';

interface ThemeSettingsSectionProps {
  className?: string;
}

export const ThemeSettingsSection: React.FC<ThemeSettingsSectionProps> = ({
  className = '',
}) => {
  const { currentTheme, setTheme } = useTheme();

  return (
    <div className={`p-6 sm:p-8 rounded-3xl bg-surface border border-border/80 shadow-xs space-y-6 ${className}`}>
      <div className="space-y-1">
        <div className="flex items-center gap-2">
          <Sparkles className="w-4 h-4 text-accent" />
          <span className="text-xs font-mono font-bold uppercase tracking-wider text-accent">
            Workspace Personalization
          </span>
        </div>
        <h3 className="text-xl font-bold text-foreground font-display">
          Pastel Colour Theme
        </h3>
        <p className="text-xs sm:text-sm text-foreground-muted leading-relaxed">
          Select a pastel accent to personalize your buttons, badges, highlights, and navigation across all AiR modules.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3.5 pt-2">
        {PASTEL_THEMES.map((theme) => {
          const isSelected = currentTheme === theme.id;
          return (
            <button
              key={theme.id}
              onClick={() => setTheme(theme.id as PastelThemeId)}
              className={`p-4 rounded-2xl border text-left flex flex-col justify-between gap-4 transition-all cursor-pointer ${
                isSelected
                  ? 'border-accent bg-accent-subtle ring-2 ring-accent ring-offset-2 ring-offset-surface shadow-xs'
                  : 'border-border/80 bg-surface hover:border-accent/40 hover:bg-surface-muted'
              }`}
            >
              <div className="flex items-center justify-between">
                <span
                  className="w-8 h-8 rounded-xl shadow-xs flex items-center justify-center border border-black/5"
                  style={{ backgroundColor: theme.previewColor }}
                >
                  {isSelected && <Check className="w-4 h-4 text-white stroke-[3]" />}
                </span>
                {isSelected && (
                  <span className="text-[10px] font-mono font-bold text-accent uppercase">
                    Active
                  </span>
                )}
              </div>

              <div className="space-y-0.5">
                <span className="text-sm font-bold text-foreground block font-display">
                  {theme.name}
                </span>
                <span className="text-[11px] text-foreground-muted leading-tight block">
                  {theme.description}
                </span>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
};
