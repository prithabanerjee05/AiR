import { Handedness } from '@/types/handTrackingTypes';

export interface FingerStates {
  thumb: boolean;
  index: boolean;
  middle: boolean;
  ring: boolean;
  pinky: boolean;
}

export interface DetailedGestureResult {
  handedness: Handedness;
  fingerStates: FingerStates;
  fingerCount: number;
  confidence: number;
  isStable: boolean;
  stableFrames: number;
}

export interface RecognizedOperatorEvent {
  operator: string;
  fingerCount: number;
  handedness: Handedness;
  timestamp: number;
}

export interface RecognizedNumberEvent {
  number: number;
  fingerCount: number;
  handedness: Handedness | 'Both';
  timestamp: number;
  leftCount?: number;
  rightCount?: number;
}
