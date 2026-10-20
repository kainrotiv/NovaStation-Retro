export type ConsoleSystem = 'snes' | 'ps1' | 'ps2';

export interface GameItem {
  id: string;
  title: string;
  system: ConsoleSystem;
  year: number;
  genre: string;
  developer: string;
  description: string;
  accentColor: string;
  size: string;
  isBuiltIn: boolean;
  nativeResolution: string;
  soundChip: string;
  mediaFormat: string;
  romData?: ArrayBuffer | string;
  cartridgeDesign?: {
    shellColor: string;
    labelAccent: string;
    serialCode: string;
    chipBadge?: string;
  };
}

export interface SaveState {
  id: string;
  gameId: string;
  slot: number;
  date: string;
  thumbnail?: string;
  stateData: any;
}

export type EmulatorState = 'IDLE' | 'LOADING' | 'PLAYING' | 'PAUSED';

export interface ControllerState {
  up: boolean;
  down: boolean;
  left: boolean;
  right: boolean;
  a: boolean; // Circle / A
  b: boolean; // Cross / B
  x: boolean; // Triangle / X
  y: boolean; // Square / Y
  l1: boolean;
  r1: boolean;
  l2: boolean;
  r2: boolean;
  select: boolean;
  start: boolean;
}

export interface GamepadInfo {
  connected: boolean;
  id: string;
  type: 'playstation' | 'xbox' | 'nintendo' | 'generic' | 'none';
}
