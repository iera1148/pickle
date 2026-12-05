import { useEffect, useRef, useState } from 'react';
import { FrogSprite } from '../../components/Critters';
import { GameShell, PlayNote } from '../../components/GameShell';
import { OptionEditor } from '../../components/OptionEditor';
import { ResultModal } from '../../components/ResultModal';
import { SecretHost } from '../../components/SecretHost';
import { useApp } from '../../context/AppContext';
import { useLaunch } from '../../hooks/useLaunch';
import { useMounted, useSecret } from '../../hooks/useSecret';
import { animateNumber, easeWheel, wait } from '../../lib/cx';
import { FROG_COLORS, optionProblem } from '../../lib/games';
import { randomIndex, resolveIndex } from '../../lib/random';
import { pullSecret, shiftQueue } from '../../lib/secret';
import { leaderAt, planRace } from '../../lib/race';

const STARTERS = ['Ribbit', 'Hop', 'Splash', 'Pebble'];

export function FrogRace() {
  const { question, setQuestion, options, setOptions } = useLaunch(STARTERS);
  const { play, addHistory, reduceMotion } = useApp();
  const [secret, setSecret] = useSecret(options.length);
  const [phase, setPhase] = useState<'ready' | 'countdown' | 'racing' | 'photo' | 'done'>('ready');
  const [countLabel, setCountLabel] = useState<string | null>(null);
  const [winnerIndex, setWinnerIndex] = useState<number | null>(null);
  const [winner, setWinner] = useState('');
  const [show, setShow] = useState(false);
  const [puff, setPuff] = useState<number | null>(null);
  const frogRefs = useRef<(HTMLDivElement | null)[]>([]);
  const cancelRef = useRef<(() => void) | null>(null);
  const alive = useMounted();
  const problem = optionProblem(options, 2, 35);
  const busy = phase === 'countdown' || phase === 'racing' || phase === 'photo';

  useEffect(() => () => cancelRef.current?.(), []);

  function place(index: number, percent: number) {
    const el = frogRefs.current[index];
    if (el) el.style.left = `${percent * 0.78}%`;
  }

  function resetFrogs() {
    for (let i = 0; i < options.length; i++) place(i, 0);
  }

  async function start() {
    if (busy || problem) return;
    const used = options.map((option) => option.trim());
    const index = resolveIndex(used.length, pullSecret(setSecret, used.length));
    const plan = planRace(used.length, index);
    setShow(false);
    setWinnerIndex(null);
    setPhase('countdown');
    resetFrogs();
    for (const label of ['3', '2', '1']) {
      if (!alive.current) return;
      setCountLabel(label);
      play('beep');
      await wait(reduceMotion ? 80 : 1200);
    }
    if (!alive.current) return;
    setCountLabel('GO!');
    play('go');
    await wait(reduceMotion ? 70 : 1200);
    if (!alive.current) return;
    setCountLabel(null);
    setPhase('racing');
    const duration = reduceMotion ? 700 : 50000;
    const earlyPuff = randomIndex(used.length);
    setPuff(earlyPuff);
    window.setTimeout(() => setPuff(null), reduceMotion ? 80 : 3200);
    window.setTimeout(() => {
      if (!alive.current) return;
      setPuff((index + 1) % used.length);
      window.setTimeout(() => setPuff(null), reduceMotion ? 80 : 2800);
    }, duration * 0.62);
    await new Promise<void>((resolve) => {
      cancelRef.current?.();
      cancelRef.current = animateNumber({
        from: 0,
        to: 1,
        duration,
        ease: easeWheel,
        onUpdate: (t) => {
          for (let i = 0; i < used.length; i++) place(i, plan.positionAt(i, t));
        },
        onDone: () => resolve(),
      });
    });
    if (!alive.current) return;
    for (let i = 0; i < used.length; i++) place(i, plan.positionAt(i, 1));
    setPhase('photo');
    await wait(reduceMotion ? 450 : 4200);
    if (!alive.current) return;
    const leader = leaderAt(plan, used.length, 1);
    const name = used[leader];
    setWinner(name);
    setWinnerIndex(leader);
    setPhase('done');
    setShow(true);
    play('fanfare');
    addHistory({ game: 'frogs', question, options: used, winner: name });
  }

  function again() {
    setShow(false);
    setPhase('ready');
    setWinnerIndex(null);
    resetFrogs();
  }

  return (
    <GameShell emoji="🐸" title="Frog Race" question={question} onQuestion={setQuestion}>
      <section className="stage-wide relative mt-4 overflow-hidden rounded-[28px] border-4 border-white bg-[#e7fff1] p-4 pt-14 shadow-soft">
        <SecretHost options={options} queue={secret} onChange={setSecret} />
        <div className="pointer-events-none absolute inset-x-8 top-16 flex justify-between opacity-70" aria-hidden="true">
          <span className="h-8 w-8 rounded-full bg-[#86efac]" />
          <span className="mt-8 h-6 w-10 rounded-full bg-[#b08968]/70" />
          <span className="h-7 w-7 rounded-full bg-[#4ade80]" />
        </div>
        {countLabel ? (
          <div className="pointer-events-none absolute inset-0 z-10 grid place-items-center" data-testid="countdown">
            <span className="rounded-full bg-white px-6 py-3 font-display text-5xl shadow-soft">{countLabel}</span>
          </div>
        ) : null}
        <div className="space-y-2">
          {options.map((name, index) => (
            <div key={`${name}-${index}`} className="grid grid-cols-[8.5rem_1fr] items-center gap-3 sm:grid-cols-[13rem_1fr]">
              <p className="font-ui text-base leading-tight sm:text-xl">{name}</p>
              <div className="relative h-24 overflow-hidden rounded-full border-2 border-white bg-[#b7f0c8] sm:h-36">
                <span className="absolute bottom-1 left-[18%] h-3 w-6 rounded-full bg-[#8d6e63]/80" aria-hidden="true" />
                <span className="absolute right-[22%] top-1 h-4 w-4 rounded-full bg-[#4ade80]" aria-hidden="true" />
                <span className="absolute bottom-0 right-[16%] top-0 w-1.5 rounded-full bg-white" aria-hidden="true" />
                <div
                  ref={(node) => {
                    frogRefs.current[index] = node;
                  }}
                  className={phase === 'racing' && !reduceMotion ? 'frog-hop absolute top-0' : 'absolute top-0'}
                  style={{ left: '0%' }}
                >
                  <FrogSprite color={FROG_COLORS[index % FROG_COLORS.length]} crown={phase === 'done' && winnerIndex === index} />
                </div>
                {puff === index && phase === 'racing' ? (
                  <span className="absolute left-1/3 top-0 font-display text-xs text-ink">boost!</span>
                ) : null}
              </div>
            </div>
          ))}
        </div>
        {phase === 'photo' ? <p className="mt-4 text-center font-display text-2xl">So close…</p> : null}
        {phase === 'done' && winnerIndex !== null ? (
          <p className="mt-4 text-center font-display text-3xl" data-testid="frog-banner">
            THE WINNER IS... 🏆
            <span className="mt-1 block">{options[winnerIndex]}</span>
          </p>
        ) : null}
        <div className="mt-4 text-center">
          <button
            type="button"
            data-testid="frog-start"
            disabled={busy || Boolean(problem)}
            onClick={() => void start()}
            className="rounded-full bg-ink px-6 py-3 font-display text-lg text-white shadow-pop disabled:opacity-50"
          >
            {phase === 'photo' ? 'So close…' : busy ? 'Racing…' : 'Ready, set, hop!'}
          </button>
        </div>
        <PlayNote
          message={problem}
          onTrim={options.length > 35 ? () => setOptions(options.slice(0, 35)) : undefined}
          trimLabel="Keep the first 35"
        />
      </section>
      <fieldset disabled={busy} className={busy ? 'opacity-70' : undefined}>
        <OptionEditor options={options} onChange={setOptions} secretIndex={secret} onSecretIndex={setSecret} max={35} presets={[{ name: 'Who Goes First?', items: ['Person A', 'Person B', 'Person C'] }, { name: 'Class Q&A', items: ['Student 1', 'Student 2', 'Student 3', 'Student 4'] }]} />
      </fieldset>
      <ResultModal
        open={show}
        kicker="THE WINNER IS... 🏆"
        winner={winner}
        question={question}
        onClose={() => setShow(false)}
        onAgain={again}
        onRemove={() => {
          if (winnerIndex === null) return;
          const removed = new Set([winnerIndex]);
          setOptions((current) => current.filter((_, index) => !removed.has(index)));
          setSecret((current) => shiftQueue(current, removed));
          setWinnerIndex(null);
          setPhase('ready');
        }}
      />
    </GameShell>
  );
}
