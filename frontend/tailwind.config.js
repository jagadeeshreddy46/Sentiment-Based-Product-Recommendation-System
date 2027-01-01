export default {
  darkMode: "class",
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        base: {
          bg: "rgb(var(--base-bg) / <alpha-value>)",
          surface: "rgb(var(--base-surface) / <alpha-value>)",
          border: "rgb(var(--base-border) / <alpha-value>)",
        },
        ink: {
          primary: "rgb(var(--ink-primary) / <alpha-value>)",
          muted: "rgb(var(--ink-muted) / <alpha-value>)",
          faint: "rgb(var(--ink-faint) / <alpha-value>)",
        },
        accent: {
          DEFAULT: "#6366F1",
          soft: "#818CF8",
        },
        sentiment: {
          positive: "#10B981",
          negative: "#F43F5E",
          neutral: "#F59E0B",
        },
      },
      fontFamily: {
        display: ["'Space Grotesk'", "sans-serif"],
        body: ["'Inter'", "sans-serif"],
        mono: ["'JetBrains Mono'", "monospace"],
      },
      boxShadow: {
        glass: "0 8px 32px rgba(15,23,42,0.08)",
        glow: "0 0 24px rgba(99,102,241,0.18)",
      },
      backdropBlur: {
        xs: "2px",
      },
      keyframes: {
        pulseBar: {
          "0%, 100%": { opacity: "0.4" },
          "50%": { opacity: "1" },
        },
      },
      animation: {
        pulseBar: "pulseBar 2.4s ease-in-out infinite",
      },
    },
  },
  plugins: [],
};