import React, { createContext, useContext, useState, useEffect, useRef, useCallback } from 'react';
import {
  DetectedHand,
  HandTrackingStatus,
  Handedness,
} from '@/types/handTrackingTypes';
import { CameraStatus, CameraErrorDetails } from '@/hooks/useCamera';
import { getHandLandmarkerInstance } from '@/lib/handLandmarkerService';
import { classifyFingerStates } from '@/lib/fingerStateClassifier';
import type { HandLandmarker } from '@mediapipe/tasks-vision';

export interface HandTrackingContextValue {
  // Camera state
  cameraStatus: CameraStatus;
  isCameraActive: boolean;
  errorDetails: CameraErrorDetails | null;
  videoRef: React.RefObject<HTMLVideoElement | null>;
  startCamera: () => Promise<void>;
  stopCamera: () => void;

  // Hand tracking state
  detectedHands: DetectedHand[];
  trackingStatus: HandTrackingStatus;
  isModelReady: boolean;

  // Primary spatial index finger position (normalized 0..1 in mirrored webcam space)
  primaryIndexFinger: {
    x: number; // 0..1 (0 = left of user, 1 = right of user in mirrored preview)
    y: number; // 0..1 (0 = top, 1 = bottom)
    z: number;
    rawX: number;
    rawY: number;
    isExtended: boolean;
    isPinching: boolean;
    handedness: Handedness;
  } | null;

  // Primary hand gestures
  primaryHand: DetectedHand | null;
  isFist: boolean;
  extendedCount: number;

  // Stream reference directly for consumer video elements
  stream: MediaStream | null;
  attachVideoElement: (el: HTMLVideoElement | null) => void;
}

const HandTrackingContext = createContext<HandTrackingContextValue | undefined>(undefined);

