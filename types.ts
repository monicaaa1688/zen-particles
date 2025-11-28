export enum ShapeType {
  HEART = 'Heart',
  FLOWER = 'Flower',
  SATURN = 'Saturn',
  BUDDHA = 'Buddha', // Represented by a complex Meditating figure approximation
  FIREWORKS = 'Fireworks',
  SPHERE = 'Sphere'
}

export interface AppState {
  currentShape: ShapeType;
  particleColor: string;
  particleCount: number;
  interactionStrength: number; // 0 (open hand) to 1 (closed fist)
  handDetected: boolean;
}

export interface HandLandmarkerResult {
  landmarks: { x: number; y: number; z: number }[][];
}
