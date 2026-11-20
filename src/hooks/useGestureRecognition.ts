import { useState, useRef, useCallback } from 'react';
import { DetectedHand } from '@/types/handTrackingTypes';
import {
  DetailedGestureResult,
  RecognizedOperatorEvent,
  RecognizedNumberEvent,
} from '@/types/gestureTypes';
import { classifyFingerStates } from '@/lib/fingerStateClassifier';
import { GestureStabilizer } from '@/lib/gestureSmoothing';
import { TwoHandGestureStabilizer } from '@/lib/twoHandGestureStabilizer';

interface UseGestureRecognitionProps {
  onNumberCommitted?: (num: number) => void;
  onOperatorCommitted?: (op: string) => void;
  onCalculateTriggered?: () => void;
}

export function useGestureRecognition({
  onNumberCommitted,
  onOperatorCommitted,
  onCalculateTriggered,
}: UseGestureRecognitionProps = {}) {
  const [rightHandResult, setRightHandResult] = useState<DetailedGestureResult | null>(null);
  const [leftHandResult, setLeftHandResult] = useState<DetailedGestureResult | null>(null);
  const [recentCommit, setRecentCommit] = useState<RecognizedOperatorEvent | null>(null);
  const [recentNumberCommit, setRecentNumberCommit] = useState<RecognizedNumberEvent | null>(null);
  const [currentMode, setCurrentMode] = useState<'both-hands-number' | 'left-hand-operator' | 'idle'>('idle');
  const [combinedFingerCount, setCombinedFingerCount] = useState<number | null>(null);

  // Two-hand stabilizer for numeric digits 0–9
  const twoHandStabilizerRef = useRef(new TwoHandGestureStabilizer(11, 800));
  // Left-hand-only stabilizer for operators (+, −, ÷, ×, =)
  const leftOperatorStabilizerRef = useRef(new GestureStabilizer(12, 900));

  // Time marker when switching between both hands and single hand to avoid accidental operator triggers
  const modeSwitchCooldownRef = useRef<number>(0);
  const wasBothHandsRef = useRef<boolean>(false);

  const processHands = useCallback(
    (hands: DetectedHand[]) => {
      const right = hands.find((h) => h.handedness === 'Right');
      const left = hands.find((h) => h.handedness === 'Left');
      const now = performance.now();

      // Classify individual hands
      let rResult: DetailedGestureResult | null = null;
      let lResult: DetailedGestureResult | null = null;

      if (right) {
        const { states, count } = classifyFingerStates(right.landmarks, 'Right');
        rResult = {
          handedness: 'Right',
          fingerStates: states,
          fingerCount: count,
          confidence: right.score,
          isStable: false,
          stableFrames: 0,
        };
      }

      if (left) {
        const { states, count } = classifyFingerStates(left.landmarks, 'Left');
        lResult = {
          handedness: 'Left',
          fingerStates: states,
          fingerCount: count,
          confidence: left.score,
          isStable: false,
          stableFrames: 0,
        };
      }

      // =========================================================================
      // RULE 1: NUMBER INPUT — BOTH HANDS (Digits 0 to 9)
      // Both hands must be present simultaneously. Count total extended fingers.
      // =========================================================================
      if (right && left && rResult && lResult) {
        wasBothHandsRef.current = true;
        modeSwitchCooldownRef.current = now + 450; // Buffer so withdrawing right hand does not immediately trigger an operator
        leftOperatorStabilizerRef.current.reset();

        const totalFingers = rResult.fingerCount + lResult.fingerCount;
        setCombinedFingerCount(totalFingers);
        setCurrentMode('both-hands-number');

        const { isStable, consecutiveFrames, shouldTriggerCommit, digitToCommit } =
          twoHandStabilizerRef.current.update(totalFingers);

        rResult.isStable = isStable;
        rResult.stableFrames = consecutiveFrames;
        lResult.isStable = isStable;
        lResult.stableFrames = consecutiveFrames;

        setRightHandResult(rResult);
        setLeftHandResult(lResult);

        if (shouldTriggerCommit && digitToCommit !== undefined) {
          setRecentNumberCommit({
            number: digitToCommit,
            fingerCount: totalFingers,
            handedness: 'Both',
            timestamp: Date.now(),
            leftCount: lResult.fingerCount,
            rightCount: rResult.fingerCount,
          });
          onNumberCommitted?.(digitToCommit);
        }

        return;
      }

      // If both hands are NOT detected, reset two-hand numeric stabilizer
      twoHandStabilizerRef.current.reset();
      setCombinedFingerCount(null);

      // =========================================================================
      // RULE 2: OPERATOR INPUT — LEFT HAND ONLY
      // When ONLY the left hand is visible (and right hand is absent)
      // =========================================================================
      if (left && !right && lResult) {
        // Enforce cooldown after both-hands mode so withdrawing right hand doesn't misfire an operator
        const isSwitchingGracePeriod = now < modeSwitchCooldownRef.current;

        if (isSwitchingGracePeriod) {
          leftOperatorStabilizerRef.current.reset();
          setCurrentMode('idle');
          setLeftHandResult(lResult);
          setRightHandResult(null);
          return;
        }

        wasBothHandsRef.current = false;
        setCurrentMode('left-hand-operator');

        const { isStable, consecutiveFrames, shouldTriggerCommit } =
          leftOperatorStabilizerRef.current.update(lResult.fingerCount);

        lResult.isStable = isStable;
        lResult.stableFrames = consecutiveFrames;

        setLeftHandResult(lResult);
        setRightHandResult(null);

        // Left-hand operator mapping:
        // 1 = Addition (+)
        // 2 = Subtraction (−)
        // 3 = Division (÷)
        // 4 = Multiplication (×)
        // 5 = Finish expression & calculate (=)
        if (shouldTriggerCommit && lResult.fingerCount >= 1 && lResult.fingerCount <= 5) {
          const operatorMap: Record<number, string> = {
            1: '+',
            2: '−',
            3: '÷',
            4: '×',
            5: '=',
          };
          const op = operatorMap[lResult.fingerCount];
          if (op) {
            setRecentCommit({
              operator: op,
              fingerCount: lResult.fingerCount,
              handedness: 'Left',
              timestamp: Date.now(),
            });

            if (op === '=') {
              onCalculateTriggered?.();
            } else {
              onOperatorCommitted?.(op);
            }
          }
        }
        return;
      }

      // Right hand only or no hands visible
      if (right && !left && rResult) {
        // Right hand alone is NOT accepted as number input or operator input
        setCurrentMode('idle');
        setRightHandResult(rResult);
        setLeftHandResult(null);
        leftOperatorStabilizerRef.current.reset();
        return;
      }

      // No hands visible
      setCurrentMode('idle');
      setRightHandResult(null);
      setLeftHandResult(null);
      leftOperatorStabilizerRef.current.reset();
      twoHandStabilizerRef.current.reset();
    },
    [onNumberCommitted, onOperatorCommitted, onCalculateTriggered]
  );

  return {
    rightHandResult,
    leftHandResult,
    recentCommit,
    recentNumberCommit,
    currentMode,
    combinedFingerCount,
    processHands,
  };
}
