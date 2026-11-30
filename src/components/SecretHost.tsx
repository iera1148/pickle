import { Lock } from 'lucide-react';
import { useEffect, useId, useRef, useState } from 'react';
import { resizeQueue, SECRET_QUEUE_MAX } from '../lib/secret';

const ORDINAL = ['1st', '2nd', '3rd', '4th', '5th', '6th', '7th', '8th', '9th', '10th'];

/**
 * Host controls stay inside this popover. The trigger looks the same whether
 * a result is queued or not, so the public screen never advertises it.
 */
export function SecretHost({
  options,
  queue,
  onChange,
  children,
}: {
  options: string[];
  queue: number[];
  onChange: (queue: number[]) => void;
  children?: React.ReactNode;
}) {
  const [open, setOpen] = useState(false);
  const panelRef = useRef<HTMLDivElement>(null);
  const countId = useId();

  useEffect(() => {
    if (!open) return;
    const onPointer = (event: MouseEvent) => {
      if (!panelRef.current?.contains(event.target as Node)) setOpen(false);
    };
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(false);
    };
    window.addEventListener('mousedown', onPointer);
    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('mousedown', onPointer);
      window.removeEventListener('keydown', onKey);
    };
  }, [open]);

  function setSlot(slot: number, index: number) {
    const next = queue.slice();
    next[slot] = index;
    onChange(next);
  }

  return (
    <div className="absolute right-3 top-3 z-20" ref={panelRef}>
      <button
        type="button"
        aria-label="Host controls"
        aria-expanded={open}
        data-testid="secret-lock"
        className="grid h-10 w-10 place-items-center rounded-full bg-white/80 text-ink-soft shadow-sm"
        onClick={() => setOpen((prev) => !prev)}
      >
        <Lock size={16} />
      </button>
      {open ? (
        <div
          data-testid="secret-panel"
          className="absolute right-0 mt-2 max-h-[70vh] w-72 overflow-y-auto rounded-2xl border-4 border-white bg-white p-3 text-left shadow-soft"
        >
          <p className="font-ui text-xs uppercase tracking-wide text-ink-soft">Only you can see this</p>
          <label className="mt-2 block font-ui text-sm" htmlFor={countId}>
            How many results ahead?
            <select
              id={countId}
              data-testid="secret-count"
              className="field mt-1"
              value={queue.length}
              disabled={options.length === 0}
              onChange={(event) => onChange(resizeQueue(queue, Number(event.target.value), options.length))}
            >
              <option value={0}>Off — fair random</option>
              {Array.from({ length: SECRET_QUEUE_MAX }, (_, count) => (
                <option key={count + 1} value={count + 1}>
                  {count + 1}
                </option>
              ))}
            </select>
          </label>
          {queue.length === 0 ? (
            <p className="mt-2 text-sm text-ink-soft">Off. The next plays are a fair random draw.</p>
          ) : (
            <div className="mt-3 space-y-2">
              <p className="text-sm text-ink-soft">Each play uses the next one, then it leaves the list.</p>
              {queue.map((value, slot) => (
                <label key={slot} className="block font-ui text-sm">
                  {ORDINAL[slot]} play
                  <select
                    data-testid={`secret-slot-${slot}`}
                    className="field mt-1"
                    value={value}
                    onChange={(event) => setSlot(slot, Number(event.target.value))}
                  >
                    {options.map((option, index) => (
                      <option key={`${option}-${index}`} value={index}>
                        {option || `Option ${index + 1}`}
                      </option>
                    ))}
                  </select>
                </label>
              ))}
            </div>
          )}
          {children}
        </div>
      ) : null}
    </div>
  );
}
