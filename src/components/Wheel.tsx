import { forwardRef, type Ref } from 'react';
import { colorForIndex } from '../lib/options';
import { normalizeDeg } from '../lib/spin';

function polar(cx: number, cy: number, radius: number, angleFromTop: number) {
  const theta = ((angleFromTop - 90) * Math.PI) / 180;
  return { x: cx + radius * Math.cos(theta), y: cy + radius * Math.sin(theta) };
}

function shortLabel(label: string, count: number): string {
  const max = count > 12 ? 9 : count > 8 ? 12 : 16;
  const trimmed = label.trim() || '…';
  return trimmed.length > max ? `${trimmed.slice(0, max - 1)}…` : trimmed;
}

function labelRotation(centerFromTop: number, wheelRotation: number): number {
  const screen = normalizeDeg(centerFromTop + wheelRotation);
  const upsideDown = screen > 90 && screen < 270;
  return centerFromTop + (upsideDown ? 180 : 0);
}

export const Wheel = forwardRef<
  SVGGElement,
  { options: string[]; colors: string[]; rotation: number; pointerRef?: Ref<SVGGElement> }
>(function Wheel({ options, colors, rotation, pointerRef }, ref) {
  const count = options.length;
  if (count < 2) {
    return (
      <div className="grid aspect-square w-full max-w-[420px] place-items-center rounded-full border-4 border-dashed border-[var(--line)] bg-white/70 p-6 text-center font-display text-xl text-ink-soft">
        Add at least two options
      </div>
    );
  }
  const cx = 160;
  const cy = 160;
  const radius = 142;
  const slice = 360 / count;
  return (
    <svg viewBox="0 0 320 320" className="w-full max-w-[420px] drop-shadow-sm" role="img" aria-label="Decision wheel">
      <g ref={ref} style={{ transformBox: 'view-box', transformOrigin: '160px 160px' }}>
        {options.map((option, index) => {
          const start = index * slice;
          const end = (index + 1) * slice;
          const p0 = polar(cx, cy, radius, start);
          const p1 = polar(cx, cy, radius, end);
          const large = slice > 180 ? 1 : 0;
          const mid = (index + 0.5) * slice;
          const labelAt = polar(cx, cy, count > 10 ? 86 : 98, mid);
          const path = `M ${cx} ${cy} L ${p0.x} ${p0.y} A ${radius} ${radius} 0 ${large} 1 ${p1.x} ${p1.y} Z`;
          return (
            <g key={`${option}-${index}`}>
              <path d={path} fill={colors[index] || colorForIndex(index)} stroke="white" strokeWidth="3" />
              <text
                x={labelAt.x}
                y={labelAt.y}
                textAnchor="middle"
                dominantBaseline="middle"
                fill="#3d2c4a"
                fontFamily="Nunito, sans-serif"
                fontWeight={800}
                fontSize={count > 12 ? 9 : count > 8 ? 11 : 13}
                transform={`rotate(${labelRotation(mid, rotation)} ${labelAt.x} ${labelAt.y})`}
              >
                <title>{option}</title>
                {shortLabel(option, count)}
              </text>
            </g>
          );
        })}
        {Array.from({ length: count }, (_, index) => {
          const peg = polar(cx, cy, 132, index * slice);
          return <circle key={`peg-${index}`} cx={peg.x} cy={peg.y} r="4" fill="white" stroke="#4a2040" strokeWidth="1.5" />;
        })}
      </g>
      <circle cx="160" cy="160" r="150" fill="none" stroke="white" strokeWidth="8" />
      <circle cx="160" cy="160" r="34" fill="white" />
      <g ref={pointerRef} style={{ transformOrigin: '160px 28px', transformBox: 'view-box', transition: 'transform 90ms ease-out' }}>
        <polygon points="160,6 144,40 176,40" fill="#4a2040" />
        <circle cx="160" cy="16" r="6" fill="#FFE566" stroke="white" strokeWidth="2" />
      </g>
    </svg>
  );
});
