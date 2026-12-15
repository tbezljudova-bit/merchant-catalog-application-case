/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      fontFamily: {
        sans: ["Inter", "ui-sans-serif", "system-ui", "sans-serif"],
      },
      boxShadow: {
        portal: "0 18px 50px rgba(16, 32, 24, 0.08), 0 1px 2px rgba(16, 32, 24, 0.05)",
        phone: "0 18px 40px rgba(16, 32, 24, 0.12)",
      },
    },
  },
  plugins: [],
};
