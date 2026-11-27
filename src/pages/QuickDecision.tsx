import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { GameShell, PlayNote } from '../components/GameShell';
import { OptionEditor } from '../components/OptionEditor';
import { useApp } from '../context/AppContext';
import { cx } from '../lib/cx';
import { GAMES, QUESTION_SUGGESTIONS, SPIN_PRESETS, gameById, optionProblem, recommendGame } from '../lib/games';
import type { GameId } from '../types';

export function QuickDecision() {
  const navigate = useNavigate();
  const { play } = useApp();
  const [question, setQuestion] = useState('');
  const [options, setOptions] = useState<string[]>(['', '']);
  const [manual, setManual] = useState<GameId | null>(null);
  const filled = options.map((option) => option.trim()).filter(Boolean);
  const recommended = recommendGame(filled.length ? filled : options);
  const selected = manual ?? recommended;
  const game = gameById(selected);
  const problem = optionProblem(options, game.min, game.max);

  function launch() {
    if (problem) return;
    play('click');
    const cleaned = options.map((option) => option.trim());
    navigate(game.path, { state: { question, options: cleaned } });
  }

  return (
    <GameShell emoji="🎲" title="Quick Decision" question={question} onQuestion={setQuestion}>
      <p className="mt-2 font-body text-ink-soft">Tell Pickle the question, drop in the options, and send them straight into a game.</p>
      <div className="mt-3 flex flex-wrap gap-2">
        {QUESTION_SUGGESTIONS.map((suggestion) => (
          <button
            key={suggestion}
            type="button"
            className="rounded-full bg-white px-3 py-1.5 font-ui text-sm shadow-sm"
            onClick={() => setQuestion(suggestion)}
          >
            {suggestion}
          </button>
        ))}
      </div>
      <OptionEditor
        options={options}
        onChange={setOptions}
        secretIndex={null}
        onSecretIndex={() => undefined}
        presets={SPIN_PRESETS}
        max={300}
      />
      <section className="mt-4">
        <h2 className="font-display text-2xl">Pick a game</h2>
        <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-4">
          {GAMES.map((item) => {
            const active = item.id === selected;
            const isRec = item.id === recommended;
            return (
              <button
                key={item.id}
                type="button"
                data-testid={`choose-${item.id}`}
                onClick={() => setManual(item.id)}
                className={cx('rounded-3xl border-4 p-3 text-left', active ? 'border-ink bg-white' : 'border-white bg-white/70')}
              >
                <span className="text-2xl" aria-hidden="true">
                  {item.emoji}
                </span>
                <span className="mt-1 block font-display leading-tight">{item.name}</span>
                {isRec ? <span className="mt-1 inline-block rounded-full bg-butter px-2 py-0.5 font-ui text-xs">Pickle&apos;s pick</span> : null}
              </button>
            );
          })}
        </div>
        <button
          type="button"
          className="mt-2 font-ui text-sm text-ink-soft underline"
          onClick={() => setManual(null)}
        >
          Let Pickle recommend
        </button>
      </section>
      <PlayNote
        message={problem}
        onTrim={options.length > game.max ? () => setOptions(options.slice(0, game.max)) : undefined}
        trimLabel={`Keep the first ${game.max}`}
      />
      <button
        type="button"
        data-testid="quick-go"
        disabled={Boolean(problem)}
        onClick={launch}
        className="mt-4 w-full rounded-full bg-accent px-6 py-4 font-display text-xl text-white shadow-pop disabled:opacity-50"
      >
        OKAY, LET THE GAME DECIDE! 🎲
      </button>
    </GameShell>
  );
}
