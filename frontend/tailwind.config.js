/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./src/**/*.{html,ts}",
  ],
  theme: {
    extend: {
      colors: {
        'nautical-blue': 'var(--color-nautical-blue)',
        'audazes-yellow': 'var(--color-audazes-yellow)',
        'audazes-red': 'var(--color-audazes-red)',
        'text-main': 'var(--color-text-main)',
        'text-muted': 'var(--color-text-muted)',
        'bg-light': 'var(--color-bg-light)',
      },
      fontFamily: {
        sans: ['Inter', 'sans-serif'],
        heading: ['Montserrat', 'sans-serif'],
      }
    },
  },
  plugins: [],
}
