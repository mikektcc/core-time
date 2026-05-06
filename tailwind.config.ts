import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./lib/**/*.{js,ts,jsx,tsx,mdx}"
  ],
  theme: {
    extend: {
      colors: {
        cream: "#F7F1E6",
        paper: "#FFFCF5",
        moss: "#1F4D3A",
        leaf: "#2F6B4F",
        gold: "#C89432",
        bark: "#2C2118",
        soil: "#6C5746"
      },
      boxShadow: {
        soft: "0 18px 45px rgba(44, 33, 24, 0.08)"
      }
    }
  },
  plugins: []
};

export default config;
