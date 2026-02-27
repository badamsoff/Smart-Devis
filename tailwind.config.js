/** @type {import('tailwindcss').Config} */
module.exports = {
  darkMode: 'class',
  content: [
    './src/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
        extend: {
          fontFamily: {
            sans: ['var(--font-inter)'],
            heading: ['var(--font-outfit)'],
          },
          colors: {
          brand: {
            DEFAULT: '#99FFCC', // Mint
            foreground: '#1E1E1E',
          },
          sky: {
            50: '#f0fff7',
            100: '#e0ffef',
            200: '#c2ffe0',
            300: '#99ffcc', // Main color
            400: '#70ffb8',
            500: '#47ffa4',
            600: '#99FFCC', // Override 600 with the mint color as it's used everywhere
            700: '#1db36e',
            800: '#1a8a58',
            900: '#16704a',
            950: '#0c3d2a',
          },
          slate: {
            950: '#1E1E1E', // Dark background override
          },
          dark: {
            bg: '#1E1E1E',
            card: '#2D2D2D',
            text: '#F8FAFC',
            muted: '#94A3B8',
          },
          light: {
            bg: '#FFFFFF',
            card: '#F8FAFC',
            text: '#1E1E1E',
            muted: '#64748B',
          }
        },
      },
  },
  plugins: [],
}