export const HandTrackingProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  // Camera states
  const [cameraStatus, setCameraStatus] = useState<CameraStatus>('idle');
  const [errorDetails, setErrorDetails] = useState<CameraErrorDetails | null>(null);
  const [stream, setStream] = useState<MediaStream | null>(null);
  const internalVideoRef = useRef<HTMLVideoElement | null>(null);
  const consumerVideoElementsRef = useRef<Set<HTMLVideoElement>>(new Set());

  // Tracking states
  const [detectedHands, setDetectedHands] = useState<DetectedHand[]>([]);
  const [trackingStatus, setTrackingStatus] = useState<HandTrackingStatus>('unavailable');
  const [isModelReady, setIsModelReady] = useState(false);

  const landmarkerRef = useRef<HandLandmarker | null>(null);
  const animFrameIdRef = useRef<number | null>(null);
  const lastVideoTimeRef = useRef<number>(-1);
  const isMountedRef = useRef<boolean>(true);

  // Helper to stop all tracks
  const stopTracks = useCallback((mediaStream: MediaStream | null) => {
    if (mediaStream) {
      mediaStream.getTracks().forEach((track) => {
        try {
          track.stop();
        } catch (e) {
          console.warn('Track stop warning:', e);
        }
      });
    }
  }, []);

  const stopCamera = useCallback(() => {
    if (stream) {
      stopTracks(stream);
      setStream(null);
    }
    if (internalVideoRef.current) {
      internalVideoRef.current.srcObject = null;
    }
    consumerVideoElementsRef.current.forEach((el) => {
      try {
        el.srcObject = null;
      } catch (e) {
        // ignore
      }
    });

    setCameraStatus('idle');
    setErrorDetails(null);
    setDetectedHands([]);
    setTrackingStatus('unavailable');
  }, [stream, stopTracks]);

  const startCamera = useCallback(async () => {
    if (typeof window === 'undefined') return;

    if (!window.isSecureContext && window.location.hostname !== 'localhost' && window.location.hostname !== '127.0.0.1') {
      setCameraStatus('unsupported');
      setErrorDetails({
        title: 'Insecure Context Required',
        message: 'Camera access requires HTTPS or localhost.',
        resolution: 'Access AiR over a secure connection or localhost.',
      });
      return;
    }

    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      setCameraStatus('unsupported');
      setErrorDetails({
        title: 'Browser Not Supported',
        message: 'Your browser environment does not support mediaDevices.getUserMedia.',
        resolution: 'Open AiR in a modern browser like Chrome, Edge, Safari, or Firefox.',
      });
      return;
    }

    // If an active stream already exists and has live tracks, keep using it
    if (stream && stream.active && stream.getVideoTracks().some((t) => t.readyState === 'live')) {
      setCameraStatus('active');
      setErrorDetails(null);
      if (internalVideoRef.current) {
        internalVideoRef.current.srcObject = stream;
        internalVideoRef.current.play().catch(() => {});
      }
      return;
    }

    if (stream) {
      stopTracks(stream);
      setStream(null);
    }

    setCameraStatus('requesting');
    setErrorDetails(null);

    try {
      const mediaStream = await navigator.mediaDevices.getUserMedia({
        video: {
          width: { ideal: 1280 },
          height: { ideal: 720 },
          facingMode: 'user',
        },
        audio: false,
      });

      setStream(mediaStream);
      setCameraStatus('active');
      setErrorDetails(null);

      if (internalVideoRef.current) {
        internalVideoRef.current.srcObject = mediaStream;
        internalVideoRef.current.play().catch((e) => console.warn('Video auto-play warning:', e));
      }

      consumerVideoElementsRef.current.forEach((el) => {
        try {
          el.srcObject = mediaStream;
          el.play().catch(() => {});
        } catch (e) {
          // ignore
        }
      });
    } catch (err: any) {
      console.error('Shared camera permission error:', err);
      const errName = err?.name || '';

      if (errName === 'NotAllowedError' || errName === 'PermissionDeniedError') {
        setCameraStatus('permission-denied');
        setErrorDetails({
          title: 'Camera Permission Denied',
          message: 'Camera access was blocked by the browser.',
          resolution: 'Click the camera/lock icon in your address bar, set Camera to Allow, and click Retry.',
        });
      } else if (errName === 'NotFoundError' || errName === 'DevicesNotFoundError') {
        setCameraStatus('not-found');
        setErrorDetails({
          title: 'No Camera Detected',
          message: 'No video input hardware detected on your device.',
          resolution: 'Ensure an external webcam is connected or verify internal camera settings.',
        });
      } else if (errName === 'NotReadableError' || errName === 'TrackStartError') {
        setCameraStatus('not-readable');
        setErrorDetails({
          title: 'Camera Busy',
          message: 'The webcam is currently used by another application.',
          resolution: 'Close any active video software (Zoom, Teams, FaceTime, other tabs) and retry.',
        });
      } else {
        setCameraStatus('error');
        setErrorDetails({
          title: 'Camera Error',
          message: err?.message || 'An unexpected error occurred while accessing the webcam.',
          resolution: 'Check system camera permissions and retry.',
        });
      }
    }
  }, [stream, stopTracks]);

  // Method for consumer video previews to attach themselves to the live stream
  const attachVideoElement = useCallback(
    (el: HTMLVideoElement | null) => {
      if (!el) return;
      consumerVideoElementsRef.current.add(el);
      if (stream && stream.active) {
        if (el.srcObject !== stream) {
          el.srcObject = stream;
        }
        el.play().catch(() => {});
      }
    },
    [stream]
  );

  // Sync internal master video element
  useEffect(() => {
    if (internalVideoRef.current && stream && cameraStatus === 'active') {
      if (internalVideoRef.current.srcObject !== stream) {
        internalVideoRef.current.srcObject = stream;
      }
      internalVideoRef.current.play().catch((e) => console.warn('Video play sync warning:', e));
    }
  }, [stream, cameraStatus]);

  // MediaPipe initialization
  useEffect(() => {
    isMountedRef.current = true;
    let cancelled = false;

    if (cameraStatus === 'active') {
      setTrackingStatus('initializing');
      getHandLandmarkerInstance()
        .then((landmarker) => {
          if (!cancelled && isMountedRef.current) {
            landmarkerRef.current = landmarker;
            setIsModelReady(true);
            setTrackingStatus('no-hands');
          }
        })
        .catch((err) => {
          console.warn('Shared HandLandmarker init error:', err);
          if (!cancelled && isMountedRef.current) {
            setTrackingStatus('unavailable');
          }
        });
    } else {
      setTrackingStatus('unavailable');
      setDetectedHands([]);
    }

    return () => {
      cancelled = true;
    };
  }, [cameraStatus]);

  // Video frame inference loop driven by the dedicated internalVideoRef
  useEffect(() => {
    if (cameraStatus !== 'active' || !isModelReady) {
      if (animFrameIdRef.current) {
        cancelAnimationFrame(animFrameIdRef.current);
        animFrameIdRef.current = null;
      }
      setDetectedHands([]);
      return;
    }

    let running = true;

    const processFrame = () => {
      if (!running || !isMountedRef.current) return;

      const video = internalVideoRef.current;
      const landmarker = landmarkerRef.current;

      if (video && video.readyState >= 2 && landmarker) {
        const currentTime = video.currentTime;
        if (currentTime !== lastVideoTimeRef.current) {
          lastVideoTimeRef.current = currentTime;
          const startTimeMs = performance.now();

          try {
            const results = landmarker.detectForVideo(video, startTimeMs);

            if (results && results.landmarks && results.landmarks.length > 0) {
              const handsList: DetectedHand[] = [];

              for (let i = 0; i < results.landmarks.length; i++) {
                const landmarksRaw = results.landmarks[i];
                const handednessCategory = results.handednesses?.[i]?.[0];
                const rawHandedness = handednessCategory?.categoryName || (i === 0 ? 'Right' : 'Left');
                const score = handednessCategory?.score || 0.85;

                // Adjust for mirrored front-facing selfie camera
                const userPhysicalHand: Handedness = rawHandedness === 'Left' ? 'Right' : 'Left';

                const { states, count } = classifyFingerStates(landmarksRaw, userPhysicalHand);

                handsList.push({
                  handedness: userPhysicalHand,
                  score,
                  landmarks: landmarksRaw,
                  extendedFingers: states,
                  fingerCount: count,
                });
              }

              setDetectedHands(handsList);

              const hasLeft = handsList.some((h) => h.handedness === 'Left');
              const hasRight = handsList.some((h) => h.handedness === 'Right');

              if (hasLeft && hasRight) {
                setTrackingStatus('both-hands');
              } else if (hasLeft) {
                setTrackingStatus('left-only');
              } else if (hasRight) {
                setTrackingStatus('right-only');
              } else {
                setTrackingStatus('no-hands');
              }
            } else {
              setDetectedHands([]);
              setTrackingStatus('no-hands');
            }
          } catch (e) {
            // Drop frame on busy loop
          }
        }
      }

      animFrameIdRef.current = requestAnimationFrame(processFrame);
    };

    animFrameIdRef.current = requestAnimationFrame(processFrame);

    return () => {
      running = false;
      if (animFrameIdRef.current) {
        cancelAnimationFrame(animFrameIdRef.current);
        animFrameIdRef.current = null;
      }
    };
  }, [cameraStatus, isModelReady]);

  // Cleanup on provider unmount
  useEffect(() => {
    return () => {
      stopTracks(stream);
    };
  }, [stream, stopTracks]);

  // Compute Primary Spatial Index Finger
  const primaryHand = detectedHands[0] || null;
  let primaryIndexFinger = null;

  if (primaryHand && primaryHand.landmarks && primaryHand.landmarks.length >= 21) {
    const tip = primaryHand.landmarks[8];
    const thumb = primaryHand.landmarks[4];
    const isPinching = Math.hypot(tip.x - thumb.x, tip.y - thumb.y) < 0.08;

    primaryIndexFinger = {
      x: 1 - tip.x, // Mirrored X: 0 on left of screen, 1 on right of screen
      y: tip.y,
      z: tip.z,
      rawX: tip.x,
      rawY: tip.y,
      isExtended: primaryHand.extendedFingers.index,
      isPinching,
      handedness: primaryHand.handedness,
    };
  }

  const isFist = primaryHand ? primaryHand.fingerCount === 0 : false;
  const extendedCount = primaryHand ? primaryHand.fingerCount : 0;

  return (
    <HandTrackingContext.Provider
      value={{
        cameraStatus,
        isCameraActive: cameraStatus === 'active' && !!stream && stream.active,
        errorDetails,
        videoRef: internalVideoRef,
        startCamera,
        stopCamera,
        detectedHands,
        trackingStatus,
        isModelReady,
        primaryIndexFinger,
        primaryHand,
        isFist,
        extendedCount,
        stream,
        attachVideoElement,
      }}
    >
      {/* Permanent, dedicated hidden video element driving computer vision inference uninterrupted */}
      <video
        ref={internalVideoRef}
        autoPlay
        muted
        playsInline
        className="fixed -top-[9999px] -left-[9999px] opacity-0 pointer-events-none w-1 h-1"
      />
      {children}
    </HandTrackingContext.Provider>
  );
};

export function useSharedHandTracking() {
  const context = useContext(HandTrackingContext);
  if (!context) {
    throw new Error('useSharedHandTracking must be used within a HandTrackingProvider');
  }
  return context;
}
