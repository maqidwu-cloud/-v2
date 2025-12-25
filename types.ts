
import { ThreeElements } from '@react-three/fiber';

export interface UploadedImage {
  id: string;
  url: string;
}

export interface TreeConfig {
  particleCount: number;
  treeHeight: number;
  baseRadius: number;
  colorStart: string;
  colorEnd: string;
}

// Global augmentation for React Three Fiber elements to be recognized by TypeScript
declare global {
  namespace JSX {
    interface IntrinsicElements {
      [elemName: string]: any;
    }
  }
}

// Augment the fiber module as well
declare module '@react-three/fiber' {
  interface ThreeElements {
    [elemName: string]: any;
  }
}
