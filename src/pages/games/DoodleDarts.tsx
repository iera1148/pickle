import { useEffect, useRef, useState } from 'react';
import { GameShell, PlayNote } from '../../components/GameShell';
import { OptionEditor } from '../../components/OptionEditor';
import { ResultModal } from '../../components/ResultModal';
import { SecretHost } from '../../components/SecretHost';
import { useApp } from '../../context/AppContext';
import { useLaunch } from '../../hooks/useLaunch';
import { useMounted, useSecret } from '../../hooks/useSecret';
import { animateNumber, easeWheel, wait } from '../../lib/cx';
import { dartAngleForSegment, segmentIndexAtDartAngle } from '../../lib/darts';
import { optionProblem } from '../../lib/games';
import { colorForIndex } from '../../lib/options';
import { resolveIndex } from '../../lib/random';
import { pullSecret, shiftQueue } from '../../lib/secret';

const STARTERS = ['Red', 'Blue', 'Gold', 'Mint'];

function polar(angleFromTop: number, radius: number) {
  const theta = ((angleFromTop - 90) * Math.PI) / 180;
  return { x: 160 + radius * Math.cos(theta), y: 160 + radius * Math.sin(theta) };
}

export function DoodleDarts() {
  const { question, setQuestion, options, setOptions } = useLaunch(STARTERS);
  const { play, addHistory, reduceMotion } = useApp();
  const [secret, setSecret] = useSecret(options.length);
  const [busy, setBusy] = useState(false);
  const [hit, setHit] = useState<number | null>(null);
  const [show, setShow] = useState(false);
  const [winner, setWinner] = useState('');
  const [picked, setPicked] = useState<number | null>(null);
  const [beat, setBeat] = useState('');
  const dartRef = useRef<HTMLDivElement>(null);
  const cancelRef = useRef<(() => void) | null>(null);
  const alive = useMounted();
  const problem = optionProblem(options, 2, 35);
  const count = options.length;
  const slice = count > 0 ? 360 / count : 360;

  useEffect(() => () => cancelRef.current?.(), []);

  function paint(index: number, radius: number) {
    const point = polar(dartAngleForSegment(index, count), radius);
    if (dartRef.current) {
      dartRef.current.style.left = `${(point.x / 320) * 100}%`;
      dartRef.current.style.top = `${(point.y / 320) * 100}%`;
      dartRef.current.style.opacity = '1';
    }
  }

  function glide(from: number, to: number, duration: number, index: number, suspense = false) {
    return new Promise<void>((resolve) => {
      cancelRef.current?.();
      cancelRef.current = animateNumber({
        from,
        to,
        duration,
        ease: suspense ? easeWheel : undefined,
        onUpdate: (radius) => paint(index, radius),
        onDone: () => resolve(),
      });
    });
  }

  async function throwDart() {
    if (busy || problem) return;
    const used = options.map((option) => option.trim());
    const index = resolveIndex(used.length, pullSecret(setSecret, used.length));
    setShow(false);
    setHit(null);
    setBeat('');
    setBusy(true);
    play('whoosh');
    const hang = 124;
    await glide(168, hang, reduceMotion ? 280 : 22000, index, true);
    if (!alive.current) return;
    setBeat('Hanging…');
    if (!reduceMotion) {
      const wobbles = [146, 104, 140, 100, 137, 106, 134, 108, 131, 111, 129, 114, 127, 117];
      let from = hang;
      for (const radius of wobbles) {
        await glide(from, radius, 1560, index);
        from = radius;
        if (!alive.current) return;
      }
    }
    await glide(reduceMotion ? hang : 116, 82, reduceMotion ? 180 : 5200, index, true);
    if (!alive.current) return;
    paint(index, 82);
    play('thud');
    await wait(reduceMotion ? 360 : 4000);
    if (!alive.current) return;
    setBeat('');
    const angle = dartAngleForSegment(index, used.length);
    const landed = segmentIndexAtDartAngle(angle, used.length);
    const name = used[landed];
    setHit(landed);
    setPicked(landed);
    setWinner(name);
    setBusy(false);
    setShow(true);
    play('fanfare');
    addHistory({ game: 'darts', question, options: used, winner: name });
  }

  function again() {
    setShow(false);
    setHit(null);
    if (dartRef.current) dartRef.current.style.opacity = '0';
  }

  return (
    <GameShell emoji="🎯" title="Doodle Darts" question={question} onQuestion={setQuestion}>
      <section className="stage-board relative mt-4 rounded-[28px] border-4 border-white bg-white/80 px-1 pb-4 pt-14 text-center shadow-soft">
        <SecretHost options={options} queue={secret} onChange={setSecret} />
        <div className="relative">
          <svg viewBox="0 0 320 320" className="w-full" role="img" aria-label="Dartboard">
            {count >= 2
              ? options.map((option, index) => {
                  const start = index * slice;
                  const end = (index + 1) * slice;
                  const p0 = polar(start, 132);
                  const p1 = polar(end, 132);
                  const large = slice > 180 ? 1 : 0;
                  const mid = (index + 0.5) * slice;
                  const labelAt = polar(mid, 100);
                  const path = `M 160 160 L ${p0.x} ${p0.y} A 132 132 0 ${large} 1 ${p1.x} ${p1.y} Z`;
                  return (
                    <g key={`${option}-${index}`}>
                      <path
                        d={path}
                        fill={colorForIndex(index)}
                        stroke={hit === index ? '#4a2040' : 'white'}
                        strokeWidth={hit === index ? 6 : 3}
                      />
                      <text
                        x={labelAt.x}
                        y={labelAt.y}
                        textAnchor="middle"
                        dominantBaseline="middle"
                        fontFamily="Nunito, sans-serif"
                        fontWeight={800}
                        fontSize={count > 8 ? 9.5 : 13}
                        fill="#3d2c4a"
                        transform={`rotate(${mid} ${labelAt.x} ${labelAt.y})`}
                      >
                        {option.length > 18 ? (
                          <>
                            {option.slice(0, Math.ceil(option.length / 2))}
                            <tspan x={labelAt.x} dy="11">{option.slice(Math.ceil(option.length / 2))}</tspan>
                          </>
                        ) : option}
                      </text>
                    </g>
                  );
                })
              : null}
            <circle cx="160" cy="160" r="18" fill="white" />
            <circle cx="160" cy="160" r="8" fill="#ff5d8f" />
          </svg>
          <div
            ref={dartRef}
            data-testid="dart"
            className="pointer-events-none absolute h-4 w-4 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-white bg-ink opacity-0 shadow-pop"
          />
        </div>
        <button
          type="button"
          data-testid="dart-throw"
          disabled={busy || Boolean(problem)}
          onClick={throwDart}
          className="mt-2 rounded-full bg-sky px-8 py-3 font-display text-xl text-ink shadow-pop disabled:opacity-50"
        >
          {busy ? 'Flying…' : 'THROW!'}
        </button>
        {beat ? <p className="mt-2 font-display text-2xl text-ink-soft">{beat}</p> : null}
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
        kicker="The dart stuck in"
        winner={winner}
        question={question}
        onClose={() => setShow(false)}
        onAgain={again}
        onRemove={() => {
          if (picked === null) return;
          const removed = new Set([picked]);
          setOptions((current) => current.filter((_, index) => !removed.has(index)));
          setSecret((current) => shiftQueue(current, removed));
          setHit(null);
        }}
      />
    </GameShell>
  );
}
