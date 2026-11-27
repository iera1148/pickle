import { shuffleInPlace } from './random';

/** Returns boxIndex -> optionIndex. Forced pair is swapped into place after a real shuffle. */
export function assignBoxIndices(
  count: number,
  forced: { optionIndex: number; boxIndex: number } | null,
  rng: () => number = Math.random,
): number[] {
  if (count <= 0) throw new Error('No boxes to assign');
  const indices = shuffleInPlace(
    Array.from({ length: count }, (_, i) => i),
    rng,
  );
  if (
    forced &&
    Number.isInteger(forced.optionIndex) &&
    Number.isInteger(forced.boxIndex) &&
    forced.optionIndex >= 0 &&
    forced.optionIndex < count &&
    forced.boxIndex >= 0 &&
    forced.boxIndex < count
  ) {
    const current = indices.indexOf(forced.optionIndex);
    if (current !== forced.boxIndex) {
      [indices[forced.boxIndex], indices[current]] = [indices[current], indices[forced.boxIndex]];
    }
  }
  return indices;
}

export function randomBoxAssignment(count: number, rng?: () => number): number[] {
  return assignBoxIndices(count, null, rng);
}
