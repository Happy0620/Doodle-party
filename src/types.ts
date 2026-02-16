export interface Doodle {
  id: string;
  imageData: string | null; // Base64 string of the drawing
  authorName: string;
  timestamp: number;
}

export interface PartySettings {
  name: string;
  totalSlots: number;
  themeColor: string;
}

export type AppScreen = 'WELCOME' | 'SETUP' | 'GRID' | 'DRAWING' | 'RESULT';

export interface Point {
  x: number;
  y: number;
}
