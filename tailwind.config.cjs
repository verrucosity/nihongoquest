/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', '"Noto Sans JP"', 'system-ui', 'sans-serif'],
        japanese: ['"Noto Sans JP"', '"Hiragino Sans"', '"Yu Gothic"', 'sans-serif'],
      },
      colors: {
        ink: {
          50: '#F7F6FF',
          100: '#EEECFF',
          200: '#DDD9FF',
          300: '#C4BCFF',
          400: '#A593FF',
          500: '#8B68FF',
          600: '#7B3EFF',
          700: '#6D28D9',
          800: '#5B1FAA',
          900: '#3B1380',
        },
        sakura: {
          50: '#FFF0F5',
          100: '#FFE0EA',
          200: '#FFC0D5',
          300: '#FF91B2',
          400: '#FF5A87',
          500: '#F43F5E',
          600: '#E11D48',
          700: '#BE123C',
        },
        matcha: {
          400: '#4ADE80',
          500: '#22C55E',
          600: '#16A34A',
        },
      },
      backgroundImage: {
        'gradient-radial': 'radial-gradient(var(--tw-gradient-stops))',
        'shimmer': 'linear-gradient(90deg, transparent 0%, rgba(255,255,255,0.4) 50%, transparent 100%)',
      },
      animation: {
        'float': 'float 5s ease-in-out infinite',
        'pulse-slow': 'pulse 3s ease-in-out infinite',
        'slide-up': 'slideUp 0.4s ease-out',
        'fade-in': 'fadeIn 0.3s ease-out',
      },
      keyframes: {
        float: {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%': { transform: 'translateY(-8px)' },
        },
        slideUp: {
          '0%': { transform: 'translateY(20px)', opacity: '0' },
          '100%': { transform: 'translateY(0)', opacity: '1' },
        },
        fadeIn: {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
      },
      boxShadow: {
        'glow-violet': '0 0 30px rgba(109, 40, 217, 0.25)',
        'glow-sakura': '0 0 30px rgba(244, 63, 94, 0.25)',
        'card': '0 2px 8px rgba(0,0,0,0.06), 0 0 1px rgba(0,0,0,0.08)',
        'card-hover': '0 8px 24px rgba(0,0,0,0.10), 0 0 1px rgba(0,0,0,0.08)',
      },
    },
  },
  plugins: [],
}
