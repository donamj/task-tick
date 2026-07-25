/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      fontFamily: {
        display: ['var(--font-display)'],
        body: ['var(--font-body)'],
        mono: ['"JetBrains Mono"', 'monospace']
      },
      colors: {
        paper: {
          DEFAULT: '#F5F7FB',
          dim: '#E8EDF6',
          dark: '#0F1720'
        },
        ink: {
          DEFAULT: '#141B26',
          soft: '#3E4A5C',
          faint: '#7C8797'
        },
        pine: {
          50: '#EAF1FB',
          100: '#CFE0F5',
          300: '#7FAEE0',
          500: '#3568C9',
          600: '#264F9E',
          700: '#1B3C7A'
        },
        priority: {
          high: '#D6472A',
          medium: '#D9A22C',
          low: '#38BDF8',
          none: '#9AA4B2'
        }
      },
      boxShadow: {
        panel: '0 8px 30px -12px rgba(20, 21, 15, 0.25)'
      },
      borderRadius: {
        card: '10px'
      }
    }
  },
  plugins: []
}
