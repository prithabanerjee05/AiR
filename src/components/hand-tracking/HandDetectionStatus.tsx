import React from 'react';
import { HandTrackingStatus, DetectedHand } from '@/types/handTrackingTypes';
import { Hand, CheckCircle2, AlertCircle, Loader2 } from 'lucide-react';
import { Badge } from '@/components/ui';

interface HandDetectionStatusProps {
  status: HandTrackingStatus;
  detectedHands: DetectedHand[];
  className?: string;
}

export const HandDetectionStatus: React.FC<HandDetectionStatusProps> = ({
  status,
  detectedHands,
  className = '',
}) => {
  const rightHand = detectedHands.find((h) => h.handedness === 'Right');
  const leftHand = detectedHands.find((h) => h.handedness === 'Left');

  return (
    <div
      className={`p-3.5 rounded-2xl bg-surface border border-border/80 shadow-xs space-y-3 ${className}`}
    >
      {/* Top Status Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Hand className="w-4 h-4 text-accent" />
          <span className="text-xs font-mono font-bold uppercase tracking-wider text-foreground">
            Neural Hand Tracking
          </span>
        </div>

        {status === 'both-hands' ? (
          <Badge variant="success">
            <CheckCircle2 className="w-3 h-3 mr-1" />
            Both Hands Ready
          </Badge>
        ) : status === 'right-only' || status === 'left-only' ? (
          <Badge variant="accent">
            <span className="w-1.5 h-1.5 rounded-full bg-accent animate-pulse mr-1" />
            1 Hand Active
          </Badge>
        ) : status === 'initializing' ? (
          <Badge variant="accent">
            <Loader2 className="w-3 h-3 animate-spin mr-1" />
            Loading AI Model...
          </Badge>
        ) : (
          <Badge variant="neutral">
            <AlertCircle className="w-3 h-3 mr-1" />
            No Hands Detected
          </Badge>
        )}
      </div>

      {/* Bi-Manual Input Readiness Indicators */}
      <div className="grid grid-cols-2 gap-2 text-xs">
        {/* Right Hand: Numbers */}
        <div
          className={`p-2.5 rounded-xl border transition-all ${
            rightHand
              ? 'bg-sky-50/50 dark:bg-sky-950/20 border-sky-300 dark:border-sky-800 text-foreground'
              : 'bg-surface-muted border-border/60 text-foreground-muted'
          }`}
        >
          <div className="flex items-center justify-between text-[11px] font-bold">
            <span className="flex items-center gap-1">
              <span
                className={`w-2 h-2 rounded-full ${
                  rightHand ? 'bg-sky-500 animate-pulse' : 'bg-slate-300'
                }`}
              />
              Right Hand
            </span>
            <span className="font-mono text-[10px] text-sky-600 dark:text-sky-400">
              Numeric Co-Pilot
            </span>
          </div>
          <div className="mt-1 text-[10px] text-foreground-muted">
            {rightHand ? (
              <span className="text-sky-700 dark:text-sky-300 font-medium">
                ✓ Ready ({rightHand.fingerCount} finger{rightHand.fingerCount !== 1 ? 's' : ''})
              </span>
            ) : (
              'Present with left for digits'
            )}
          </div>
        </div>

        {/* Left Hand: Operators */}
        <div
          className={`p-2.5 rounded-xl border transition-all ${
            leftHand
              ? 'bg-purple-50/50 dark:bg-purple-950/20 border-purple-300 dark:border-purple-800 text-foreground'
              : 'bg-surface-muted border-border/60 text-foreground-muted'
          }`}
        >
          <div className="flex items-center justify-between text-[11px] font-bold">
            <span className="flex items-center gap-1">
              <span
                className={`w-2 h-2 rounded-full ${
                  leftHand ? 'bg-purple-500 animate-pulse' : 'bg-slate-300'
                }`}
              />
              Left Hand
            </span>
            <span className="font-mono text-[10px] text-purple-600 dark:text-purple-400">
              Operators
            </span>
          </div>
          <div className="mt-1 text-[10px] text-foreground-muted">
            {leftHand ? (
              <span className="text-purple-700 dark:text-purple-300 font-medium">
                ✓ Ready ({leftHand.fingerCount} finger{leftHand.fingerCount !== 1 ? 's' : ''})
              </span>
            ) : (
              'Raise hand for +, −, ÷, ×, ='
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
