import { forwardRef, type Ref } from 'react';
import { colorForIndex } from '../lib/options';
import { normalizeDeg } from '../lib/spin';

function polar(cx: number, cy: number, radius: number, angleFromTop: number) {
  const theta = ((angleFromTop - 90) * Math.PI) / 180;
  return { x: cx + radius * Math.cos(theta), y: cy + radius * Math.sin(theta) };
}

/**
 * Wrap a label into lines so it is always shown in full — never truncated.
 * Very long words split across lines only when a single word exceeds the line width.
 */
function wrapLabel(label: string, maxCharsPerLine: number, maxLines: number): string[] {
  const trimmed = label.trim() || ' ';
  const words = trimmed.split(/\s+/);
  const lines: string[] = [];
  let current = '';
  const fits = (line: string) => line.length <= maxCharsPerLine;
  for (const word of words) {
    const candidate = current ? `${current} ${word}` : word;
    if (fits(candidate)) {
      current = candidate;
      continue;
    }
    if (current) {
      lines.push(current);
      current = '';
    }
    if (fits(word)) {
      current = word;
      continue;
    }
    // One very long word: break it letter by letter across lines.
    let rest = word;
    while (rest.length > maxCharsPerLine && lines.length < maxLines - 1) {
      lines.push(rest.slice(0, maxCharsPerLine));
      rest = rest.slice(maxCharsPerLine);
    }
    current = rest;
  }
  if (current) lines.push(current);
  // Never drop text: merge any overflow into the final line.
  while (lines.length > maxLines && lines.length > 1) {
    lines[lines.length - 2] += ` ${lines.splice(lines.length - 1, 1)[0]}`;
  }
  return lines.length ? lines : [trimmed];
}

/**
 * Font size and wrap budget that keep every label readable and fully visible
 * for the current entry count, up to the 35-entry maximum. Wide slices keep
 * tangential (upright) text; narrow slices (13+) rotate text to run along the
 * radius, where there is far more room, and wrap the rest.
 */
function labelStyle(count: number, textLength: number) {
  const radial = count > 12;
  const baseSize = count > 20 ? 6.8 : count > 16 ? 8 : count > 12 ? 9.5 : count > 8 ? 11 : 13;
  // Radial labels run from the hub (r=40) to the rim anchor (r=126): ~86px of length.
  // Tangential labels share the slice width at the label radius.
  const room = radial ? 84 : Math.max(30, (2 * Math.PI * 96 * (count > 8 ? 0.7 : 0.55)) / count);
  const charW = baseSize * 0.62;
  // More wrap lines trade length for width, so pick lines to fit the room.
  const maxLines = radial ? (count > 20 ? 2 : 3) : count > 12 ? 3 : 2;
  const maxCharsPerLine = Math.max(6, Math.floor(room / charW));
  // Very long entries shrink so every wrapped line still fits in the room.
  const budget = maxLines * maxCharsPerLine;
  const overflow = textLength / budget;
  const size = overflow > 1 ? Math.max(5.5, baseSize / Math.sqrt(overflow)) : baseSize;
  return { size, maxLines, maxCharsPerLine, radial };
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
      <div className="stage-board grid aspect-square place-items-center rounded-full border-4 border-dashed border-[var(--line)] bg-white/70 p-6 text-center font-display text-xl text-ink-soft">
        Add at least two options
      </div>
    );
  }
  const cx = 160;
  const cy = 160;
  const radius = 142;
  const slice = 360 / count;
  return (
    <svg viewBox="0 0 320 320" className="w-full drop-shadow-sm" role="img" aria-label="Decision wheel">
      <g ref={ref} style={{ transformBox: 'view-box', transformOrigin: '160px 160px' }}>
        {options.map((option, index) => {
          const start = index * slice;
          const end = (index + 1) * slice;
          const p0 = polar(cx, cy, radius, start);
          const p1 = polar(cx, cy, radius, end);
          const large = slice > 180 ? 1 : 0;
          const mid = (index + 0.5) * slice;
          const labelAt = polar(cx, cy, count > 12 ? 126 : count > 10 ? 86 : 98, mid);
          const path = `M ${cx} ${cy} L ${p0.x} ${p0.y} A ${radius} ${radius} 0 ${large} 1 ${p1.x} ${p1.y} Z`;
          const text = option.trim() || `Option ${index + 1}`;
          const { size, maxLines, maxCharsPerLine, radial } = labelStyle(count, text.length);
          const lines = wrapLabel(text, maxCharsPerLine, maxLines);
          // Radial labels read along the slice; tangential ones stay upright.
          const screen = normalizeDeg(mid + rotation);
          const flipped = screen > 90 && screen < 270;
          const angle = radial ? labelRotation(mid, rotation) - 90 : labelRotation(mid, rotation);
          // Unflipped radial text runs outward, so it ends at the rim; flipped text
          // runs inward, so it starts at the rim. Both keep the text inside the slice.
          const anchor = radial ? (flipped ? 'start' : 'end') : 'middle';
          const anchorAt = labelAt;
          return (
            <g key={`${option}-${index}`}>
              <path d={path} fill={colors[index] || colorForIndex(index)} stroke="white" strokeWidth="3" />
              <text
                x={anchorAt.x}
                y={anchorAt.y}
                textAnchor={anchor}
                dominantBaseline="middle"
                fill="#3d2c4a"
                fontFamily="Nunito, sans-serif"
                fontWeight={800}
                fontSize={size}
                transform={`rotate(${angle} ${labelAt.x} ${labelAt.y})`}
              >
                <title>{option}</title>
                {lines.map((line, lineIndex) => (
                  <tspan
                    key={`${line}-${lineIndex}`}
                    x={anchorAt.x}
                    dy={
                      lineIndex === 0
                        ? `${(-(lines.length - 1) * size * 1.15) / 2}px`
                        : `${size * 1.15}px`
                    }
                  >
                    {line}
                  </tspan>
                ))}
              </text>
            </g>
          );
        })}
        {Array.from({ length: count }, (_, index) => {
          const peg = polar(cx, cy, 132, index * slice);
          return (
            <circle
              key={`peg-${index}`}
              cx={peg.x}
              cy={peg.y}
              r={count > 20 ? 2.5 : 4}
              fill="white"
              stroke="#4a2040"
              strokeWidth={count > 20 ? 1 : 1.5}
            />
          );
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
