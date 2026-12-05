import { useEffect, useRef, useState } from 'react';
import { GameShell, PlayNote } from '../../components/GameShell';
import { OptionEditor } from '../../components/OptionEditor';
import { ResultModal } from '../../components/ResultModal';
import { SecretHost } from '../../components/SecretHost';
import { useApp } from '../../context/AppContext';
import { useLaunch } from '../../hooks/useLaunch';
import { useMounted, useSecret } from '../../hooks/useSecret';
import { animateNumber, easeWheel, wait } from '../../lib/cx';
import { optionProblem } from '../../lib/games';
import { coinRotationForFace, faceAtRotation, type CoinFace } from '../../lib/coin';
import { resolveIndex } from '../../lib/random';
import { pullSecret, shiftQueue } from '../../lib/secret';

export function FlipIt() {
  const { question, setQuestion, options, setOptions } = useLaunch(['Heads', 'Tails']);
  const { play, addHistory, reduceMotion } = useApp();
  const [secret, setSecret] = useSecret(options.length);
  const [note, setNote] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [show, setShow] = useState(false);
  const [winner, setWinner] = useState('');
  const [picked, setPicked] = useState<number | null>(null);
  const [beat, setBeat] = useState('');
  const coinRef = useRef<HTMLDivElement>(null);
  const rotationRef = useRef(0);
  const cancelRef = useRef<(() => void) | null>(null);
  const alive = useMounted();
  const problem = optionProblem(options, 2, 2);

  useEffect(() => {
    if (options.length > 2) {
      setOptions(options.slice(0, 2));
      setNote('Flip It! uses two sides, so the first two options are the coin.');
    }
    // Only trim a launched list once.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => () => cancelRef.current?.(), []);

  function paint(deg: number) {
    rotationRef.current = deg;
    if (coinRef.current) coinRef.current.style.transform = `rotateX(${deg}deg)`;
  }

  function glide(from: number, to: number, duration: number, suspense = false) {
    return new Promise<void>((resolve) => {
      cancelRef.current?.();
      cancelRef.current = animateNumber({
        from,
        to,
        duration,
        ease: suspense ? easeWheel : undefined,
        onUpdate: paint,
        onDone: () => resolve(),
      });
    });
  }

  async function flip() {
    if (busy || problem) return;
    const used = [options[0].trim(), options[1].trim()];
    const face: CoinFace = resolveIndex(2, pullSecret(setSecret, 2)) === 0 ? 'heads' : 'tails';
    const turns = reduceMotion ? 2 : 22 + Math.floor(Math.random() * 5);
    const target = coinRotationForFace(face, turns, rotationRef.current);
    setShow(false);
    setBeat('');
    setBusy(true);
    play('whoosh');
    await glide(rotationRef.current, target, reduceMotion ? 460 : 50000, true);
    if (!alive.current) return;
    const wobble = reduceMotion ? [5, 0] : [26, -18, 13, -9, 7, -4, 5, -2, 0];
    let from = target;
    for (const amp of wobble) {
      const next = target + amp;
      await glide(from, next, reduceMotion ? 70 : 520);
      from = next;
      if (!alive.current) return;
    }
    paint(target);
    setBeat('Almost…');
    await wait(reduceMotion ? 380 : 3600);
    if (!alive.current) return;
    setBeat('');
    const landed = faceAtRotation(target);
    const name = landed === 'heads' ? used[0] : used[1];
    setPicked(landed === 'heads' ? 0 : 1);
    setWinner(name);
    setShow(true);
    setBusy(false);
    play('coin');
    play('fanfare');
    addHistory({ game: 'flip', question, options: used, winner: name });
  }

  return (
    <GameShell emoji="🪙" title="Flip It!" question={question} onQuestion={setQuestion}>
      <section className="stage-wide relative mt-4 rounded-[28px] border-4 border-white bg-white/80 p-6 pt-14 text-center shadow-soft">
        <SecretHost options={options.slice(0, 2)} queue={secret} onChange={setSecret} />
        <div className="coin-scene">
          <div ref={coinRef} className="coin">
            <div className="coin-face" style={{ background: 'linear-gradient(160deg, #ffe566, #ffb703)' }}>
              {options[0] || 'Heads'}
            </div>
            <div className="coin-face back" style={{ background: 'linear-gradient(160deg, #7dd3fc, #c4b5fd)' }}>
              {options[1] || 'Tails'}
            </div>
          </div>
        </div>
        <button
          type="button"
          data-testid="flip-button"
          disabled={busy || Boolean(problem)}
          onClick={flip}
          className="mt-6 rounded-full bg-ink px-8 py-3 font-display text-xl text-white shadow-pop disabled:opacity-50"
        >
          {busy ? 'Flipping…' : 'Flip it!'}
        </button>
        {beat ? <p className="mt-3 font-display text-2xl text-ink-soft">{beat}</p> : null}
        {note ? <p className="mt-3 font-ui text-sm text-ink-soft">{note}</p> : null}
        <PlayNote message={problem} />
      </section>
      <fieldset disabled={busy} className={busy ? 'opacity-70' : undefined}>
        <OptionEditor options={options} onChange={setOptions} secretIndex={secret} onSecretIndex={setSecret} max={2} />
      </fieldset>
      <ResultModal
        open={show}
        kicker="The coin shows"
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
