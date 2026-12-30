import type { Config } from 'tailwindcss';
import typography from '@tailwindcss/typography';

/**
 * Sistema de diseño MUNDO PAISA.
 * Paleta extraída del logotipo oficial:
 *   verde institucional #0B3021 · dorado #C89F4B · verde cafetal #446D39
 */
const config: Config = {
  content: ['./src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        verde: {
          DEFAULT: '#0B3021',
          900: '#071E15',
          800: '#0B3021',
          700: '#124231',
          600: '#1A5641',
          500: '#2A6B52',
          400: '#446D39',
          200: '#C9DACF',
          100: '#E8F0EB',
          50:  '#F3F8F5',
        },
        oro: {
          DEFAULT: '#C89F4B',
          700: '#9A7730',
          600: '#B08B3D',
          500: '#C89F4B',
          300: '#E0C486',
          100: '#F6EDD9',
          50:  '#FCF8EF',
        },
        urgente: {
          DEFAULT: '#C8102E',
          700: '#9B0C23',
          100: '#FCE8EB',
        },
        tinta: {
          DEFAULT: '#14181A',
          800: '#272C2F',
          600: '#4A5257',
          400: '#767F85',
          200: '#D7DCDE',
          100: '#EDF0F1',
          50:  '#F7F9F9',
        },
      },
      fontFamily: {
        sans: ['var(--font-archivo)', 'system-ui', 'sans-serif'],
        display: ['var(--font-archivo)', 'system-ui', 'sans-serif'],
        serif: ['var(--font-serif)', 'Georgia', 'serif'],
      },
      fontSize: {
        'titular-xl': ['clamp(2rem, 5vw, 3.75rem)', { lineHeight: '1.02', letterSpacing: '-0.025em', fontWeight: '800' }],
        'titular-lg': ['clamp(1.6rem, 3.4vw, 2.6rem)', { lineHeight: '1.06', letterSpacing: '-0.02em', fontWeight: '800' }],
        'titular-md': ['clamp(1.25rem, 2.2vw, 1.75rem)', { lineHeight: '1.12', letterSpacing: '-0.015em', fontWeight: '700' }],
        'titular-sm': ['1.0625rem', { lineHeight: '1.22', letterSpacing: '-0.01em', fontWeight: '700' }],
        'kicker': ['0.6875rem', { lineHeight: '1', letterSpacing: '0.12em', fontWeight: '700' }],
      },
      maxWidth: {
        portal: '1280px',
        lectura: '720px',
      },
      boxShadow: {
        carta: '0 1px 2px rgba(11,48,33,.06), 0 1px 1px rgba(11,48,33,.04)',
        barra: '0 2px 10px rgba(11,48,33,.10)',
      },
      borderRadius: {
        nota: '3px',
      },
      keyframes: {
        marquesina: {
          '0%':   { transform: 'translateX(0)' },
          '100%': { transform: 'translateX(-50%)' },
        },
        latido: {
          '0%, 100%': { opacity: '1' },
          '50%':      { opacity: '.25' },
        },
        entrada: {
          from: { opacity: '0', transform: 'translateY(6px)' },
          to:   { opacity: '1', transform: 'translateY(0)' },
        },
      },
      animation: {
        marquesina: 'marquesina 45s linear infinite',
        latido: 'latido 1.4s ease-in-out infinite',
        entrada: 'entrada .35s ease-out both',
      },
    },
  },
  plugins: [typography],
};

export default config;
