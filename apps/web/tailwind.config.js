/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./src/**/*.{js,jsx,ts,tsx}"],
  theme: {
    extend: {
      colors: {
        // Brand primitives (active)
        roxo: '#6411D9',
        roxoForte: '#331B8C',
        roxoEscuro: '#350973',
        laranja: '#F27405',
        // Semantic tokens
        surface: {
          base: 'rgb(var(--surface-base) / <alpha-value>)',
          panel: 'rgb(var(--surface-panel) / <alpha-value>)',
          card: 'rgb(var(--surface-card) / <alpha-value>)',
          overlay: 'rgb(var(--surface-overlay) / <alpha-value>)',
          deep: 'rgb(var(--surface-deep) / <alpha-value>)',
          'modal-dark': 'rgb(var(--surface-modal-dark) / <alpha-value>)',
          'header-dark': 'rgb(var(--surface-header-dark) / <alpha-value>)',
        },
        brand: {
          electric: 'rgb(var(--brand-electric) / <alpha-value>)',
          shell: 'rgb(var(--brand-shell) / <alpha-value>)',
          vivid: 'rgb(var(--brand-vivid) / <alpha-value>)',
        },
        fg: {
          DEFAULT: 'rgb(var(--text-primary) / <alpha-value>)',
          muted: 'rgb(var(--text-muted) / <alpha-value>)',
        },
        accent: {
          DEFAULT: 'rgb(var(--accent) / <alpha-value>)',
          hover: 'rgb(var(--accent-hover) / <alpha-value>)',
          strong: 'rgb(var(--accent-strong) / <alpha-value>)',
          kpi: 'rgb(var(--accent-kpi) / <alpha-value>)',
          lavender: 'rgb(var(--accent-lavender) / <alpha-value>)',
        },
        state: {
          locked: 'rgb(var(--state-locked) / <alpha-value>)',
          active: 'rgb(var(--state-active) / <alpha-value>)',
          danger: 'rgb(var(--state-danger) / <alpha-value>)',
        },
        signal: {
          info: 'rgb(var(--signal-info) / <alpha-value>)',
          warning: 'rgb(var(--signal-warning) / <alpha-value>)',
        },
        money: {
          pos: 'rgb(var(--money-positive) / <alpha-value>)',
          neg: 'rgb(var(--money-negative) / <alpha-value>)',
          'neg-soft': 'rgb(var(--money-negative-soft) / <alpha-value>)',
        },
      },
      borderColor: {
        subtle: 'rgb(var(--border-subtle) / <alpha-value>)',
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
        display: ['Rajdhani', 'Inter', 'sans-serif'],
      },
      fontSize: {
        sm: '0.8rem',
        base: '1rem',
        xl: '1.25rem',
        '2xl': '1.563rem',
        '3xl': '1.953rem',
        '4xl': '2.441rem',
        '5xl': '3.052rem',
        '6xl': '3.125rem',
      },
      zIndex: {
        base: 'var(--z-base)',
        panel: 'var(--z-panel)',
        sidebar: 'var(--z-sidebar)',
        topbar: 'var(--z-topbar)',
        modalBackdrop: 'var(--z-modal-backdrop)',
        modal: 'var(--z-modal)',
        popover: 'var(--z-popover)',
        tooltip: 'var(--z-tooltip)',
        toast: 'var(--z-toast)',
      },
      boxShadow: {
        overlay: '0 8px 24px rgb(0 0 0 / 0.40)',
      },
    },
  },
  plugins: [],
};
