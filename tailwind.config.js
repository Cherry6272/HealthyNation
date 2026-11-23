/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        forest: {
          50: '#f2f7f4',
          100: '#e1ede6',
          200: '#c5dcd0',
          300: '#9ec2b1',
          400: '#72a38c',
          500: '#51866f',
          600: '#3c6b57',
          700: '#315546',
          800: '#284439',
          900: '#1e332b',
          950: '#0f1d18',
        },
        olive: {
          50: '#f7f7f2',
          100: '#edefe2',
          200: '#dce0c7',
          300: '#c3cca4',
          400: '#a6b37c',
          500: '#8c9c5c',
          600: '#6d7b44',
          700: '#535f37',
          800: '#444d30',
          900: '#39402b',
        },
        warm: {
          50: '#faf9f6',
          100: '#f5f3ec',
          200: '#ebe6d9',
          300: '#ded5c0',
          400: '#cbbea1',
          500: '#b8a684',
          600: '#a38e6e',
          700: '#877359',
          800: '#6f5e4b',
          900: '#5a4e3f',
        },
        charcoal: {
          50: '#f6f6f7',
          100: '#e1e2e5',
          200: '#c4c6cb',
          300: '#9fa3ab',
          400: '#797e88',
          500: '#5f646e',
          600: '#4b4e57',
          700: '#3d3f46',
          800: '#2a2c31',
          900: '#1a1c1f',
          950: '#111214',
        }
      },
      fontFamily: {
        sans: ['Plus Jakarta Sans', 'Inter', 'system-ui', 'sans-serif'],
        serif: ['Newsreader', 'Playfair Display', 'Georgia', 'serif'],
      }
    },
  },
  plugins: [],
}

