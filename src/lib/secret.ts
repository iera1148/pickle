export const SECRET_QUEUE_MAX = 10;

/** Keep only in-range indexes, in the host's order, capped at 10. */
export function normalizeQueue(queue: readonly number[], length: number): number[] {
  if (length <= 0) return [];
  const next: number[] = [];
  for (const index of queue) {
    if (next.length >= SECRET_QUEUE_MAX) break;
    if (Number.isInteger(index) && index >= 0 && index < length) next.push(index);
  }
  return next;
}

/** Take the next in-range result. An empty queue means this play is random. */
export function consumeSecret(queue: readonly number[], length: number): { index: number | null; queue: number[] } {
  const normalized = normalizeQueue(queue, length);
  if (normalized.length === 0) return { index: null, queue: [] };
  return { index: normalized[0], queue: normalized.slice(1) };
}

/**
 * Take the first queued index that is still eligible. Ineligible entries stay
 * in place so a later play can still use them in order.
 */
export function consumeEligible(
  queue: readonly number[],
  eligible: readonly number[],
): { index: number | null; queue: number[] } {
  const allowed = new Set(eligible);
  const index = queue.findIndex((item) => allowed.has(item));
  if (index < 0) return { index: null, queue: [...queue] };
  const next = queue.slice();
  const [picked] = next.splice(index, 1);
  return { index: picked, queue: next };
}

export function resizeQueue(queue: readonly number[], count: number, length: number): number[] {
  const size = Math.max(0, Math.min(SECRET_QUEUE_MAX, Math.floor(count)));
  if (length <= 0 || size === 0) return [];
  const next = normalizeQueue(queue, length).slice(0, size);
  while (next.length < size) next.push(0);
  return next;
}

/** Drop removed options and shift the indexes that remain. */
export function shiftQueue(queue: readonly number[], removed: ReadonlySet<number>): number[] {
  return queue.flatMap((item) => {
    if (removed.has(item)) return [];
    let shift = 0;
    for (const index of removed) if (index < item) shift += 1;
    return [item - shift];
  });
}

/** Read and remove the next queued result. The updater runs before this returns. */
export function pullSecret(setQueue: (update: (current: number[]) => number[]) => void, length: number): number | null {
  let index: number | null = null;
  setQueue((current) => {
    const taken = consumeSecret(current, length);
    index = taken.index;
    return taken.queue;
  });
  return index;
}

export function pullEligible(
  setQueue: (update: (current: number[]) => number[]) => void,
  eligible: readonly number[],
): number | null {
  let index: number | null = null;
  setQueue((current) => {
    const taken = consumeEligible(current, eligible);
    index = taken.index;
    return taken.queue;
  });
  return index;
}
