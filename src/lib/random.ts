/** Inclusive-exclusive integer in [0, length). Uses crypto when no rng is injected. */
export function randomIndex(length: number, rng?: () => number): number {
  if (length <= 0 || !Number.isFinite(length)) {
    throw new Error('Cannot pick from an empty list');
  }
  if (rng) {
    const value = rng();
    if (value <= 0) return 0;
    if (value >= 1) return length - 1;
    return Math.min(length - 1, Math.floor(value * length));
  }
  const cryptoObj = globalThis.crypto;
  if (!cryptoObj?.getRandomValues) {
    return Math.min(length - 1, Math.floor(Math.random() * length));
  }
  const max = Math.floor(0x1_0000_0000 / length) * length;
  const buf = new Uint32Array(1);
  let x = 0;
  do {
    cryptoObj.getRandomValues(buf);
    x = buf[0];
  } while (x >= max);
  return x % length;
}

export function resolveIndex(length: number, forcedIndex: number | null, rng?: () => number): number {
  if (forcedIndex !== null && forcedIndex >= 0 && forcedIndex < length && Number.isInteger(forcedIndex)) {
    return forcedIndex;
  }
  return randomIndex(length, rng);
}

export function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function shuffleInPlace<T>(items: T[], rng: () => number = Math.random): T[] {
  for (let i = items.length - 1; i > 0; i--) {
    const j = randomIndex(i + 1, rng);
    [items[i], items[j]] = [items[j], items[i]];
  }
  return items;
}

export function permutation(length: number, rng: () => number = Math.random): number[] {
  return shuffleInPlace(
    Array.from({ length }, (_, i) => i),
    rng,
  );
}
