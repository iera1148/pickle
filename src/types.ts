export type GameId =
  | 'spin'
  | 'flip'
  | 'frogs'
  | 'boxes'
  | 'paw'
  | 'darts'
  | 'picker'
  | 'roulette';

export type ThemeName = 'strawberry' | 'matcha' | 'blueberry' | 'peach' | 'rainbow';

export interface Settings {
  sound: boolean;
  music: boolean;
  volume: number;
  animation: boolean;
  reducedMotion: boolean;
  theme: ThemeName;
}

export interface SavedList {
  id: string;
  name: string;
  items: string[];
}

export interface ListCategory {
  id: string;
  name: string;
  lists: SavedList[];
}

export interface HistoryEntry {
  id: string;
  date: string;
  game: GameId;
  question: string;
  options: string[];
  winner: string;
}

export interface LaunchState {
  question?: string;
  options?: string[];
}

export interface GameMeta {
  id: GameId;
  path: string;
  name: string;
  description: string;
  emoji: string;
  color: string;
  ink: string;
  min: number;
  max: number;
}
