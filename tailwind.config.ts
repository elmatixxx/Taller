import type { Config } from 'tailwindcss';
export default {
  content: ['./app/**/*.{ts,tsx}', './components/**/*.{ts,tsx}', './lib/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        brand: { DEFAULT: '#dc2626', 50: '#fef2f2', 400: '#f87171', 500: '#ef4444', 600: '#dc2626', 700: '#b91c1c', 900: '#7f1d1d' },
        ink: { 950: '#07080a', 900: '#0d0f12', 850: '#121418', 800: '#181b20', 700: '#22262d', 600: '#2e333b', 500: '#4a515c' },
        metal: { 100: '#f2f4f7', 200: '#d9dde3', 300: '#b8bec8', 400: '#8f97a3', 500: '#6b7380' },
      },
      boxShadow: { glow: '0 0 0 1px rgba(220,38,38,.35), 0 8px 30px -10px rgba(220,38,38,.45)' },
      keyframes: {
        fade: { from: { opacity: '0' }, to: { opacity: '1' } },
        pop: { from: { opacity: '0', transform: 'translateY(12px) scale(.98)' }, to: { opacity: '1', transform: 'none' } },
        slide: { from: { opacity: '0', transform: 'translateX(24px)' }, to: { opacity: '1', transform: 'none' } },
        grow: { from: { transform: 'scaleY(0)' }, to: { transform: 'scaleY(1)' } },
      },
      animation: { fade: 'fade .2s ease-out', pop: 'pop .25s ease-out', slide: 'slide .3s ease-out', grow: 'grow .6s ease-out both' },
    },
  },
  plugins: [],
} satisfies Config;
