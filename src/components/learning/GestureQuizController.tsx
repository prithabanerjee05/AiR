import React, { useRef, useEffect, useState, useCallback } from 'react';
import { useSharedHandTracking } from '@/context/HandTrackingContext';
import { Hand, Sparkles, CheckCircle2 } from 'lucide-react';
import { GestureDiagnostics } from './GestureDiagnostics';

interface GestureQuizControllerProps {
  activeQuestionId: string;
  onPinchSelectOption: (optionIndex: number) => void;
  onPinchNextQuestion?: () => void;
  onPinchPrevQuestion?: () => void;
  onPinchSubmit?: () => void;
  onPinchRetry?: () => void;
  enabled?: boolean;
}

/**
 * GestureQuizController
 *
 * Implements actual touchless Zero-Touch gesture control for competitive examination quizzes.
 * - Tracks primary index fingertip coordinates from shared MediaPipe inference.
 * - Moves a smooth on-screen cursor with exponential low-pass filter.
 * - Detects hover over quiz options and action buttons using document.elementsFromPoint and bounding rects.
 * - Checks normalized pinch distance (thumbTip to indexTip / handScale < 0.28).
 * - Implements strict state debouncing: require pinch release before another selection.
 * - Auto-dwell selection fallback (1.2s hover) if pinch is not preferred.
 */
