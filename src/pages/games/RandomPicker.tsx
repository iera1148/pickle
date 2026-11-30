import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { GameShell, PlayNote } from '../../components/GameShell';
import { OptionEditor } from '../../components/OptionEditor';
import { ResultModal } from '../../components/ResultModal';
import { SecretHost } from '../../components/SecretHost';
import { useApp } from '../../context/AppContext';
import { useLaunch } from '../../hooks/useLaunch';
import { useMounted, useSecret } from '../../hooks/useSecret';
import { animateNumber, cx, easeWheel, wait } from '../../lib/cx';
import { optionProblem } from '../../lib/games';
import { dedupeOptions, pickWinners } from '../../lib/picker';
import { indexAtReelTranslate, reelTranslateForIndex } from '../../lib/reel';
import { STORAGE_KEYS } from '../../lib/storage';

const STARTERS = ['Aisha', 'Ben', 'Chloe', 'Diego', 'Elena', 'Farid'];
const ITEM_H = 108;
type PickerStyle = 'popup' | 'card' | 'slot' | 'letters';

function loadExcluded(): string[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.pickerExcluded);
    const parsed = raw ? (JSON.parse(raw) as unknown) : [];
    return Array.isArray(parsed) ? parsed.filter((item) => typeof item === 'string') : [];
  } catch {
    return [];
  }
}

