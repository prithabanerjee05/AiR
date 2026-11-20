import React, { useRef, useEffect, useState, useCallback } from 'react';
import { useSharedHandTracking } from '@/context/HandTrackingContext';
import { Hand, Loader2, Sparkles, Lock, CheckCircle2 } from 'lucide-react';
import { AppRoute } from '@/hooks/useRouter';

interface ZeroTouchDashboardControllerProps {
  onNavigate: (route: AppRoute) => void;
  className?: string;
}

export const ZeroTouchDashboardController: React.FC<ZeroTouchDashboardControllerProps> = ({
  onNavigate,
  className = '',
}) => {
  const {
    cameraStatus,
    startCamera,
    stopCamera,
    isCameraActive,
    primaryIndexFinger,
    primaryHand,
    detectedHands,
    trackingStatus,
  } = useSharedHandTracking();

  const [hoveredCardId, setHoveredCardId] = useState<string | null>(null);
  const [dwellProgress, setDwellProgress] = useState<number>(0);
  const [isNavigating, setIsNavigating] = useState<boolean>(false);
  const [isPinching, setIsPinching] = useState<boolean>(false);
  const [pointerPos, setPointerPos] = useState<{ x: number; y: number } | null>(null);

  const dwellStartTimeRef = useRef<number | null>(null);
  const currentHoverRef = useRef<string | null>(null);
  const pointerSmoothRef = useRef<{ x: number; y: number } | null>(null);
  const wasPinchingRef = useRef<boolean>(false);
  const navigationCooldownRef = useRef<number>(0);
  const isMountedRef = useRef<boolean>(true);

  // Complete Interaction State Reset on Mount / Route Return and Unmount
  useEffect(() => {
    isMountedRef.current = true;
    setHoveredCardId(null);
    setDwellProgress(0);
    setIsNavigating(false);
    setIsPinching(false);
    setPointerPos(null);

    dwellStartTimeRef.current = null;
    currentHoverRef.current = null;
    pointerSmoothRef.current = null;
    wasPinchingRef.current = false;
    navigationCooldownRef.current = 0;

    // Clean up highlighted card classes
    const elements = document.querySelectorAll<HTMLElement>('[data-spatial-module]');
    elements.forEach((el) => {
      el.classList.remove('ring-3', 'ring-accent', 'scale-[1.02]', 'shadow-xl');
    });

    return () => {
      isMountedRef.current = false;
      const els = document.querySelectorAll<HTMLElement>('[data-spatial-module]');
      els.forEach((el) => {
        el.classList.remove('ring-3', 'ring-accent', 'scale-[1.02]', 'shadow-xl');
      });
      pointerSmoothRef.current = null;
    };
  }, []);

  // Normalization metric for pinch: distance(thumbTip, indexTip) / distance(wrist, middleMcp)
  const isPinchActive = useCallback(() => {
    if (!primaryHand || !primaryHand.landmarks || primaryHand.landmarks.length < 21) {
      return false;
    }
    const landmarks = primaryHand.landmarks;
    const thumbTip = landmarks[4];
    const indexTip = landmarks[8];
    const wrist = landmarks[0];
    const middleMcp = landmarks[9];

    // Reference scale of hand: wrist to middle MCP knuckle
    const handScale = Math.hypot(middleMcp.x - wrist.x, middleMcp.y - wrist.y);
    if (handScale < 0.02) return false;

    const pinchDist = Math.hypot(thumbTip.x - indexTip.x, thumbTip.y - indexTip.y);
    const normalizedRatio = pinchDist / handScale;

    // A pinch occurs when normalizedRatio is below 0.28
    return normalizedRatio < 0.28;
  }, [primaryHand]);

  // Check hit-testing on cards with [data-spatial-module]
  const checkHitTest = useCallback((screenX: number, screenY: number) => {
    const elements = document.querySelectorAll<HTMLElement>('[data-spatial-module]');
    let foundId: string | null = null;

    for (let i = 0; i < elements.length; i++) {
      const el = elements[i];
      const rect = el.getBoundingClientRect();
      if (
        screenX >= rect.left &&
        screenX <= rect.right &&
        screenY >= rect.top &&
        screenY <= rect.bottom
      ) {
        foundId = el.getAttribute('data-spatial-module');
        break;
      }
    }
    return foundId;
  }, []);

  // Update pointer and hit test from primary index finger
  useEffect(() => {
    if (!isMountedRef.current) return;

    if (!primaryIndexFinger || !isCameraActive) {
      setHoveredCardId(null);
      setDwellProgress(0);
      setIsPinching(false);
      setPointerPos(null);
      pointerSmoothRef.current = null;
      dwellStartTimeRef.current = null;
      currentHoverRef.current = null;
      return;
    }

    const rawScreenX = primaryIndexFinger.x * window.innerWidth;
    const rawScreenY = primaryIndexFinger.y * window.innerHeight;

    // Exponential smoothing for steady pointer control
    if (!pointerSmoothRef.current) {
      pointerSmoothRef.current = { x: rawScreenX, y: rawScreenY };
    } else {
      pointerSmoothRef.current = {
        x: pointerSmoothRef.current.x * 0.7 + rawScreenX * 0.3,
        y: pointerSmoothRef.current.y * 0.7 + rawScreenY * 0.3,
      };
    }

    const screenX = pointerSmoothRef.current.x;
    const screenY = pointerSmoothRef.current.y;
    setPointerPos({ x: screenX, y: screenY });

    const hitCardId = checkHitTest(screenX, screenY);
    const pinchingNow = isPinchActive();
    setIsPinching(pinchingNow);

    const now = performance.now();
    const canTriggerNavigation = !isNavigating && now > navigationCooldownRef.current;

    if (hitCardId) {
      setHoveredCardId(hitCardId);

      // Trigger 1: Pinch selection over card
      if (pinchingNow && !wasPinchingRef.current && canTriggerNavigation) {
        setIsNavigating(true);
        setDwellProgress(100);
        navigationCooldownRef.current = now + 1500;
        setTimeout(() => {
          if (isMountedRef.current) {
            onNavigate(hitCardId as AppRoute);
          }
        }, 250);
        wasPinchingRef.current = pinchingNow;
        return;
      }

      // Trigger 2: Dwell selection (holding steady over card for 1.2s)
      if (currentHoverRef.current === hitCardId) {
        if (!dwellStartTimeRef.current) {
          dwellStartTimeRef.current = now;
        } else {
          const elapsed = now - dwellStartTimeRef.current;
          const progress = Math.min(100, (elapsed / 1200) * 100);
          setDwellProgress(progress);

          if (progress >= 100 && canTriggerNavigation) {
            setIsNavigating(true);
            navigationCooldownRef.current = now + 1500;
            setTimeout(() => {
              if (isMountedRef.current) {
                onNavigate(hitCardId as AppRoute);
              }
            }, 250);
          }
        }
      } else {
        currentHoverRef.current = hitCardId;
        dwellStartTimeRef.current = now;
        setDwellProgress(0);
      }
    } else {
      setHoveredCardId(null);
      setDwellProgress(0);
      dwellStartTimeRef.current = null;
      currentHoverRef.current = null;
    }

    wasPinchingRef.current = pinchingNow;
  }, [
    primaryIndexFinger,
    isCameraActive,
    checkHitTest,
    isPinchActive,
    onNavigate,
    isNavigating,
  ]);

  // Visual card highlight styling
  useEffect(() => {
    const elements = document.querySelectorAll<HTMLElement>('[data-spatial-module]');
    elements.forEach((el) => {
      const id = el.getAttribute('data-spatial-module');
      if (id === hoveredCardId) {
        el.classList.add('ring-3', 'ring-accent', 'scale-[1.02]', 'shadow-xl');
      } else {
        el.classList.remove('ring-3', 'ring-accent', 'scale-[1.02]', 'shadow-xl');
      }
    });
  }, [hoveredCardId]);

  // Banner status display matching all requested interaction states
  const getBannerState = () => {
    if (!isCameraActive) {
      if (cameraStatus === 'requesting') {
        return {
          title: 'Initializing camera...',
          sub: 'Please grant camera permission in the prompt',
          badge: 'Initializing',
          color: 'text-amber-500',
        };
      }
      if (cameraStatus === 'permission-denied') {
        return {
          title: 'Camera Access Blocked',
          sub: 'Enable camera access in address bar to use touchless gestures',
          badge: 'Blocked',
          color: 'text-rose-500',
        };
      }
      return {
        title: 'Camera off',
        sub: 'Click to enable Zero-Touch Spatial gesture control',
        badge: 'Off',
        color: 'text-foreground-muted',
      };
    }

    if (trackingStatus === 'initializing') {
      return {
        title: 'Initializing...',
        sub: 'Loading computer vision model...',
        badge: 'Calibrating',
        color: 'text-accent',
      };
    }

    if (detectedHands.length === 0) {
      return {
        title: 'No hand detected',
        sub: 'Raise your hand in front of the camera to interact',
        badge: 'Waiting',
        color: 'text-amber-500',
      };
    }

    if (isNavigating) {
      return {
        title: 'Module selected',
        sub: `Opening ${(hoveredCardId || '').toUpperCase()}...`,
        badge: 'Opening',
        color: 'text-emerald-500',
      };
    }

    if (isPinching) {
      return {
        title: 'Pinch detected',
        sub: hoveredCardId ? `Selecting ${hoveredCardId.toUpperCase()}...` : 'Pinch gesture active',
        badge: 'Pinch',
        color: 'text-emerald-500',
      };
    }

    if (hoveredCardId) {
      return {
        title: `Module highlighted (${hoveredCardId.toUpperCase()})`,
        sub: 'Pinch index & thumb or hold steady to open',
        badge: 'Highlighted',
        color: 'text-accent',
      };
    }

    return {
      title: primaryIndexFinger ? 'Pointer active' : 'Hand detected',
      sub: 'Move your fingertip over any module card below',
      badge: 'Active',
      color: 'text-emerald-500',
    };
  };

  const banner = getBannerState();

  const handleToggleCamera = useCallback(() => {
    if (isCameraActive) {
      stopCamera();
    } else {
      startCamera();
    }
  }, [isCameraActive, stopCamera, startCamera]);

  return (
    <>
      {/* Floating Spatial Pointer Cursor following actual fingertip */}
      {isCameraActive && primaryIndexFinger && pointerPos && (
        <div
          className="fixed pointer-events-none z-50 transform -translate-x-1/2 -translate-y-1/2 transition-transform duration-75 ease-out"
          style={{ left: `${pointerPos.x}px`, top: `${pointerPos.y}px` }}
        >
          {/* Neon Ring Cursor with Radial Dwell Fill */}
          <div className="relative w-12 h-12 flex items-center justify-center">
            {/* SVG Progress Ring */}
            <svg className="w-full h-full -rotate-90" viewBox="0 0 100 100">
              <circle
                cx="50"
                cy="50"
                r="40"
                fill="transparent"
                stroke="rgba(0, 180, 216, 0.25)"
                strokeWidth="8"
              />
              <circle
                cx="50"
                cy="50"
                r="40"
                fill="transparent"
                stroke={isPinching ? '#10b981' : '#00b4d8'}
                strokeWidth="8"
                strokeDasharray="251.2"
                strokeDashoffset={251.2 - (251.2 * dwellProgress) / 100}
                strokeLinecap="round"
                className="transition-all duration-100"
              />
            </svg>

            {/* Central Glow Point */}
            <div
              className={`absolute rounded-full border-2 border-white shadow-lg transition-all duration-150 ${
                isPinching
                  ? 'w-6 h-6 bg-emerald-500 ring-4 ring-emerald-400/50'
                  : 'w-4 h-4 bg-accent ring-2 ring-accent/40'
              }`}
            />

            {/* Floating Selection Tooltip */}
            {hoveredCardId && (
              <div className="absolute top-14 left-1/2 -translate-x-1/2 px-2.5 py-1 rounded-lg bg-slate-900/90 text-white font-mono text-[10px] whitespace-nowrap border border-accent/40 shadow-xl backdrop-blur-xs flex items-center gap-1.5">
                {isNavigating ? (
                  <CheckCircle2 className="w-3 h-3 text-emerald-400" />
                ) : (
                  <Sparkles className="w-3 h-3 text-accent" />
                )}
                <span>{isNavigating ? 'Opening...' : isPinching ? 'Pinching!' : 'Hold or Pinch to Open'}</span>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Zero-Touch Spatial Active Banner */}
      <div
        onClick={handleToggleCamera}
        className={`flex items-center gap-3 px-4 py-3 rounded-2xl bg-surface border shadow-xs max-w-sm cursor-pointer transition-all ${
          isCameraActive
            ? 'border-accent ring-2 ring-accent/20 bg-accent-subtle/40'
            : cameraStatus === 'permission-denied'
            ? 'border-rose-300 dark:border-rose-900/40 bg-rose-50/50 dark:bg-rose-950/20'
            : 'border-border/80 hover:border-accent/40'
        } ${className}`}
        title={isCameraActive ? 'Click to turn off camera' : 'Click to enable spatial tracking'}
      >
        <div
          className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 transition-colors ${
            isCameraActive
              ? isPinching
                ? 'bg-emerald-500 text-white shadow-xs'
                : 'bg-accent text-white shadow-xs'
              : cameraStatus === 'permission-denied'
              ? 'bg-rose-100 text-rose-600'
              : 'bg-accent-subtle text-accent'
          }`}
        >
          {cameraStatus === 'requesting' ? (
            <Loader2 className="w-5 h-5 animate-spin" />
          ) : cameraStatus === 'permission-denied' ? (
            <Lock className="w-5 h-5" />
          ) : isCameraActive ? (
            <Hand className="w-5 h-5 animate-pulse" />
          ) : (
            <Hand className="w-5 h-5" />
          )}
        </div>

        <div className="text-xs flex-1 min-w-0">
          <div className="flex items-center justify-between">
            <span className="font-bold text-foreground truncate">
              {banner.title}
            </span>
            {isCameraActive && (
              <span className="flex h-2 w-2 relative ml-1.5 shrink-0">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
                <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500" />
              </span>
            )}
          </div>
          <div className="text-foreground-muted text-[11px] truncate mt-0.5">
            {banner.sub}
          </div>
        </div>
      </div>
    </>
  );
};
