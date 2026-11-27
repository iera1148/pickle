/** Item-units to translate so `index` sits in the window after several full cycles. */
export function reelTranslateForIndex(index: number, count: number, minCycles: number): number {
  if (count <= 0) throw new Error('Reel is empty');
  if (index < 0 || index >= count) throw new Error('Reel index out of range');
  const cycles = Math.max(3, Math.floor(minCycles));
  return cycles * count + index;
}

export function indexAtReelTranslate(translate: number, count: number): number {
  if (count <= 0) throw new Error('Reel is empty');
  const rounded = Math.round(translate);
  return ((rounded % count) + count) % count;
}
