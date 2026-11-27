import { createSeedLists, DEFAULT_SETTINGS } from './defaults';
import type { HistoryEntry, ListCategory, Settings, ThemeName } from '../types';

export interface Kv {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
  removeItem(key: string): void;
}

export const STORAGE_KEYS = {
  settings: 'pickle.settings.v1',
  lists: 'pickle.lists.v1',
  history: 'pickle.history.v1',
  pickerExcluded: 'pickle.picker.excluded.v1',
} as const;

const THEMES: ThemeName[] = ['strawberry', 'matcha', 'blueberry', 'peach', 'rainbow'];

function readJson<T>(storage: Kv, key: string): T | null {
  try {
    const raw = storage.getItem(key);
    if (!raw) return null;
    return JSON.parse(raw) as T;
  } catch {
    return null;
  }
}

export function loadSettings(storage: Kv): Settings {
  const parsed = readJson<Partial<Settings>>(storage, STORAGE_KEYS.settings);
  if (!parsed) return { ...DEFAULT_SETTINGS };
  const volume = typeof parsed.volume === 'number' ? Math.min(1, Math.max(0, parsed.volume)) : DEFAULT_SETTINGS.volume;
  const theme = parsed.theme && THEMES.includes(parsed.theme) ? parsed.theme : DEFAULT_SETTINGS.theme;
  return {
    sound: parsed.sound !== false,
    music: parsed.music === true,
    volume,
    animation: parsed.animation !== false,
    reducedMotion: parsed.reducedMotion === true,
    theme,
  };
}

export function saveSettings(settings: Settings, storage: Kv): void {
  storage.setItem(STORAGE_KEYS.settings, JSON.stringify(settings));
}

function isCategory(value: unknown): value is ListCategory {
  if (!value || typeof value !== 'object') return false;
  const category = value as ListCategory;
  return typeof category.id === 'string' && typeof category.name === 'string' && Array.isArray(category.lists);
}

export function loadLists(storage: Kv): ListCategory[] {
  const parsed = readJson<unknown>(storage, STORAGE_KEYS.lists);
  if (!Array.isArray(parsed) || parsed.length === 0 || !parsed.every(isCategory)) {
    const seed = createSeedLists();
    storage.setItem(STORAGE_KEYS.lists, JSON.stringify(seed));
    return seed;
  }
  return parsed.map((category) => ({
    id: category.id,
    name: category.name,
    lists: category.lists
      .filter((list) => list && typeof list.id === 'string' && typeof list.name === 'string' && Array.isArray(list.items))
      .map((list) => ({
        id: list.id,
        name: list.name,
        items: list.items.filter((item) => typeof item === 'string'),
      })),
  }));
}

export function saveLists(lists: ListCategory[], storage: Kv): void {
  storage.setItem(STORAGE_KEYS.lists, JSON.stringify(lists));
}

export function loadHistory(storage: Kv): HistoryEntry[] {
  const parsed = readJson<unknown>(storage, STORAGE_KEYS.history);
  if (!Array.isArray(parsed)) return [];
  return parsed.filter((entry): entry is HistoryEntry => {
    if (!entry || typeof entry !== 'object') return false;
    const item = entry as HistoryEntry;
    return typeof item.id === 'string' && typeof item.game === 'string' && Array.isArray(item.options) && typeof item.winner === 'string';
  });
}

export function saveHistory(entries: HistoryEntry[], storage: Kv): void {
  storage.setItem(STORAGE_KEYS.history, JSON.stringify(entries.slice(0, 100)));
}

export function createMemoryStorage(initial?: Record<string, string>): Kv & { dump: () => Record<string, string> } {
  const map = new Map<string, string>(Object.entries(initial ?? {}));
  return {
    getItem: (key) => (map.has(key) ? map.get(key)! : null),
    setItem: (key, value) => {
      map.set(key, value);
    },
    removeItem: (key) => {
      map.delete(key);
    },
    dump: () => Object.fromEntries(map.entries()),
  };
}
