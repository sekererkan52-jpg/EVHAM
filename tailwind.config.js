/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  darkMode: 'class',
  theme: {
    extend: {
      screens: {
        '3xl': '1920px',
        '4k': '2560px',
        'uhd': '3840px',
      },
      colors: {
        retro: {
          bg: '#05070a',
          card: '#0a0f16',
          border: '#152538',
          green: '#00ff66',
          'green-glow': '#00ff6688',
          amber: '#ffb000',
          'amber-glow': '#ffb00088',
          cyan: '#00f0ff',
          'cyan-glow': '#00f0ff88',
          red: '#ff2a55',
          'red-glow': '#ff2a5588',
          purple: '#b026ff',
          text: '#98c0d9',
          muted: '#4a6572'
        }
      },
      fontFamily: {
        mono: ['"JetBrains Mono"', '"Fira Code"', '"Courier New"', 'Courier', 'monospace'],
        display: ['"VT323"', '"Share Tech Mono"', 'monospace']
      },
      animation: {
        'pulse-fast': 'pulse 1s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        'scanline': 'scanline 8s linear infinite',
        'flicker': 'flicker 0.15s infinite',
        'radar-sweep': 'radar 4s linear infinite',
      },
      keyframes: {
        scanline: {
          '0%': { transform: 'translateY(-100%)' },
          '100%': { transform: 'translateY(1000%)' },
        },
        radar: {
          '0%': { transform: 'rotate(0deg)' },
          '100%': { transform: 'rotate(360deg)' },
        }
      }
    },
  },
  plugins: [],
}
