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
 * Shared 55-second suspense arc used by every game. Phase boundaries in time:
 * 9% (5s) anticipation, 45% (25s) main run, 27% (15s) slowdown,
 * 13% (7s) maximum-suspense near-stops, 5% (3s) final reveal.
 * Monotonic, continuous at every boundary, always 0 at start and exactly 1 at end.
 */
export function easeSuspense55(t: number): number {
  if (t <= 0) return 0;
  if (t >= 1) return 1;
  if (t < 0.09) {
    // Phase 1 — anticipation: gentle build that smoothly accelerates.
    const u = t / 0.09;
    return 0.06 * u * u;
  }
  if (t < 0.545) {
    // Phase 2 — main run: steady, exciting pace.
    return 0.06 + (t - 0.09) * 1.3;
  }
  if (t < 0.818) {
    // Phase 3 — suspenseful slowdown, speed easing from 1.3 to 1.15.
    const u = (t - 0.545) / 0.273;
    return 0.6515 + 0.24 * (1.3 * u + ((1.15 - 1.3) * u * u) / 2);
  }
  if (t < 0.945) {
    // Phase 4 — maximum suspense: decelerate almost to a stop by u=0.55,
    // then a slow dramatic creep. Never reverses.
    const u = (t - 0.818) / 0.127;
    if (u <= 0.55) {
      const v = u / 0.55;
      return 0.9455 + 0.0372 * (2 * v - v * v);
    }
    return 0.9827 + 0.0081 * ((u - 0.55) / 0.45);
  }
  // Phase 5 — final reveal: glide onto the result.
  const u = (t - 0.945) / 0.055;
  return 0.9908 + 0.0092 * (u * u * (3 - 2 * u));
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
