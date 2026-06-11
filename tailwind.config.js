/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        brand: {
          50: '#f0f7f0',
          100: '#dcefdc',
          200: '#b9dfb9',
          300: '#8cc78c',
          400: '#5ca85c',
          500: '#3a8a3a',
          600: '#2d6e2d',
          700: '#265826',
          800: '#214721',
          900: '#1c3b1c',
          950: '#0d200d',
        },
        warm: {
          50: '#fdf8f0',
          100: '#f9edda',
          200: '#f3d9b3',
          300: '#ebbf82',
          400: '#e2a250',
          500: '#db8b30',
          600: '#cd7426',
          700: '#aa5b21',
          800: '#884921',
          900: '#6e3d1e',
          950: '#3b1e0e',
        },
        earth: {
          50: '#f5f2ed',
          100: '#e8e1d6',
          200: '#d3c4ae',
          300: '#bca380',
          400: '#aa8a62',
          500: '#9d7952',
          600: '#856346',
          700: '#6c4f3b',
          800: '#5a4334',
          900: '#4d392e',
          950: '#2a1f18',
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
        display: ['Playfair Display', 'Georgia', 'serif'],
      },
    },
  },
  plugins: [],
}