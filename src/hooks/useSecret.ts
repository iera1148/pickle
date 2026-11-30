import { useEffect, useRef, useState } from 'react';
import { normalizeQueue } from '../lib/secret';

export function useSecret(length: number) {
  const [queue, setQueue] = useState<number[]>([]);
  useEffect(() => {
    setQueue((current) => {
      const next = normalizeQueue(current, length);
      if (next.length === current.length && next.every((value, index) => value === current[index])) return current;
      return next;
    });
  }, [length]);
  return [queue, setQueue] as const;
}

export function useMounted() {
  const alive = useRef(true);
  useEffect(() => {
    alive.current = true;
    return () => {
      alive.current = false;
    };
  }, []);
  return alive;
}
