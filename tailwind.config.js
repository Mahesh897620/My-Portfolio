/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        'bg-primary': 'var(--bg-primary)',
        'bg-secondary': 'var(--bg-secondary)',
        'bg-card': 'var(--bg-card)',
        'text-primary': 'var(--text-primary)',
        'text-secondary': 'var(--text-secondary)',
        'text-muted': 'var(--text-muted)',
        neon: {
          cyan: 'var(--neon-cyan)',
          purple: 'var(--neon-purple)',
          green: 'var(--neon-green)',
          pink: 'var(--neon-pink)',
        },
        // All primary/accent shades point at CSS custom properties so that
        // swapping data-color-theme on <html> re-skins the entire UI instantly,
        // with full Tailwind opacity-modifier support (bg-primary-500/30, etc.)
        primary: {
          50:  'rgb(var(--p50)  / <alpha-value>)',
          100: 'rgb(var(--p100) / <alpha-value>)',
          200: 'rgb(var(--p200) / <alpha-value>)',
          300: 'rgb(var(--p300) / <alpha-value>)',
          400: 'rgb(var(--p400) / <alpha-value>)',
          500: 'rgb(var(--p500) / <alpha-value>)',
          600: 'rgb(var(--p600) / <alpha-value>)',
          700: 'rgb(var(--p700) / <alpha-value>)',
          800: 'rgb(var(--p800) / <alpha-value>)',
          900: 'rgb(var(--p900) / <alpha-value>)',
        },
        accent: 'rgb(var(--accent) / <alpha-value>)',
        dark: '#0f172a',
        muted: '#64748b',
      },
      boxShadow: {
        'glow-cyan': 'var(--glow-cyan)',
        'glow-purple': 'var(--glow-purple)',
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
        mono: ['Fira Code', 'monospace'],
      },
      animation: {
        'fade-in':        'fadeIn 0.6s ease-in-out both',
        'slide-up':       'slideUp 0.6s ease-out both',
        'slide-down':     'slideDown 0.6s ease-out both',
        'float':          'float 7s ease-in-out infinite',
        'float-slow':     'float 11s ease-in-out infinite',
        'float-reverse':  'floatReverse 9s ease-in-out infinite',
        'blink':          'blink 1s step-end infinite',
        'shimmer':        'shimmer 2.5s linear infinite',
        'spin-slow':      'spin 25s linear infinite',
        'glow-spin':      'spin 4s linear infinite',
        'pulse-slow':     'pulse 5s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        'particle':       'particle 8s ease-in-out infinite',
        'count-up':       'countUp 0.6s ease-out both',
        'border-spin':    'borderSpin 4s linear infinite',
        'typing-bounce':  'typingBounce 1.2s ease-in-out infinite',
      },
      keyframes: {
        fadeIn: {
          '0%':   { opacity: '0' },
          '100%': { opacity: '1' },
        },
        slideUp: {
          '0%':   { transform: 'translateY(24px)', opacity: '0' },
          '100%': { transform: 'translateY(0)',    opacity: '1' },
        },
        slideDown: {
          '0%':   { transform: 'translateY(-24px)', opacity: '0' },
          '100%': { transform: 'translateY(0)',     opacity: '1' },
        },
        float: {
          '0%, 100%': { transform: 'translateY(0px) scale(1)' },
          '50%':      { transform: 'translateY(-22px) scale(1.03)' },
        },
        floatReverse: {
          '0%, 100%': { transform: 'translateY(0px) scale(1)' },
          '50%':      { transform: 'translateY(22px) scale(0.97)' },
        },
        blink: {
          '0%, 100%': { opacity: '1' },
          '50%':      { opacity: '0' },
        },
        shimmer: {
          '0%':   { backgroundPosition: '-200% center' },
          '100%': { backgroundPosition:  '200% center' },
        },
        particle: {
          '0%, 100%': { transform: 'translateY(0px) translateX(0px)', opacity: '0.2' },
          '33%':      { transform: 'translateY(-18px) translateX(8px)',  opacity: '0.6' },
          '66%':      { transform: 'translateY(-8px) translateX(-10px)', opacity: '0.4' },
        },
        countUp: {
          '0%':   { transform: 'translateY(12px)', opacity: '0' },
          '100%': { transform: 'translateY(0)',    opacity: '1' },
        },
        borderSpin: {
          '0%':   { transform: 'rotate(0deg)' },
          '100%': { transform: 'rotate(360deg)' },
        },
        typingBounce: {
          '0%, 60%, 100%': { transform: 'translateY(0)',    opacity: '0.4' },
          '30%':           { transform: 'translateY(-6px)', opacity: '1'   },
        },
      },
    },
  },
  plugins: [],
}
