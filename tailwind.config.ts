import type { Config } from "tailwindcss";

/**
 * Every colour here resolves to a CSS variable emitted from src/design/tokens.json.
 * Components never carry a raw hex; change the token, the whole site follows.
 */
const v = (name: string) => `rgb(var(--${name}-rgb) / <alpha-value>)`;

const config: Config = {
  content: ["./src/**/*.{ts,tsx,mdx}"],
  darkMode: ["class", '[data-theme="dark"]'],
  theme: {
    extend: {
      colors: {
        majra: {
          navy: v("majra-navy"),
          blue: v("majra-blue"),
          turquoise: v("majra-turquoise"),
          gold: v("majra-gold"),
          aqua: v("majra-aqua"),
          mist: v("majra-mist"),
          charcoal: v("majra-charcoal"),
          orange: v("majra-orange"),
        },
        page: v("page"),
        surface: v("surface"),
        "surface-2": v("surface-2"),
        "surface-3": v("surface-3"),
        ink: v("ink"),
        muted: v("muted"),
        "on-brand": v("on-brand"),
        line: v("line"),
        "line-strong": v("line-strong"),
        accent: v("accent"),
        "accent-strong": v("accent-strong"),
        "accent-soft": v("accent-soft"),
        brand: v("brand"),
        gold: v("gold"),
        warn: v("warn"),
      },
      fontFamily: {
        sans: ["var(--font-arabic)"],
        display: ["var(--font-display)"],
        mono: ["var(--font-mono)"],
      },
      borderRadius: {
        sm: "var(--radius-sm)",
        md: "var(--radius-md)",
        lg: "var(--radius-lg)",
        xl: "var(--radius-xl)",
        "2xl": "var(--radius-2xl)",
      },
      boxShadow: {
        card: "0 1px 2px var(--shadow), 0 18px 40px -28px var(--shadow)",
        lift: "0 2px 6px var(--shadow), 0 28px 60px -30px var(--shadow)",
      },
      backgroundImage: {
        "grid-fade":
          "linear-gradient(to bottom, var(--surface), transparent 60%), radial-gradient(circle at 1px 1px, var(--line-strong) 1px, transparent 0)",
      },
      keyframes: {
        "fade-up": {
          from: { opacity: "0", transform: "translateY(8px)" },
          to: { opacity: "1", transform: "translateY(0)" },
        },
        flow: {
          "0%": { strokeDashoffset: "0" },
          "100%": { strokeDashoffset: "-48" },
        },
      },
      animation: {
        "fade-up": "fade-up 420ms ease-out both",
        flow: "flow 2.4s linear infinite",
      },
      maxWidth: { shell: "1360px" },
    },
  },
  plugins: [],
};

export default config;
