import React from 'react';
import { Hand, Check, Sparkles } from 'lucide-react';
import { Card } from '@/components/ui';

export const GestureGuide: React.FC = () => {
  const leftHandOperators = [
    { fingers: '1 Finger', symbol: '+', name: 'Addition' },
    { fingers: '2 Fingers', symbol: '−', name: 'Subtraction' },
    { fingers: '3 Fingers', symbol: '÷', name: 'Division' },
    { fingers: '4 Fingers', symbol: '×', name: 'Multiplication' },
    { fingers: '5 Fingers (Open Palm)', symbol: '=', name: 'Calculate / Commit' },
  ];

  return (
    <Card variant="glass" className="p-6 bg-surface space-y-5">
      <div className="flex items-center justify-between border-b border-border/70 pb-3">
        <div className="flex items-center gap-2 text-foreground font-display font-bold text-sm">
          <Hand className="w-4 h-4 text-accent" />
          <span>Interactive Gesture Input Protocol</span>
        </div>
        <span className="text-[10px] font-semibold text-accent uppercase px-2 py-0.5 rounded-full bg-accent/10">
          Dual Mode Protocol
        </span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {/* Number Input: Both Hands */}
        <div className="p-4 rounded-2xl bg-background-secondary/70 border border-sky-500/20 space-y-3 flex flex-col justify-between">
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-foreground font-display uppercase tracking-wider flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-sky-500" />
                NUMBERS (Both Hands)
              </span>
              <span className="text-[10px] text-sky-600 dark:text-sky-400 font-bold font-mono">Digits 0–9</span>
            </div>
            <p className="text-xs text-foreground-muted leading-relaxed">
              Show <strong>BOTH hands</strong> together. The calculator counts the combined extended fingers across both hands into a single digit:
            </p>
            <ul className="text-[11px] text-foreground-subtle space-y-1 list-disc list-inside">
              <li>Both fists closed = <strong>0</strong></li>
              <li>Total fingers = <strong>1 to 9</strong> (e.g. 5 on left + 2 on right = <strong>7</strong>)</li>
              <li>Multi-digit entry: change finger count while keeping hands visible (e.g. 7 → 6 → 2 = <strong>762</strong>)</li>
              <li>Repeated digits: briefly close both fists, then show the same count again (e.g. 7 → fists → 7 = <strong>77</strong>)</li>
            </ul>
          </div>

          <div className="p-3 rounded-xl bg-surface border border-sky-500/20 space-y-1 text-[11px] text-foreground-subtle">
            <div className="flex items-center gap-1.5 font-medium text-sky-700 dark:text-sky-300">
              <Check className="w-3.5 h-3.5 text-sky-600" />
              Automatic Debounce & Release
            </div>
            <p className="text-[10px] leading-relaxed">
              Hold steadily for ~0.4s to commit the digit. Changing to a different finger count automatically appends the next digit without needing to drop your hands.
            </p>
          </div>
        </div>

        {/* Operator Input: Left Hand Only */}
        <div className="p-4 rounded-2xl bg-background-secondary/70 border border-violet-500/20 space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-foreground font-display uppercase tracking-wider flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-violet-500" />
              OPERATORS (Left Hand Only)
            </span>
            <span className="text-[10px] text-violet-600 dark:text-violet-400 font-semibold font-mono">+ − ÷ × =</span>
          </div>
          <p className="text-xs text-foreground-muted leading-relaxed">
            Lower your right hand so <strong>ONLY your LEFT HAND</strong> is visible:
          </p>
          <div className="space-y-1.5">
            {leftHandOperators.map((item) => (
              <div
                key={item.symbol}
                className="flex items-center justify-between text-xs py-1 px-2 rounded-lg bg-surface/70 border border-border/40"
              >
                <span className="text-foreground-muted">{item.fingers}</span>
                <div className="flex items-center gap-2">
                  <span className="text-foreground-subtle text-[11px]">{item.name}</span>
                  <span className="w-6 h-6 rounded-md bg-accent text-white font-mono font-bold flex items-center justify-center text-xs">
                    {item.symbol}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Example Walkthrough */}
      <div className="p-3.5 rounded-xl bg-accent-subtle/70 border border-accent/20 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 text-xs text-accent">
        <div className="flex items-center gap-2">
          <Sparkles className="w-4 h-4 shrink-0 text-accent" />
          <span className="font-semibold">Example Walkthrough:</span>
        </div>
        <div className="font-mono text-[11px] text-foreground">
          Both hands (7 → 6 → 2) = <strong>762</strong> → Left hand only (1 finger) = <strong>+</strong> → Both hands (5 → 4) = <strong>54</strong> → Left hand (5 fingers) = <strong>816</strong>
        </div>
      </div>
    </Card>
  );
};
