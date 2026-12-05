import { motion } from 'framer-motion';
import { useState } from 'react';
import { CatSprite } from '../../components/Critters';
import { GameShell, PlayNote } from '../../components/GameShell';
import { OptionEditor } from '../../components/OptionEditor';
import { ResultModal } from '../../components/ResultModal';
import { SecretHost } from '../../components/SecretHost';
import { useApp } from '../../context/AppContext';
import { useLaunch } from '../../hooks/useLaunch';
import { useMounted, useSecret } from '../../hooks/useSecret';
import { cx, wait } from '../../lib/cx';
import { optionProblem } from '../../lib/games';
import { pawPath } from '../../lib/paw';
import { resolveIndex } from '../../lib/random';
import { pullSecret, shiftQueue } from '../../lib/secret';

const STARTERS = ['Window seat', 'Aisle', 'Share a snack', 'Pick the playlist'];

export function LuckyPaw() {
  const { question, setQuestion, options, setOptions } = useLaunch(STARTERS);
  const { play, addHistory, reduceMotion } = useApp();
  const [secret, setSecret] = useSecret(options.length);
  const [highlight, setHighlight] = useState(0);
  const [tapping, setTapping] = useState(false);
  const [busy, setBusy] = useState(false);
  const [show, setShow] = useState(false);
  const [winner, setWinner] = useState('');
  const [picked, setPicked] = useState<number | null>(null);
  const alive = useMounted();
  const problem = optionProblem(options, 2, 35);

  async function playPaw() {
    if (busy || problem) return;
    const used = options.map((option) => option.trim());
    const index = resolveIndex(used.length, pullSecret(setSecret, used.length));
    const path = pawPath(used.length, index);
    setShow(false);
    setBusy(true);
    setTapping(false);
    for (let step = 0; step < path.length; step++) {
      if (!alive.current) return;
      setHighlight(path[step]);
      setTapping(false);
      const last = step === path.length - 1;
      const fakeOut = !last && path[step] === index;
      if (last) {
        await wait(reduceMotion ? 80 : 5200);
        if (!alive.current) return;
        setTapping(true);
        play('thud');
        await wait(reduceMotion ? 80 : 2600);
      } else if (fakeOut) {
        setTapping(true);
        play('tick');
        await wait(reduceMotion ? 60 : 3600);
        setTapping(false);
      } else {
        play('tick');
        await wait(reduceMotion ? 50 : 2500 + step * 130);
      }
    }
    if (!alive.current) return;
    await wait(reduceMotion ? 280 : 3600);
    if (!alive.current) return;
    const landed = path[path.length - 1];
    const name = used[landed] ?? used[index];
    setPicked(landed);
    setWinner(name);
    setShow(true);
    setBusy(false);
    play('fanfare');
    addHistory({ game: 'paw', question, options: used, winner: name });
  }

  return (
    <GameShell emoji="🐾" title="Lucky Paw" question={question} onQuestion={setQuestion}>
      <section className="stage-wide relative mt-4 rounded-[28px] border-4 border-white bg-white/80 p-4 pt-14 shadow-soft">
        <SecretHost options={options} queue={secret} onChange={setSecret} />
        <div className="relative pl-28 sm:pl-40">
          <motion.div
            className="absolute left-0"
            animate={{ top: highlight * 140 }}
            transition={reduceMotion ? { duration: 0.01 } : { type: 'spring', bounce: 0.28, duration: 0.7 }}
          >
            <CatSprite tapping={tapping} />
          </motion.div>
          <div>
            {options.map((option, index) => (
              <div
                key={`${option}-${index}`}
                className={cx(
                  'flex min-h-[7rem] items-center rounded-2xl border-4 px-4 py-3 text-center font-display text-2xl sm:min-h-[8.75rem] sm:px-6 sm:text-4xl',
                  index === highlight ? 'border-accent bg-butter' : 'border-transparent bg-chip',
                )}
              >
                {option.length > 26 ? <span className="text-2xl leading-snug sm:text-3xl">{option}</span> : option}
              </div>
            ))}
          </div>
        </div>
        <div className="mt-4 text-center">
          <button
            type="button"
            data-testid="paw-start"
            disabled={busy || Boolean(problem)}
            onClick={() => void playPaw()}
            className="rounded-full bg-peach px-6 py-3 font-display text-lg text-ink shadow-pop disabled:opacity-50"
          >
            {busy ? 'Looking…' : 'Let the cat choose'}
          </button>
        </div>
        <PlayNote
          message={problem}
          onTrim={options.length > 35 ? () => setOptions(options.slice(0, 35)) : undefined}
          trimLabel="Keep the first 35"
        />
      </section>
      <fieldset disabled={busy} className={busy ? 'opacity-70' : undefined}>
        <OptionEditor options={options} onChange={setOptions} secretIndex={secret} onSecretIndex={setSecret} max={35} />
      </fieldset>
      <ResultModal
        open={show}
        kicker="A little paw tap"
        winner={winner}
        question={question}
        onClose={() => setShow(false)}
        onAgain={() => { setShow(false); setTapping(false); }}
        onRemove={() => {
          if (picked === null) return;
          const removed = new Set([picked]);
          setOptions((current) => current.filter((_, index) => !removed.has(index)));
          setSecret((current) => shiftQueue(current, removed));
          setHighlight(0);
        }}
      />
    </GameShell>
  );
}
