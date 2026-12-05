export interface RacePlan {
  winnerIndex: number;
  finals: number[];
  positionAt: (frogIndex: number, t: number) => number;
}

function smoothstep(u: number): number {
  const x = Math.min(1, Math.max(0, u));
  return x * x * (3 - 2 * x);
}

/**
 * Builds a race whose positions are free to swap mid-track, then resolves so
 * `winnerIndex` is strictly first at t = 1 and is the only frog on the finish line.
 * Non-winners never reach 100. Visual bob is applied by the component, not here.
 */
export function planRace(count: number, winnerIndex: number, rng: () => number = Math.random): RacePlan {
  if (count < 2 || count > 35) throw new Error('Frog race needs 2–35 entrants');
  if (!Number.isInteger(winnerIndex) || winnerIndex < 0 || winnerIndex >= count) {
    throw new Error('Winner index out of range');
  }

  const times = [0, 0.2, 0.4, 0.58, 0.74, 0.88, 1];
  const waypoints: number[][] = [];
  const finals: number[] = [];

  for (let i = 0; i < count; i++) {
    const isWinner = i === winnerIndex;
    const pts = [0];
    let prev = 0;
    const midTimes = [0.2, 0.4, 0.58, 0.74, 0.88];
    for (let k = 0; k < midTimes.length; k++) {
      const ceiling = isWinner ? 82 : 90;
      const step = 6 + rng() * 14;
      let next = Math.min(ceiling, prev + step, midTimes[k] * (isWinner ? 96 : 108));
      next = Math.max(next, prev + 2);
      pts.push(next);
      prev = next;
    }
    if (isWinner) {
      pts.push(100);
      finals.push(100);
    } else {
      const end = Math.min(96, Math.max(prev + 1.5, 86 + rng() * 8));
      pts.push(end);
      finals.push(end);
    }
    waypoints.push(pts);
  }

  const rivalPool = waypoints.map((_, i) => i).filter((i) => i !== winnerIndex);
  const rival = rivalPool[Math.floor(rng() * rivalPool.length)] ?? (winnerIndex + 1) % count;
  const pen = times.length - 2;
  const lead = waypoints[winnerIndex][pen] + 5 + rng() * 7;
  waypoints[rival][pen] = Math.min(93, Math.max(waypoints[rival][pen], lead));
  if (waypoints[rival][pen] >= waypoints[rival][pen + 1]) {
    waypoints[rival][pen + 1] = Math.min(96, waypoints[rival][pen] + 1.2);
    finals[rival] = waypoints[rival][pen + 1];
  }
  for (let k = 1; k < waypoints[rival].length; k++) {
    if (waypoints[rival][k] < waypoints[rival][k - 1]) {
      waypoints[rival][k] = Math.min(k === waypoints[rival].length - 1 ? 96 : 93, waypoints[rival][k - 1] + 0.8);
    }
  }

  function positionAt(frogIndex: number, t: number): number {
    const pts = waypoints[frogIndex];
    const clamped = Math.min(1, Math.max(0, t));
    let k = 0;
    while (k < times.length - 2 && clamped > times[k + 1]) k += 1;
    const span = times[k + 1] - times[k];
    const u = span === 0 ? 1 : (clamped - times[k]) / span;
    const pos = pts[k] + (pts[k + 1] - pts[k]) * smoothstep(u);
    if (frogIndex === winnerIndex) return Math.min(100, Math.max(0, pos));
    return Math.min(96.5, Math.max(0, pos));
  }

  return { winnerIndex, finals, positionAt };
}

export function leaderAt(plan: RacePlan, count: number, t: number): number {
  let best = 0;
  let bestPos = -Infinity;
  for (let i = 0; i < count; i++) {
    const pos = plan.positionAt(i, t);
    if (pos > bestPos) {
      bestPos = pos;
      best = i;
    }
  }
  return best;
}
