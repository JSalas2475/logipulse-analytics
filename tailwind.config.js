/** @type {import('tailwindcss').Config} */
// Extiende Tailwind con las CSS variables de tokens.css (LogiPulse Analytics)
export default {
  // Activa modo dark por clase en <html>
  darkMode: 'class',
  content: [
    './index.html',
    './src/**/*.{js,jsx,ts,tsx}',
  ],
  theme: {
    extend: {
      // Fuente principal del sistema
      fontFamily: {
        sans:    ['IBM Plex Sans', 'system-ui', 'sans-serif'],
        display: ['IBM Plex Sans', 'system-ui', 'sans-serif'],
        mono:    ['IBM Plex Mono', 'ui-monospace', 'monospace'],
      },
      // Colores semánticos apuntando a CSS variables
      colors: {
        bg: {
          primary:   'var(--color-bg-primary)',
          secondary: 'var(--color-bg-secondary)',
          tertiary:  'var(--color-bg-tertiary)',
          elevated:  'var(--color-bg-elevated)',
          glass:     'var(--color-bg-glass)',
        },
        border: {
          DEFAULT: 'var(--color-border)',
          strong:  'var(--color-border-strong)',
        },
        text: {
          primary:   'var(--color-text-primary)',
          secondary: 'var(--color-text-secondary)',
          muted:     'var(--color-text-muted)',
          disabled:  'var(--color-text-disabled)',
        },
        accent: {
          DEFAULT: 'var(--color-accent)',
          hover:   'var(--color-accent-hover)',
          light:   'var(--color-accent-light)',
          text:    'var(--color-accent-text)',
        },
        // Pastel palette — para chips, badges, KPI circles
        pastel: {
          lavender: 'var(--color-pastel-lavender)',
          mint:     'var(--color-pastel-mint)',
          yellow:   'var(--color-pastel-yellow)',
          pink:     'var(--color-pastel-pink)',
          peach:    'var(--color-pastel-peach)',
          blue:     'var(--color-pastel-blue)',
        },
        tone: {
          lavender: 'var(--color-tone-lavender)',
          mint:     'var(--color-tone-mint)',
          yellow:   'var(--color-tone-yellow)',
          pink:     'var(--color-tone-pink)',
          peach:    'var(--color-tone-peach)',
          blue:     'var(--color-tone-blue)',
        },
        success: {
          DEFAULT: 'var(--color-success)',
          bg:      'var(--color-success-bg)',
        },
        error: {
          DEFAULT: 'var(--color-error)',
          bg:      'var(--color-error-bg)',
        },
        warning: {
          DEFAULT: 'var(--color-warning)',
          bg:      'var(--color-warning-bg)',
        },
        info: {
          DEFAULT: 'var(--color-info)',
          bg:      'var(--color-info-bg)',
        },
        sidebar: {
          bg:          'var(--color-sidebar-bg)',
          item:        'var(--color-sidebar-item)',
          active:      'var(--color-sidebar-active)',
          text:        'var(--color-sidebar-text)',
          'text-muted':'var(--color-sidebar-text-muted)',
          'text-active':'var(--color-sidebar-text-active)',
        },
      },
      // Sombras semánticas
      boxShadow: {
        xs:    'var(--shadow-xs)',
        card:  'var(--shadow-card)',
        hover: 'var(--shadow-hover)',
        modal: 'var(--shadow-modal)',
        inner: 'var(--shadow-inner)',
      },
      // Border radius del sistema
      borderRadius: {
        sm:    'var(--radius-sm)',
        md:    'var(--radius-md)',
        lg:    'var(--radius-lg)',
        xl:    'var(--radius-xl)',
        '2xl': 'var(--radius-2xl)',
        full:  'var(--radius-full)',
      },
      // Backdrop blur para glassmorphism
      backdropBlur: {
        glass: 'var(--blur-glass)',
      },
      // Animaciones
      keyframes: {
        'fade-in': {
          '0%':   { opacity: '0', transform: 'translateY(-8px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        'fade-in-up': {
          '0%':   { opacity: '0', transform: 'translateY(20px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        'scale-in': {
          '0%':   { opacity: '0', transform: 'scale(0.92)' },
          '100%': { opacity: '1', transform: 'scale(1)' },
        },
        shimmer: {
          '0%':   { backgroundPosition: '-400px 0' },
          '100%': { backgroundPosition: '400px 0' },
        },
        'slide-in-right': {
          '0%':   { opacity: '0', transform: 'translateX(24px)' },
          '100%': { opacity: '1', transform: 'translateX(0)' },
        },
        float: {
          '0%, 100%': { transform: 'translateY(0)' },
          '50%':      { transform: 'translateY(-6px)' },
        },
        'pulse-soft': {
          '0%, 100%': { opacity: '1' },
          '50%':      { opacity: '0.7' },
        },
        'pulse-blob-1': {
          '0%, 100%': { transform: 'translate(0, 0) scale(1)' },
          '50%':      { transform: 'translate(8vw, 6vw) scale(1.1)' },
        },
        'pulse-blob-2': {
          '0%, 100%': { transform: 'translate(0, 0) scale(1)' },
          '50%':      { transform: 'translate(-10vw, -6vw) scale(0.95)' },
        },
        'pulse-blob-3': {
          '0%, 100%': { transform: 'translate(0, 0) scale(1.05)' },
          '50%':      { transform: 'translate(-6vw, 10vw) scale(1)' },
        },
        'pulse-blob-4': {
          '0%, 100%': { transform: 'translate(0, 0) scale(0.95)' },
          '50%':      { transform: 'translate(7vw, -8vw) scale(1.1)' },
        },
        'pulse-blob-5': {
          '0%, 100%': { transform: 'translate(0, 0) scale(1) rotate(0deg)' },
          '50%':      { transform: 'translate(-4vw, 4vw) scale(1.05) rotate(15deg)' },
        },
      },
      animation: {
        'fade-in':        'fade-in 0.25s ease-out',
        'fade-in-up':     'fade-in-up 0.4s ease-out',
        'scale-in':       'scale-in 0.25s ease-out',
        shimmer:          'shimmer 1.6s infinite linear',
        'slide-in-right': 'slide-in-right 0.3s ease-out',
        float:            'float 3s ease-in-out infinite',
        'pulse-soft':     'pulse-soft 2.5s ease-in-out infinite',
        'pulse-blob-1':   'pulse-blob-1 18s ease-in-out infinite',
        'pulse-blob-2':   'pulse-blob-2 22s ease-in-out infinite',
        'pulse-blob-3':   'pulse-blob-3 26s ease-in-out infinite',
        'pulse-blob-4':   'pulse-blob-4 20s ease-in-out infinite',
        'pulse-blob-5':   'pulse-blob-5 30s ease-in-out infinite',
      },
    },
  },
  plugins: [],
}
