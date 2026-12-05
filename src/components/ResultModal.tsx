import { AnimatePresence, motion } from 'framer-motion';
import { useEffect, useState } from 'react';
import { Confetti } from './Confetti';
import { Mascot } from './Mascot';
import { useApp } from '../context/AppContext';

export function ResultModal({
  open,
  kicker,
  winner,
  question,
  onAgain,
  onClose,
  onRemove,
  plural = false,
}: {
  open: boolean;
  kicker: string;
  winner: string;
  question?: string;
  onAgain: () => void;
  onClose: () => void;
  onRemove?: () => void;
  plural?: boolean;
}) {
  const { reduceMotion, play } = useApp();
  const [choice, setChoice] = useState<'remove' | 'keep' | null>(null);
  useEffect(() => {
    if (open) setChoice(null);
  }, [open]);
  return (
    <AnimatePresence>
      {open ? (
        <motion.div
          className="fixed inset-0 z-[80] grid place-items-center bg-[#2a1024]/75 p-4"
          initial={reduceMotion ? { opacity: 1 } : { opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={reduceMotion ? { duration: 0.01 } : { duration: 0.18 }}
          role="dialog"
          aria-modal="true"
          aria-labelledby="result-title"
          data-testid="result-modal"
          onClick={onClose}
        >
          <Confetti show />
          <motion.div
            initial={reduceMotion ? false : { scale: 0.86, y: 16 }}
            animate={{ scale: 1, y: 0 }}
            exit={reduceMotion ? undefined : { scale: 0.94, opacity: 0 }}
            transition={reduceMotion ? { duration: 0.01 } : { type: 'spring', bounce: 0.45, duration: 0.55 }}
            className="relative z-10 w-full max-w-md rounded-[32px] border-4 border-blush bg-white p-6 text-center shadow-soft"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="mx-auto flex justify-center">
              <Mascot className="h-20 w-20" />
            </div>
            <p className="mt-2 font-ui text-sm uppercase tracking-wide text-ink-soft">{kicker}</p>
            <h2 id="result-title" data-testid="result-winner" className="mt-2 font-display text-4xl leading-tight text-ink" style={winner.length > 90 ? { fontSize: '1.35rem' } : winner.length > 45 ? { fontSize: '1.9rem' } : undefined}>
              {winner}
            </h2>
            {question ? <p className="mt-2 font-body text-ink-soft">{question}</p> : null}
            {onRemove ? (
              <div className="mt-5 rounded-3xl bg-chip px-4 py-4">
                {choice === null ? (
                  <>
                    <p className="font-display text-lg">{plural ? 'Keep these on the list?' : 'Keep this on the list?'}</p>
                    <div className="mt-3 flex flex-wrap justify-center gap-3">
                      <button
                        type="button"
                        data-testid="result-remove"
                        className="rounded-full bg-blush px-5 py-3 font-display text-white shadow-pop"
                        onClick={() => {
                          play('click');
                          setChoice('remove');
                          onRemove();
                        }}
                      >
                        Remove from the list
                      </button>
                      <button
                        type="button"
                        data-testid="result-keep"
                        className="rounded-full bg-white px-5 py-3 font-display text-ink shadow-pop"
                        onClick={() => {
                          play('click');
                          setChoice('keep');
                        }}
                      >
                        {plural ? 'Leave them on the list' : 'Leave it on the list'}
                      </button>
                    </div>
                  </>
                ) : (
                  <p className="font-display text-lg" data-testid="result-choice">
                    {choice === 'remove' ? 'Removed from the list.' : 'Left on the list.'}
                  </p>
                )}
              </div>
            ) : null}
            <div className="mt-6 flex flex-wrap justify-center gap-3">
              <button
                type="button"
                className="rounded-full bg-accent px-5 py-3 font-display text-white shadow-pop"
                onClick={() => {
                  play('click');
                  onAgain();
                }}
              >
                Play again
              </button>
              <button type="button" className="rounded-full bg-chip px-5 py-3 font-display" onClick={onClose}>
                Close
              </button>
            </div>
          </motion.div>
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}
