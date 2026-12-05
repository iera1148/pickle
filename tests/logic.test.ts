import { describe, expect, it } from 'vitest';
import { assignBoxIndices } from '../src/lib/boxes';
import { coinRotationForFace, faceAtRotation } from '../src/lib/coin';
import { dartAngleForSegment, segmentIndexAtDartAngle } from '../src/lib/darts';
import { recommendGame } from '../src/lib/games';
import { applyRemove, applyShuffle, dropPicked } from '../src/lib/options';
import { consumeEligible, consumeSecret, resizeQueue, shiftQueue } from '../src/lib/secret';
import { pawPath } from '../src/lib/paw';
import { dedupeOptions, parseList, pickWinners } from '../src/lib/picker';
import { mulberry32, randomIndex, resolveIndex } from '../src/lib/random';
import { leaderAt, planRace } from '../src/lib/race';
import { indexAtReelTranslate, reelTranslateForIndex } from '../src/lib/reel';
import { easeSpinDrama, easeSpinShow, easeSuspense, easeSuspense55, easeWheel } from '../src/lib/cx';
import { centeredRotation, rotationForSegment, segmentIndexAtRotation } from '../src/lib/spin';
import { createMemoryStorage, loadHistory, loadLists, loadSettings, saveHistory, saveLists, saveSettings, STORAGE_KEYS } from '../src/lib/storage';
import type { HistoryEntry } from '../src/types';

describe('secret spin math', () => {
  it('lands on the forced segment for many sizes, indexes, and start angles', () => {
    for (let count = 2; count <= 24; count++) {
      for (let index = 0; index < count; index++) {
        for (const from of [0, 12, 90, 180, 359, 720 + 33, -40]) {
          for (const spins of [1, 5, 8, 10]) {
            const rotation = rotationForSegment(index, count, spins, from);
            expect(rotation).toBeGreaterThan(from);
            expect(segmentIndexAtRotation(rotation, count)).toBe(index);
            expect(segmentIndexAtRotation(centeredRotation(index, count), count)).toBe(index);
          }
        }
      }
    }
  });

  it('treats a point just inside each slice as that slice', () => {
    for (let count = 2; count <= 12; count++) {
      const slice = 360 / count;
      for (let index = 0; index < count; index++) {
        const angleFromTop = index * slice + slice * 0.15;
        const rotation = (360 - angleFromTop) % 360;
        expect(segmentIndexAtRotation(rotation, count)).toBe(index);
      }
    }
  });
});

describe('coin force', () => {
  it('stops on the predetermined face', () => {
    for (const face of ['heads', 'tails'] as const) {
      for (const from of [0, 20, 180, 270, 540, -15]) {
        for (const flips of [2, 4, 6]) {
          const rotation = coinRotationForFace(face, flips, from);
          expect(rotation).toBeGreaterThan(from);
          expect(faceAtRotation(rotation)).toBe(face);
        }
      }
    }
  });
});

describe('frog race force', () => {
  it('finishes with the predetermined frog strictly first', () => {
    for (let count = 2; count <= 10; count++) {
      for (let winner = 0; winner < count; winner++) {
        for (let trial = 0; trial < 25; trial++) {
          const plan = planRace(count, winner, mulberry32(count * 1000 + winner * 50 + trial));
          expect(plan.winnerIndex).toBe(winner);
          expect(plan.positionAt(winner, 1)).toBe(100);
          for (let i = 0; i < count; i++) {
            if (i === winner) continue;
            expect(plan.positionAt(i, 1)).toBeLessThan(97);
            expect(plan.positionAt(i, 1)).toBeLessThan(plan.positionAt(winner, 1));
          }
          expect(leaderAt(plan, count, 1)).toBe(winner);
          expect(leaderAt(plan, count, 0.995)).toBe(winner);
        }
      }
    }
  });
});

