import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        navy: {
          50: "#eef4fb",
          100: "#d9e6f5",
          200: "#b3cdeb",
          300: "#80aadb",
          400: "#4d82c4",
          500: "#2f64a8",
          600: "#214e8a",
          700: "#1a3e6f",
          800: "#142f55",
          900: "#0d2140",
          950: "#08152a",
        },
        sky: {
          50: "#f3f8ff",
          100: "#e6f0fd",
        },
        whatsapp: {
          DEFAULT: "#15803d",
          dark: "#166534",
          light: "#dcfce7",
        },
      },
      fontFamily: {
        sans: ["var(--font-sans)", "system-ui", "sans-serif"],
      },
      boxShadow: {
        card: "0 1px 2px rgba(13,33,64,0.06), 0 4px 16px rgba(13,33,64,0.06)",
        "card-hover": "0 2px 4px rgba(13,33,64,0.08), 0 12px 28px rgba(13,33,64,0.10)",
      },
    },
  },
  plugins: [],
};

export default config;
