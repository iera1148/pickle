import type { GameId, GameMeta } from '../types';

export const GAMES: GameMeta[] = [
  {
    id: 'spin',
    path: '/game/spin',
    name: 'Secret Spin',
    description: 'A bright wheel that slows onto one option.',
    emoji: '🎡',
    color: '#FF6B9D',
    ink: '#ffffff',
    min: 2,
    max: 35,
  },
  {
    id: 'flip',
    path: '/game/flip',
    name: 'Flip It!',
    description: 'A chunky coin with your own two sides.',
    emoji: '🪙',
    color: '#FFE566',
    ink: '#4A2040',
    min: 2,
    max: 2,
  },
  {
    id: 'frogs',
    path: '/game/frogs',
    name: 'Frog Race',
    description: 'Cute frogs bounce it out to the lily line.',
    emoji: '🐸',
    color: '#6EE7B7',
    ink: '#143228',
    min: 2,
    max: 35,
  },
  {
    id: 'boxes',
    path: '/game/boxes',
    name: 'Mystery Box',
    description: 'Pick a box. It shakes, pops, and reveals.',
    emoji: '🎁',
    color: '#C4B5FD',
    ink: '#2E1B4A',
    min: 2,
    max: 35,
  },
  {
    id: 'paw',
    path: '/game/paw',
    name: 'Lucky Paw',
    description: 'A cat looks around, then taps one choice.',
    emoji: '🐾',
    color: '#FDBA74',
    ink: '#4A2040',
    min: 2,
    max: 35,
  },
  {
    id: 'darts',
    path: '/game/darts',
    name: 'Doodle Darts',
    description: 'Throw a dart. It sticks in one slice.',
    emoji: '🎯',
    color: '#7DD3FC',
    ink: '#143044',
    min: 2,
    max: 35,
  },
  {
    id: 'picker',
    path: '/game/picker',
    name: 'Random Picker',
    description: 'Names from a sheet, one winner or a whole bunch.',
    emoji: '✨',
    color: '#F9A8D4',
    ink: '#4A2040',
    min: 1,
    max: 300,
  },
  {
    id: 'roulette',
    path: '/game/roulette',
    name: 'Challenge Roulette',
    description: 'Spin a challenge and hand it to the room.',
    emoji: '🎲',
    color: '#FCA5A5',
    ink: '#4A2040',
    min: 2,
    max: 35,
  },
];

export function gameById(id: GameId): GameMeta {
  const game = GAMES.find((item) => item.id === id);
  if (!game) throw new Error(`Unknown game ${id}`);
  return game;
}

export function recommendGame(options: string[]): GameId {
  const n = options.map((option) => option.trim()).filter(Boolean).length;
  if (n <= 2) return 'flip';
  if (n <= 6) return 'frogs';
  if (n <= 12) return 'spin';
  return 'picker';
}

export function validateCount(count: number, min: number, max: number): string | null {
  if (count <= 0) return 'Add some options first — Pickle has nothing to choose from yet!';
  if (count < min) return `Add at least ${min} options so this game can play.`;
  if (count > max) return `This game plays up to ${max}. Remove a few and try again.`;
  return null;
}

export function optionProblem(options: string[], min: number, max: number): string | null {
  if (options.length === 0) return 'Add some options first — Pickle has nothing to choose from yet!';
  if (options.some((option) => !option.trim())) return 'Fill in every option, or remove the empty rows.';
  return validateCount(options.length, min, max);
}

export const QUESTION_SUGGESTIONS = [
  'Who answers?',
  'What should we eat?',
  'Who presents first?',
  'Who gets the next turn?',
];

export const SPIN_PRESETS: { name: string; items: string[] }[] = [
  { name: 'Class Q&A', items: ['Student 1', 'Student 2', 'Student 3', 'Student 4'] },
  { name: 'Who Goes First?', items: ['Person A', 'Person B', 'Person C'] },
  { name: 'Food', items: ['Pizza', 'Burger', 'Sushi', 'Pasta'] },
  { name: 'Challenge', items: ['Sing', 'Dance', 'Tell a joke', 'Do an impression'] },
];

export const DEFAULT_CHALLENGES = [
  'Sing for 10 seconds',
  'Tell a joke',
  'Answer a question',
  'Do a funny dance',
  'Give a compliment',
  'Speak in an accent for 1 minute',
  'Choose someone to challenge',
];

export const FROG_COLORS = [
  '#7ED957',
  '#5EEAD4',
  '#7DD3FC',
  '#C4B5FD',
  '#FF6B9D',
  '#FFE566',
  '#FDBA74',
  '#F9A8D4',
  '#86EFAC',
  '#67E8F9',
];
