import { motion } from 'framer-motion';
import { useApp } from '../context/AppContext';

export function Mascot({ className = 'h-16 w-16' }: { className?: string }) {
  const { reduceMotion } = useApp();
  return (
    <motion.svg
      viewBox="0 0 80 96"
      className={className}
      aria-hidden="true"
      animate={reduceMotion ? undefined : { y: [0, -4, 0] }}
      transition={reduceMotion ? undefined : { duration: 2.4, repeat: Infinity, ease: 'easeInOut' }}
    >
      <ellipse cx="28" cy="78" rx="10" ry="5" fill="#7ED957" />
      <ellipse cx="54" cy="78" rx="10" ry="5" fill="#7ED957" />
      <path d="M18 58 C10 48 12 34 20 30" fill="none" stroke="#68C94A" strokeWidth="6" strokeLinecap="round" />
      <path d="M62 58 C72 46 70 34 60 30" fill="none" stroke="#68C94A" strokeWidth="6" strokeLinecap="round" />
      <ellipse cx="40" cy="48" rx="24" ry="32" fill="#7ED957" />
      <ellipse cx="40" cy="50" rx="16" ry="24" fill="#C6F59A" opacity="0.85" />
      <circle cx="24" cy="34" r="3.5" fill="#68C94A" />
      <circle cx="56" cy="42" r="3" fill="#68C94A" />
      <circle cx="30" cy="44" r="6" fill="white" />
      <circle cx="50" cy="44" r="6" fill="white" />
      <circle cx="32" cy="45" r="2.6" fill="#243021" />
      <circle cx="52" cy="45" r="2.6" fill="#243021" />
      <circle cx="33" cy="44" r="1" fill="white" />
      <circle cx="53" cy="44" r="1" fill="white" />
      <ellipse cx="24" cy="54" rx="4" ry="2.4" fill="#FF8FB3" opacity="0.9" />
      <ellipse cx="56" cy="54" rx="4" ry="2.4" fill="#FF8FB3" opacity="0.9" />
      <path d="M32 60 Q40 68 48 60" fill="none" stroke="#24501A" strokeWidth="2.4" strokeLinecap="round" />
      <path d="M58 16 L64 8 L66 18" fill="#FFE566" stroke="#E7B800" strokeWidth="1" />
    </motion.svg>
  );
}
