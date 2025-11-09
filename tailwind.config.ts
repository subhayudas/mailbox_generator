import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./app/**/*.{ts,tsx}",
    "./components/**/*.{ts,tsx}",
    "./pages/**/*.{ts,tsx}",
    "./src/**/*.{ts,tsx}"
  ],
  theme: {
    extend: {
      colors: {
        brand: {
          50: "#f2f9ff",
          100: "#e6f2ff",
          200: "#bfdeff",
          300: "#99caff",
          400: "#66afff",
          500: "#388fff",
          600: "#1d6ee6",
          700: "#1552b0",
          800: "#0f3a7d",
          900: "#0a2857"
        }
      }
    }
  },
  plugins: []
};

export default config;
