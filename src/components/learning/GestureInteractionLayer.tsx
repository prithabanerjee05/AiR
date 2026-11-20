import React, { useRef, useEffect, useState, useCallback } from 'react';
import { useSharedHandTracking } from '@/context/HandTrackingContext';
import { Hand, Sparkles, CheckCircle2 } from 'lucide-react';
import { GestureDiagnostics } from './GestureDiagnostics';

interface GestureInteractionLayerProps {
  onPinchSelect?: (targetId: string) => void;
  onOpenPalmPause?: () => void;
  enabled?: boolean;
}

export const GestureInteractionLayer: React.FC<GestureInteractionLayerProps> = ({
  onPinchSelect,
  onOpenPalmPause,
  enabled = true,
}) => {
  const {
    isCameraActive,
    primaryIndexFinger,
    primaryHand,
  } = useSharedHandTracking();

  const [hoveredId, setHoveredId] = useState<string | null>(null);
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

  useEffect(() => {
    isMountedRef.current = true;
    return () => {
      isMountedRef.current = false;
      const elements = document.querySelectorAll<HTMLElement>('[data-spatial-interactive]');
      elements.forEach((el) => {
        el.classList.remove('ring-2', 'ring-accent', 'scale-[1.01]', 'shadow-lg');
      });
      pointerSmoothRef.current = null;
    };
  }, []);

  // Check pinch
  const isPinchGesture = useCallback(() => {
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
    return pinchDist / handScale < 0.28;
  }, [primaryHand]);

  // Check open palm (all 4 fingers extended)
  const isOpenPalmGesture = useCallback(() => {
    if (!primaryHand || !primaryHand.landmarks || primaryHand.landmarks.length < 21) {
      return false;
    }
    const landmarks = primaryHand.landmarks;
    const wrist = landmarks[0];

    // Tips vs pip knuckles
    const fingerPairs = [
      [8, 6], // Index
      [12, 10], // Middle
      [16, 14], // Ring
      [20, 18], // Pinky
    ];

    let extendedCount = 0;
    for (const [tipIdx, pipIdx] of fingerPairs) {
      const tipDist = Math.hypot(landmarks[tipIdx].x - wrist.x, landmarks[tipIdx].y - wrist.y);
      const pipDist = Math.hypot(landmarks[pipIdx].x - wrist.x, landmarks[pipIdx].y - wrist.y);
      if (tipDist > pipDist * 1.15) {
        extendedCount++;
      }
    }

    return extendedCount === 4;
  }, [primaryHand]);

  // Hit test
  const checkHit = useCallback((screenX: number, screenY: number) => {
    if (typeof document.elementsFromPoint === 'function') {
      const elementsAtPoint = document.elementsFromPoint(screenX, screenY);
      for (const el of elementsAtPoint) {
        const interactiveEl = (el as HTMLElement).closest<HTMLElement>('[data-spatial-interactive]');
        if (interactiveEl) {
          const id = interactiveEl.getAttribute('data-spatial-interactive');
          if (id) return id;
        }
      }
    }

    const elements = document.querySelectorAll<HTMLElement>('[data-spatial-interactive]');
    for (let i = 0; i < elements.length; i++) {
      const el = elements[i];
      const rect = el.getBoundingClientRect();
      if (
        screenX >= rect.left &&
        screenX <= rect.right &&
        screenY >= rect.top &&
        screenY <= rect.bottom
      ) {
        return el.getAttribute('data-spatial-interactive');
      }
    }
    return null;
  }, []);

  // Tracking loop
  useEffect(() => {
    if (!isMountedRef.current || !enabled) return;

    if (!primaryIndexFinger || !isCameraActive) {
      setHoveredId(null);
      setDwellProgress(0);
      setIsPinching(false);
      setPointerPos(null);
      pointerSmoothRef.current = null;
      dwellStartRef.current = null;
      currentHoverRef.current = null;
      return;
    }

    const rawScreenX = Math.max(10, Math.min(window.innerWidth - 10, primaryIndexFinger.x * window.innerWidth));
    const rawScreenY = Math.max(10, Math.min(window.innerHeight - 10, primaryIndexFinger.y * window.innerHeight));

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
    const pinching = isPinchGesture();
    const openPalm = isOpenPalmGesture();

    setIsPinching(pinching);

    if (!pinching) {
      pinchLockedUntilReleaseRef.current = false;
    }

    // Open palm pause trigger
    if (openPalm && onOpenPalmPause && now - cooldownRef.current > 1800) {
      cooldownRef.current = now;
      onOpenPalmPause();
    }

    // Hit test elements styling
    const allInteractive = document.querySelectorAll<HTMLElement>('[data-spatial-interactive]');
    allInteractive.forEach((el) => {
      const elId = el.getAttribute('data-spatial-interactive');
      if (elId === hitId) {
        el.classList.add('ring-2', 'ring-accent', 'scale-[1.01]', 'shadow-md');
      } else {
        el.classList.remove('ring-2', 'ring-accent', 'scale-[1.01]', 'shadow-md');
      }
    });

    if (hitId) {
      if (currentHoverRef.current !== hitId) {
        currentHoverRef.current = hitId;
        setHoveredId(hitId);
        dwellStartRef.current = now;
        setDwellProgress(0);
      } else if (dwellStartRef.current) {
        const elapsed = now - dwellStartRef.current;
        const dwellTime = 1400; // 1.4s dwell trigger
        const progress = Math.min(100, Math.round((elapsed / dwellTime) * 100));
        setDwellProgress(progress);

        // Dwell activation
        if (elapsed >= dwellTime && now - cooldownRef.current > 1000) {
          cooldownRef.current = now;
          dwellStartRef.current = null;
          setDwellProgress(0);
          setLastSelection(hitId);
          if (onPinchSelect) {
            onPinchSelect(hitId);
          }
        }
      }

      // Immediate Pinch activation with release latch
      if (
        pinching &&
        !wasPinchingRef.current &&
        !pinchLockedUntilReleaseRef.current &&
        now - cooldownRef.current > 600
      ) {
        cooldownRef.current = now;
        pinchLockedUntilReleaseRef.current = true;
        wasPinchingRef.current = true;
        setLastSelection(hitId);
        if (onPinchSelect) {
          onPinchSelect(hitId);
        }
      }
    } else {
      currentHoverRef.current = null;
      setHoveredId(null);
      dwellStartRef.current = null;
      setDwellProgress(0);
    }

    wasPinchingRef.current = pinching;
  }, [
    enabled,
    primaryIndexFinger,
    isCameraActive,
    checkHit,
    isPinchGesture,
    isOpenPalmGesture,
    onPinchSelect,
    onOpenPalmPause,
  ]);

  return (
    <>
      <GestureDiagnostics
        pointerPos={pointerPos}
        hoveredTarget={hoveredId}
        lastSelection={lastSelection}
        isPinching={isPinching}
      />

      {isCameraActive && pointerPos && (
        <div className="fixed inset-0 pointer-events-none z-50">
          {/* Real-time Glowing Cursor */}
          <div
            className="absolute -translate-x-1/2 -translate-y-1/2 transition-transform duration-75 pointer-events-none"
            style={{ left: `${pointerPos.x}px`, top: `${pointerPos.y}px` }}
          >
            <div className="relative flex items-center justify-center pointer-events-none">
              {/* Outer glow ring */}
              <div
                className={`w-9 h-9 rounded-full border-2 transition-all duration-150 flex items-center justify-center ${
                  isPinching
                    ? 'bg-accent text-white scale-125 border-white shadow-lg'
                    : hoveredId
                    ? 'border-accent bg-accent/20 scale-110 shadow-md'
                    : 'border-accent/60 bg-accent/10 shadow-sm'
                }`}
              >
                {isPinching ? (
                  <CheckCircle2 className="w-5 h-5 animate-pulse text-white" />
                ) : hoveredId ? (
                  <Sparkles className="w-4 h-4 text-accent" />
                ) : (
                  <div className="w-2.5 h-2.5 rounded-full bg-accent" />
                )}
              </div>

              {/* Dwell Progress Radial Arc Indicator */}
              {hoveredId && dwellProgress > 0 && !isPinching && (
                <svg
                  className="absolute -inset-2 w-13 h-13 -rotate-90 pointer-events-none"
                  viewBox="0 0 52 52"
                >
                  <circle
                    cx="26"
                    cy="26"
                    r="22"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="3"
                    className="text-accent stroke-current"
                    strokeDasharray="138"
                    strokeDashoffset={138 - (138 * dwellProgress) / 100}
                    strokeLinecap="round"
                  />
                </svg>
              )}

              {/* Floating Status Pill */}
              <div className="absolute top-10 left-1/2 -translate-x-1/2 whitespace-nowrap px-2.5 py-0.5 rounded-full bg-surface/95 backdrop-blur-md border border-border/80 shadow-md text-[10px] font-bold text-foreground flex items-center gap-1 pointer-events-none">
                <Hand className="w-3 h-3 text-accent" />
                {isPinching
                  ? 'Selected'
                  : hoveredId
                  ? `Hovering (${dwellProgress}%)`
                  : 'Fingertip Tracking'}
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
