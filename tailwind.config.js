import typography from '@tailwindcss/typography'

/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        'bg': {
          'primary': 'var(--bg-primary)',
          'secondary': 'var(--bg-secondary)',
          'tertiary': 'var(--bg-tertiary)',
          'hover': 'var(--bg-hover)',
          'active': 'var(--bg-active)',
        },
        'text': {
          'primary': 'var(--text-primary)',
          'secondary': 'var(--text-secondary)',
          'tertiary': 'var(--text-tertiary)',
          'muted': 'var(--text-muted)',
        },
        'border': {
          'primary': 'var(--border-primary)',
          'secondary': 'var(--border-secondary)',
          'tertiary': 'var(--border-tertiary)',
        },
        'input': {
          'bg': 'var(--input-bg)',
          'border': 'var(--input-border)',
          'text': 'var(--input-text)',
          'placeholder': 'var(--input-placeholder)',
        },
        'dropdown': {
          'bg': 'var(--dropdown-bg)',
          'hover': 'var(--dropdown-hover)',
          'active': 'var(--dropdown-active)',
        },
        'card': {
          'bg': 'var(--card-bg)',
          'border': 'var(--card-border)',
        },
      },
      typography: {
        DEFAULT: {
          css: {
            maxWidth: 'none',
            color: 'var(--text-primary)',
            a: {
              color: '#60a5fa',
              '&:hover': {
                color: '#3b82f6',
              },
            },
            code: {
              color: 'var(--text-primary)',
              backgroundColor: 'var(--bg-tertiary)',
              padding: '0.2em 0.4em',
              borderRadius: '0.25rem',
              fontWeight: '400',
            },
            'code::before': {
              content: '""',
            },
            'code::after': {
              content: '""',
            },
          },
        },
      },
    },
  },
  plugins: [
    typography,
  ],
}