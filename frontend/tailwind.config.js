/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        obsidian: '#05070d',
        charcoal: '#0b0f1a',
        surface: '#111827',
        'electric-blue': '#3b82f6',
        'electric-cyan': '#06b6d4',
        'electric-violet': '#8b5cf6',
      },
      fontFamily: {
        display: ['"Space Grotesk"', 'system-ui', 'sans-serif'],
        sans: ['"Plus Jakarta Sans"', 'system-ui', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'monospace'],
      },
      boxShadow: {
        glow: '0 0 35px -8px rgba(59, 130, 246, 0.35)',
        'glow-cyan': '0 0 35px -8px rgba(6, 182, 212, 0.35)',
      },
    },
  },
  plugins: [],
};
