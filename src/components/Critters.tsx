export function FrogSprite({ color, crown = false }: { color: string; crown?: boolean }) {
  return (
    <svg viewBox="0 0 88 70" className="h-16 w-20 drop-shadow-sm sm:h-20 sm:w-24" aria-hidden="true">
      {crown ? <path d="M24 20 L30 6 L36 18 L44 4 L52 18 L58 6 L64 20 Z" fill="#FFE566" stroke="#E7B800" /> : null}
      <ellipse cx="24" cy="28" rx="12" ry="9" fill={color} />
      <ellipse cx="64" cy="28" rx="12" ry="9" fill={color} />
      <ellipse cx="44" cy="42" rx="26" ry="16" fill={color} />
      <ellipse cx="44" cy="46" rx="14" ry="8" fill="white" opacity="0.28" />
      <circle cx="24" cy="26" r="4.2" fill="white" />
      <circle cx="64" cy="26" r="4.2" fill="white" />
      <circle cx="25" cy="27" r="2" fill="#1f2937" />
      <circle cx="65" cy="27" r="2" fill="#1f2937" />
      <path d="M36 46 Q44 52 52 46" fill="none" stroke="#14532d" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}

export function CatSprite({ tapping = false }: { tapping?: boolean }) {
  return (
    <svg viewBox="0 0 96 84" className="h-24 w-24 sm:h-28 sm:w-28" aria-hidden="true">
      <path d="M20 36 L10 10 L34 24 Z" fill="#F6C28B" />
      <path d="M76 36 L86 10 L62 24 Z" fill="#F6C28B" />
      <path d="M22 32 L16 16 L32 26 Z" fill="#F4A9C0" />
      <path d="M74 32 L80 16 L64 26 Z" fill="#F4A9C0" />
      <ellipse cx="48" cy="48" rx="30" ry="24" fill="#F6C28B" />
      <ellipse cx="48" cy="54" rx="16" ry="12" fill="#FFE1C2" />
      <circle cx="36" cy="46" r="4" fill="#2b2b2b" />
      <circle cx="60" cy="46" r="4" fill="#2b2b2b" />
      <circle cx="37" cy="45" r="1.2" fill="white" />
      <circle cx="61" cy="45" r="1.2" fill="white" />
      <path d="M48 52 L44 56 L52 56 Z" fill="#E5897A" />
      <path d="M40 60 Q48 66 56 60" fill="none" stroke="#7A4A32" strokeWidth="2" strokeLinecap="round" />
      <ellipse cx={tapping ? 78 : 70} cy={tapping ? 74 : 64} rx="10" ry="7" fill="#F3B27A" stroke="#E39A62" />
    </svg>
  );
}

export function GiftBox({
  color,
  open = false,
  ajar = false,
  label,
}: {
  color: string;
  open?: boolean;
  ajar?: boolean;
  label?: string;
}) {
  return (
    <div className="relative mx-auto h-48 w-44 sm:h-64 sm:w-56">
      <div
        className={`absolute left-1/2 top-0 h-14 w-48 -translate-x-1/2 rounded-md border-4 border-white shadow-sm sm:h-16 sm:w-60 ${open ? 'origin-bottom -translate-y-8 -rotate-12' : ajar ? 'origin-bottom -translate-y-4 -rotate-6' : ''}`}
        style={{ background: color, transition: 'transform 400ms ease' }}
      />
      <div className="absolute bottom-0 left-1/2 h-36 w-44 -translate-x-1/2 rounded-xl border-4 border-white shadow-pop sm:h-48 sm:w-56" style={{ background: color }}>
        <div className="absolute inset-y-0 left-1/2 w-3 -translate-x-1/2 bg-white/80" />
        <div className="absolute left-0 right-0 top-1/2 h-3 -translate-y-1/2 bg-white/80" />
      </div>
      {open && label ? (
        <div className="absolute -top-2 left-1/2 z-10 w-36 -translate-x-1/2 rounded-xl bg-white px-2 py-1 text-center font-display text-base shadow-soft">
          {label}
        </div>
      ) : null}
    </div>
  );
}
