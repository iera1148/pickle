import { Lock } from 'lucide-react';
import { useEffect, useId, useRef, useState } from 'react';

/**
 * Host controls stay inside this popover. The trigger looks the same whether
 * a result is predetermined or not, so the public screen never advertises it.
 */
export function SecretHost({
  options,
  value,
  onChange,
  children,
}: {
  options: string[];
  value: number | null;
  onChange: (index: number | null) => void;
  children?: React.ReactNode;
}) {
  const [open, setOpen] = useState(false);
  const panelRef = useRef<HTMLDivElement>(null);
  const selectId = useId();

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
          className="absolute right-0 mt-2 w-64 rounded-2xl border-4 border-white bg-white p-3 text-left shadow-soft"
        >
          <p className="font-ui text-xs uppercase tracking-wide text-ink-soft">Only you can see this</p>
          <label className="mt-2 flex items-center gap-2 font-body text-sm">
            <input
              data-testid="secret-toggle"
              type="checkbox"
              checked={value !== null}
              onChange={(event) => {
                if (!event.target.checked) onChange(null);
                else onChange(value ?? 0);
              }}
            />
            Predetermine the result
          </label>
          {value !== null ? (
            <label className="mt-3 block font-ui text-sm" htmlFor={selectId}>
              Land on
              <select
                id={selectId}
                data-testid="secret-option"
                className="field mt-1"
                value={value}
                onChange={(event) => onChange(Number(event.target.value))}
              >
                {options.map((option, index) => (
                  <option key={`${option}-${index}`} value={index}>
                    {option || `Option ${index + 1}`}
                  </option>
                ))}
              </select>
            </label>
          ) : (
            <p className="mt-2 text-sm text-ink-soft">Off. This round is a fair random draw.</p>
          )}
          {children}
        </div>
      ) : null}
    </div>
  );
}
