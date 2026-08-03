import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        ink: "#0B0E14",
        surface: "#12161F",
        "surface-high": "#1A2029",
        "surface-line": "#242B38",
        amber: {
          DEFAULT: "#F5A623",
          soft: "#F5A62333",
          dim: "#B9801D",
        },
        teal: {
          DEFAULT: "#4FD1C5",
          soft: "#4FD1C533",
          dim: "#3AA89D",
        },
        coral: {
          DEFAULT: "#E8604C",
          soft: "#E8604C33",
        },
        ivory: "#F2EFEA",
        muted: "#8B93A3",
        faint: "#565F70",
      },
      fontFamily: {
        display: ["'Space Grotesk'", "sans-serif"],
        body: ["'Inter'", "sans-serif"],
        mono: ["'JetBrains Mono'", "monospace"],
      },
      boxShadow: {
        glow: "0 0 60px -12px rgba(245, 166, 35, 0.35)",
        "glow-teal": "0 0 60px -12px rgba(79, 209, 197, 0.3)",
        card: "0 1px 0 0 rgba(255,255,255,0.04) inset, 0 8px 24px -12px rgba(0,0,0,0.5)",
      },
      borderRadius: {
        xl2: "1.25rem",
      },
      keyframes: {
        breathe: {
          "0%, 100%": { opacity: "0.55", transform: "scale(1)" },
          "50%": { opacity: "1", transform: "scale(1.015)" },
        },
        rise: {
          "0%": { opacity: "0", transform: "translateY(6px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
      },
      animation: {
        breathe: "breathe 4.5s ease-in-out infinite",
        rise: "rise 0.4s ease-out both",
      },
    },
  },
  plugins: [],
};
export default config;
