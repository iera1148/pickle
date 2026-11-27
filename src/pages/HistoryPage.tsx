import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Layout } from '../components/Layout';
import { useApp } from '../context/AppContext';
import { GAMES, gameById } from '../lib/games';

function formatWhen(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '';
  return new Intl.DateTimeFormat(undefined, {
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  }).format(date);
}

export function HistoryPage() {
  const { history, deleteHistory, clearHistory, play } = useApp();
  const navigate = useNavigate();
  const [confirmClear, setConfirmClear] = useState(false);

  return (
    <Layout>
      <main className="mx-auto w-full max-w-3xl px-4 pb-16 pt-6">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h1 className="font-display text-4xl">History</h1>
            <p className="font-body text-ink-soft">Every spin, flip, race, and pick stays on this device.</p>
          </div>
          {history.length ? (
            <button
              type="button"
              className="rounded-full bg-blush px-4 py-2 font-display text-white"
              onClick={() => {
                if (!confirmClear) {
                  setConfirmClear(true);
                  return;
                }
                clearHistory();
                setConfirmClear(false);
              }}
            >
              {confirmClear ? 'Confirm clear all' : 'Clear all'}
            </button>
          ) : null}
        </div>
        {history.length === 0 ? (
          <p className="mt-6 rounded-[28px] border-4 border-dashed border-white bg-white/70 px-4 py-10 text-center font-body text-ink-soft">
            Nothing here yet. Go play.
          </p>
        ) : (
          <ul className="mt-5 space-y-3">
            {history.map((entry) => {
              const game = GAMES.find((item) => item.id === entry.game);
              return (
                <li key={entry.id} className="rounded-[24px] border-4 border-white bg-white/85 p-4 shadow-soft" data-testid="history-item">
                  <p className="font-ui text-xs uppercase tracking-wide text-ink-soft">
                    {game?.name ?? entry.game} · {formatWhen(entry.date)}
                  </p>
                  {entry.question ? <p className="font-body text-ink-soft">{entry.question}</p> : null}
                  <p className="mt-1 font-display text-3xl">{entry.winner}</p>
                  <p className="mt-1 font-ui text-sm text-ink-soft">{entry.options.join(' · ')}</p>
                  <div className="mt-3 flex gap-2">
                    <button
                      type="button"
                      className="rounded-full bg-butter px-3 py-1.5 font-display text-sm"
                      onClick={() => {
                        play('click');
                        navigate(gameById(entry.game).path, { state: { question: entry.question, options: entry.options } });
                      }}
                    >
                      Replay
                    </button>
                    <button type="button" className="rounded-full bg-chip px-3 py-1.5 font-ui text-sm" onClick={() => deleteHistory(entry.id)}>
                      Delete
                    </button>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </main>
    </Layout>
  );
}
