import type { Config } from "tailwindcss";

// ── Design tokens ────────────────────────────────────────────
// Palette: a deep pine primary (a nod to Nigeria without being flag-green),
// a warm amber accent reserved for CTAs and "featured" badges, and clean
// warm-neutral surfaces. Trust reads as calm + uncluttered, so the loud
// colour is spent in exactly one place: the accent.
const config: Config = {
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        pine: {
          50: "#f0f6f3",
          100: "#d7e8df",
          500: "#1f6f5c",
          600: "#175a4a",
          700: "#124637",
          900: "#0b2b22",
        },
        amber: {
          400: "#f6b83f",
          500: "#e69a1f",
          600: "#c47d12",
        },
        sand: {
          50: "#faf8f4",
          100: "#f3efe7",
          200: "#e7e0d3",
        },
        ink: {
          700: "#2e2a24",
          900: "#1a1712",
        },
      },
      fontFamily: {
        // Display: a grotesk with personality for headings.
        // Body: a clean humanist sans. Load via next/font in layout.tsx.
        display: ["var(--font-display)", "system-ui", "sans-serif"],
        sans: ["var(--font-body)", "system-ui", "sans-serif"],
      },
      borderRadius: {
        card: "14px",
      },
    },
  },
  plugins: [],
};

export default config;
