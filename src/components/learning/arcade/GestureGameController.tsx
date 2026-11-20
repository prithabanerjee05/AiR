import React, { useRef, useEffect, useState, useCallback } from 'react';
import { useSharedHandTracking } from '@/context/HandTrackingContext';
import { Sparkles, CheckCircle2, Hand } from 'lucide-react';

export interface GestureGameControllerProps {
  onPinchHit?: (targetId: string, screenPos: { x: number; y: number }) => void;
  onPinchSelect?: (targetElement: HTMLElement) => void;
  onOpenPalmPause?: () => void;
  onPointerMove?: (pos: { x: number; y: number; normalizedX: number; normalizedY: number }) => void;
  interactiveSelector?: string; // e.g. '[data-arcade-target]'
  enabled?: boolean;
  active?: boolean;
}

/**
 * Shared Touchless Gesture Game Controller.
 * Provides:
 * - Smooth pointer following the user's primary index fingertip
 * - Hover detection over game elements ([data-arcade-target])
 * - Thumb-and-index pinch detection (< 0.28 normalized ratio)
 * - Strict pinch release gating (prevents accidental repeated selections)
 * - Hand disappearance recovery & graceful cursor fade
 * - Open-palm deliberate hold (4+ extended fingers) for game pause
 */
export const GestureGameController: React.FC<GestureGameControllerProps> = ({
  onPinchHit,
  onPinchSelect,
  onOpenPalmPause,
  onPointerMove,
  interactiveSelector = '[data-arcade-target]',
  enabled = true,
  active = true,
}) => {
  const isEnabled = enabled && active;
  const { isCameraActive, primaryIndexFinger, primaryHand } = useSharedHandTracking();

  const [hoveredTargetId, setHoveredTargetId] = useState<string | null>(null);
  const [isPinching, setIsPinching] = useState<boolean>(false);
  const [pointerPos, setPointerPos] = useState<{ x: number; y: number } | null>(null);

  const pointerSmoothRef = useRef<{ x: number; y: number } | null>(null);
  const wasPinchingRef = useRef<boolean>(false);
  const pinchLockedUntilReleaseRef = useRef<boolean>(false);
  const openPalmHoldTimeRef = useRef<number | null>(null);
  const cooldownRef = useRef<number>(0);
  const isMountedRef = useRef<boolean>(true);
  const hitElementRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    isMountedRef.current = true;
    return () => {
      isMountedRef.current = false;
      const elements = document.querySelectorAll<HTMLElement>(interactiveSelector);
      elements.forEach((el) => {
        el.classList.remove('ring-4', 'ring-accent', 'scale-105', 'shadow-2xl');
      });
      pointerSmoothRef.current = null;
    };
  }, [interactiveSelector]);

  // Compute pinch ratio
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
    return pinchDist / handScale < 0.28;
  }, [primaryHand]);

  // Check open palm for pause
  const isOpenPalmActive = useCallback(() => {
    if (!primaryHand || !primaryHand.landmarks || primaryHand.landmarks.length < 21) {
      return false;
    }
    const landmarks = primaryHand.landmarks;
    const wrist = landmarks[0];

    const fingerPairs = [
      [8, 6],   // Index
      [12, 10], // Middle
      [16, 14], // Ring
      [20, 18], // Pinky
    ];

    let count = 0;
    for (const [tip, pip] of fingerPairs) {
      const dTip = Math.hypot(landmarks[tip].x - wrist.x, landmarks[tip].y - wrist.y);
      const dPip = Math.hypot(landmarks[pip].x - wrist.x, landmarks[pip].y - wrist.y);
      if (dTip > dPip * 1.15) count++;
    }
    return count >= 4;
  }, [primaryHand]);

  // Hit test against interactive game targets
  const checkHit = useCallback(
    (screenX: number, screenY: number) => {
      const elements = document.querySelectorAll<HTMLElement>(interactiveSelector);
      let foundId: string | null = null;
      let foundEl: HTMLElement | null = null;

      for (let i = 0; i < elements.length; i++) {
        const el = elements[i];
        const rect = el.getBoundingClientRect();
        if (
          screenX >= rect.left &&
          screenX <= rect.right &&
          screenY >= rect.top &&
          screenY <= rect.bottom
        ) {
          foundId = el.getAttribute('data-arcade-target') || 'active-target';
          foundEl = el;
          break;
        }
      }
      hitElementRef.current = foundEl;
      return foundId;
    },
    [interactiveSelector]
  );

  // Gesture update loop
  useEffect(() => {
    if (!isMountedRef.current || !isEnabled) return;

    if (!primaryIndexFinger || !isCameraActive) {
      setHoveredTargetId(null);
      setIsPinching(false);
      setPointerPos(null);
      pointerSmoothRef.current = null;
      openPalmHoldTimeRef.current = null;
      return;
    }

    const rawScreenX = primaryIndexFinger.x * window.innerWidth;
    const rawScreenY = primaryIndexFinger.y * window.innerHeight;

    // Exponential smoothing (alpha 0.32) for responsive game targeting
    if (!pointerSmoothRef.current) {
      pointerSmoothRef.current = { x: rawScreenX, y: rawScreenY };
    } else {
      pointerSmoothRef.current = {
        x: pointerSmoothRef.current.x * 0.68 + rawScreenX * 0.32,
        y: pointerSmoothRef.current.y * 0.68 + rawScreenY * 0.32,
      };
    }

    const currX = pointerSmoothRef.current.x;
    const currY = pointerSmoothRef.current.y;
    setPointerPos({ x: currX, y: currY });

    if (onPointerMove) {
      onPointerMove({
        x: currX,
        y: currY,
        normalizedX: primaryIndexFinger.x,
        normalizedY: primaryIndexFinger.y,
      });
    }

    const now = Date.now();
    const hitId = checkHit(currX, currY);
    const pinching = isPinchActive();
    const openPalm = isOpenPalmActive();

    setIsPinching(pinching);

    // Open-palm deliberate hold pause trigger (held for 1.2s)
    if (openPalm) {
      if (!openPalmHoldTimeRef.current) {
        openPalmHoldTimeRef.current = now;
      } else if (now - openPalmHoldTimeRef.current > 1200 && now > cooldownRef.current) {
        cooldownRef.current = now + 1500;
        openPalmHoldTimeRef.current = null;
        if (onOpenPalmPause) onOpenPalmPause();
      }
    } else {
      openPalmHoldTimeRef.current = null;
    }

    // Release latch when fingers open
    if (!pinching) {
      pinchLockedUntilReleaseRef.current = false;
    }

    // Visual hover feedback on targeted DOM elements
    const elements = document.querySelectorAll<HTMLElement>(interactiveSelector);
    elements.forEach((el) => {
      const elId = el.getAttribute('data-arcade-target');
      if (elId === hitId) {
        el.classList.add('ring-4', 'ring-accent', 'scale-105', 'shadow-2xl');
      } else {
        el.classList.remove('ring-4', 'ring-accent', 'scale-105', 'shadow-2xl');
      }
    });

    setHoveredTargetId(hitId);

    // Trigger pinch hit
    if (
      hitId &&
      pinching &&
      !wasPinchingRef.current &&
      !pinchLockedUntilReleaseRef.current &&
      now > cooldownRef.current
    ) {
      cooldownRef.current = now + 400; // 400ms debounce
      pinchLockedUntilReleaseRef.current = true;
      if (onPinchHit) {
        onPinchHit(hitId, { x: currX, y: currY });
      }
      if (onPinchSelect && hitElementRef.current) {
        onPinchSelect(hitElementRef.current);
      }
    }

    wasPinchingRef.current = pinching;
  }, [
    isEnabled,
    primaryIndexFinger,
    isCameraActive,
    checkHit,
    isPinchActive,
    isOpenPalmActive,
    interactiveSelector,
    onPinchHit,
    onPinchSelect,
    onOpenPalmPause,
    onPointerMove,
  ]);

  if (!isCameraActive || !pointerPos) return null;

  return (
    <div className="fixed inset-0 pointer-events-none z-50">
      {/* Floating Laser Target Cursor */}
      <div
        className="absolute -translate-x-1/2 -translate-y-1/2 transition-transform duration-75"
        style={{ left: `${pointerPos.x}px`, top: `${pointerPos.y}px` }}
      >
        <div className="relative flex items-center justify-center">
          {/* Target Reticle Outer Ring */}
          <div
            className={`w-12 h-12 rounded-full border-2 transition-all duration-150 flex items-center justify-center ${
              isPinching
                ? 'bg-accent text-white scale-125 border-white shadow-[0_0_24px_rgba(56,189,248,0.8)]'
                : hoveredTargetId
                ? 'border-accent bg-accent/25 scale-110 shadow-[0_0_16px_rgba(56,189,248,0.5)]'
                : 'border-accent/70 bg-accent/15 shadow-sm'
            }`}
          >
            {isPinching ? (
              <CheckCircle2 className="w-6 h-6 animate-pulse text-white" />
            ) : hoveredTargetId ? (
              <Sparkles className="w-5 h-5 text-accent animate-spin" />
            ) : (
              <div className="w-3 h-3 rounded-full bg-accent ring-2 ring-white/60" />
            )}
          </div>

          {/* Crosshair lines */}
          <div className="absolute w-16 h-0.5 bg-accent/40 pointer-events-none" />
          <div className="absolute h-16 w-0.5 bg-accent/40 pointer-events-none" />

          {/* HUD Status Pill */}
          <div className="absolute top-12 left-1/2 -translate-x-1/2 whitespace-nowrap px-3 py-1 rounded-full bg-slate-900/95 backdrop-blur-md border border-sky-500/40 shadow-xl text-[10px] font-mono font-bold text-sky-200 flex items-center gap-1.5">
            <Hand className="w-3 h-3 text-sky-400" />
            {isPinching ? 'PINCH BLAST' : hoveredTargetId ? 'TARGET LOCKED' : 'AIMING'}
          </div>
        </div>
      </div>
    </div>
  );
};
