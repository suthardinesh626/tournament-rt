/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
      },
      colors: {
        bg: {
          page: '#0a0a0a',
          card: '#111111',
          elevated: '#1a1a1a',
        },
        border: {
          default: '#27272a',
          hover: '#3f3f46',
        },
      },
      keyframes: {
        'score-flash': {
          '0%': { backgroundColor: '#312e81' },
          '100%': { backgroundColor: 'transparent' },
        },
        'slide-in-right': {
          '0%': { transform: 'translateX(100%)', opacity: '0' },
          '100%': { transform: 'translateX(0)', opacity: '1' },
        },
        'slide-down': {
          '0%': { transform: 'translateY(0)' },
          '100%': { transform: 'translateY(100%)' },
        },
        'pulse-dot': {
          '0%, 100%': { opacity: '1' },
          '50%': { opacity: '0.3' },
        },
      },
      animation: {
        'score-flash': 'score-flash 600ms ease-out forwards',
        'slide-in-right': 'slide-in-right 200ms ease-out',
        'slide-down': 'slide-down 300ms ease-in forwards',
        'pulse-dot': 'pulse-dot 1.5s ease-in-out infinite',
      },
    },
  },
  plugins: [],
}
