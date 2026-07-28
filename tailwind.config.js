/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./node_modules/react-tailwindcss-datepicker/dist/index.esm.js",
  ],
  theme: {
    extend: {
      colors: {
  theme: "var(--theme-color)",
  "theme-dark": "var(--theme-color-dark)",

  background: "var(--background)",
  foreground: "var(--foreground)",

  sidebar: "var(--sidebar)",
  "sidebar-active": "var(--sidebar-active)",

  card: "var(--card)",
  border: "var(--border)",

  secondary: "var(--secondary-text)",

  progress: "var(--progress)",

  warning: "var(--warning)",
},
    },
  },
  plugins: [],
};
