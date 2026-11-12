/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        display: ['"Instrument Serif"', 'Georgia', 'serif'],
        sans: ['"Plus Jakarta Sans"', 'system-ui', '-apple-system', 'sans-serif'],
        mono: ['"IBM Plex Mono"', 'ui-monospace', 'SFMono-Regular', 'monospace'],
      },
      colors: {
        obsidian: '#0E0D0C',
        chassis: '#171513',
        well: '#090807',
        bone: '#F4EFE6',
        ash: '#9C9488',
        mutedInk: '#5E5850',
        hairline: '#2B2724',
        vermilion: '#FF4D1C',
        volt: '#D4FF3F',
        brass: '#E3B341',
        crimson: '#E11D48',
      },
    },
  },
  plugins: [],
};
