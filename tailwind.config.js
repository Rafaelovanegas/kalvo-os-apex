/** @type {import('tailwindcss').Config} */
/* ══ TAILWIND CONFIG — paleta KALVO + NEURALEXIA ══ */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        kalvo: {
          dark:    '#0D0D0D',
          dark2:   '#1A1A1A',
          dark3:   '#2A2A2A',
          gold:    '#C9A84C',
          'gold-l':'#E8C87A',
          burg:    '#6B1E2E',
          white:   '#EEEEEE',
          gray:    '#AAAAAA',
          muted:   '#666666',
          success: '#10B981',
        },
      },
      fontFamily: {
        title: ['Georgia', 'serif'],
        body: ['"Segoe UI"', 'Arial', 'sans-serif'],
      },
      borderRadius: {
        kalvo: '10px',
        'kalvo-lg': '16px',
      },
    },
  },
  plugins: [],
}
