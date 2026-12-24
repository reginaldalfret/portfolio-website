import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: "class",
  content: [
    "./pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        background: "var(--bg-base)",
        surface: {
          DEFAULT: "var(--bg-surface)",
          elevated: "var(--bg-elevated)",
          dark: "#0C101A",
          darker: "#07080D",
          glass: "var(--glass-bg)",
          glassHover: "var(--glass-bg-hover)",
          glassBorder: "var(--glass-border)",
          glassBorderHover: "var(--glass-border-hover)",
        },
        ink: {
          DEFAULT: "var(--text-primary)",
          muted: "var(--text-secondary)",
          subtle: "var(--text-subtle)",
        },
        rgb: {
          cyan: "#00E5FF",
          blue: "#3478FF",
          violet: "#9B5CFF",
          purple: "#9B5CFF",
          magenta: "#FF35C8",
          red: "#FF3B55",
          crimson: "#FF3B55",
          green: "#B8FF5A",
          emerald: "#10B981",
        },
      },
      fontFamily: {
        sans: [
          "-apple-system",
          "BlinkMacSystemFont",
          '"SF Pro Display"',
          '"SF Pro Text"',
          '"Inter"',
          "system-ui",
          "sans-serif",
        ],
        mono: [
          '"SF Mono"',
          '"JetBrains Mono"',
          "ui-monospace",
          "monospace",
        ],
      },
      borderRadius: {
        "window": "1.25rem",
        "dock": "1.5rem",
      },
      boxShadow: {
        "glass-sm": "var(--shadow-sm)",
        "glass-md": "var(--shadow-md)",
        "glass-lg": "var(--shadow-lg)",
        "glow-cyan": "0 0 28px rgba(0, 229, 255, 0.24)",
        "glow-blue": "0 0 28px rgba(52, 120, 255, 0.24)",
        "glow-violet": "0 0 28px rgba(155, 92, 255, 0.24)",
        "glow-magenta": "0 0 28px rgba(255, 53, 200, 0.22)",
        "glow-green": "0 0 28px rgba(184, 255, 90, 0.2)",
        "glow-purple": "0 0 28px rgba(155, 92, 255, 0.24)",
        "glow-crimson": "0 0 28px rgba(255, 59, 85, 0.22)",
        "glow-emerald": "0 0 28px rgba(16, 185, 129, 0.22)",
      },
      backgroundImage: {
        "rgb-spectrum":
          "linear-gradient(110deg, #00E5FF 0%, #3478FF 30%, #9B5CFF 65%, #FF35C8 100%)",
      },
      animation: {
        "ambient-drift": "drift 24s ease-in-out infinite alternate",
        "rgb-border": "rgbBorder 8s linear infinite",
        "pulse-subtle": "pulseSubtle 4s ease-in-out infinite",
        shimmer: "shimmer 3s ease-in-out infinite",
      },
      keyframes: {
        drift: {
          "0%": { transform: "translate(0px, 0px) scale(1)" },
          "50%": { transform: "translate(36px, -22px) scale(1.06)" },
          "100%": { transform: "translate(-26px, 30px) scale(0.96)" },
        },
        rgbBorder: {
          "0%, 100%": { backgroundPosition: "0% 50%" },
          "50%": { backgroundPosition: "100% 50%" },
        },
        pulseSubtle: {
          "0%, 100%": { opacity: "0.55" },
          "50%": { opacity: "0.88" },
        },
        shimmer: {
          "0%": { backgroundPosition: "-200% 0" },
          "100%": { backgroundPosition: "200% 0" },
        },
      },
    },
  },
  plugins: [],
};

export default config;
