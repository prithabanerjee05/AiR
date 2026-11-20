import React, { useState, useCallback } from 'react';
import { CameraPreview } from './CameraPreview';
import { GestureGuide } from './GestureGuide';
import { GestureModeIndicator } from './GestureModeIndicator';
import { Hand, Users } from 'lucide-react';
import { DetectedHand } from '@/types/handTrackingTypes';
import { useGestureRecognition } from '@/hooks/useGestureRecognition';
import { DetailedGestureFeedback } from '@/components/hand-tracking';
import { CalculatorDiagnostics } from './CalculatorDiagnostics';

interface FingerCountWorkspaceProps {
  expression: string;
  result: string | null;
  error: string | null;
  onAppendOperator: (op: string) => void;
  onAppendNumber: (num: string) => void;
  onCalculate: () => void;
}

export const FingerCountWorkspace: React.FC<FingerCountWorkspaceProps> = ({
  expression,
  result,
  error,
  onAppendOperator,
  onAppendNumber,
  onCalculate,
}) => {
  const [activeManualDigit, setActiveManualDigit] = useState<number | null>(null);
  const [activeLeftOp, setActiveLeftOp] = useState<string | null>(null);
  const [activeDetectedHands, setActiveDetectedHands] = useState<DetectedHand[]>([]);

  // Robust gesture recognition engine with two-hand numeric and left-hand operator protocol
  const {
    rightHandResult,
    leftHandResult,
    recentCommit,
    recentNumberCommit,
    currentMode,
    combinedFingerCount,
    processHands,
  } = useGestureRecognition({
    onNumberCommitted: (num) => {
      onAppendNumber(num.toString());
    },
    onOperatorCommitted: (op) => {
      onAppendOperator(op);
    },
    onCalculateTriggered: () => {
      onCalculate();
    },
  });

  const handleSimulateDigit = (digit: number) => {
    setActiveManualDigit(digit);
    onAppendNumber(digit.toString());
  };

  const handleSimulateOp = (op: string) => {
    setActiveLeftOp(op);
    if (op === '=') {
      onCalculate();
    } else {
      onAppendOperator(op);
    }
  };

  // Connect live neural hand detection pipeline to gesture input engine
  const handleHandsDetected = useCallback(
    (hands: DetectedHand[]) => {
      setActiveDetectedHands(hands);
      processHands(hands);

      const left = hands.find((h) => h.handedness === 'Left');
      const right = hands.find((h) => h.handedness === 'Right');

      if (left && !right) {
        const opMap: Record<number, string> = {
          1: '+',
          2: '−',
          3: '÷',
          4: '×',
          5: '=',
        };
        const op = opMap[left.fingerCount] || null;
        setActiveLeftOp(op);
      } else {
        setActiveLeftOp(null);
      }
    },
    [processHands]
  );

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: Camera Preview Stream Placeholder with Live Hand Indicator */}
        <div className="lg:col-span-5 space-y-4">
          <CameraPreview
            label="Dual-Hand Camera Tracker"
            trackingStatus="Two-Hand Numeric & Left-Hand Operator Active"
            enableHandTracking={true}
            onHandsDetected={handleHandsDetected}
          >
            {/* Interactive Hand Simulator Sandbox to test prototype UI */}
            <div className="space-y-3 pt-2">
              <div className="text-[10px] font-bold uppercase tracking-wider text-foreground-subtle text-center font-display">
                Manual Override Sandbox (Test Touch/Click)
              </div>
              <div className="space-y-2 text-xs">
                {/* Digits 0 to 9 override */}
                <div className="p-2.5 rounded-xl bg-surface border border-border space-y-1.5">
                  <span className="text-[10px] font-bold text-foreground font-display flex items-center justify-between">
                    <span className="flex items-center gap-1 text-emerald-600">
                      <Users className="w-3 h-3" />
                      Two-Hand Digits (0 to 9)
                    </span>
                    <span className="text-[10px] text-foreground-muted font-mono">Both Hands</span>
                  </span>
                  <div className="grid grid-cols-10 gap-1">
                    {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((n) => (
                      <button
                        key={n}
                        onClick={() => handleSimulateDigit(n)}
                        className={`py-1 rounded font-mono font-bold text-xs transition-colors cursor-pointer ${
                          activeManualDigit === n
                            ? 'bg-emerald-600 text-white'
                            : 'bg-background-secondary hover:bg-emerald-500/10 text-foreground'
                        }`}
                      >
                        {n}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Left hand operators */}
                <div className="p-2.5 rounded-xl bg-surface border border-border space-y-1.5">
                  <span className="text-[10px] font-bold text-foreground font-display flex items-center justify-between">
                    <span className="flex items-center gap-1 text-accent">
                      <Hand className="w-3 h-3" />
                      Left-Hand Operators
                    </span>
                    <span className="text-[10px] text-foreground-muted font-mono">Left Only</span>
                  </span>
                  <div className="grid grid-cols-5 gap-1">
                    {['+', '−', '÷', '×', '='].map((op) => (
                      <button
                        key={op}
                        onClick={() => handleSimulateOp(op)}
                        className={`py-1 rounded font-mono font-bold text-xs transition-colors cursor-pointer ${
                          activeLeftOp === op
                            ? 'bg-accent text-white'
                            : 'bg-background-secondary hover:bg-accent/10 text-foreground'
                        }`}
                      >
                        {op}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </CameraPreview>

          {/* Dynamic Gesture Mode Indicator with Soft Color Coding and Stabilization */}
          <GestureModeIndicator
            detectedHands={activeDetectedHands}
            combinedCount={combinedFingerCount}
          />

          {/* Real-time Detailed Finger State and Gesture Confirmation Display */}
          <DetailedGestureFeedback
            rightResult={rightHandResult}
            leftResult={leftHandResult}
            recentOperator={recentCommit?.operator}
            recentNumber={recentNumberCommit?.number}
            currentMode={currentMode}
            combinedFingerCount={combinedFingerCount}
          />
        </div>

        {/* Right: Full Protocol Gesture Guide */}
        <div className="lg:col-span-7">
          <GestureGuide />
        </div>
      </div>

      {/* Diagnostics HUD Panel */}
      <CalculatorDiagnostics
        expression={expression}
        result={result}
        error={error}
        rightResult={rightHandResult}
        leftResult={leftHandResult}
        lastNumberEvent={recentNumberCommit}
        lastOperatorEvent={recentCommit}
        currentMode={currentMode}
        combinedFingerCount={combinedFingerCount}
      />
    </div>
  );
};
