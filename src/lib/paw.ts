import { randomIndex } from './random';

/** Prowl, fake a tap on the real option, step away, then end on `target`. */
export function pawPath(count: number, target: number, rng: () => number = Math.random): number[] {
  if (count <= 0) throw new Error('No options for Lucky Paw');
  if (target < 0 || target >= count) throw new Error('Paw target out of range');
  const other = () => {
    if (count === 1) return 0;
    let idx = randomIndex(count, rng);
    if (idx === target) idx = (idx + 1) % count;
    return idx;
  };
  const looks = 6 + Math.floor(rng() * 3);
  const path: number[] = [];
  for (let i = 0; i < looks; i++) {
    let idx = other();
    if (path.length > 0 && idx === path[path.length - 1]) idx = (idx + 1) % count;
    path.push(idx);
  }
  const leave = other();
  const away = leave === target ? (target + 1) % count : leave;
  path.push(target, away, target);
  return path;
}
