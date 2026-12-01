import type { Config } from "tailwindcss";

/** A theme colour, defined as RGB channels in app/globals.css. */
const colour = (name: string) => `rgb(var(--${name}) / <alpha-value>)`;

// `*-ink` shades are darker versions for text and buttons (WCAG AA).
const shades = (name: string) => ({
  DEFAULT: colour(name),
  ink: colour(`${name}-ink`),
});

export default {
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}"],
  theme: {
    // replaces Tailwind's palette, so only theme colours can be used
    colors: {
      transparent: "transparent",
      current: "currentColor",
      bg: colour("bg"),
      surface: { DEFAULT: colour("surface"), 2: colour("surface-2") },
      line: colour("line"),
      ink: colour("ink"),
      muted: shades("muted"),
      accent: { ...shades("accent"), soft: colour("accent-soft") },
      sage: shades("sage"),
      amber: shades("amber"),
      rose: shades("rose"),
    },
    extend: {
      fontFamily: {
        serif: ["var(--font-fraunces)", "Georgia", "serif"],
        sans: ["var(--font-dm-sans)", "system-ui", "sans-serif"],
      },
      borderRadius: { card: "14px" },
      keyframes: { "fade-in": { from: { opacity: "0" }, to: { opacity: "1" } } },
      animation: { "fade-in": "fade-in 200ms ease-out" },
      boxShadow: {
        soft: "0 1px 2px rgb(var(--shadow) / 0.06), 0 8px 24px rgb(var(--shadow) / 0.06)",
      },
    },
  },
  plugins: [],
} satisfies Config;
