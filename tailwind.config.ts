import type { Config } from "tailwindcss";

/**
 * Gospel Light design system — "calm, premium, warm, full of light."
 * Four token families only: navy (dark, authoritative), gold (the one
 * accent, reserved for navy backgrounds), ivory (warm light
 * backgrounds), ink (body text / neutrals on light backgrounds).
 * Tailwind's own `red` stays untouched and is reserved for error
 * states and the "Live" indicator — nowhere else.
 */
const config: Config = {
  content: [
    "./src/app/**/*.{ts,tsx}",
    "./src/components/**/*.{ts,tsx}",
    "./src/data/**/*.{ts,tsx}",
  ],
  darkMode: "class",
  theme: {
    extend: {
      colors: {
        navy: {
          50: "#EFF4FB",
          100: "#DBE6F5",
          200: "#B7CDEB",
          300: "#87ABDE",
          400: "#4F84CF",
          500: "#3066B0",
          600: "#254E88",
          700: "#1C3765",
          800: "#12284D",
          900: "#0B1D3A",
          950: "#07142B",
        },
        gold: {
          50: "#FAF5EA",
          100: "#F5ECD6",
          200: "#EEDCB5",
          300: "#EBD28F",
          400: "#DDBB62",
          500: "#C9A24A",
          600: "#A8832F",
          700: "#8C6C21",
          800: "#6B5319",
          900: "#4A3911",
        },
        ivory: {
          50: "#FDFBF6",
          100: "#F7F1E4",
          200: "#ECE4D5",
          300: "#DFD2B9",
        },
        ink: {
          50: "#F6F7F9",
          100: "#EAECF0",
          200: "#D8DCE3",
          300: "#C9CED8",
          400: "#A0A9BB",
          500: "#6A7895",
          600: "#4A5468",
          700: "#373F4E",
          800: "#262B36",
          900: "#141B2B",
        },
      },
      backgroundImage: {
        "light-glow":
          "radial-gradient(60% 50% at 50% 0%, rgba(201,162,74,0.16), transparent 70%)",
      },
      fontFamily: {
        sans: ["var(--font-sans)", "var(--font-ethiopic)", "sans-serif"],
        display: ["var(--font-playfair)", "var(--font-serif-ethiopic)", "Georgia", "serif"],
        ethiopic: ["var(--font-ethiopic)", "sans-serif"],
        crest: ["var(--font-cinzel)", "var(--font-ethiopic)", "serif"],
      },
      fontSize: {
        eyebrow: ["0.75rem", { lineHeight: "1.2", letterSpacing: "0.2em" }],
      },
      boxShadow: {
        soft: "0 2px 16px -4px rgba(11,29,58,0.10), 0 1px 3px rgba(11,29,58,0.06)",
        lift: "0 24px 48px -16px rgba(11,29,58,0.22), 0 4px 12px -2px rgba(11,29,58,0.08)",
      },
      borderRadius: {
        "2xl": "1rem",
      },
      maxWidth: {
        prose: "65ch",
      },
      spacing: {
        18: "4.5rem",
      },
    },
  },
  plugins: [],
};

export default config;
