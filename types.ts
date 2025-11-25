import { Modality } from "@google/genai";

export interface Message {
  id: string;
  role: 'user' | 'model';
  text: string;
  timestamp: number;
}

export enum ImageSize {
  SIZE_1K = "1K",
  SIZE_2K = "2K",
  SIZE_4K = "4K"
}

export interface SessionData {
  id: string;
  topic: string;
  script: string;
  imageUrl: string;
  audioBuffer: AudioBuffer | null;
  createdAt: number;
}

export interface AIOptions {
  imageSize: ImageSize;
}

// Window augmentation for AI Studio key selection
declare global {
  interface AIStudio {
    hasSelectedApiKey: () => Promise<boolean>;
    openSelectKey: () => Promise<void>;
  }

  interface Window {
    webkitAudioContext: typeof AudioContext;
  }
}