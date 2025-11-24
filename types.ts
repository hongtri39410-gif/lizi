
export type VisualStyle = 'DIGITAL' | 'QUANTUM' | 'MATRIX';

export interface RenderConfig {
  visualStyle: VisualStyle;
  pixelSize: number; // Resolution: Size of each particle cell (Low = High Res, High = Low Res)
  sensitivity: number; // Motion threshold (0-1)
  friction: number; // How quickly particles slow down (0-1)
  returnSpeed: number; // How fast they snap back to origin (0-1)
  explosionForce: number; // How much they scatter on motion
  scale: number; // Global particle scale
}

export interface AudioData {
  bass: number;
  mid: number;
  treble: number;
  isPlaying: boolean;
}

export interface Particle {
  x: number; // Current X
  y: number; // Current Y
  originX: number; // Target grid X
  originY: number; // Target grid Y
  vx: number;
  vy: number;
  color: string; // Current RGB color
  active: boolean; // Is currently affected by motion?
}
