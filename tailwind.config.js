/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
        display: ['Playfair Display', 'Georgia', 'serif'],
      },
      colors: {
        craft: {
          50:  '#fdf8f2',
          100: '#faefd8',
          200: '#f5dba8',
          300: '#eec16c',
          400: '#e6a030',
          500: '#d4821a',
          600: '#b86312',
          700: '#944810',
          800: '#773813',
          900: '#622e13',
        },
        ink: {
          50:  '#f6f5f3',
          100: '#eeece8',
          200: '#ddd9d1',
          300: '#c5bfb3',
          400: '#a99f91',
          500: '#8f8375',
          600: '#756a5e',
          700: '#5f574d',
          800: '#4f4840',
          900: '#423d37',
          950: '#211e1a',
        }
      },
      borderRadius: {
        '2xl': '1rem',
        '3xl': '1.5rem',
      },
      boxShadow: {
        'craft': '0 2px 16px 0 rgba(66,47,32,0.10)',
        'craft-lg': '0 8px 40px 0 rgba(66,47,32,0.16)',
        'craft-xl': '0 20px 60px 0 rgba(66,47,32,0.20)',
      },
      keyframes: {
        'slide-up': { from: { opacity: 0, transform: 'translateY(16px)' }, to: { opacity: 1, transform: 'translateY(0)' } },
        'fade-in':  { from: { opacity: 0 }, to: { opacity: 1 } },
        'scale-in': { from: { opacity: 0, transform: 'scale(0.95)' }, to: { opacity: 1, transform: 'scale(1)' } },
        'shimmer':  { '0%': { backgroundPosition: '-400px 0' }, '100%': { backgroundPosition: '400px 0' } },
      },
      animation: {
        'slide-up': 'slide-up 0.35s cubic-bezier(0.16,1,0.3,1) both',
        'fade-in':  'fade-in 0.25s ease both',
        'scale-in': 'scale-in 0.3s cubic-bezier(0.16,1,0.3,1) both',
        'shimmer':  'shimmer 1.6s infinite linear',
      },
    },
  },
  plugins: [],
}
