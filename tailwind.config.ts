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
        serif: ["var(--font-newsreader)", "Newsreader", "Iowan Old Style", "Georgia", "serif"],
        sans: ["var(--font-inter)", "Inter", "system-ui", "sans-serif"],
        sora: ["Sora", "sans-serif"],
        inter: ["Inter", "sans-serif"],
        "space-mono": ["Space Mono", "monospace"],
      },
      colors: {
        /* Marginalia paper palette: the one palette for the whole site.
           Use e.g. bg-paper, bg-page, bg-paper-deep, text-ink, text-ink-dim, text-terracotta, border-line.
           Values live in app/globals.css (CSS variables), so changing them there re-themes every utility. */
        paper: {
          DEFAULT: "rgb(var(--paper-bg-rgb) / <alpha-value>)",   /* #f3ede3 page background */
          page: "rgb(var(--page-rgb) / <alpha-value>)",          /* #fbf8f1 cards / popups */
          deep: "rgb(var(--paper-2-rgb) / <alpha-value>)",       /* #ebe3d6 recessed / hover */
        },
        ink: {
          DEFAULT: "rgb(var(--ink-rgb) / <alpha-value>)",        /* #2a2521 text, solid buttons */
          dim: "rgb(var(--dim-rgb) / <alpha-value>)",            /* #7b7166 secondary text */
        },
        terracotta: {
          DEFAULT: "rgb(var(--terracotta-rgb) / <alpha-value>)",      /* #9c4a2f */
          dark: "rgb(var(--terracotta-dark-rgb) / <alpha-value>)",    /* #7f3a23 hover */
        },
        line: {
          DEFAULT: "var(--line)",       /* hairline border */
          input: "var(--line-input)",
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
        /* warm paper shadows */
        "sps-card": "0 4px 16px rgba(70,48,25,0.12)",
        "sps-hover": "0 8px 24px rgba(70,48,25,0.18)",
        "sps-glow": "0 2px 12px rgba(156,74,47,0.22)",
        "sps-glow-sm": "0 1px 6px rgba(156,74,47,0.16)",
        "sps-deep": "0 18px 40px -16px rgba(70,48,25,0.45)",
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
