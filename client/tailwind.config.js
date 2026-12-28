/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      fontFamily: {
        sans: ['"Albert Sans"', "system-ui", "sans-serif"],
        serif: ['"Poppins"', "system-ui", "sans-serif"],
        poppins: ['"Poppins"', "system-ui", "sans-serif"],
        albert: ['"Albert Sans"', "system-ui", "sans-serif"],
      },
      colors: {
        mint: {
          50: "#eefdf4",
          100: "#e2ffef",
          200: "#c5f8dc",
          300: "#caefdd",
        },
        emeraldBrand: {
          400: "#47da93",
          500: "#30cf77",
          600: "#28b868",
          700: "#219c58",
        },
        brand: {
          50: "#eefdf4",
          100: "#c5f8dc",
          500: "#30cf77",
          600: "#28b868",
          700: "#219c58",
          800: "#151d3f",
          900: "#101630",
        },
        navy: "#151d3f",
      },
    },
  },
  plugins: [],
};
