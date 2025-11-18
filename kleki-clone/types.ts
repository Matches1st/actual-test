export enum ToolType {
  BRUSH = 'BRUSH',
  HAND = 'HAND',
  ZOOM_IN = 'ZOOM_IN',
  ZOOM_OUT = 'ZOOM_OUT',
  PIPETTE = 'PIPETTE'
}

export enum BrushType {
  HARD = 'HARD',
  SOFT = 'SOFT',
  SKETCHY = 'SKETCHY',
  SQUARE = 'SQUARE'
}

export interface HSV {
  h: number; // 0-360
  s: number; // 0-100
  v: number; // 0-100
}

export interface BrushSettings {
  size: number;
  opacity: number;
  scatter: number;
  type: BrushType;
  lockAlpha: boolean;
  stabilizer: number;
}

export interface Layer {
  id: number;
  name: string;
  visible: boolean;
  opacity: number;
  // In a real app, this would hold canvas data refs
}