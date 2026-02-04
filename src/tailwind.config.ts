import type { Config } from 'tailwindcss'

const config: Config = {
  darkMode: 'class',
  content: [
    './app/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ['var(--font-inter)', 'system-ui', 'sans-serif'],
        display: ['var(--font-display)', 'system-ui', 'sans-serif'],
      },
      colors: {
        surface: {
          primary: '#0A0A0F',
          secondary: '#111118',
          card: '#16161D',
          'card-hover': '#1C1C25',
        },
        accent: {
          indigo: '#6366F1',
          cyan: '#06B6D4',
          purple: '#8B5CF6',
          emerald: '#10B981',
        },
        border: {
          subtle: '#1E1E2A',
          hover: '#2A2A3A',
        },
      },
      backgroundImage: {
        'gradient-primary': 'linear-gradient(135deg, #6366F1, #06B6D4)',
        'gradient-purple': 'linear-gradient(135deg, #8B5CF6, #6366F1)',
        'gradient-radial': 'radial-gradient(ellipse at center, var(--tw-gradient-stops))',
      },
      boxShadow: {
        glow: '0 0 30px rgba(99,102,241,0.15), 0 0 60px rgba(6,182,212,0.08)',
        'glow-lg': '0 0 50px rgba(99,102,241,0.2), 0 0 100px rgba(6,182,212,0.1)',
        'glow-cyan': '0 0 30px rgba(6,182,212,0.15), 0 0 60px rgba(6,182,212,0.08)',
        'glow-emerald': '0 0 30px rgba(16,185,129,0.15), 0 0 60px rgba(16,185,129,0.08)',
        'glow-purple': '0 0 30px rgba(139,92,246,0.15), 0 0 60px rgba(139,92,246,0.08)',
      },
      animation: {
        'float': 'float 20s ease-in-out infinite',
        'float-slow': 'float 25s ease-in-out infinite reverse',
        'fade-in-up': 'fadeInUp 0.6s ease-out forwards',
      },
      keyframes: {
        fadeInUp: {
          '0%': { opacity: '0', transform: 'translateY(20px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
      },
    },
  },
  plugins: [],
}

export default config
