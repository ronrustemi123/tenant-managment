/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        ink: '#1C2B3A',
        slate: {
          50: '#F7F8FA',
          100: '#EEF1F4',
          200: '#DDE3E9',
        },
        accent: '#2B6CB0',
        good: '#2F7D5A',
        warn: '#B45309',
        bad: '#B3261E',
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
        mono: ['"IBM Plex Mono"', 'monospace'],
      },
    },
  },
  plugins: [],
}
