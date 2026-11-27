import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { uid } from '../lib/defaults';
import { SoundEngine, type SoundKind } from '../lib/sounds';
import { loadHistory, loadLists, loadSettings, saveHistory, saveLists, saveSettings } from '../lib/storage';
import type { HistoryEntry, ListCategory, Settings } from '../types';

interface AppContextValue {
  settings: Settings;
  updateSettings: (patch: Partial<Settings>) => void;
  reduceMotion: boolean;
  lists: ListCategory[];
  setLists: (next: ListCategory[] | ((prev: ListCategory[]) => ListCategory[])) => void;
  history: HistoryEntry[];
  addHistory: (entry: Omit<HistoryEntry, 'id' | 'date'>) => void;
  deleteHistory: (id: string) => void;
  clearHistory: () => void;
  play: (kind: SoundKind) => void;
}

const AppContext = createContext<AppContextValue | null>(null);

function browserStorage(): Storage {
  return localStorage;
}

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [settings, setSettings] = useState<Settings>(() => loadSettings(browserStorage()));
  const [lists, setListsState] = useState<ListCategory[]>(() => loadLists(browserStorage()));
  const [history, setHistory] = useState<HistoryEntry[]>(() => loadHistory(browserStorage()));
  const [osReduce, setOsReduce] = useState(() => window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  const soundRef = useRef(new SoundEngine());

  const reduceMotion = settings.reducedMotion || !settings.animation || osReduce;

  useEffect(() => {
    document.documentElement.dataset.theme = settings.theme;
    document.documentElement.dataset.reduce = reduceMotion ? 'true' : 'false';
    saveSettings(settings, browserStorage());
    soundRef.current.attach(settings);
  }, [settings, reduceMotion]);

  useEffect(() => {
    if (settings.sound && settings.music) soundRef.current.startMusic();
    else soundRef.current.stopMusic();
  }, [settings.sound, settings.music]);

  useEffect(() => {
    const media = window.matchMedia('(prefers-reduced-motion: reduce)');
    const onChange = () => setOsReduce(media.matches);
    media.addEventListener('change', onChange);
    return () => media.removeEventListener('change', onChange);
  }, []);

  const updateSettings = useCallback((patch: Partial<Settings>) => {
    setSettings((prev) => {
      const next = { ...prev, ...patch };
      soundRef.current.attach(next);
      if (!next.sound || !next.music) soundRef.current.stopMusic();
      else if (patch.music === true || (patch.sound === true && next.music)) soundRef.current.startMusic();
      return next;
    });
  }, []);

  const setLists = useCallback((next: ListCategory[] | ((prev: ListCategory[]) => ListCategory[])) => {
    setListsState((prev) => {
      const resolved = typeof next === 'function' ? next(prev) : next;
      saveLists(resolved, browserStorage());
      return resolved;
    });
  }, []);

  const addHistory = useCallback((entry: Omit<HistoryEntry, 'id' | 'date'>) => {
    setHistory((prev) => {
      const resolved: HistoryEntry[] = [
        { ...entry, id: uid(), date: new Date().toISOString(), options: [...entry.options] },
        ...prev,
      ].slice(0, 100);
      saveHistory(resolved, browserStorage());
      return resolved;
    });
  }, []);

  const deleteHistory = useCallback((id: string) => {
    setHistory((prev) => {
      const resolved = prev.filter((entry) => entry.id !== id);
      saveHistory(resolved, browserStorage());
      return resolved;
    });
  }, []);

  const clearHistory = useCallback(() => {
    setHistory([]);
    saveHistory([], browserStorage());
  }, []);

  const play = useCallback((kind: SoundKind) => {
    soundRef.current.play(kind);
  }, []);

  const value = useMemo(
    () => ({
      settings,
      updateSettings,
      reduceMotion,
      lists,
      setLists,
      history,
      addHistory,
      deleteHistory,
      clearHistory,
      play,
    }),
    [settings, updateSettings, reduceMotion, lists, setLists, history, addHistory, deleteHistory, clearHistory, play],
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}
