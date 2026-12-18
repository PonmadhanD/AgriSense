/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        canvas: '#F5F8F6',
        surface: '#FFFFFF',
        line: '#E2EAE5',
        ink: {
          DEFAULT: '#0E1F17',
          soft: '#31453B',
          muted: '#5B6F65',
          faint: '#8A9A91',
        },
        brand: {
          50: '#EBF5F0',
          100: '#D4EADE',
          200: '#A9D5BE',
          300: '#75B99B',
          400: '#3F9B78',
          500: '#1E805C',
          600: '#12734A',
          700: '#0E5C3B',
          800: '#0B4A30',
          900: '#083826',
        },
        good: '#1F8A5B',
        warn: '#B8791F',
        bad: '#B4432F',
      },
      fontFamily: {
        sans: ['Manrope', '"Noto Sans Tamil"', 'ui-sans-serif', 'system-ui', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'ui-monospace', 'SFMono-Regular', 'monospace'],
        tamil: ['"Noto Sans Tamil"', 'Manrope', 'sans-serif'],
      },
      borderRadius: {
        card: '14px',
      },
      boxShadow: {
        card: '0 1px 2px rgba(14,31,23,0.04), 0 10px 30px -18px rgba(14,31,23,0.22)',
        pop: '0 8px 40px -12px rgba(14,31,23,0.28)',
      },
      keyframes: {
        rise: {
          '0%': { opacity: '0', transform: 'translateY(8px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
      },
      animation: {
        rise: 'rise 420ms cubic-bezier(0.22, 1, 0.36, 1) both',
      },
    },
  },
  plugins: [],
}
