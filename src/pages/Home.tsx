import { motion } from 'framer-motion';
import { Link, useNavigate } from 'react-router-dom';
import { Layout } from '../components/Layout';
import { useApp } from '../context/AppContext';
import { gameById, GAMES } from '../lib/games';
import type { GameId } from '../types';

function formatWhen(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '';
  return new Intl.DateTimeFormat(undefined, { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' }).format(date);
}

export function Home() {
  const { history, deleteHistory, reduceMotion, play } = useApp();
  const navigate = useNavigate();
  const recent = history.slice(0, 6);

  function replay(game: GameId, question: string, options: string[]) {
    play('click');
    navigate(gameById(game).path, { state: { question, options } });
  }

  return (
    <Layout>
      <main className="mx-auto w-full max-w-6xl px-4 pb-16 pt-6">
        <section className="relative overflow-hidden rounded-[36px] border-4 border-white bg-white/80 p-6 shadow-soft sm:p-10">
          <div className="absolute -right-8 -top-10 h-28 w-28 rounded-full bg-blush/30" aria-hidden="true" />
          <div className="absolute bottom-6 right-8 text-3xl" aria-hidden="true">
            ✦
          </div>
          <p className="font-ui text-sm uppercase tracking-[0.18em] text-ink-soft">Pickle arcade</p>
          <h1 className="mt-2 max-w-xl font-display text-4xl leading-[0.95] sm:text-6xl">WHAT ARE WE DECIDING TODAY?</h1>
          <p className="mt-3 max-w-lg font-body text-lg text-ink-soft">Too many choices? Let the games decide!</p>
          <Link
            to="/play"
            data-testid="lets-play"
            onClick={() => play('click')}
            className="mt-6 inline-flex items-center rounded-full bg-butter px-7 py-4 font-display text-2xl text-ink shadow-pop"
          >
            🎲 LET&apos;S PLAY
          </Link>
        </section>

        <section className="mt-8">
          <div className="mb-3 flex items-end justify-between gap-3">
            <h2 className="font-display text-3xl">Game library</h2>
            <p className="font-ui text-sm text-ink-soft">Eight ways to choose</p>
          </div>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {GAMES.map((game) => (
              <motion.div key={game.id} whileHover={reduceMotion ? undefined : { y: -8 }} whileTap={reduceMotion ? undefined : { scale: 0.98 }}>
                <Link
                  to={game.path}
                  data-testid={`game-card-${game.id}`}
                  onClick={() => play('click')}
                  className="flex h-full flex-col overflow-hidden rounded-[28px] border-4 border-white shadow-soft"
                  style={{ background: game.color }}
                >
                  <div className="flex items-start justify-between px-4 pb-2 pt-4">
                    <span className="font-display text-4xl" aria-hidden="true">
                      {game.emoji}
                    </span>
                    <span className="rounded-full bg-white/70 px-2 py-1 font-ui text-xs">Play</span>
                  </div>
                  <div className="m-2 mt-auto rounded-[22px] bg-white/92 p-4">
                    <h3 className="font-display text-2xl leading-none">{game.name}</h3>
                    <p className="mt-2 font-body text-sm text-ink-soft">{game.description}</p>
                    <span className="mt-3 inline-flex rounded-full px-3 py-1 font-display text-sm" style={{ background: game.color, color: game.ink }}>
                      Play
                    </span>
                  </div>
                </Link>
              </motion.div>
            ))}
          </div>
        </section>

        <section className="mt-10">
          <div className="mb-3 flex items-end justify-between">
            <h2 className="font-display text-3xl">Recent decisions</h2>
            <Link to="/history" className="font-ui text-sm text-ink-soft">
              View all
            </Link>
          </div>
          {recent.length === 0 ? (
            <p className="rounded-[28px] border-4 border-dashed border-white bg-white/70 px-4 py-8 text-center font-body text-ink-soft">
              No decisions yet. Play a game and Pickle will remember.
            </p>
          ) : (
            <ul className="grid gap-3 sm:grid-cols-2">
              {recent.map((entry) => {
                const game = GAMES.find((item) => item.id === entry.game);
                return (
                  <li key={entry.id} className="rounded-[24px] border-4 border-white bg-white/85 p-4 shadow-soft">
                    <p className="font-ui text-xs uppercase tracking-wide text-ink-soft">
                      {game?.name ?? entry.game} · {formatWhen(entry.date)}
                    </p>
                    <p className="mt-1 font-display text-2xl">{entry.winner}</p>
                    {entry.question ? <p className="font-body text-sm text-ink-soft">{entry.question}</p> : null}
                    <div className="mt-3 flex gap-2">
                      <button
                        type="button"
                        className="rounded-full bg-butter px-3 py-1.5 font-display text-sm"
                        onClick={() => replay(entry.game, entry.question, entry.options)}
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
        </section>
        <p className="mt-10 text-center font-display text-lg text-ink-soft">Decisions are better when they&apos;re chaotic.</p>
      </main>
    </Layout>
  );
}
