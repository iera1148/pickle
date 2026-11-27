/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        ink: 'var(--ink)',
        'ink-soft': 'var(--ink-soft)',
        card: 'var(--card)',
        accent: 'var(--accent)',
        'accent-2': 'var(--accent-2)',
        butter: 'var(--yellow)',
        blush: 'var(--pink)',
        lilac: 'var(--lavender)',
        sky: 'var(--blue)',
        mint: 'var(--mint)',
        peach: 'var(--peach)',
      },
      fontFamily: {
        display: ['Fredoka', 'ui-rounded', 'Nunito', 'sans-serif'],
        body: ['Nunito', 'ui-rounded', 'sans-serif'],
        ui: ['Quicksand', 'Nunito', 'sans-serif'],
      },
      boxShadow: {
        pop: '0 8px 0 var(--shadow)',
        soft: '0 10px 30px rgba(90, 40, 70, 0.08)',
      },
      borderRadius: {
        blob: '2rem',
      },
    },
  },
  plugins: [],
};
