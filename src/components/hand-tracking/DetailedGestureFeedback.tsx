import React from 'react';
import { DetailedGestureResult } from '@/types/gestureTypes';
import { Zap, CheckCircle2 } from 'lucide-react';
import { Badge } from '@/components/ui';

interface DetailedGestureFeedbackProps {
  rightResult: DetailedGestureResult | null;
  leftResult: DetailedGestureResult | null;
  recentOperator?: string | null;
  recentNumber?: number | null;
  currentMode?: 'both-hands-number' | 'left-hand-operator' | 'idle';
  combinedFingerCount?: number | null;
  className?: string;
}

export const DetailedGestureFeedback: React.FC<DetailedGestureFeedbackProps> = ({
  rightResult,
  leftResult,
  recentOperator,
  recentNumber,
  currentMode = 'idle',
  className = '',
}) => {
  const renderFingerRow = (name: string, isExtended: boolean) => (
    <div key={name} className="flex items-center justify-between text-[11px] py-0.5">
      <span className="text-foreground-muted">{name}</span>
      <span
        className={`font-mono font-semibold px-1.5 py-0.2 rounded ${
          isExtended
            ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400'
            : 'bg-surface-muted text-foreground-muted'
        }`}
      >
        {isExtended ? 'Extended' : 'Folded'}
      </span>
    </div>
  );

  const isOperatorMode = currentMode === 'left-hand-operator' && leftResult && !rightResult;

  return (
    <div className={`space-y-3 ${className}`}>
      {/* Recent Commit Notification Pills */}
      <div className="flex flex-col gap-2">
        {recentNumber !== undefined && recentNumber !== null && (
          <div className="p-2.5 rounded-xl bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-between text-xs text-emerald-600 dark:text-emerald-400 font-semibold animate-pulse">
            <span className="flex items-center gap-1.5">
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" />
              Digit Entered:
            </span>
            <span className="font-mono text-base font-bold text-foreground">
              {recentNumber}
            </span>
          </div>
        )}

        {recentOperator && (
          <div className="p-2.5 rounded-xl bg-accent-subtle border border-accent/30 flex items-center justify-between text-xs text-accent font-semibold animate-pulse">
            <span className="flex items-center gap-1.5">
              <Zap className="w-3.5 h-3.5 fill-current" />
              Operator Confirmed:
            </span>
            <span className="font-mono text-base font-bold text-foreground">
              {recentOperator}
            </span>
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
        {/* Left Hand Card */}
        <div className="p-3.5 rounded-2xl bg-surface border border-border/80 shadow-xs space-y-2.5">
          <div className="flex items-center justify-between border-b border-border/60 pb-2">
            <span className="font-bold text-purple-600 dark:text-purple-400 flex items-center gap-1.5 font-mono">
              <span className="w-2 h-2 rounded-full bg-purple-500" />
              LEFT HAND
            </span>
            {leftResult ? (
              <Badge variant={leftResult.isStable ? 'success' : 'accent'}>
                {leftResult.isStable ? 'Stable' : 'Tracking...'}
              </Badge>
            ) : (
              <Badge variant="neutral">Not in frame</Badge>
            )}
          </div>

          {leftResult ? (
            <div className="space-y-1.5">
              <div className="space-y-0.5">
                {renderFingerRow('Thumb', leftResult.fingerStates.thumb)}
                {renderFingerRow('Index', leftResult.fingerStates.index)}
                {renderFingerRow('Middle', leftResult.fingerStates.middle)}
                {renderFingerRow('Ring', leftResult.fingerStates.ring)}
                {renderFingerRow('Little', leftResult.fingerStates.pinky)}
              </div>

              <div className="pt-2 border-t border-border/60 flex items-center justify-between text-xs">
                <span className="text-foreground-muted">
                  {isOperatorMode ? 'Operator Gesture:' : 'Left Hand Fingers:'}
                </span>
                <span className="font-mono font-bold text-purple-600 dark:text-purple-400 text-sm">
                  {isOperatorMode ? (
                    leftResult.fingerCount === 1 ? '+ (Addition)' :
                    leftResult.fingerCount === 2 ? '− (Subtraction)' :
                    leftResult.fingerCount === 3 ? '÷ (Division)' :
                    leftResult.fingerCount === 4 ? '× (Multiplication)' :
                    leftResult.fingerCount === 5 ? '= (Calculate)' : 'Neutral Fist'
                  ) : (
                    `${leftResult.fingerCount} finger${leftResult.fingerCount !== 1 ? 's' : ''}`
                  )}
                </span>
              </div>
            </div>
          ) : (
            <div className="py-6 text-center text-foreground-muted text-[11px] leading-relaxed">
              Present left hand. Alone = Operators (+, −, ÷, ×, =). Together with Right = Digits.
            </div>
          )}
        </div>

        {/* Right Hand Card */}
        <div className="p-3.5 rounded-2xl bg-surface border border-border/80 shadow-xs space-y-2.5">
          <div className="flex items-center justify-between border-b border-border/60 pb-2">
            <span className="font-bold text-sky-600 dark:text-sky-400 flex items-center gap-1.5 font-mono">
              <span className="w-2 h-2 rounded-full bg-sky-500" />
              RIGHT HAND
            </span>
            {rightResult ? (
              <Badge variant={rightResult.isStable ? 'success' : 'accent'}>
                {rightResult.isStable ? 'Stable' : 'Tracking...'}
              </Badge>
            ) : (
              <Badge variant="neutral">Not in frame</Badge>
            )}
          </div>

          {rightResult ? (
            <div className="space-y-1.5">
              <div className="space-y-0.5">
                {renderFingerRow('Thumb', rightResult.fingerStates.thumb)}
                {renderFingerRow('Index', rightResult.fingerStates.index)}
                {renderFingerRow('Middle', rightResult.fingerStates.middle)}
                {renderFingerRow('Ring', rightResult.fingerStates.ring)}
                {renderFingerRow('Little', rightResult.fingerStates.pinky)}
              </div>

              <div className="pt-2 border-t border-border/60 flex items-center justify-between text-xs">
                <span className="text-foreground-muted">Right Hand Fingers:</span>
                <span className="font-mono font-bold text-sky-600 dark:text-sky-400 text-sm">
                  {rightResult.fingerCount} finger{rightResult.fingerCount !== 1 ? 's' : ''}
                </span>
              </div>
            </div>
          ) : (
            <div className="py-6 text-center text-foreground-muted text-[11px] leading-relaxed">
              Present right hand alongside left hand to compose digits 0 to 9.
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
