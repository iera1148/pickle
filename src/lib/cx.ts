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
 * A real wheel: it starts turning immediately, keeps spinning, then slows
 * so each slice is visible. Always 0 at the start and exactly 1 at the end.
 */
export function easeWheel(t: number): number {
  if (t <= 0) return 0;
  if (t >= 1) return 1;
  if (t < 0.22) return (t / 0.22) * 0.48;
  const u = (t - 0.22) / 0.78;
  return 0.48 + (1 - (1 - u) ** 5) * 0.52;
}

/**
 * Secret Spin's 15-second show: a short wind-up, a fast middle, then slow
 * clicks. Always 0 at the start and exactly 1 at the end.
 */
export function easeSpinShow(t: number): number {
  if (t <= 0) return 0;
  if (t >= 1) return 1;
  if (t < 0.15) return (t / 0.15) * 0.08;
  if (t < 0.48) return 0.08 + ((t - 0.15) / 0.33) * 0.72;
  const u = (t - 0.48) / 0.52;
  return 0.8 + (1 - (1 - u) ** 4) * 0.2;
}

/**
 * Secret Spin's 25-second show. Phase boundaries in time: 12% (3s) wind-up,
 * 48% (12s) full speed, 24% (6s) slowdown, 16% (4s) final crawl.
 * Speed is continuous at every boundary, ends in a near-stop micro-creep, and
 * always 0 at the start and exactly 1 at the end.
 */
export function easeSpinDrama(t: number): number {
  if (t <= 0) return 0;
  if (t >= 1) return 1;
  if (t < 0.12) {
    // Phase 1 — anticipation: slow build that smoothly accelerates.
    const u = t / 0.12;
    return 0.075 * u * u;
  }
  if (t < 0.6) {
    // Phase 2 — high-speed spinning at a steady pace.
    return 0.075 + (t - 0.12) * 1.219;
  }
  if (t < 0.84) {
    // Phase 3 — suspenseful slowdown, losing speed steadily.
    const u = (t - 0.6) / 0.24;
    return 0.66 + 0.24 * (1.219 * u + ((1.114 - 1.219) * u * u) / 2);
  }
  // Phase 4 — final suspense: eases almost to a stop, then micro-creeps in.
  const u = (t - 0.84) / 0.16;
  if (u < 0.6) return 0.94 + 0.16 * 1.114 * (u - (u * u) / 1.2);
  return 0.9935 + 0.1016 * 0.16 * (u - 0.6);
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
