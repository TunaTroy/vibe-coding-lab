/** @type {import('tailwindcss').Config} */
// Semantic surfaces/states come from index.css; football brand colors remain.
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        canvas: "var(--color-canvas)",
        surface: "var(--color-surface)",
        "surface-muted": "var(--color-surface-muted)",
        ink: "var(--color-ink)",
        muted: "var(--color-muted)",
        line: "var(--color-line)",
        accent: "var(--color-accent)",
        training: "var(--color-training)",
        "training-soft": "var(--color-training-soft)",
        selected: "var(--color-selected)",
        "selected-soft": "var(--color-selected-soft)",
        success: "var(--color-success)",
        "success-soft": "var(--color-success-soft)",
        error: "var(--color-error)",
        "error-soft": "var(--color-error-soft)",
        focus: "var(--color-focus)",
        night: "#120c0c",
        coal: "#1a1a1a",
        pitch: "#131313",
        cream: "#F4E9CE",
        gold: "#F0C040",
        "gold-bright": "#FFD700",
        "gold-deep": "#DAA520",
        "gold-dark": "#8b6914",
        crimson: "#C8102E",
        ember: "#D12621",
        shield: "#DA291C",
      },
      fontFamily: {
        // Dự án gốc dùng Inter cho toàn bộ (kể cả heading uppercase tracking)
        sans: ["Inter", "system-ui", "sans-serif"],
        display: ["Inter", "system-ui", "sans-serif"],
      },
    },
  },
  plugins: [],
};