describe('boxes, darts, paw, reel, picker', () => {
  it('puts the forced option in the forced box and keeps a permutation', () => {
    for (let count = 2; count <= 8; count++) {
      for (let optionIndex = 0; optionIndex < count; optionIndex++) {
        for (let boxIndex = 0; boxIndex < count; boxIndex++) {
          const assigned = assignBoxIndices(count, { optionIndex, boxIndex }, mulberry32(count + optionIndex * 8 + boxIndex));
          expect(assigned[boxIndex]).toBe(optionIndex);
          expect([...assigned].sort((a, b) => a - b)).toEqual(Array.from({ length: count }, (_, i) => i));
        }
      }
    }
  });

  it('hits the predetermined dart segment', () => {
    for (let count = 2; count <= 12; count++) {
      for (let index = 0; index < count; index++) {
        expect(segmentIndexAtDartAngle(dartAngleForSegment(index, count), count)).toBe(index);
      }
    }
  });

  it('ends the paw path on the forced option', () => {
    for (let count = 2; count <= 8; count++) {
      for (let target = 0; target < count; target++) {
        const path = pawPath(count, target, mulberry32(99 + count * 3 + target));
        expect(path[path.length - 1]).toBe(target);
        expect(path[path.length - 3]).toBe(target);
        expect(path[path.length - 2]).not.toBe(target);
        expect(path.length).toBeGreaterThan(2);
        for (const step of path) expect(step).toBeGreaterThanOrEqual(0);
        for (const step of path) expect(step).toBeLessThan(count);
      }
    }
  });

  it('stops the reel on the forced index', () => {
    for (let count = 2; count <= 24; count++) {
      for (let index = 0; index < count; index++) {
        for (const cycles of [4, 7]) {
          const translate = reelTranslateForIndex(index, count, cycles);
          expect(indexAtReelTranslate(translate, count)).toBe(index);
        }
      }
    }
  });

  it('forces the next single pick and draws fairly for a batch', () => {
    const options = ['A', 'B', 'C', 'D'];
    const forced = pickWinners(options, 1, [], 2, mulberry32(1));
    expect(forced.winners.map((item) => item.value)).toEqual(['C']);
    const skipped = pickWinners(options, 1, ['C'], 2, mulberry32(1));
    expect(skipped.winners[0].value).not.toBe('C');
    const many = pickWinners(options, 3, [], 0, mulberry32(4));
    expect(many.winners).toHaveLength(3);
    expect(new Set(many.winners.map((item) => item.index)).size).toBe(3);
  });
});

describe('suspense easing', () => {
  it('starts at 0, ends at exactly 1, and only moves forward', () => {
    expect(easeSuspense(0)).toBe(0);
    expect(easeSuspense(1)).toBe(1);
    let previous = -1;
    for (let step = 0; step <= 20; step++) {
      const value = easeSuspense(step / 20);
      expect(value).toBeGreaterThanOrEqual(previous);
      expect(value).toBeLessThanOrEqual(1);
      previous = value;
    }
  });

  it('winds up, spins fast, then slows, and still ends at exactly 1', () => {
    expect(easeSpinShow(0)).toBe(0);
    expect(easeSpinShow(1)).toBe(1);
    expect(easeSpinShow(0.15)).toBeCloseTo(0.08, 5);
    expect(easeSpinShow(0.48)).toBeCloseTo(0.8, 5);
    let previous = -1;
    for (let step = 0; step <= 40; step++) {
      const value = easeSpinShow(step / 40);
      expect(value).toBeGreaterThanOrEqual(previous);
      expect(value).toBeLessThanOrEqual(1);
      previous = value;
    }
  });


  it('55-second drama arc: monotonic, continuous, exact endpoints, five phases', () => {
    expect(easeSuspense55(0)).toBe(0);
    expect(easeSuspense55(1)).toBe(1);
    let previous = -1;
    for (let step = 0; step <= 550; step++) {
      const value = easeSuspense55(step / 550);
      expect(value).toBeGreaterThanOrEqual(previous);
      expect(value).toBeLessThanOrEqual(1);
      previous = value;
    }
    // Phase boundary progress: ~6% after anticipation, ~65% after the main run,
    // ~95% after slowdown, and a near-stop before the final glide.
    expect(easeSuspense55(5 / 55)).toBeCloseTo(0.06, 2);
    expect(easeSuspense55(30 / 55)).toBeCloseTo(0.6515, 2);
    expect(easeSuspense55(45 / 55)).toBeCloseTo(0.9455, 2);
    expect(easeSuspense55(52 / 55)).toBeCloseTo(0.9908, 2);
  });

  it('25-second spin drama stays continuous and monotonic', () => {
    expect(easeSpinDrama(0)).toBe(0);
    expect(easeSpinDrama(1)).toBe(1);
    let previous = -1;
    for (let step = 0; step <= 500; step++) {
      const value = easeSpinDrama(step / 500);
      expect(value).toBeGreaterThanOrEqual(previous);
      previous = value;
    }
  });

  it('spins like a wheel and still ends at exactly 1', () => {
    expect(easeWheel(0)).toBe(0);
    expect(easeWheel(1)).toBe(1);
    let previous = -1;
    for (let step = 0; step <= 40; step++) {
      const value = easeWheel(step / 40);
      expect(value).toBeGreaterThanOrEqual(previous);
      expect(value).toBeLessThanOrEqual(1);
      previous = value;
    }
  });

  it('keeps a wheel settle wobble on the forced slice', () => {
    for (let count = 2; count <= 24; count++) {
      const slice = 360 / count;
      const amp = Math.min(6, slice * 0.22);
      for (let index = 0; index < count; index++) {
        const target = rotationForSegment(index, count, 14, 33);
        expect(segmentIndexAtRotation(target, count)).toBe(index);
        expect(segmentIndexAtRotation(target + amp, count)).toBe(index);
        expect(segmentIndexAtRotation(target - amp * 0.65, count)).toBe(index);
      }
    }
  });

  it('keeps a coin wobble on the forced face', () => {
    for (const face of ['heads', 'tails'] as const) {
      const target = coinRotationForFace(face, 8, 40);
      expect(faceAtRotation(target)).toBe(face);
      for (const amp of [16, -11, 7, -3, 5]) {
        expect(faceAtRotation(target + amp)).toBe(face);
      }
    }
  });
});

