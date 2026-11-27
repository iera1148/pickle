export function normalizeDeg(deg: number): number {
  if (!Number.isFinite(deg)) return 0;
  return ((deg % 360) + 360) % 360;
}

/**
 * Wheel geometry: equal slices, pointer fixed at the top.
 * Segment i occupies [i * slice, (i + 1) * slice) measured clockwise from the top.
 * Positive rotation is clockwise, matching CSS / SVG rotate().
 */
export function segmentIndexAtRotation(rotationDeg: number, count: number): number {
  if (count <= 0) throw new Error('Wheel needs at least one segment');
  const slice = 360 / count;
  const rotation = normalizeDeg(rotationDeg);
  let originalAtTop = normalizeDeg(360 - rotation);
  if (originalAtTop >= 360 - 1e-6) originalAtTop = 0;
  let index = Math.floor(originalAtTop / slice + 1e-9);
  if (index >= count) index = 0;
  if (index < 0) index = 0;
  return index;
}

/** Rotation that parks the center of `index` exactly under the top pointer. */
export function centeredRotation(index: number, count: number): number {
  if (count <= 0) throw new Error('Wheel needs at least one segment');
  if (index < 0 || index >= count) throw new Error('Segment index out of range');
  const slice = 360 / count;
  const center = (index + 0.5) * slice;
  return normalizeDeg(360 - center);
}

/**
 * Forward clockwise rotation from `fromRotation` that stops on the center of `index`
 * after at least `minSpins` full turns.
 */
export function rotationForSegment(
  index: number,
  count: number,
  minSpins: number,
  fromRotation = 0,
): number {
  const targetMod = centeredRotation(index, count);
  const currentMod = normalizeDeg(fromRotation);
  let delta = normalizeDeg(targetMod - currentMod);
  if (delta < 1) delta += 360;
  const spins = Math.max(1, Math.floor(minSpins));
  return fromRotation + spins * 360 + delta;
}
