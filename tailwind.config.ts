import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        bg: "var(--color-bg)",
        surface: "var(--color-surface)",
        ink: "var(--color-ink)",
        inkmuted: "var(--color-ink-muted)",
        primary: "var(--color-primary)",
        primarylight: "var(--color-primary-light)",
        accent: "var(--color-accent)",
        sage: "var(--color-sage)",
        border: "var(--color-border)",
        error: "var(--color-error)",
        success: "var(--color-success)",
      },
    },
  },
  plugins: [],
};
export default config;
