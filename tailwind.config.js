/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        creme: '#FDFBF7',
        lilac: '#D6CADD',
        terracotta: '#D97757',
        gold: '#C5A059',
        charcoal: '#2D2D2D', // Untuk teks agar tidak hitam pekat
      },
      fontFamily: {
        serif: ['"Playfair Display"', 'serif'],
        sans: ['Montserrat', 'sans-serif'],
      }
    },
  },
  plugins: [],
}