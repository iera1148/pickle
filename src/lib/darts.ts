import { normalizeDeg } from './spin';

/** Degrees clockwise from the top, at the center of the segment. */
export function dartAngleForSegment(index: number, count: number): number {
  if (count <= 0) throw new Error('Dartboard needs segments');
  if (index < 0 || index >= count) throw new Error('Dart segment out of range');
  const slice = 360 / count;
  return (index + 0.5) * slice;
}

export function segmentIndexAtDartAngle(angleDeg: number, count: number): number {
  if (count <= 0) throw new Error('Dartboard needs segments');
  const slice = 360 / count;
  const angle = normalizeDeg(angleDeg);
  let index = Math.floor(angle / slice + 1e-9);
  if (index >= count) index = count - 1;
  if (index < 0) index = 0;
  return index;
}

export function dartPoint(index: number, count: number, cx: number, cy: number, radius: number): { x: number; y: number } {
  const angle = dartAngleForSegment(index, count);
  const theta = ((angle - 90) * Math.PI) / 180;
  const r = radius * 0.62;
  return { x: cx + r * Math.cos(theta), y: cy + r * Math.sin(theta) };
}
