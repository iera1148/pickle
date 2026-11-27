import { motion } from 'framer-motion';
import { useMemo } from 'react';
import { useApp } from '../context/AppContext';

const COLORS = ['#FF6B9D', '#C4B5FD', '#FFE566', '#7DD3FC', '#6EE7B7', '#FDBA74', '#F9A8D4'];

export function Confetti({ show }: { show: boolean }) {
  const { reduceMotion } = useApp();
  const pieces = useMemo(
    () =>
      Array.from({ length: 70 }, (_, id) => ({
        id,
        x: Math.random() * 100,
        delay: Math.random() * 0.25,
        color: COLORS[id % COLORS.length],
        rot: Math.random() * 240,
        size: 7 + (id % 6),
        drift: (Math.random() - 0.5) * 120,
        duration: 1.5 + (id % 5) * 0.15,
      })),
    [show],
  );
  if (!show || reduceMotion) return null;
  return (
    <div className="pointer-events-none fixed inset-0 z-50 overflow-hidden" aria-hidden="true">
      {pieces.map((piece) => (
        <motion.span
          key={`${show}-${piece.id}`}
          initial={{ y: -24, x: 0, rotate: 0, opacity: 1 }}
          animate={{ y: '105vh', x: piece.drift, rotate: piece.rot, opacity: 1 }}
          transition={{ duration: piece.duration, delay: piece.delay, ease: 'easeOut' }}
          style={{
            position: 'absolute',
            left: `${piece.x}%`,
            width: piece.size,
            height: piece.size * 1.35,
            background: piece.color,
            borderRadius: 3,
          }}
        />
      ))}
    </div>
  );
}
