import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: ["class"],
  content: [
    "./app/**/*.{ts,tsx}",
    "./components/**/*.{ts,tsx}",
    "./lib/**/*.{ts,tsx}"
  ],
  theme: {
    extend: {
      colors: {
        background: "hsl(var(--background))",
        foreground: "hsl(var(--foreground))",
        card: "hsl(var(--card))",
        "card-foreground": "hsl(var(--card-foreground))",
        popover: "hsl(var(--popover))",
        "popover-foreground": "hsl(var(--popover-foreground))",
        primary: "hsl(var(--primary))",
        "primary-foreground": "hsl(var(--primary-foreground))",
        secondary: "hsl(var(--secondary))",
        "secondary-foreground": "hsl(var(--secondary-foreground))",
        muted: "hsl(var(--muted))",
        "muted-foreground": "hsl(var(--muted-foreground))",
        accent: "hsl(var(--accent))",
        "accent-foreground": "hsl(var(--accent-foreground))",
        destructive: "hsl(var(--destructive))",
        "destructive-foreground": "hsl(var(--destructive-foreground))",
        border: "hsl(var(--border))",
        input: "hsl(var(--input))",
        ring: "hsl(var(--ring))",
        chart: {
          1: "#FF6B35",
          2: "#1F6FEB",
          3: "#16A34A",
          4: "#F59E0B",
          5: "#8B5CF6"
        }
      },
      borderRadius: {
        lg: "var(--radius)",
        md: "calc(var(--radius) - 2px)",
        sm: "calc(var(--radius) - 4px)"
      },
      boxShadow: {
        soft: "0 30px 80px rgba(15, 23, 42, 0.10)",
        panel: "0 24px 70px rgba(2, 6, 23, 0.28)"
      },
      backgroundImage: {
        "dashboard-glow":
          "radial-gradient(circle at 8% 8%, rgba(56,189,248,0.22), transparent 30%), radial-gradient(circle at 92% 6%, rgba(245,158,11,0.16), transparent 24%), radial-gradient(circle at 55% 72%, rgba(37,99,235,0.10), transparent 28%), linear-gradient(180deg, rgba(246,248,252,1) 0%, rgba(238,244,251,1) 52%, rgba(247,249,252,1) 100%)"
      }
    }
  },
  plugins: [require("tailwindcss-animate")]
};

export default config;
