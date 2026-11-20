import React from 'react';
import {
  Sparkles,
  ArrowLeft,
  GraduationCap,
  History,
  Settings,
  ShieldCheck,
} from 'lucide-react';
import { Button } from '@/components/ui';

interface CalculatorHeaderProps {
  onBackToDashboard: () => void;
  onOpenTutorials: () => void;
  onOpenHistory: () => void;
  onOpenSettings: () => void;
  historyCount?: number;
}

export const CalculatorHeader: React.FC<CalculatorHeaderProps> = ({
  onBackToDashboard,
  onOpenTutorials,
  onOpenHistory,
  onOpenSettings,
  historyCount = 0,
}) => {
  return (
    <header className="h-16 px-4 sm:px-6 lg:px-8 border-b border-border/80 bg-background/85 backdrop-blur-md sticky top-0 z-30 flex items-center justify-between">
      {/* Left: Branding & Back Navigation */}
      <div className="flex items-center gap-3 sm:gap-4">
        <Button
          variant="ghost"
          size="sm"
          onClick={onBackToDashboard}
          iconLeading={<ArrowLeft className="w-4 h-4" />}
          className="text-foreground-muted hover:text-foreground"
        >
          <span className="hidden sm:inline">Dashboard</span>
        </Button>

        <div className="h-5 w-[1px] bg-border" />

        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-accent flex items-center justify-center text-white shadow-xs">
            <Sparkles className="w-4 h-4" />
          </div>
          <div>
            <div className="flex items-baseline gap-2">
              <span className="text-base sm:text-lg font-bold tracking-tight text-foreground font-display">
                Mathematical Calculator
              </span>
              <span className="text-[10px] uppercase font-bold tracking-wider text-accent px-1.5 py-0.2 rounded bg-accent-subtle hidden md:inline">
                Spatial AI
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Right: Quick Action Controls */}
      <div className="flex items-center gap-2 sm:gap-3">
        {/* Tutorial Link */}
        <Button
          variant="secondary"
          size="sm"
          onClick={onOpenTutorials}
          iconLeading={<GraduationCap className="w-4 h-4 text-accent" />}
          className="hidden md:inline-flex"
        >
          Tutorial Guide
        </Button>

        {/* History Access Button */}
        <Button
          variant="outline"
          size="sm"
          onClick={onOpenHistory}
          iconLeading={<History className="w-4 h-4 text-foreground-muted" />}
          className="relative"
        >
          <span>History</span>
          {historyCount > 0 && (
            <span className="ml-1.5 px-1.5 py-0.2 text-[10px] font-bold rounded-full bg-accent text-white">
              {historyCount}
            </span>
          )}
        </Button>

        {/* Settings Button */}
        <Button
          variant="ghost"
          size="sm"
          onClick={onOpenSettings}
          iconLeading={<Settings className="w-4 h-4 text-foreground-muted" />}
          className="p-2 sm:px-3"
          aria-label="Calculator Settings"
        >
          <span className="hidden sm:inline">Settings</span>
        </Button>

        {/* Client-Side Safety Badge */}
        <div className="hidden lg:flex items-center gap-1.5 pl-2 border-l border-border text-xs text-foreground-subtle">
          <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
          <span>Local Engine</span>
        </div>
      </div>
    </header>
  );
};
