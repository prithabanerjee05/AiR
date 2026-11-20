export interface NormalizedLandmark {
  x: number;
  y: number;
  z: number;
}

export type Handedness = 'Left' | 'Right';

export interface DetectedHand {
  handedness: Handedness;
  score: number;
  landmarks: NormalizedLandmark[];
  extendedFingers: {
    thumb: boolean;
    index: boolean;
    middle: boolean;
    ring: boolean;
    pinky: boolean;
  };
  fingerCount: number;
}

export type HandTrackingStatus =
  | 'no-hands'
  | 'left-only'
  | 'right-only'
  | 'both-hands'
  | 'tracking-lost'
  | 'initializing'
  | 'unavailable';

export interface HandLandmarkConnection {
  start: number;
  end: number;
}

export const HAND_CONNECTIONS: HandLandmarkConnection[] = [
  // Wrist to Palm base
  { start: 0, end: 1 },
  { start: 1, end: 2 },
  { start: 2, end: 3 },
  { start: 3, end: 4 }, // Thumb

  { start: 0, end: 5 },
  { start: 5, end: 6 },
  { start: 6, end: 7 },
  { start: 7, end: 8 }, // Index

  { start: 5, end: 9 },
  { start: 9, end: 10 },
  { start: 10, end: 11 },
  { start: 11, end: 12 }, // Middle

  { start: 9, end: 13 },
  { start: 13, end: 14 },
  { start: 14, end: 15 },
  { start: 15, end: 16 }, // Ring

  { start: 13, end: 17 },
  { start: 0, end: 17 },
  { start: 17, end: 18 },
  { start: 18, end: 19 },
  { start: 19, end: 20 }, // Pinky
];
