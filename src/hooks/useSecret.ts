import { useEffect, useRef, useState } from 'react';

export function useSecret(length: number) {
  const [secret, setSecret] = useState<number | null>(null);
  useEffect(() => {
    if (secret !== null && (secret < 0 || secret >= length)) setSecret(null);
  }, [length, secret]);
  return [secret, setSecret] as const;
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
