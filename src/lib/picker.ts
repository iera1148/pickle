import { randomIndex, resolveIndex } from './random';

export interface PickResult {
  winners: { value: string; index: number }[];
}

/**
 * Draws `count` winners from options not in `exclude` (matched by label).
 * Secret force applies only to a single draw, and only if that option is still eligible.
 */
export function pickWinners(
  options: string[],
  count: number,
  exclude: string[],
  forcedIndex: number | null,
  rng?: () => number,
): PickResult {
  const excluded = new Set(exclude);
  const available = options
    .map((value, index) => ({ value, index }))
    .filter((item) => item.value.trim() && !excluded.has(item.value));
  const want = Math.max(0, Math.min(count, available.length));
  if (want === 0) return { winners: [] };

  const winners: { value: string; index: number }[] = [];
  const pool = [...available];

  if (want === 1) {
    const forced =
      forcedIndex !== null && pool.some((item) => item.index === forcedIndex) ? forcedIndex : null;
    const localIndexes = pool.map((item) => item.index);
    const chosen = forced !== null ? forced : localIndexes[resolveIndex(pool.length, null, rng)];
    const hit = pool.find((item) => item.index === chosen);
    if (hit) winners.push(hit);
    return { winners };
  }

  while (winners.length < want && pool.length > 0) {
    const take = randomIndex(pool.length, rng);
    winners.push(pool[take]);
    pool.splice(take, 1);
  }
  return { winners };
}

export function parseList(text: string): string[] {
  return text
    .split(/[\n\t,]+/)
    .map((part) => part.trim())
    .filter(Boolean);
}

export function dedupeOptions(options: string[]): string[] {
  const seen = new Set<string>();
  const next: string[] = [];
  for (const option of options) {
    const trimmed = option.trim();
    const key = trimmed.toLowerCase();
    if (!key || seen.has(key)) continue;
    seen.add(key);
    next.push(trimmed);
  }
  return next;
}
