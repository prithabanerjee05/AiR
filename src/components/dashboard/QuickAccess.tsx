import React from 'react';
import { Clock, Calculator, Paintbrush, ArrowUpRight } from 'lucide-react';
import { Card } from '@/components/ui';
import { AppRoute } from '@/hooks/useRouter';

interface QuickAccessProps {
  onNavigate: (route: AppRoute) => void;
}

export const QuickAccess: React.FC<QuickAccessProps> = ({ onNavigate }) => {
  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-base font-bold text-foreground font-display">
            Your Workspace & Quick Access
          </h3>
          <p className="text-xs text-foreground-muted">
            Convenient entry points into recent spatial sessions and tools
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {/* Entry 1: Calculation History */}
        <Card
          variant="interactive"
          onClick={() => onNavigate('history')}
          className="p-4 flex items-center justify-between group bg-surface"
        >
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-accent-subtle text-accent flex items-center justify-center">
              <Calculator className="w-4 h-4" />
            </div>
            <div>
              <div className="text-xs font-bold text-foreground">
                Calculation History
              </div>
              <div className="text-[11px] text-foreground-subtle">
                Review solved proofs & formulas
              </div>
            </div>
          </div>
          <ArrowUpRight className="w-4 h-4 text-foreground-subtle group-hover:text-accent transition-colors" />
        </Card>

        {/* Entry 2: Saved Drawings */}
        <Card
          variant="interactive"
          onClick={() => onNavigate('drawing')}
          className="p-4 flex items-center justify-between group bg-surface"
        >
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-ice-cyan/15 text-ice-cyan flex items-center justify-center">
              <Paintbrush className="w-4 h-4" />
            </div>
            <div>
              <div className="text-xs font-bold text-foreground">
                Saved Air-Canvases
              </div>
              <div className="text-[11px] text-foreground-subtle">
                Resume gestures & vector sketches
              </div>
            </div>
          </div>
          <ArrowUpRight className="w-4 h-4 text-foreground-subtle group-hover:text-accent transition-colors" />
        </Card>

        {/* Entry 3: Recent Activity */}
        <Card
          variant="interactive"
          onClick={() => onNavigate('history')}
          className="p-4 flex items-center justify-between group bg-surface"
        >
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-accent-subtle text-accent flex items-center justify-center">
              <Clock className="w-4 h-4" />
            </div>
            <div>
              <div className="text-xs font-bold text-foreground">
                Recent Interactions
              </div>
              <div className="text-[11px] text-foreground-subtle">
                Session logs and gesture triggers
              </div>
            </div>
          </div>
          <ArrowUpRight className="w-4 h-4 text-foreground-subtle group-hover:text-accent transition-colors" />
        </Card>
      </div>
    </div>
  );
};