export const GestureQuizController: React.FC<GestureQuizControllerProps> = ({
  activeQuestionId,
  onPinchSelectOption,
  onPinchNextQuestion,
  onPinchPrevQuestion,
  onPinchSubmit,
  onPinchRetry,
  enabled = true,
}) => {
  const { isCameraActive, primaryIndexFinger, primaryHand } = useSharedHandTracking();

  const [hoveredElementId, setHoveredElementId] = useState<string | null>(null);
  const [dwellProgress, setDwellProgress] = useState<number>(0);
  const [isPinching, setIsPinching] = useState<boolean>(false);
  const [pointerPos, setPointerPos] = useState<{ x: number; y: number } | null>(null);
  const [lastSelection, setLastSelection] = useState<string | null>(null);

  const dwellStartRef = useRef<number | null>(null);
  const currentHoverRef = useRef<string | null>(null);
  const pointerSmoothRef = useRef<{ x: number; y: number } | null>(null);
  const wasPinchingRef = useRef<boolean>(false);
  const pinchLockedUntilReleaseRef = useRef<boolean>(false);
  const cooldownRef = useRef<number>(0);
  const isMountedRef = useRef<boolean>(true);

  // Reset tracking state whenever question changes
  useEffect(() => {
    setHoveredElementId(null);
    setDwellProgress(0);
    setIsPinching(false);
    dwellStartRef.current = null;
    currentHoverRef.current = null;
    pinchLockedUntilReleaseRef.current = false;
    cooldownRef.current = Date.now() + 350; // 350ms transition buffer

    // Clear element highlight styling
    const elements = document.querySelectorAll<HTMLElement>('[data-quiz-interactive]');
    elements.forEach((el) => {
      el.classList.remove('ring-3', 'ring-accent', 'scale-[1.015]', 'shadow-xl');
    });
  }, [activeQuestionId]);

  useEffect(() => {
    isMountedRef.current = true;
    return () => {
      isMountedRef.current = false;
      const elements = document.querySelectorAll<HTMLElement>('[data-quiz-interactive]');
      elements.forEach((el) => {
        el.classList.remove('ring-3', 'ring-accent', 'scale-[1.015]', 'shadow-xl');
      });
      pointerSmoothRef.current = null;
    };
  }, []);

  // Compute pinch ratio normalized to hand scale
  const isPinchActive = useCallback(() => {
    if (!primaryHand || !primaryHand.landmarks || primaryHand.landmarks.length < 21) {
      return false;
    }
    const landmarks = primaryHand.landmarks;
    const thumbTip = landmarks[4];
    const indexTip = landmarks[8];
    const wrist = landmarks[0];
    const middleMcp = landmarks[9];

    const handScale = Math.hypot(middleMcp.x - wrist.x, middleMcp.y - wrist.y);
    if (handScale < 0.02) return false;

    const pinchDist = Math.hypot(thumbTip.x - indexTip.x, thumbTip.y - indexTip.y);
    const normalizedRatio = pinchDist / handScale;

    // Strict pinch threshold: 0.28
    return normalizedRatio < 0.28;
  }, [primaryHand]);

  // Robust hit test against elements with [data-quiz-interactive]
  const checkHit = useCallback((screenX: number, screenY: number) => {
    // 1. Direct elementsFromPoint
    if (typeof document.elementsFromPoint === 'function') {
      const elementsAtPoint = document.elementsFromPoint(screenX, screenY);
      for (const el of elementsAtPoint) {
        const interactiveEl = (el as HTMLElement).closest<HTMLElement>('[data-quiz-interactive]');
        if (interactiveEl) {
          const id = interactiveEl.getAttribute('data-quiz-interactive');
          if (id) return id;
        }
      }
    }

    // 2. Fallback: bounding rect query
    const elements = document.querySelectorAll<HTMLElement>('[data-quiz-interactive]');
    for (let i = 0; i < elements.length; i++) {
      const el = elements[i];
      const rect = el.getBoundingClientRect();
      if (
        screenX >= rect.left &&
        screenX <= rect.right &&
        screenY >= rect.top &&
        screenY <= rect.bottom
      ) {
        return el.getAttribute('data-quiz-interactive');
      }
    }
    return null;
  }, []);

  const triggerAction = useCallback((targetId: string) => {
    setLastSelection(targetId);

    // 1. Option selection: option-0, option-1, option-2, option-3
    if (targetId.startsWith('option-')) {
      const optIdx = parseInt(targetId.replace('option-', ''), 10);
      if (!isNaN(optIdx)) {
        onPinchSelectOption(optIdx);
      }
    } else if (targetId === 'quiz-next-action' && onPinchNextQuestion) {
      onPinchNextQuestion();
    } else if (targetId === 'quiz-prev-action' && onPinchPrevQuestion) {
      onPinchPrevQuestion();
    } else if (targetId === 'quiz-submit-action' && onPinchSubmit) {
      onPinchSubmit();
    } else if (targetId === 'quiz-retry-action' && onPinchRetry) {
      onPinchRetry();
    }
  }, [onPinchSelectOption, onPinchNextQuestion, onPinchPrevQuestion, onPinchSubmit, onPinchRetry]);

  // Gesture update loop
  useEffect(() => {
    if (!isMountedRef.current || !enabled) return;

    if (!primaryIndexFinger || !isCameraActive) {
      setHoveredElementId(null);
      setDwellProgress(0);
      setIsPinching(false);
      setPointerPos(null);
      pointerSmoothRef.current = null;
      dwellStartRef.current = null;
      currentHoverRef.current = null;
      return;
    }

    // Calculate clamped screen coordinates
    const rawScreenX = Math.max(10, Math.min(window.innerWidth - 10, primaryIndexFinger.x * window.innerWidth));
    const rawScreenY = Math.max(10, Math.min(window.innerHeight - 10, primaryIndexFinger.y * window.innerHeight));

    // Exponential smoothing (alpha 0.3) for stable pointer tracking
    if (!pointerSmoothRef.current) {
      pointerSmoothRef.current = { x: rawScreenX, y: rawScreenY };
    } else {
      pointerSmoothRef.current = {
        x: pointerSmoothRef.current.x * 0.70 + rawScreenX * 0.30,
        y: pointerSmoothRef.current.y * 0.70 + rawScreenY * 0.30,
      };
    }

    const currX = pointerSmoothRef.current.x;
    const currY = pointerSmoothRef.current.y;
    setPointerPos({ x: currX, y: currY });

    const now = Date.now();
    const hitId = checkHit(currX, currY);
    const pinching = isPinchActive();
    setIsPinching(pinching);

    // Release latch if user opened fingers
    if (!pinching) {
      pinchLockedUntilReleaseRef.current = false;
    }

    // Dynamic styling on interactive targets
    const allQuizElements = document.querySelectorAll<HTMLElement>('[data-quiz-interactive]');
    allQuizElements.forEach((el) => {
      const elId = el.getAttribute('data-quiz-interactive');
      if (elId === hitId) {
        el.classList.add('ring-3', 'ring-accent', 'scale-[1.015]', 'shadow-xl');
      } else {
        el.classList.remove('ring-3', 'ring-accent', 'scale-[1.015]', 'shadow-xl');
      }
    });

    if (hitId) {
      if (currentHoverRef.current !== hitId) {
        currentHoverRef.current = hitId;
        setHoveredElementId(hitId);
        dwellStartRef.current = now;
        setDwellProgress(0);
      } else if (dwellStartRef.current) {
        // Dwell calculation
        const elapsed = now - dwellStartRef.current;
        const dwellDuration = 1200; // 1.2s dwell
        const progress = Math.min(100, Math.round((elapsed / dwellDuration) * 100));
        setDwellProgress(progress);

        if (elapsed >= dwellDuration && now > cooldownRef.current) {
          cooldownRef.current = now + 900;
          dwellStartRef.current = null;
          setDwellProgress(0);
          triggerAction(hitId);
        }
      }

      // Explicit Pinch Activation
      if (
        pinching &&
        !wasPinchingRef.current &&
        !pinchLockedUntilReleaseRef.current &&
        now > cooldownRef.current
      ) {
        cooldownRef.current = now + 700;
        pinchLockedUntilReleaseRef.current = true;
        dwellStartRef.current = null;
        setDwellProgress(0);
        triggerAction(hitId);
      }
    } else {
      currentHoverRef.current = null;
      setHoveredElementId(null);
      dwellStartRef.current = null;
      setDwellProgress(0);
    }

    wasPinchingRef.current = pinching;
  }, [
    enabled,
    primaryIndexFinger,
    isCameraActive,
    checkHit,
    isPinchActive,
    triggerAction,
  ]);

  return (
    <>
      {/* Real-time Diagnostic HUD Panel (bottom-right development tool) */}
      <GestureDiagnostics
        pointerPos={pointerPos}
        hoveredTarget={hoveredElementId}
        lastSelection={lastSelection}
        isPinching={isPinching}
      />

      {/* Real-time Glowing Cursor Following Fingertip */}
      {isCameraActive && pointerPos && (
        <div className="fixed inset-0 pointer-events-none z-50">
          <div
            className="absolute -translate-x-1/2 -translate-y-1/2 transition-transform duration-75 pointer-events-none"
            style={{ left: `${pointerPos.x}px`, top: `${pointerPos.y}px` }}
          >
            <div className="relative flex items-center justify-center pointer-events-none">
              {/* Outer glow ring */}
              <div
                className={`w-10 h-10 rounded-full border-2 transition-all duration-150 flex items-center justify-center ${
                  isPinching
                    ? 'bg-accent text-white scale-125 border-white shadow-xl'
                    : hoveredElementId
                    ? 'border-accent bg-accent/25 scale-110 shadow-lg'
                    : 'border-accent/60 bg-accent/10 shadow-sm'
                }`}
              >
                {isPinching ? (
                  <CheckCircle2 className="w-5 h-5 animate-pulse text-white" />
                ) : hoveredElementId ? (
                  <Sparkles className="w-4 h-4 text-accent" />
                ) : (
                  <div className="w-2.5 h-2.5 rounded-full bg-accent" />
                )}
              </div>

              {/* Dwell Progress Radial Arc */}
              {hoveredElementId && dwellProgress > 0 && !isPinching && (
                <svg
                  className="absolute -inset-2 w-14 h-14 -rotate-90 pointer-events-none"
                  viewBox="0 0 56 56"
                >
                  <circle
                    cx="28"
                    cy="28"
                    r="24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="3.5"
                    className="text-accent stroke-current"
                    strokeDasharray="151"
                    strokeDashoffset={151 - (151 * dwellProgress) / 100}
                    strokeLinecap="round"
                  />
                </svg>
              )}

              {/* Floating Pill Status */}
              <div className="absolute top-11 left-1/2 -translate-x-1/2 whitespace-nowrap px-3 py-1 rounded-full bg-surface/95 backdrop-blur-md border border-border/80 shadow-lg text-[10px] font-bold text-foreground flex items-center gap-1.5 pointer-events-none">
                <Hand className="w-3 h-3 text-accent" />
                {isPinching
                  ? 'Pinch Selected!'
                  : hoveredElementId
                  ? `Hovering (${dwellProgress}%)`
                  : 'Zero-Touch Pointer'}
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
