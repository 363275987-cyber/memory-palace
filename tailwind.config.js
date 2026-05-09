/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{vue,js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        palace: {
          green: '#2BD47D',
          orange: '#FF6B35',
          purple: '#6C5CE7',
          warm: '#FFFDF7',
        }
      },
      fontFamily: {
        rounded: ['"Comic Neue"', '"思源圆体"', 'sans-serif'],
      }
    },
  },
  plugins: [],
}
