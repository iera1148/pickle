export function cx(...parts: Array<string | false | null | undefined>): string {
  return parts.filter(Boolean).join(' ');
}

export function wait(ms: number): Promise<void> {
  return new Promise((resolve) => {
    window.setTimeout(resolve, ms);
  });
}

export function easeOutQuart(t: number): number {
  return 1 - (1 - t) ** 4;
}

/** Fast at first, then a long crawl. Always 0 at the start and exactly 1 at the end. */
export function easeSuspense(t: number): number {
  if (t <= 0) return 0;
  if (t >= 1) return 1;
  if (t < 0.5) return (t / 0.5) * 0.78;
  if (t < 0.8) {
    const u = (t - 0.5) / 0.3;
    return 0.78 + (1 - (1 - u) ** 2) * 0.16;
  }
  const u = (t - 0.8) / 0.2;
  return 0.94 + (1 - (1 - u) ** 3) * 0.06;
}

/**
 * A real wheel: a short wind-up, a fast spin, then a long slowdown you can watch.
 * Always 0 at the start and exactly 1 at the end.
 */
export function easeWheel(t: number): number {
  if (t <= 0) return 0;
  if (t >= 1) return 1;
  if (t < 0.22) {
    const u = t / 0.22;
    return u * u * 0.08;
  }
  if (t < 0.46) {
    const u = (t - 0.22) / 0.24;
    return 0.08 + u * 0.5;
  }
  const u = (t - 0.46) / 0.54;
  return 0.58 + (1 - (1 - u) ** 4) * 0.42;
}

export function animateNumber(options: {
  from: number;
  to: number;
  duration: number;
  onUpdate: (value: number) => void;
  onDone?: () => void;
  ease?: (t: number) => number;
}): () => void {
  const start = performance.now();
  const ease = options.ease ?? easeOutQuart;
  let raf = 0;
  let stopped = false;
  const frame = (now: number) => {
    if (stopped) return;
    const t = Math.min(1, (now - start) / Math.max(1, options.duration));
    const value = options.from + (options.to - options.from) * ease(t);
    options.onUpdate(t === 1 ? options.to : value);
    if (t < 1) raf = requestAnimationFrame(frame);
    else options.onDone?.();
  };
  raf = requestAnimationFrame(frame);
  return () => {
    stopped = true;
    cancelAnimationFrame(raf);
  };
}
