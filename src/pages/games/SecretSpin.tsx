import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { GameShell, PlayNote } from '../../components/GameShell';
import { OptionEditor } from '../../components/OptionEditor';
import { ResultModal } from '../../components/ResultModal';
import { SecretHost } from '../../components/SecretHost';
import { Wheel } from '../../components/Wheel';
import { useApp } from '../../context/AppContext';
import { useLaunch } from '../../hooks/useLaunch';
import { useMounted, useSecret } from '../../hooks/useSecret';
import { animateNumber, easeSpinShow, wait } from '../../lib/cx';
import { SPIN_PRESETS, optionProblem } from '../../lib/games';
import { alignColors } from '../../lib/options';
import { resolveIndex } from '../../lib/random';
import { pullSecret, shiftQueue } from '../../lib/secret';
import { centeredRotation, normalizeDeg, rotationForSegment, segmentIndexAtRotation } from '../../lib/spin';

export function SecretSpin() {
  const launch = useLaunch(SPIN_PRESETS[0].items);
  const { question, setQuestion, options, setOptions } = launch;
  const { play, addHistory, reduceMotion } = useApp();
  const [secret, setSecret] = useSecret(options.length);
  const [colors, setColors] = useState<string[]>(() => alignColors(SPIN_PRESETS[0].items.length, []));
  const [busy, setBusy] = useState(false);
  const [show, setShow] = useState(false);
  const [winner, setWinner] = useState('');
  const [picked, setPicked] = useState<number | null>(null);
  const [beat, setBeat] = useState('');
  const groupRef = useRef<SVGGElement>(null);
  const pointerRef = useRef<SVGGElement>(null);
  const rotationRef = useRef(centeredRotation(0, Math.max(launch.options.length, 2)));
  const [rest, setRest] = useState(rotationRef.current);
  const cancelRef = useRef<(() => void) | null>(null);
  const alive = useMounted();
  const problem = optionProblem(options, 2, 24);

  function paint(deg: number) {
    rotationRef.current = deg;
    const node = groupRef.current;
    if (!node) return;
    node.style.transformBox = 'view-box';
    node.style.transformOrigin = '160px 160px';
    node.style.transform = `rotate(${deg}deg)`;
  }

  function clickPointer() {
    const node = pointerRef.current;
    if (!node) return;
    node.style.transform = 'rotate(-16deg)';
    window.setTimeout(() => {
      if (pointerRef.current) pointerRef.current.style.transform = 'rotate(0deg)';
    }, 90);
  }

  useLayoutEffect(() => {
    if (options.length < 2) return;
    const next = centeredRotation(0, options.length);
    paint(next);
    setRest(next);
    // Rest the pointer in the middle of a slice whenever the slice count changes.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [options.length]);

  useLayoutEffect(() => {
    paint(rotationRef.current);
  });

  useEffect(() => () => cancelRef.current?.(), []);

  useEffect(() => {
    setColors((prev) => alignColors(options.length, prev));
  }, [options.length]);

  function finish(name: string, used: string[], index: number) {
    if (!alive.current) return;
    setPicked(index);
    setWinner(name);
    setShow(true);
    setBusy(false);
    play('fanfare');
    addHistory({ game: 'spin', question, options: used, winner: name });
  }

  function spin() {
    if (busy || problem) return;
    const used = options.map((option) => option.trim());
    const index = resolveIndex(used.length, pullSecret(setSecret, used.length));
    const turns = reduceMotion ? 1 : 8 + Math.floor(Math.random() * 2);
    const target = rotationForSegment(index, used.length, turns, rotationRef.current);
    const slice = 360 / used.length;
    const settle = Math.min(6, slice * 0.22);
    setShow(false);
    setBeat('');
    setBusy(true);
    play('whoosh');
    let last = segmentIndexAtRotation(rotationRef.current, used.length);
    cancelRef.current?.();
    cancelRef.current = animateNumber({
      from: rotationRef.current,
      to: target,
      duration: reduceMotion ? 520 : 12800,
      ease: easeSpinShow,
      onUpdate: (value) => {
        paint(value);
        const seg = segmentIndexAtRotation(value, used.length);
        if (seg !== last) {
          last = seg;
          if (!reduceMotion) {
            play('tick');
            clickPointer();
          }
        }
      },
      onDone: () => {
        void (async () => {
          paint(target);
          if (!reduceMotion) {
            const wobble = [settle, -settle * 0.65, 0];
            let from = target;
            for (const amp of wobble) {
              const next = target + amp;
              await new Promise<void>((resolve) => {
                cancelRef.current?.();
                cancelRef.current = animateNumber({
                  from,
                  to: next,
                  duration: 280,
                  onUpdate: paint,
                  onDone: () => resolve(),
                });
              });
              from = next;
              if (!alive.current) return;
            }
          }
          paint(target);
          setRest(normalizeDeg(target));
          setBeat('Hold on…');
          await wait(reduceMotion ? 420 : 1400);
          if (!alive.current) return;
          setBeat('');
          const landed = segmentIndexAtRotation(target, used.length);
          finish(used[landed] ?? used[index], used, landed);
        })();
      },
    });
  }

  return (
    <GameShell emoji="🎡" title="Secret Spin" question={question} onQuestion={setQuestion}>
      <section className="stage-board relative mt-4 rounded-[28px] border-4 border-white bg-white/80 px-1 pb-4 pt-14 shadow-soft">
        <SecretHost options={options} queue={secret} onChange={setSecret} />
        <div className="relative">
          <Wheel ref={groupRef} pointerRef={pointerRef} options={options} colors={colors} rotation={rest} />
          {options.length >= 2 ? (
            <button
              type="button"
              data-testid="spin-button"
              disabled={busy || Boolean(problem)}
              onClick={spin}
              className="absolute left-1/2 top-1/2 grid h-[18%] w-[18%] -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full bg-ink font-display text-lg text-white shadow-pop disabled:opacity-50 sm:text-3xl"
            >
              {busy ? '…' : 'SPIN'}
            </button>
          ) : null}
        </div>
        {beat ? (
          <p className="mt-3 text-center font-display text-2xl text-ink-soft" data-testid="spin-beat">
            {beat}
          </p>
        ) : null}
        <PlayNote
          message={problem}
          onTrim={options.length > 24 ? () => setOptions(options.slice(0, 24)) : undefined}
          trimLabel="Keep the first 24"
        />
      </section>
      <fieldset disabled={busy} className={busy ? 'opacity-70' : undefined}>
        <OptionEditor
          options={options}
          onChange={setOptions}
          colors={colors}
          onColorsChange={setColors}
          secretIndex={secret}
          onSecretIndex={setSecret}
          presets={SPIN_PRESETS}
          max={24}
        />
      </fieldset>
      <ResultModal
        open={show}
        kicker="It landed on"
        winner={winner}
        question={question}
        onClose={() => setShow(false)}
        onAgain={() => setShow(false)}
        onRemove={() => {
          if (picked === null) return;
          const removed = new Set([picked]);
          setOptions((current) => current.filter((_, index) => !removed.has(index)));
          setColors((current) => current.filter((_, index) => !removed.has(index)));
          setSecret((current) => shiftQueue(current, removed));
        }}
      />
    </GameShell>
  );
}
