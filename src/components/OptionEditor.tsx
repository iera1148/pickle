import { Plus, Shuffle, Trash2 } from 'lucide-react';
import { useState } from 'react';
import { useApp } from '../context/AppContext';
import { applyRemove, applyShuffle, alignColors, colorForIndex } from '../lib/options';
import { parseList } from '../lib/picker';

export function OptionEditor({
  options,
  onChange,
  colors,
  onColorsChange,
  secretIndex,
  onSecretIndex,
  presets,
  max = 24,
}: {
  options: string[];
  onChange: (options: string[]) => void;
  colors?: string[];
  onColorsChange?: (colors: string[]) => void;
  secretIndex: number | null;
  onSecretIndex: (index: number | null) => void;
  presets?: { name: string; items: string[] }[];
  max?: number;
}) {
  const { lists, play } = useApp();
  const [paste, setPaste] = useState('');
  const [listId, setListId] = useState('');
  const flat = lists.flatMap((category) =>
    category.lists.map((list) => ({
      id: list.id,
      label: `${category.name} · ${list.name}`,
      items: list.items,
    })),
  );
  const normalized = options.map((option) => option.trim().toLowerCase()).filter(Boolean);
  const hasDupes = new Set(normalized).size !== normalized.length;

  function push(next: string[], secret: number | null, nextColors?: string[]) {
    onChange(next);
    onSecretIndex(secret);
    if (onColorsChange) onColorsChange(alignColors(next.length, nextColors ?? colors ?? []));
  }

  function updateAt(index: number, value: string) {
    const next = options.slice();
    next[index] = value;
    onChange(next);
  }

  function addRow() {
    if (options.length >= max) return;
    play('click');
    push([...options, ''], secretIndex, colors ? [...(colors ?? []), colorForIndex(options.length)] : undefined);
  }

  function removeAt(index: number) {
    play('click');
    const removed = applyRemove(options, index, secretIndex);
    const nextColors = colors?.filter((_, i) => i !== index);
    push(removed.options, removed.secret, nextColors);
  }

  function shuffle() {
    if (options.length < 2) return;
    play('click');
    const shuffled = applyShuffle(options, secretIndex);
    const nextColors = colors ? shuffled.perm.map((i) => colors[i] ?? colorForIndex(i)) : undefined;
    push(shuffled.items, shuffled.secret, nextColors);
  }

  function addPasted() {
    const incoming = parseList(paste);
    if (!incoming.length) return;
    const room = Math.max(0, max - options.length);
    push([...options, ...incoming.slice(0, room)], secretIndex);
    setPaste('');
    play('click');
  }

  function usePreset(items: string[]) {
    play('click');
    push(items.slice(0, max), null, items.map((_, index) => colorForIndex(index)));
  }

  function importList() {
    const list = flat.find((item) => item.id === listId);
    if (!list) return;
    const room = Math.max(0, max - options.length);
    push([...options, ...list.items.slice(0, room)], secretIndex);
    play('click');
  }

  return (
    <section className="mt-4 rounded-[28px] border-4 border-white bg-white/85 p-4 shadow-soft">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="font-display text-xl">Options</h2>
        <div className="flex gap-2">
          <button type="button" className="rounded-full bg-chip px-3 py-2 font-ui text-sm" onClick={shuffle}>
            <Shuffle className="mr-1 inline" size={14} /> Shuffle
          </button>
          <button type="button" className="rounded-full bg-butter px-3 py-2 font-ui text-sm" onClick={addRow} disabled={options.length >= max}>
            <Plus className="mr-1 inline" size={14} /> Add
          </button>
        </div>
      </div>
      {presets?.length ? (
        <div className="mt-3 flex flex-wrap gap-2">
          {presets.map((preset) => (
            <button
              key={preset.name}
              type="button"
              className="rounded-full border-2 border-[var(--line)] bg-white px-3 py-1.5 font-ui text-sm"
              onClick={() => usePreset(preset.items)}
            >
              {preset.name}
            </button>
          ))}
        </div>
      ) : null}
      <ul className="mt-3 space-y-2">
        {options.map((option, index) => (
          <li key={index} className="flex items-center gap-2">
            {colors && onColorsChange ? (
              <input
                aria-label={`Color for option ${index + 1}`}
                type="color"
                value={colors[index] || colorForIndex(index)}
                className="h-11 w-11 shrink-0 cursor-pointer rounded-full border-2 border-white bg-transparent"
                onChange={(event) => {
                  const next = alignColors(options.length, colors);
                  next[index] = event.target.value;
                  onColorsChange(next);
                }}
              />
            ) : (
              <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-chip font-display text-sm">{index + 1}</span>
            )}
            <input
              className="field"
              value={option}
              maxLength={80}
              aria-label={`Option ${index + 1}`}
              onChange={(event) => updateAt(index, event.target.value)}
            />
            <button type="button" className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-chip" aria-label={`Remove option ${index + 1}`} onClick={() => removeAt(index)}>
              <Trash2 size={16} />
            </button>
          </li>
        ))}
      </ul>
      {hasDupes ? <p className="mt-2 font-ui text-sm text-ink-soft">Two options share a name. Pickle will still treat them as separate slices.</p> : null}
      {options.length >= max ? <p className="mt-2 font-ui text-sm">This game is full at {max} options.</p> : null}
      <label className="mt-4 block font-ui text-sm">
        Paste a comma, tab, or newline list
        <textarea className="field mt-1 min-h-20" value={paste} onChange={(event) => setPaste(event.target.value)} placeholder="Aisha, Ben, Chloe" />
      </label>
      <button type="button" className="mt-2 rounded-full bg-accent px-4 py-2 font-display text-white" onClick={addPasted}>
        Add pasted options
      </button>
      <div className="mt-4 flex flex-col gap-2 sm:flex-row">
        <select className="field" value={listId} aria-label="Saved list" onChange={(event) => setListId(event.target.value)}>
          <option value="">Import a saved list</option>
          {flat.map((list) => (
            <option key={list.id} value={list.id}>
              {list.label}
            </option>
          ))}
        </select>
        <button type="button" className="rounded-full bg-lilac px-4 py-2 font-display text-ink" onClick={importList} disabled={!listId}>
          Import
        </button>
      </div>
    </section>
  );
}
