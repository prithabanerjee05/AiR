export type DrawingTool = 'brush' | 'eraser';

export type CanvasBackground = 'white' | 'icy-blue' | 'dark' | 'transparent';

export interface StrokePoint {
  x: number;
  y: number;
}

export interface DrawingStroke {
  id: string;
  points: StrokePoint[];
  color: string;
  size: number;
  tool: DrawingTool;
}

export interface SavedArtwork {
  id: string;
  title: string;
  createdAt: number;
  dataUrl: string; // Base64 PNG snapshot
  strokeCount: number;
  background: CanvasBackground;
}

export type GestureDetectionState =
  | 'camera-inactive'
  | 'camera-active'
  | 'hand-detected'
  | 'drawing-active'
  | 'drawing-paused'
  | 'hand-not-detected';

export interface GestureControlStatus {
  state: GestureDetectionState;
  extendedFingers: number;
  isIndexPointing: boolean;
  isFist: boolean;
  handX?: number;
  handY?: number;
  confidence: number;
}
