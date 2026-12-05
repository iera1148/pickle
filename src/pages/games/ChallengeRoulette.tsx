import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { GameShell, PlayNote } from '../../components/GameShell';
import { OptionEditor } from '../../components/OptionEditor';
import { ResultModal } from '../../components/ResultModal';
import { SecretHost } from '../../components/SecretHost';
import { useApp } from '../../context/AppContext';
import { useLaunch } from '../../hooks/useLaunch';
import { useMounted, useSecret } from '../../hooks/useSecret';
import { animateNumber, easeSuspense55, wait } from '../../lib/cx';
import { DEFAULT_CHALLENGES, optionProblem } from '../../lib/games';
import { resolveIndex } from '../../lib/random';
import { pullSecret, shiftQueue } from '../../lib/secret';
import { indexAtReelTranslate, reelTranslateForIndex } from '../../lib/reel';

const ITEM_H = 150;

export function ChallengeRoulette() {
  const { question, setQuestion, options, setOptions } = useLaunch(DEFAULT_CHALLENGES);
  const { play, addHistory, reduceMotion } = useApp();
  const [secret, setSecret] = useSecret(options.length);
  const [busy, setBusy] = useState(false);
  const [show, setShow] = useState(false);
  const [winner, setWinner] = useState('');
  const [picked, setPicked] = useState<number | null>(null);
  const [beat, setBeat] = useState('');
  const stripRef = useRef<HTMLDivElement>(null);
  const offsetRef = useRef(0);
  const cancelRef = useRef<(() => void) | null>(null);
  const alive = useMounted();
  const problem = optionProblem(options, 2, 35);
  const copies = Array.from({ length: 28 }, () => options).flat();

  useEffect(() => () => cancelRef.current?.(), []);

  useLayoutEffect(() => {
    paint(0);
    offsetRef.current = 0;
  }, [options.length]);

  function paint(offset: number) {
    offsetRef.current = offset;
    if (stripRef.current) stripRef.current.style.transform = `translateY(${-offset * ITEM_H + ITEM_H}px)`;
  }

  function spin() {
    if (busy || problem) return;
    const used = options.map((option) => option.trim());
    const index = resolveIndex(used.length, pullSecret(setSecret, used.length));
    const count = used.length;
    const parked = ((offsetRef.current % count) + count) % count;
    paint(parked);
    const target = reelTranslateForIndex(index, count, reduceMotion ? 1 : 30);
    setShow(false);
    setBeat('');
    setBusy(true);
    play('whoosh');
    let last = -1;
    cancelRef.current?.();
    cancelRef.current = animateNumber({
      from: parked,
      to: target,
      duration: reduceMotion ? 480 : 51000,
      ease: easeSuspense55,
      onUpdate: (value) => {
        paint(value);
        const current = indexAtReelTranslate(value, count);
        if (current !== last) {
          last = current;
          if (!reduceMotion) play('tick');
        }
      },
      onDone: () => {
        void (async () => {
          paint(target);
          setBeat('Wait for it…');
          await wait(reduceMotion ? 400 : 4000);
          if (!alive.current) return;
          setBeat('');
          const landed = indexAtReelTranslate(target, count);
          const name = used[landed] ?? used[index];
          setPicked(landed);
          setWinner(name);
          setShow(true);
          setBusy(false);
          play('fanfare');
          addHistory({ game: 'roulette', question, options: used, winner: name });
        })();
      },
    });
  }

  return (
    <GameShell emoji="🎲" title="Challenge Roulette" question={question} onQuestion={setQuestion}>
      <section className="stage-wide relative mt-4 rounded-[28px] border-4 border-white bg-white/80 p-4 pt-14 shadow-soft">
        <SecretHost options={options} queue={secret} onChange={setSecret} />
        <div className="relative mx-auto h-[450px] overflow-hidden rounded-[28px] bg-[#fff1f5]">
          <div className="pointer-events-none absolute inset-x-3 top-[150px] z-10 h-[150px] rounded-2xl border-4 border-accent bg-white/20" />
          <div ref={stripRef}>
            {copies.map((challenge, index) => (
              <div
                key={`${challenge}-${index}`}
                className="grid h-[150px] place-items-center px-8 text-center font-display text-3xl sm:text-5xl"
                style={challenge.length > 90 ? { fontSize: '1.5rem' } : challenge.length > 50 ? { fontSize: '2rem' } : challenge.length > 26 ? { fontSize: '2.6rem' } : undefined}
              >
                {challenge}
              </div>
            ))}
          </div>
        </div>
        <div className="mt-4 flex flex-wrap justify-center gap-2">
          <button
            type="button"
            data-testid="roulette-spin"
            disabled={busy || Boolean(problem)}
            onClick={spin}
            className="rounded-full bg-blush px-6 py-3 font-display text-lg text-white shadow-pop disabled:opacity-50"
          >
            {busy ? 'Spinning…' : 'Spin a challenge'}
          </button>
          {beat ? <p className="w-full text-center font-display text-xl text-ink-soft">{beat}</p> : null}
          <button
            type="button"
            className="rounded-full bg-chip px-4 py-3 font-display"
            onClick={() => {
              setOptions(DEFAULT_CHALLENGES);
              setSecret([]);
            }}
          >
            Classic challenges
          </button>
        </div>
        <PlayNote
          message={problem}
          onTrim={options.length > 35 ? () => setOptions(options.slice(0, 35)) : undefined}
          trimLabel="Keep the first 35"
        />
      </section>
      <fieldset disabled={busy} className={busy ? 'opacity-70' : undefined}>
        <OptionEditor
          options={options}
          onChange={setOptions}
          secretIndex={secret}
          onSecretIndex={setSecret}
          max={35}
          presets={[{ name: 'Classic challenges', items: DEFAULT_CHALLENGES }]}
        />
      </fieldset>
      <ResultModal
        open={show}
        kicker="Your challenge"
        winner={winner}
        question={question}
        onClose={() => setShow(false)}
        onAgain={() => setShow(false)}
        onRemove={() => {
          if (picked === null) return;
          const removed = new Set([picked]);
          setOptions((current) => current.filter((_, index) => !removed.has(index)));
          setSecret((current) => shiftQueue(current, removed));
        }}
      />
    </GameShell>
  );
}
