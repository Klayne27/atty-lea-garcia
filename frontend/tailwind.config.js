/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      colors: {
        navy: {
          800: "#0f2040",
          900: "#0a1628",
          950: "#060e1a",
        },
        gold: {
          300: "#D4AF37",
          400: "#C9A84C",
        },
        cream: "#F5F0E8",
      },
      fontFamily: {
        display: ["'Playfair Display'", "serif"],
        serif: ["'Cormorant Garamond'", "serif"],
        mono: ["'JetBrains Mono'", "monospace"],
        sans: ["'Cormorant Garamond'", "serif"],
      },
    },
  },
  plugins: [],
};
