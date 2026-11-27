import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Layout } from '../components/Layout';
import { useApp } from '../context/AppContext';
import { createSeedLists, uid } from '../lib/defaults';
import { GAMES, gameById } from '../lib/games';
import type { GameId, ListCategory, SavedList } from '../types';

function mergeSeed(current: ListCategory[]): ListCategory[] {
  const seed = createSeedLists();
  const byId = new Map(current.map((category) => [category.id, { ...category, lists: category.lists.map((list) => ({ ...list })) }]));
  for (const category of seed) {
    const existing = byId.get(category.id);
    if (!existing) {
      byId.set(category.id, category);
      continue;
    }
    const listIds = new Set(existing.lists.map((list) => list.id));
    for (const list of category.lists) {
      if (!listIds.has(list.id)) existing.lists.push(list);
    }
  }
  const seen = new Set(current.map((category) => category.id));
  const ordered = current.map((category) => byId.get(category.id)!).filter(Boolean);
  for (const category of seed) {
    if (!seen.has(category.id)) ordered.push(byId.get(category.id)!);
  }
  return ordered;
}

export function ListsPage() {
  const { lists, setLists, play } = useApp();
  const navigate = useNavigate();
  const [categoryName, setCategoryName] = useState('');
  const [pending, setPending] = useState<string | null>(null);
  const [dest, setDest] = useState<Record<string, GameId>>({});

  function updateCategory(id: string, patch: Partial<ListCategory>) {
    setLists((prev) => prev.map((category) => (category.id === id ? { ...category, ...patch } : category)));
  }

  function updateList(categoryId: string, listId: string, patch: Partial<SavedList>) {
    setLists((prev) =>
      prev.map((category) =>
        category.id !== categoryId
          ? category
          : { ...category, lists: category.lists.map((list) => (list.id === listId ? { ...list, ...patch } : list)) },
      ),
    );
  }

  return (
    <Layout>
      <main className="mx-auto w-full max-w-3xl px-4 pb-16 pt-6">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h1 className="font-display text-4xl">Saved lists</h1>
            <p className="font-body text-ink-soft">Classroom, friends, events, food — edit them and reuse anywhere.</p>
          </div>
          <button type="button" className="rounded-full bg-chip px-4 py-2 font-display" onClick={() => setLists((prev) => mergeSeed(prev))}>
            Restore samples
          </button>
        </div>
        <form
          className="mt-4 flex gap-2"
          onSubmit={(event) => {
            event.preventDefault();
            const name = categoryName.trim();
            if (!name) return;
            setLists((prev) => [...prev, { id: uid(), name, lists: [] }]);
            setCategoryName('');
            play('click');
          }}
        >
          <input className="field" value={categoryName} placeholder="New category" onChange={(event) => setCategoryName(event.target.value)} />
          <button type="submit" className="rounded-full bg-accent px-4 py-2 font-display text-white">
            Add
          </button>
        </form>
        <div className="mt-5 space-y-4">
          {lists.map((category) => (
            <section key={category.id} className="rounded-[28px] border-4 border-white bg-white/85 p-4 shadow-soft">
              <div className="flex flex-wrap items-center gap-2">
                <input
                  className="field font-display text-xl"
                  aria-label={`Category name ${category.name}`}
                  value={category.name}
                  onChange={(event) => updateCategory(category.id, { name: event.target.value })}
                />
                <button
                  type="button"
                  className="rounded-full bg-chip px-3 py-2 font-ui text-sm"
                  onClick={() => {
                    if (pending === category.id) {
                      setLists((prev) => prev.filter((item) => item.id !== category.id));
                      setPending(null);
                    } else setPending(category.id);
                  }}
                >
                  {pending === category.id ? 'Confirm delete' : 'Delete category'}
                </button>
                <button
                  type="button"
                  className="rounded-full bg-butter px-3 py-2 font-ui text-sm"
                  onClick={() =>
                    updateCategory(category.id, {
                      lists: [...category.lists, { id: uid(), name: 'New list', items: [] }],
                    })
                  }
                >
                  Add list
                </button>
              </div>
              <div className="mt-3 space-y-3">
                {category.lists.map((list) => (
                  <article key={list.id} className="rounded-2xl bg-chip p-3">
                    <input
                      className="field"
                      aria-label={`List name ${list.name}`}
                      value={list.name}
                      onChange={(event) => updateList(category.id, list.id, { name: event.target.value })}
                    />
                    <textarea
                      className="field mt-2 min-h-24"
                      aria-label={`Items in ${list.name}`}
                      value={list.items.join('\n')}
                      onChange={(event) => updateList(category.id, list.id, { items: event.target.value.split('\n') })}
                      onBlur={(event) =>
                        updateList(
                          category.id,
                          list.id,
                          { items: event.target.value.split('\n').map((item) => item.trim()).filter(Boolean) },
                        )
                      }
                    />
                    <div className="mt-2 flex flex-wrap gap-2">
                      <select
                        className="field max-w-xs"
                        aria-label={`Play ${list.name} in`}
                        value={dest[list.id] ?? 'spin'}
                        onChange={(event) => setDest((prev) => ({ ...prev, [list.id]: event.target.value as GameId }))}
                      >
                        {GAMES.map((game) => (
                          <option key={game.id} value={game.id}>
                            {game.name}
                          </option>
                        ))}
                      </select>
                      <button
                        type="button"
                        className="rounded-full bg-ink px-3 py-2 font-display text-sm text-white"
                        onClick={() => {
                          const game = dest[list.id] ?? 'spin';
                          play('click');
                          navigate(gameById(game).path, {
                            state: { question: list.name, options: list.items.map((item) => item.trim()).filter(Boolean) },
                          });
                        }}
                      >
                        Use in game
                      </button>
                      <button
                        type="button"
                        className="rounded-full bg-white px-3 py-2 font-ui text-sm"
                        onClick={() => {
                          const key = `${category.id}:${list.id}`;
                          if (pending === key) {
                            updateCategory(category.id, { lists: category.lists.filter((item) => item.id !== list.id) });
                            setPending(null);
                          } else setPending(key);
                        }}
                      >
                        {pending === `${category.id}:${list.id}` ? 'Confirm delete' : 'Delete list'}
                      </button>
                    </div>
                  </article>
                ))}
                {category.lists.length === 0 ? <p className="font-ui text-sm text-ink-soft">No lists in this category yet.</p> : null}
              </div>
            </section>
          ))}
        </div>
      </main>
    </Layout>
  );
}
