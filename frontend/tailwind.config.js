/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx,ts,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['"Space Grotesk"', 'sans-serif'],
        display: ['"Fraunces"', 'serif'],
      },
      colors: {
        ink: {
          50: '#eef4ff',
          100: '#dce9ff',
          200: '#b8d1ff',
          300: '#84afff',
          400: '#4e7fff',
          500: '#2f5cff',
          600: '#2447d1',
          700: '#1f3aa8',
          800: '#1c3386',
          900: '#17265f',
          950: '#0b1024',
        },
        sunset: {
          50: '#fff6ec',
          100: '#ffe6c9',
          200: '#ffcb90',
          300: '#ffa84f',
          400: '#ff8a1f',
          500: '#f86c10',
          600: '#da4f0d',
          700: '#b2370d',
          800: '#8f2c13',
          900: '#742512',
        },
      },
      boxShadow: {
        glow: '0 20px 80px rgba(47, 92, 255, 0.22)',
      },
      keyframes: {
        float: {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%': { transform: 'translateY(-10px)' },
        },
        fadeUp: {
          '0%': { opacity: '0', transform: 'translateY(18px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
      },
      animation: {
        float: 'float 9s ease-in-out infinite',
        fadeUp: 'fadeUp 0.5s ease-out both',
      },
    },
  },
  plugins: [],
};