export function RandomPicker() {
  const launch = useLaunch(STARTERS);
  const location = useLocation();
  const { play, addHistory, reduceMotion } = useApp();
  const [options, setOptions] = useState(launch.options);
  const [snapshot, setSnapshot] = useState(launch.options);
  const [secret, setSecret] = useSecret(options.length);
  const [excluded, setExcluded] = useState<string[]>(loadExcluded);
  const [excludeOn, setExcludeOn] = useState(true);
  const [removeWinner, setRemoveWinner] = useState(false);
  const [pickCount, setPickCount] = useState(1);
  const [style, setStyle] = useState<PickerStyle>('card');
  const [busy, setBusy] = useState(false);
  const [stageText, setStageText] = useState('Ready when you are');
  const [slam, setSlam] = useState(false);
  const [show, setShow] = useState(false);
  const [winner, setWinner] = useState('');
  const stripRef = useRef<HTMLDivElement>(null);
  const offsetRef = useRef(0);
  const cancelRef = useRef<(() => void) | null>(null);
  const alive = useMounted();
  const problem = optionProblem(options, 1, 300);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.pickerExcluded, JSON.stringify(excluded));
  }, [excluded]);

  useEffect(() => {
    const state = location.state as { options?: string[]; question?: string } | null;
    const next = state?.options?.map((item) => item.trim()).filter(Boolean);
    if (!next?.length) return;
    setOptions(next);
    setSnapshot(next);
    if (state?.question) launch.setQuestion(state.question);
    // Replay should refill the picker even though this page keeps its own list.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [location.key]);

  useEffect(() => () => cancelRef.current?.(), []);

  function editOptions(next: string[]) {
    setOptions(next);
    setSnapshot(next);
    setExcluded([]);
  }

  function paint(offset: number) {
    offsetRef.current = offset;
    if (stripRef.current) stripRef.current.style.transform = `translateY(${-offset * ITEM_H + ITEM_H}px)`;
  }

  async function decelerate(finalLabel: string, names: string[]) {
    const decoys = names.map((name) => name.trim()).filter((name) => name && name !== finalLabel);
    const source = decoys.length ? decoys : names;
    const steps = reduceMotion ? 4 : 16;
    setSlam(false);
    for (let i = 0; i < steps; i++) {
      if (!alive.current) return;
      const last = i === steps - 1;
      setStageText(last ? finalLabel : source[i % source.length] || '…');
      setSlam(last);
      if (last) play('thud');
      else if (!reduceMotion) play('tick');
      await wait(reduceMotion ? 50 : 80 + i * i * 8);
    }
  }

  async function scramble(name: string) {
    const alphabet = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
    const steps = reduceMotion ? 3 : 16;
    setSlam(false);
    for (let step = 0; step <= steps; step++) {
      if (!alive.current) return;
      const reveal = Math.floor((step / steps) * name.length);
      const frame = name
        .split('')
        .map((char, index) => {
          if (step === steps || index < reveal) return char;
          if (char === ' ') return ' ';
          return alphabet[Math.floor(Math.random() * alphabet.length)];
        })
        .join('');
      setStageText(frame);
      setSlam(step === steps);
      await wait(reduceMotion ? 24 : 40 + step * step * 6);
    }
    play('thud');
  }

  async function draw() {
    if (busy || problem) return;
    const count = Math.max(1, Math.min(pickCount, options.length));
    const blocked = excludeOn ? excluded : [];
    const result = pickWinners(options, count, blocked, count === 1 ? secret : null);
    if (result.winners.length === 0) {
      setStageText('Everyone eligible has already been picked. Reset to start over.');
      return;
    }
    const label = result.winners.map((item) => item.value).join(' · ');
    const pool = options
      .map((value, index) => ({ value, index }))
      .filter((item) => item.value.trim() && !blocked.includes(item.value));
    setBusy(true);
    setShow(false);
    setSlam(false);
    play('whoosh');

    if (style === 'letters') {
      await scramble(label);
    } else if (style !== 'slot') {
      await decelerate(label, options);
    } else {
      const reelIndex = Math.max(0, pool.findIndex((item) => item.index === result.winners[0].index));
      const count = pool.length;
      const parked = count ? ((offsetRef.current % count) + count) % count : 0;
      paint(parked);
      const target = reelTranslateForIndex(reelIndex, count, reduceMotion ? 1 : 10);
      setStageText('Spinning the names…');
      await new Promise<void>((resolve) => {
        let last = -1;
        cancelRef.current?.();
        cancelRef.current = animateNumber({
          from: parked,
          to: target,
          duration: reduceMotion ? 420 : 15000,
          ease: easeWheel,
          onUpdate: (value) => {
            paint(value);
            const idx = indexAtReelTranslate(value, count);
            if (idx !== last) {
              last = idx;
              if (!reduceMotion) play('tick');
            }
          },
          onDone: () => {
            paint(target);
            resolve();
          },
        });
      });
      if (!alive.current) return;
      const landed = pool[indexAtReelTranslate(target, count)];
      const rest = result.winners.filter((item) => item.index !== landed?.index).map((item) => item.value);
      await wait(reduceMotion ? 280 : 1200);
      if (!alive.current) return;
      setStageText([landed?.value, ...rest].filter(Boolean).join(' · '));
      setSlam(true);
      play('thud');
    }

    if (!alive.current) return;
    await wait(reduceMotion ? 360 : 1200);
    if (!alive.current) return;
    setWinner(label);
    setShow(true);
    setBusy(false);
    play('fanfare');
    addHistory({
      game: 'picker',
      question: launch.question,
      options: options.map((option) => option.trim()),
      winner: label,
    });
    if (excludeOn) {
      setExcluded((prev) => [...prev, ...result.winners.map((item) => item.value)]);
    }
    if (removeWinner) {
      const removed = new Set(result.winners.map((item) => item.index));
      setOptions((prev) => prev.filter((_, index) => !removed.has(index)));
      setSecret((current) => {
        if (current === null) return null;
        if (removed.has(current)) return null;
        return current - [...removed].filter((index) => index < current).length;
      });
    }
  }

  const pool = options.filter((option) => option.trim() && !(excludeOn && excluded.includes(option)));
  const copies = Array.from({ length: 16 }, () => pool).flat();

  useLayoutEffect(() => {
    offsetRef.current = 0;
    paint(0);
  }, [pool.length, style]);

  return (
    <GameShell emoji="✨" title="Random Picker" question={launch.question} onQuestion={launch.setQuestion}>
      <section className="stage-wide relative mt-4 rounded-[28px] border-4 border-white bg-white/80 p-4 pt-14 shadow-soft">
        <SecretHost options={options} value={secret} onChange={setSecret}>
          <p className="mt-2 text-sm text-ink-soft">Secret pick applies to the next single draw. A batch of winners stays a fair shuffle.</p>
        </SecretHost>
        <div className="flex flex-wrap gap-2">
          {(['popup', 'card', 'slot', 'letters'] as const).map((item) => (
            <button
              key={item}
              type="button"
              data-testid={`picker-style-${item}`}
              className={cx('rounded-full px-3 py-1.5 font-ui text-sm', style === item ? 'bg-ink text-white' : 'bg-chip')}
              onClick={() => setStyle(item)}
            >
              {item === 'popup' ? 'Pop-up' : item === 'card' ? 'Name card' : item === 'slot' ? 'Slot machine' : 'Name animation'}
            </button>
          ))}
        </div>
        {style === 'slot' ? (
          <div className="relative mx-auto mt-4 h-[324px] overflow-hidden rounded-3xl bg-chip">
            <div className="pointer-events-none absolute inset-x-3 top-[108px] z-10 h-[108px] rounded-2xl border-4 border-accent" />
            <div ref={stripRef}>
              {(copies.length ? copies : ['Add names']).map((name, index) => (
                <div key={`${name}-${index}`} className="grid h-[108px] place-items-center font-display text-4xl">
                  {name}
                </div>
              ))}
            </div>
          </div>
        ) : null}
        {style === 'slot' ? (
          <p data-testid="picker-stage" className={cx('mt-3 text-center font-display text-3xl', slam && 'slam-in')}>
            {slam ? stageText : ' '}
          </p>
        ) : (
          <div className="mt-4 grid min-h-[38dvh] place-items-center rounded-3xl bg-butter px-4 py-8 text-center">
            <p data-testid="picker-stage" className={cx('font-display text-4xl leading-tight sm:text-6xl', slam && 'slam-in')}>
              {stageText}
            </p>
          </div>
        )}
        <div className="mt-4 flex flex-wrap items-end gap-3">
          <label className="font-ui text-sm">
            How many winners?
            <input
              className="field mt-1 w-24"
              type="number"
              min={1}
              max={Math.max(1, options.length)}
              value={pickCount}
              data-testid="pick-count"
              onChange={(event) => setPickCount(Number(event.target.value))}
            />
          </label>
          <label className="flex items-center gap-2 font-ui text-sm">
            <input type="checkbox" checked={excludeOn} onChange={(event) => setExcludeOn(event.target.checked)} />
            Exclude previous winners
          </label>
          <label className="flex items-center gap-2 font-ui text-sm">
            <input type="checkbox" checked={removeWinner} onChange={(event) => setRemoveWinner(event.target.checked)} />
            Remove winner
          </label>
        </div>
        {excluded.length ? (
          <p className="mt-3 font-ui text-sm text-ink-soft">Already picked: {excluded.join(', ')}</p>
        ) : null}
        <div className="mt-4 flex flex-wrap justify-center gap-2">
          <button
            type="button"
            data-testid="picker-go"
            disabled={busy || Boolean(problem)}
            onClick={() => void draw()}
            className="rounded-full bg-blush px-6 py-3 font-display text-lg text-white shadow-pop disabled:opacity-50"
          >
            {busy ? 'Picking…' : pickCount > 1 ? `Pick ${pickCount}` : 'Pick one'}
          </button>
          <button
            type="button"
            className="rounded-full bg-chip px-4 py-3 font-display"
            onClick={() => editOptions(dedupeOptions(options))}
          >
            Dedupe
          </button>
          <button
            type="button"
            className="rounded-full bg-chip px-4 py-3 font-display"
            onClick={() => {
              setOptions(snapshot);
              setExcluded([]);
              setSecret(null);
              setStageText('Ready when you are');
            }}
          >
            Reset
          </button>
        </div>
        <PlayNote message={problem} />
      </section>
      <fieldset disabled={busy} className={busy ? 'opacity-70' : undefined}>
        <OptionEditor options={options} onChange={editOptions} secretIndex={secret} onSecretIndex={setSecret} max={300} />
      </fieldset>
      <ResultModal
        open={show}
        kicker={pickCount > 1 ? 'Picked' : 'The name is'}
        winner={winner}
        question={launch.question}
        onClose={() => setShow(false)}
        onAgain={() => setShow(false)}
      />
    </GameShell>
  );
}
