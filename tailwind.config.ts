import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: ["class"],
  content: [
    "./pages/**/*.{ts,tsx}",
    "./components/**/*.{ts,tsx}",
    "./app/**/*.{ts,tsx}",
    "./src/**/*.{ts,tsx}",
  ],
  theme: {
    container: {
      center: true,
      padding: "2rem",
      screens: {
        "2xl": "1400px",
      },
    },
    extend: {
      fontFamily: {
        sora: ["Sora", "sans-serif"],
        inter: ["Inter", "sans-serif"],
        "space-mono": ["Space Mono", "monospace"],
      },
      colors: {
        /* 60-30-10 Palette: Abyss Indigo (#161A35), Silver Lilac (#C9C6D6), Lime Laser (#C8FF1F) */
        abyss: {
          DEFAULT: "#161A35",
          deep: "#101329",
          card: "#1D2244",
          raised: "#252B54",
        },
        lilac: {
          DEFAULT: "#C9C6D6",
          bright: "#C9C6D6",
          muted: "#9995AD",
        },
        lime: {
          laser: "#C8FF1F",
          hover: "#B4EA10",
        },
        "sps-primary": "#161A35",
        "sps-secondary": "#1D2244",
        "sps-footer": "#101329",
        "neon-yellow": "#C8FF1F",
        "whatsapp-green": "#25D366",
        "sps-surface": {
          DEFAULT: "#161A35",
          dim: "#101329",
          bright: "#252B54",
          "container-lowest": "#101329",
          "container-low": "#161A35",
          container: "#1D2244",
          "container-high": "#252B54",
          "container-highest": "#2E3566",
        },
        "sps-text": {
          primary: "#C9C6D6",
          muted: "#C9C6D6",
        },

        /* Shadcn UI token pass-through */
        border: "hsl(var(--border))",
        input: "hsl(var(--input))",
        ring: "hsl(var(--ring))",
        background: "hsl(var(--background))",
        foreground: "hsl(var(--foreground))",
        primary: {
          DEFAULT: "hsl(var(--primary))",
          foreground: "hsl(var(--primary-foreground))",
        },
        secondary: {
          DEFAULT: "hsl(var(--secondary))",
          foreground: "hsl(var(--secondary-foreground))",
        },
        destructive: {
          DEFAULT: "hsl(var(--destructive))",
          foreground: "hsl(var(--destructive-foreground))",
        },
        muted: {
          DEFAULT: "hsl(var(--muted))",
          foreground: "hsl(var(--muted-foreground))",
        },
        accent: {
          DEFAULT: "hsl(var(--accent))",
          foreground: "hsl(var(--accent-foreground))",
        },
        popover: {
          DEFAULT: "hsl(var(--popover))",
          foreground: "hsl(var(--popover-foreground))",
        },
        card: {
          DEFAULT: "hsl(var(--card))",
          foreground: "hsl(var(--card-foreground))",
        },
      },
      borderRadius: {
        lg: "var(--radius)",
        md: "calc(var(--radius) - 2px)",
        sm: "calc(var(--radius) - 4px)",
        "sps-sm": "0.5rem",
        "sps-DEFAULT": "0.75rem",
        "sps-lg": "1.25rem",
        "sps-pill": "9999px",
      },
      boxShadow: {
        "sps-card": "0 4px 16px rgba(8,10,24,0.35)",
        "sps-hover": "0 8px 24px rgba(8,10,24,0.45)",
        "sps-glow": "0 2px 12px rgba(200,255,31,0.22)",
        "sps-glow-sm": "0 1px 6px rgba(200,255,31,0.16)",
        "sps-deep": "0 8px 28px rgba(8,10,24,0.5)",
      },
      keyframes: {
        marquee: {
          "0%": { transform: "translateX(0%)" },
          "100%": { transform: "translateX(-33.333%)" },
        },
        heartBeat: {
          "0%, 100%": { transform: "scale(1)" },
          "25%": { transform: "scale(1.3)" },
          "50%": { transform: "scale(0.95)" },
          "75%": { transform: "scale(1.15)" },
        },
      },
      animation: {
        marquee: "marquee 20s linear infinite",
        heartBeat: "heartBeat 0.5s ease-in-out",
      },
    },
  },
  plugins: [
    require("tailwindcss-animate"),
    require("tailwind-scrollbar"),
  ],
};

export default config;
