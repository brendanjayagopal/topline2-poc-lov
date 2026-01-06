import type { Config } from "tailwindcss";

export default {
  darkMode: ["class"],
  content: ["./pages/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}", "./app/**/*.{ts,tsx}", "./src/**/*.{ts,tsx}"],
  prefix: "",
  theme: {
    container: {
      center: true,
      padding: "2rem",
      screens: {
        "2xl": "1400px",
      },
    },
    extend: {
      colors: {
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
        chart: {
          "1": "hsl(var(--chart-1))",
          "2": "hsl(var(--chart-2))",
          "3": "hsl(var(--chart-3))",
          "4": "hsl(var(--chart-4))",
          "5": "hsl(var(--chart-5))",
          "6": "hsl(var(--chart-6))",
          "7": "hsl(var(--chart-7))",
          "8": "hsl(var(--chart-8))",
        },
        sidebar: {
          DEFAULT: "hsl(var(--sidebar-background))",
          foreground: "hsl(var(--sidebar-foreground))",
          primary: "hsl(var(--sidebar-primary))",
          "primary-foreground": "hsl(var(--sidebar-primary-foreground))",
          accent: "hsl(var(--sidebar-accent))",
          "accent-foreground": "hsl(var(--sidebar-accent-foreground))",
          border: "hsl(var(--sidebar-border))",
          ring: "hsl(var(--sidebar-ring))",
        },
      },
      borderRadius: {
        lg: "var(--radius)",
        md: "calc(var(--radius) - 2px)",
        sm: "calc(var(--radius) - 4px)",
      },
      keyframes: {
        "accordion-down": {
          from: {
            height: "0",
          },
          to: {
            height: "var(--radix-accordion-content-height)",
          },
        },
        "accordion-up": {
          from: {
            height: "var(--radix-accordion-content-height)",
          },
          to: {
            height: "0",
          },
        },
        "fade-in": {
          "0%": {
            opacity: "0",
            transform: "translateY(-10px)"
          },
          "100%": {
            opacity: "1",
            transform: "translateY(0)"
          }
        },
        "fade-out": {
          "0%": {
            opacity: "1",
            transform: "translateY(0)"
          },
          "100%": {
            opacity: "0",
            transform: "translateY(-10px)"
          }
        },
        "shimmer": {
          "0%, 100%": {
            opacity: "1",
            transform: "scale(1) rotate(0deg)"
          },
          "25%": {
            opacity: "0.7",
            transform: "scale(1.2) rotate(90deg)"
          },
          "50%": {
            opacity: "1",
            transform: "scale(1) rotate(180deg)"
          },
          "75%": {
            opacity: "0.7",
            transform: "scale(1.2) rotate(270deg)"
          }
        },
        "sparkle-pulse": {
          "0%, 100%": {
            transform: "scale(1)",
            opacity: "1"
          },
          "50%": {
            transform: "scale(1.1)",
            opacity: "0.8"
          }
        },
        "sparkle-spin": {
          "0%": {
            transform: "rotate(0deg) scale(1)",
            opacity: "1"
          },
          "25%": {
            transform: "rotate(90deg) scale(1.2)",
            opacity: "0.8"
          },
          "50%": {
            transform: "rotate(180deg) scale(1)",
            opacity: "1"
          },
          "75%": {
            transform: "rotate(270deg) scale(1.2)",
            opacity: "0.8"
          },
          "100%": {
            transform: "rotate(360deg) scale(1)",
            opacity: "1"
          }
        },
        "sparkle-float": {
          "0%, 100%": {
            transform: "translateY(0) scale(1)",
            opacity: "0.6"
          },
          "50%": {
            transform: "translateY(-3px) scale(1.1)",
            opacity: "1"
          }
        },
        "sparkle-twinkle": {
          "0%, 100%": {
            opacity: "0.3",
            transform: "scale(0.8)"
          },
          "50%": {
            opacity: "1",
            transform: "scale(1.2)"
          }
        },
        "color-shift": {
          "0%, 100%": {
            filter: "hue-rotate(0deg)"
          },
          "50%": {
            filter: "hue-rotate(30deg)"
          }
        },
      },
      animation: {
        "accordion-down": "accordion-down 0.2s ease-out",
        "accordion-up": "accordion-up 0.2s ease-out",
        "fade-in": "fade-in 0.3s ease-out",
        "fade-out": "fade-out 0.3s ease-out",
        "shimmer": "shimmer 2s ease-in-out infinite",
        "sparkle-pulse": "sparkle-pulse 1.5s ease-in-out infinite",
        "sparkle-spin": "sparkle-spin 3s linear infinite",
        "sparkle-float": "sparkle-float 2s ease-in-out infinite",
        "sparkle-twinkle": "sparkle-twinkle 1s ease-in-out infinite",
        "color-shift": "color-shift 2s ease-in-out infinite",
      },
    },
  },
  plugins: [require("tailwindcss-animate")],
} satisfies Config;
