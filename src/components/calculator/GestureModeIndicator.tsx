import React, { useState, useEffect, useRef } from 'react';
import { Hash, Plus, Hand, Users } from 'lucide-react';
import { DetectedHand } from '@/types/handTrackingTypes';

export type GestureModeState =
  | 'numbers'
  | 'operators'
  | 'waiting-both'
  | 'waiting-hands';

interface GestureModeIndicatorProps {
  detectedHands: DetectedHand[];
  isCameraActive?: boolean;
  className?: string;
  combinedCount?: number | null;
}

export const GestureModeIndicator: React.FC<GestureModeIndicatorProps> = ({
  detectedHands,
  isCameraActive = true,
  className = '',
  combinedCount = null,
}) => {
  // Determine raw detected state from hand presence
  const hasLeft = detectedHands.some((h) => h.handedness === 'Left');
  const hasRight = detectedHands.some((h) => h.handedness === 'Right');

  let rawTargetMode: GestureModeState;
  if (!isCameraActive || (!hasLeft && !hasRight)) {
    rawTargetMode = 'waiting-hands';
  } else if (hasLeft && hasRight) {
    rawTargetMode = 'numbers';
  } else if (hasLeft && !hasRight) {
    rawTargetMode = 'operators';
  } else {
    // Only right hand detected
    rawTargetMode = 'waiting-both';
  }

  // Stabilize mode to prevent flicker during brief landmark jitter
  const [activeMode, setActiveMode] = useState<GestureModeState>(rawTargetMode);
  const pendingTargetRef = useRef<GestureModeState>(rawTargetMode);
  const timerRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    pendingTargetRef.current = rawTargetMode;

    if (rawTargetMode === activeMode) {
      if (timerRef.current) {
        clearTimeout(timerRef.current);
        timerRef.current = null;
      }
      return;
    }

    // Small stabilization delay (120ms) to filter momentary 1-frame dropouts
    if (timerRef.current) {
      clearTimeout(timerRef.current);
    }

    timerRef.current = setTimeout(() => {
      setActiveMode(pendingTargetRef.current);
      timerRef.current = null;
    }, 120);

    return () => {
      if (timerRef.current) {
        clearTimeout(timerRef.current);
      }
    };
  }, [rawTargetMode, activeMode]);

  // Mode configuration definitions
  const modeConfig = {
    numbers: {
      title: 'NUMBERS',
      subtitle: 'Two-hand numeric input',
      icon: Hash,
      badge: combinedCount !== null && combinedCount !== undefined ? `Count: ${combinedCount}` : 'Both Hands',
      // Sky blue accent styling
      containerClass:
        'bg-sky-500/10 dark:bg-sky-950/30 border-sky-400/40 dark:border-sky-500/40 text-sky-900 dark:text-sky-100 shadow-[0_0_15px_rgba(56,189,248,0.12)]',
      iconContainerClass: 'bg-sky-500/20 text-sky-600 dark:text-sky-400 border border-sky-400/30',
      titleClass: 'text-sky-700 dark:text-sky-300 font-bold',
      subtitleClass: 'text-sky-600/80 dark:text-sky-400/80',
      badgeClass: 'bg-sky-500/20 text-sky-700 dark:text-sky-300 border border-sky-500/30',
      dotClass: 'bg-sky-500 animate-pulse',
    },
    operators: {
      title: 'OPERATORS',
      subtitle: 'Left-hand operator input',
      icon: Plus,
      badge: 'Left Hand Only',
      // Soft violet / purple accent styling
      containerClass:
        'bg-violet-500/10 dark:bg-violet-950/30 border-violet-400/40 dark:border-violet-500/40 text-violet-900 dark:text-violet-100 shadow-[0_0_15px_rgba(167,139,250,0.12)]',
      iconContainerClass: 'bg-violet-500/20 text-violet-600 dark:text-violet-400 border border-violet-400/30',
      titleClass: 'text-violet-700 dark:text-violet-300 font-bold',
      subtitleClass: 'text-violet-600/80 dark:text-violet-400/80',
      badgeClass: 'bg-violet-500/20 text-violet-700 dark:text-violet-300 border border-violet-500/30',
      dotClass: 'bg-violet-500 animate-pulse',
    },
    'waiting-both': {
      title: 'WAITING FOR BOTH HANDS',
      subtitle: 'Raise left hand too for digits (or withdraw right for operators)',
      icon: Users,
      badge: 'Right Hand Only',
      // Neutral amber/slate styling
      containerClass:
        'bg-surface-muted/80 border-border/70 text-foreground-muted',
      iconContainerClass: 'bg-surface-muted text-foreground-muted border border-border/60',
      titleClass: 'text-foreground font-semibold',
      subtitleClass: 'text-foreground-muted',
      badgeClass: 'bg-surface text-foreground-muted border border-border/60',
      dotClass: 'bg-amber-400/80',
    },
    'waiting-hands': {
      title: 'WAITING FOR HANDS',
      subtitle: 'Present both hands for digits, or left hand for operators',
      icon: Hand,
      badge: 'Standby',
      // Clean neutral styling
      containerClass:
        'bg-surface-muted/60 border-border/60 text-foreground-muted',
      iconContainerClass: 'bg-surface-muted text-foreground-muted border border-border/40',
      titleClass: 'text-foreground font-medium',
      subtitleClass: 'text-foreground-muted',
      badgeClass: 'bg-surface text-foreground-muted border border-border/40',
      dotClass: 'bg-slate-400 dark:bg-slate-500',
    },
  }[activeMode];

  const IconComponent = modeConfig.icon;

  return (
    <div
      className={`p-3 rounded-2xl border transition-all duration-200 ease-out flex items-center justify-between gap-3 ${modeConfig.containerClass} ${className}`}
    >
      <div className="flex items-center gap-2.5 min-w-0">
        <div
          className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 transition-colors ${modeConfig.iconContainerClass}`}
        >
          <IconComponent className="w-4 h-4" />
        </div>
        <div className="min-w-0">
          <div className="flex items-center gap-1.5">
            <span className={`w-2 h-2 rounded-full shrink-0 ${modeConfig.dotClass}`} />
            <span className={`text-xs font-mono font-bold tracking-wider uppercase truncate ${modeConfig.titleClass}`}>
              {modeConfig.title}
            </span>
          </div>
          <p className={`text-[11px] truncate leading-tight mt-0.5 ${modeConfig.subtitleClass}`}>
            {modeConfig.subtitle}
          </p>
        </div>
      </div>

      <div className="shrink-0">
        <span
          className={`text-[10px] font-mono font-bold px-2.5 py-1 rounded-full uppercase tracking-wider ${modeConfig.badgeClass}`}
        >
          {modeConfig.badge}
        </span>
      </div>
    </div>
  );
};
