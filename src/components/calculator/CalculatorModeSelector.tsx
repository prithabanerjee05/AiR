import React from 'react';
import { Hand, Mic, Layers, Edit3 } from 'lucide-react';
import { CalculatorMode } from '@/types/calculatorTypes';
import { cn } from '@/lib/utils';

interface CalculatorModeSelectorProps {
  currentMode: CalculatorMode;
  onSelectMode: (mode: CalculatorMode) => void;
}

interface ModeTab {
  id: CalculatorMode;
  title: string;
  subtitle: string;
  icon: React.ReactNode;
  badge?: string;
}

export const CalculatorModeSelector: React.FC<CalculatorModeSelectorProps> = ({
  currentMode,
  onSelectMode,
}) => {
  const modes: ModeTab[] = [
    {
      id: 'finger',
      title: 'Finger Count',
      subtitle: 'Two-handed numbers & operators',
      icon: <Hand className="w-4 h-4" />,
    },
    {
      id: 'voice',
      title: 'Voice Mode',
      subtitle: 'Natural language speech input',
      icon: <Mic className="w-4 h-4" />,
    },
    {
      id: 'combined',
      title: 'Combined Mode',
      subtitle: 'Synchronized voice & gestures',
      icon: <Layers className="w-4 h-4" />,
      badge: 'Hybrid',
    },
    {
      id: 'airwrite',
      title: 'AirWrite Mode',
      subtitle: 'Index-finger free-space handwriting',
      icon: <Edit3 className="w-4 h-4" />,
      badge: 'Signature',
    },
  ];

  return (
    <div className="w-full bg-background-secondary/80 p-1.5 rounded-2xl border border-border/80">
      <div className="grid grid-cols-2 md:grid-cols-4 gap-1.5">
        {modes.map((mode) => {
          const isActive = currentMode === mode.id;
          return (
            <button
              key={mode.id}
              onClick={() => onSelectMode(mode.id)}
              className={cn(
                'flex items-center gap-3 p-3 rounded-xl transition-all duration-200 text-left select-none relative',
                isActive
                  ? 'bg-surface text-foreground shadow-xs border border-border/80 ring-1 ring-accent/30'
                  : 'text-foreground-muted hover:text-foreground hover:bg-surface/50 border border-transparent'
              )}
            >
              {/* Icon Container */}
              <div
                className={cn(
                  'w-9 h-9 rounded-lg flex items-center justify-center shrink-0 transition-colors',
                  isActive
                    ? 'bg-accent text-white shadow-xs'
                    : 'bg-background-secondary text-foreground-muted'
                )}
              >
                {mode.icon}
              </div>

              {/* Text Meta */}
              <div className="min-w-0 flex-1">
                <div className="flex items-center justify-between gap-1">
                  <span
                    className={cn(
                      'text-xs font-bold tracking-tight truncate',
                      isActive ? 'text-foreground' : 'text-foreground-muted'
                    )}
                  >
                    {mode.title}
                  </span>
                  {mode.badge && (
                    <span
                      className={cn(
                        'text-[9px] uppercase font-bold px-1.5 py-0.2 rounded',
                        isActive
                          ? 'bg-accent/15 text-accent'
                          : 'bg-border text-foreground-subtle'
                      )}
                    >
                      {mode.badge}
                    </span>
                  )}
                </div>
                <p className="text-[10px] text-foreground-subtle truncate mt-0.5">
                  {mode.subtitle}
                </p>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
};
