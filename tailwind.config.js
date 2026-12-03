/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./data/**/*.{js,ts,jsx,tsx,mdx}",
    "./lib/**/*.{js,ts,jsx,tsx,mdx}",
    "./types/**/*.{js,ts,jsx,tsx,mdx}",
    "./utils/**/*.{js,ts,jsx,tsx,mdx}"
  ],
  theme: {
    extend: {
      colors: {
        background: "rgb(var(--background-rgb) / <alpha-value>)",
        panel: "rgb(var(--panel-rgb) / <alpha-value>)",
        panelAlt: "rgb(var(--panel-2-rgb) / <alpha-value>)",
        accent: "rgb(var(--accent-rgb) / <alpha-value>)",
        accentSecondary: "rgb(var(--accent-secondary-rgb) / <alpha-value>)",
        muted: "rgb(var(--muted-rgb) / <alpha-value>)",
        border: "rgb(var(--border-rgb) / <alpha-value>)",
        danger: "rgb(var(--error-rgb) / <alpha-value>)",
        warning: "rgb(var(--warning-rgb) / <alpha-value>)"
      },
      boxShadow: {
        premium: "0 12px 36px rgba(4, 9, 18, 0.18)",
        card: "0 3px 12px rgba(4, 9, 18, 0.12)"
      },
      borderRadius: {
        panel: "14px"
      },
      backgroundImage: {
        "panel-gradient": "linear-gradient(156deg, var(--panel-2), var(--panel))"
      },
      keyframes: {
        "fade-up": {
          "0%": {
            opacity: "0",
            transform: "translateY(8px)"
          },
          "100%": {
            opacity: "1",
            transform: "translateY(0)"
          }
        }
      },
      animation: {
        "fade-up": "fade-up 220ms ease-out"
      },
      fontFamily: {
        sans: ["Avenir Next", "Segoe UI", "Helvetica Neue", "Noto Sans", "sans-serif"]
      }
    }
  },
  plugins: []
};
