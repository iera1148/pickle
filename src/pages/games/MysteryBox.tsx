import { motion } from 'framer-motion';
import { useEffect, useState } from 'react';
import { GiftBox } from '../../components/Critters';
import { GameShell, PlayNote } from '../../components/GameShell';
import { OptionEditor } from '../../components/OptionEditor';
import { ResultModal } from '../../components/ResultModal';
import { SecretHost } from '../../components/SecretHost';
import { useApp } from '../../context/AppContext';
import { useLaunch } from '../../hooks/useLaunch';
import { useMounted, useSecret } from '../../hooks/useSecret';
import { assignBoxIndices } from '../../lib/boxes';
import { wait } from '../../lib/cx';
import { optionProblem } from '../../lib/games';
import { colorForIndex } from '../../lib/options';
import { consumeSecret, shiftQueue } from '../../lib/secret';

const STARTERS = ['Prize', 'Snack', 'Pass', 'Bonus turn'];

export function MysteryBox() {
  const { question, setQuestion, options, setOptions } = useLaunch(STARTERS);
  const { play, addHistory, reduceMotion } = useApp();
  const [secret, setSecret] = useSecret(options.length);
  const [boxPin, setBoxPin] = useState(0);
  const [assignment, setAssignment] = useState<number[]>(() => assignBoxIndices(STARTERS.length, null));
  const [shaking, setShaking] = useState<number | null>(null);
  const [opened, setOpened] = useState<number | null>(null);
  const [tease, setTease] = useState<'rattle' | 'wait' | null>(null);
  const [lid, setLid] = useState<number | null>(null);
  const [show, setShow] = useState(false);
  const [winner, setWinner] = useState('');
  const [picked, setPicked] = useState<number | null>(null);
  const alive = useMounted();
  const problem = optionProblem(options, 2, 35);
  const busy = shaking !== null || tease !== null;

  function reseal(nextSecret = secret, nextPin = boxPin, count = options.length) {
    if (count < 1) return;
    const pin = Math.min(Math.max(0, nextPin), count - 1);
    const head = nextSecret.find((item) => Number.isInteger(item) && item >= 0 && item < count);
    const forced = head === undefined ? null : { optionIndex: head, boxIndex: pin };
    setAssignment(assignBoxIndices(count, forced));
    setOpened(null);
    setShaking(null);
    setTease(null);
    setLid(null);
  }

  useEffect(() => {
    reseal();
    // Reseal when the count or the host pin changes, not on every keystroke.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [options.length, secret, boxPin]);

  async function openBox(index: number) {
    if (busy || problem || opened !== null) return;
    const optionIndex = assignment[index] ?? index;
    const name = options[optionIndex]?.trim() || `Option ${optionIndex + 1}`;
    setShaking(index);
    setTease('rattle');
    play('whoosh');
    const rattles = reduceMotion ? 1 : 15;
    for (let i = 0; i < rattles; i++) {
      play('creak');
      await wait(reduceMotion ? 180 : 1600);
      if (!alive.current) return;
    }
    setShaking(null);
    setTease('wait');
    if (reduceMotion) {
      await wait(320);
    } else {
      setLid(index);
      await wait(3200);
      if (!alive.current) return;
      setLid(null);
      play('creak');
      await wait(2600);
      if (!alive.current) return;
      setLid(index);
      await wait(3400);
      if (!alive.current) return;
      setLid(null);
      play('creak');
      await wait(2800);
      if (!alive.current) return;
      setLid(index);
      await wait(3800);
      if (!alive.current) return;
      setLid(null);
      play('creak');
      await wait(3000);
      if (!alive.current) return;
      setLid(index);
      await wait(4200);
      if (!alive.current) return;
      setLid(null);
    }
    if (!alive.current) return;
    setTease(null);
    setOpened(index);
    play('thud');
    await wait(reduceMotion ? 380 : 4200);
    if (!alive.current) return;
    setSecret((current) => {
      const taken = consumeSecret(current, options.length);
      return taken.index === null ? current : taken.queue;
    });
    setPicked(optionIndex);
    setWinner(name);
    setShow(true);
    play('fanfare');
    addHistory({
      game: 'boxes',
      question,
      options: options.map((option) => option.trim()),
      winner: name,
    });
  }

  function again() {
    setShow(false);
    setWinner('');
    reseal();
  }

  return (
    <GameShell emoji="🎁" title="Mystery Box" question={question} onQuestion={setQuestion}>
      <section className="stage-wide relative mt-4 rounded-[28px] border-4 border-white bg-white/80 p-4 pt-14 shadow-soft">
        <SecretHost options={options} queue={secret} onChange={setSecret}>
          {secret.length > 0 ? (
            <label className="mt-3 block font-ui text-sm">
              Sealed inside box
              <select
                className="field mt-1"
                data-testid="secret-box"
                value={Math.min(boxPin, Math.max(0, options.length - 1))}
                onChange={(event) => setBoxPin(Number(event.target.value))}
              >
                {options.map((_, index) => (
                  <option key={index} value={index}>
                    Box {index + 1}
                  </option>
                ))}
              </select>
            </label>
          ) : null}
        </SecretHost>
        <div className="mt-2 grid min-h-[52dvh] grid-cols-2 content-center gap-5 sm:grid-cols-4 sm:gap-8">
          {options.map((_, index) => {
            const isOpen = opened === index;
            return (
              <motion.button
                key={index}
                type="button"
                data-testid={`box-${index}`}
                disabled={Boolean(problem) || busy || opened !== null}
                onClick={() => void openBox(index)}
                animate={
                  shaking === index && !reduceMotion
                    ? { x: [0, -9, 9, -7, 7, -4, 4, -2, 2, 0], rotate: [0, -3, 3, -2, 2, 0], y: [0, 0, -6, 0, -3, 0] }
                    : { x: 0, rotate: 0, y: 0 }
                }
                transition={{ duration: 0.55, repeat: shaking === index && !reduceMotion ? Infinity : 0, ease: 'easeInOut' }}
                className="rounded-3xl bg-chip p-3 disabled:opacity-70"
              >
                <GiftBox color={colorForIndex(index)} open={isOpen} ajar={lid === index} label={isOpen ? options[assignment[index] ?? index] : undefined} />
                <span className="mt-3 block text-center font-ui text-base sm:text-lg">Box {index + 1}</span>
              </motion.button>
            );
          })}
        </div>
        {tease ? (
          <p className="mt-4 text-center font-display text-2xl text-ink-soft">{tease === 'rattle' ? 'Listen…' : 'Almost…'}</p>
        ) : null}
        <div className="mt-4 text-center">
          <button type="button" className="rounded-full bg-lilac px-4 py-2 font-display" onClick={() => reseal()} disabled={busy}>
            Reshuffle boxes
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
        kicker="Inside the box"
        winner={winner}
        question={question}
        onClose={() => setShow(false)}
        onAgain={again}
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
