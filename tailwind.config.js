/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', 'ui-sans-serif', 'system-ui', 'sans-serif'],
      },
      colors: {
        navy: {
          950: '#0a0a1a',
          900: '#0f0f23',
          800: '#16163a',
          700: '#1e1e52',
        },
      },
    },
  },
  plugins: [],
}
