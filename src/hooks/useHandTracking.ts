import { useState, useEffect, useRef } from 'react';
import {
  DetectedHand,
  HandTrackingStatus,
  NormalizedLandmark,
  Handedness,
} from '@/types/handTrackingTypes';
import { getHandLandmarkerInstance } from '@/lib/handLandmarkerService';
import type { HandLandmarker } from '@mediapipe/tasks-vision';

interface UseHandTrackingProps {
  videoRef: React.RefObject<HTMLVideoElement | null>;
  isCameraActive: boolean;
  onHandsDetected?: (hands: DetectedHand[]) => void;
}

export function useHandTracking({
  videoRef,
  isCameraActive,
  onHandsDetected,
}: UseHandTrackingProps) {
  const [detectedHands, setDetectedHands] = useState<DetectedHand[]>([]);
  const [trackingStatus, setTrackingStatus] = useState<HandTrackingStatus>('unavailable');
  const [isModelReady, setIsModelReady] = useState(false);

  const landmarkerRef = useRef<HandLandmarker | null>(null);
  const animFrameIdRef = useRef<number | null>(null);
  const lastVideoTimeRef = useRef<number>(-1);
  const isMountedRef = useRef<boolean>(true);

  // Initialize MediaPipe HandLandmarker Model
  useEffect(() => {
    isMountedRef.current = true;
    let cancelled = false;

    if (isCameraActive) {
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
          console.warn('MediaPipe HandLandmarker initialization error:', err);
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
  }, [isCameraActive]);

  // Compute finger extension from 21 landmarks
  const analyzeFingers = (landmarks: NormalizedLandmark[]) => {
    const isExtended = (tipIdx: number, pipIdx: number, mcpIdx: number) => {
      const tip = landmarks[tipIdx];
      const pip = landmarks[pipIdx];
      const mcp = landmarks[mcpIdx];
      // For upright hands: tip is higher (lower Y in normalized coords) than pip & mcp
      return tip.y < pip.y && pip.y < mcp.y + 0.05;
    };

    // Thumb: compare tip to IP/MCP in X direction depending on hand orientation
    const thumbTip = landmarks[4];
    const thumbMcp = landmarks[2];
    const wrist = landmarks[0];

    // Distance-based thumb extension check
    const thumbDist = Math.hypot(thumbTip.x - wrist.x, thumbTip.y - wrist.y);
    const thumbMcpDist = Math.hypot(thumbMcp.x - wrist.x, thumbMcp.y - wrist.y);
    const thumbExtended = thumbDist > thumbMcpDist * 1.25;

    const indexExtended = isExtended(8, 6, 5);
    const middleExtended = isExtended(12, 10, 9);
    const ringExtended = isExtended(16, 14, 13);
    const pinkyExtended = isExtended(20, 18, 17);

    const count =
      (thumbExtended ? 1 : 0) +
      (indexExtended ? 1 : 0) +
      (middleExtended ? 1 : 0) +
      (ringExtended ? 1 : 0) +
      (pinkyExtended ? 1 : 0);

    return {
      extendedFingers: {
        thumb: thumbExtended,
        index: indexExtended,
        middle: middleExtended,
        ring: ringExtended,
        pinky: pinkyExtended,
      },
      fingerCount: count,
    };
  };

  // Real-Time Frame Processing Loop
  useEffect(() => {
    if (!isCameraActive || !isModelReady) {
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

      const video = videoRef.current;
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
                // In standard MediaPipe video mode, handedness is estimated.
                // Because video is visually mirrored with CSS -scale-x-100:
                // MediaPipe's "Left" label corresponds to the user's actual Right Hand in mirrored webcam view,
                // and "Right" corresponds to the user's Left Hand.
                const handednessCategory = results.handednesses?.[i]?.[0];
                const rawHandedness = handednessCategory?.categoryName || (i === 0 ? 'Right' : 'Left');
                const score = handednessCategory?.score || 0.85;

                // Adjust for mirrored front-facing selfie webcam:
                // If camera is mirrored, user's physical Right hand appears on the right of screen.
                const userPhysicalHand: Handedness = rawHandedness === 'Left' ? 'Right' : 'Left';

                const { extendedFingers, fingerCount } = analyzeFingers(landmarksRaw);

                handsList.push({
                  handedness: userPhysicalHand,
                  score,
                  landmarks: landmarksRaw,
                  extendedFingers,
                  fingerCount,
                });
              }

              // Update state
              setDetectedHands(handsList);
              onHandsDetected?.(handsList);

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
              onHandsDetected?.([]);
              setTrackingStatus('no-hands');
            }
          } catch (e) {
            // Drop frame gracefully on busy video processing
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
  }, [isCameraActive, isModelReady, videoRef, onHandsDetected]);

  return {
    detectedHands,
    trackingStatus,
    isModelReady,
  };
}
