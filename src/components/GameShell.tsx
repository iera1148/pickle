import { Link } from 'react-router-dom';
import { Layout } from './Layout';

export function GameShell({
  emoji,
  title,
  question,
  onQuestion,
  children,
}: {
  emoji: string;
  title: string;
  question: string;
  onQuestion: (value: string) => void;
  children: React.ReactNode;
}) {
  return (
    <Layout>
      <main className="mx-auto w-full max-w-3xl px-4 pb-16 pt-4">
        <Link to="/" className="font-ui text-sm text-ink-soft">
          ← All games
        </Link>
        <div className="mt-2 flex items-center gap-3">
          <span className="text-4xl" aria-hidden="true">
            {emoji}
          </span>
          <h1 className="font-display text-4xl leading-none">{title}</h1>
        </div>
        <label className="mt-4 block font-ui text-sm">
          What are we deciding?
          <input
            className="field mt-1"
            data-testid="question-input"
            value={question}
            maxLength={120}
            placeholder="Who goes first?"
            onChange={(event) => onQuestion(event.target.value)}
          />
        </label>
        {children}
      </main>
    </Layout>
  );
}

export function PlayNote({ message, onTrim, trimLabel }: { message: string | null; onTrim?: () => void; trimLabel?: string }) {
  if (!message) return null;
  return (
    <div className="mt-3 rounded-2xl bg-butter px-4 py-3 text-center" data-testid="play-blocked">
      <p className="font-body">{message}</p>
      {onTrim && trimLabel ? (
        <button type="button" className="mt-2 rounded-full bg-white px-4 py-2 font-display" onClick={onTrim}>
          {trimLabel}
        </button>
      ) : null}
    </div>
  );
}
