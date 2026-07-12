/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  darkMode: "class",
  theme: {
    extend: {
      fontFamily: {
        sans: ["Plus Jakarta Sans", "system-ui", "sans-serif"],
        data: ["IBM Plex Sans", "system-ui", "sans-serif"]
      },
      boxShadow: {
        panel: "0 12px 40px rgba(15, 23, 42, 0.08)",
        glow: "0 24px 60px rgba(94, 96, 206, 0.18)"
      },
      borderRadius: {
        "2xl": "1.25rem"
      },
      keyframes: {
        float: {
          "0%, 100%": { transform: "translateY(0px)" },
          "50%": { transform: "translateY(-5px)" }
        }
      },
      animation: {
        float: "float 6s ease-in-out infinite"
      }
    }
  },
  plugins: []
};
