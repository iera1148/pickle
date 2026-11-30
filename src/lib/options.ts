import { permutation } from './random';

export function applyRemove(options: string[], index: number, secret: number[]) {
  const next = options.filter((_, i) => i !== index);
  const nextSecret = secret.flatMap((item) => {
    if (item === index) return [];
    if (item > index) return [item - 1];
    return [item];
  });
  return { options: next, secret: nextSecret };
}

export function applyShuffle<T>(items: T[], secret: number[], rng?: () => number) {
  const perm = permutation(items.length, rng);
  const next = perm.map((i) => items[i]);
  const nextSecret = secret.map((item) => perm.indexOf(item)).filter((item) => item >= 0);
  return { items: next, secret: nextSecret, perm };
}

export const SEGMENT_COLORS = [
  '#FF6B9D',
  '#C4B5FD',
  '#FFE566',
  '#7DD3FC',
  '#6EE7B7',
  '#FDBA74',
  '#F9A8D4',
  '#A5B4FC',
  '#FDE68A',
  '#67E8F9',
  '#86EFAC',
  '#FCA5A5',
  '#FDBA74',
  '#93C5FD',
  '#F0ABFC',
  '#BEF264',
];

export function colorForIndex(index: number): string {
  return SEGMENT_COLORS[index % SEGMENT_COLORS.length];
}

export function alignColors(optionsLength: number, colors: string[]): string[] {
  return Array.from({ length: optionsLength }, (_, i) => colors[i] || colorForIndex(i));
}
