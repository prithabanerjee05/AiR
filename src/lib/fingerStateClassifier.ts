import { NormalizedLandmark, Handedness } from '@/types/handTrackingTypes';
import { FingerStates } from '@/types/gestureTypes';

/**
 * Robust, rotation-invariant finger extension classifier using vector geometry.
 * Evaluates finger joint distances from palm base (landmark 0) and inter-joint vectors
 * rather than simplistic Y-axis comparisons.
 */
export function classifyFingerStates(
  landmarks: NormalizedLandmark[],
  _handedness?: Handedness
): { states: FingerStates; count: number } {
  if (!landmarks || landmarks.length < 21) {
    return {
      states: { thumb: false, index: false, middle: false, ring: false, pinky: false },
      count: 0,
    };
  }

  const wrist = landmarks[0];

  // Helper: 2D distance between two landmarks
  const dist = (p1: NormalizedLandmark, p2: NormalizedLandmark) =>
    Math.hypot(p1.x - p2.x, p1.y - p2.y);

  // Helper for 4 fingers (Index, Middle, Ring, Pinky):
  // A finger is extended if its fingertip is significantly further from the wrist
  // than its PIP (proximal interphalangeal) and MCP (knuckle) joints.
  // This holds true regardless of hand rotation in 2D space.
  const isFingerExtended = (tipIdx: number, dipIdx: number, pipIdx: number, mcpIdx: number) => {
    const dWristTip = dist(wrist, landmarks[tipIdx]);
    const dWristDip = dist(wrist, landmarks[dipIdx]);
    const dWristPip = dist(wrist, landmarks[pipIdx]);
    const dWristMcp = dist(wrist, landmarks[mcpIdx]);

    // Extension condition: fingertip is further than DIP and PIP from the wrist
    const extensionRatio = dWristTip / (dWristPip + 0.0001);
    const dipRatio = dWristDip / (dWristMcp + 0.0001);

    return extensionRatio > 1.15 && dipRatio > 1.05;
  };

  const indexExtended = isFingerExtended(8, 7, 6, 5);
  const middleExtended = isFingerExtended(12, 11, 10, 9);
  const ringExtended = isFingerExtended(16, 15, 14, 13);
  const pinkyExtended = isFingerExtended(20, 19, 18, 17);

  // Thumb evaluation:
  // Evaluates thumb tip (4) relative to MCP (2), CMC (1) and pinky base (17).
  const thumbTip = landmarks[4];
  const thumbIp = landmarks[3];
  const thumbMcp = landmarks[2];
  const pinkyMcp = landmarks[17];

  const dThumbTipPinky = dist(thumbTip, pinkyMcp);
  const dThumbIpPinky = dist(thumbIp, pinkyMcp);
  const dThumbMcpPinky = dist(thumbMcp, pinkyMcp);

  // Thumb is extended when spread outward away from the palm base
  const dWristThumbTip = dist(wrist, thumbTip);
  const dWristThumbMcp = dist(wrist, thumbMcp);

  const thumbExtended =
    (dThumbTipPinky > dThumbMcpPinky * 1.25 || dThumbTipPinky > dThumbIpPinky * 1.1) &&
    dWristThumbTip > dWristThumbMcp * 1.2;

  const states: FingerStates = {
    thumb: thumbExtended,
    index: indexExtended,
    middle: middleExtended,
    ring: ringExtended,
    pinky: pinkyExtended,
  };

  const count =
    (thumbExtended ? 1 : 0) +
    (indexExtended ? 1 : 0) +
    (middleExtended ? 1 : 0) +
    (ringExtended ? 1 : 0) +
    (pinkyExtended ? 1 : 0);

  return { states, count };
}
