export type CoinFace = 'heads' | 'tails';

export function normalizeDeg(deg: number): number {
  if (!Number.isFinite(deg)) return 0;
  return ((deg % 360) + 360) % 360;
}

/** rotateX: 0° shows heads, 180° shows tails. */
export function faceAtRotation(rotationX: number): CoinFace {
  const mod = normalizeDeg(rotationX);
  const distHeads = Math.min(mod, 360 - mod);
  const distTails = Math.abs(mod - 180);
  return distHeads <= distTails ? 'heads' : 'tails';
}

export function coinRotationForFace(face: CoinFace, minFlips: number, fromRotation = 0): number {
  const targetMod = face === 'heads' ? 0 : 180;
  const currentMod = normalizeDeg(fromRotation);
  let delta = normalizeDeg(targetMod - currentMod);
  if (delta < 1) delta += 360;
  const flips = Math.max(2, Math.floor(minFlips));
  return fromRotation + flips * 360 + delta;
}