describe('helpers', () => {
  it('resolves forced indexes and stays inside random bounds', () => {
    expect(resolveIndex(5, 3)).toBe(3);
    expect(resolveIndex(5, 9, () => 0.2)).toBe(1);
    expect(resolveIndex(5, null, () => 0)).toBe(0);
    const rng = mulberry32(7);
    const seen = new Set<number>();
    for (let i = 0; i < 200; i++) seen.add(randomIndex(4, rng));
    expect([...seen].sort()).toEqual([0, 1, 2, 3]);
  });

  it('recommends a game from the option count', () => {
    expect(recommendGame(['A', 'B'])).toBe('flip');
    expect(recommendGame(['A', 'B', 'C'])).toBe('frogs');
    expect(recommendGame(Array.from({ length: 8 }, (_, i) => `N${i}`))).toBe('spin');
    expect(recommendGame(Array.from({ length: 14 }, (_, i) => `N${i}`))).toBe('picker');
  });

  it('parses, dedupes, and remaps secret indexes', () => {
    expect(parseList('A, B\nC\tD')).toEqual(['A', 'B', 'C', 'D']);
    expect(dedupeOptions(['A', ' a ', 'B', 'B'])).toEqual(['A', 'B']);
    expect(applyRemove(['A', 'B', 'C'], 0, [2, 0])).toEqual({ options: ['B', 'C'], secret: [1] });
    expect(applyRemove(['A', 'B', 'C'], 1, [1, 2, 0])).toEqual({ options: ['A', 'C'], secret: [1, 0] });
    const shuffled = applyShuffle(['A', 'B', 'C', 'D'], [2, 0], mulberry32(3));
    expect(shuffled.items).toHaveLength(4);
    expect(shuffled.items[shuffled.secret[0]]).toBe('C');
    expect(shuffled.items[shuffled.secret[1]]).toBe('A');
  });
});

describe('secret queue', () => {
  it('plays queued results in order, then becomes random', () => {
    let queue = resizeQueue([], 3, 4);
    queue = [2, 0, 2];
    const landed: number[] = [];
    for (let play = 0; play < 3; play++) {
      const taken = consumeSecret(queue, 4);
      queue = taken.queue;
      const index = resolveIndex(4, taken.index);
      landed.push(index);
      expect(segmentIndexAtRotation(rotationForSegment(index, 4, 8, 20), 4)).toBe(index);
    }
    expect(landed).toEqual([2, 0, 2]);
    const empty = consumeSecret(queue, 4);
    expect(empty.index).toBeNull();
    expect(empty.queue).toEqual([]);
    expect(resolveIndex(4, empty.index, () => 0.5)).toBe(2);
  });

  it('caps the queue at 10 and skips a result that cannot be drawn yet', () => {
    expect(resizeQueue([1, 2, 3], 12, 5)).toHaveLength(10);
    expect(resizeQueue([1, 2], 0, 5)).toEqual([]);
    const skipped = consumeEligible([3, 1, 0], [0, 1]);
    expect(skipped.index).toBe(1);
    expect(skipped.queue).toEqual([3, 0]);
    expect(shiftQueue([0, 2, 4], new Set([2]))).toEqual([0, 3]);
    expect(dropPicked(['A', 'B', 'C', 'D'], [2, 0, 3], [0])).toEqual({
      options: ['B', 'C', 'D'],
      secret: [1, 2],
    });
  });
});

describe('localStorage', () => {
  it('round-trips settings, lists, and history', () => {
    const storage = createMemoryStorage();
    const seeded = loadLists(storage);
    expect(seeded.map((category) => category.name)).toEqual(['Classroom', 'Friends', 'Events', 'Food']);
    expect(storage.getItem(STORAGE_KEYS.lists)).toBeTruthy();

    const edited = seeded.map((category) =>
      category.id === 'food'
        ? {
            ...category,
            lists: category.lists.map((list) => (list.id === 'food-meals' ? { ...list, items: ['Ramen', 'Salad'] } : list)),
          }
        : category,
    );
    saveLists(edited, storage);
    expect(loadLists(storage)[3].lists.find((list) => list.id === 'food-meals')?.items).toEqual(['Ramen', 'Salad']);

    saveSettings({ sound: false, music: true, volume: 0.4, animation: false, reducedMotion: true, theme: 'matcha' }, storage);
    expect(loadSettings(storage)).toMatchObject({ sound: false, music: true, volume: 0.4, theme: 'matcha', reducedMotion: true });

    const entry: HistoryEntry = {
      id: 'h1',
      date: '2026-11-26T12:00:00.000Z',
      game: 'spin',
      question: 'Who answers?',
      options: ['Aisha', 'Ben'],
      winner: 'Ben',
    };
    saveHistory([entry], storage);
    expect(loadHistory(storage)).toEqual([entry]);

    storage.setItem(STORAGE_KEYS.settings, '{not json');
    expect(loadSettings(storage).theme).toBe('strawberry');
  });
});
