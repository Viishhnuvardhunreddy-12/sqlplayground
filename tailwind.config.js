/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: [
      "./index.html",
      "./components/**/*.{ts,tsx}",
      "./**/*.{ts,tsx}",
      "!./node_modules/**/*"
    ],

  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', 'sans-serif'],
        mono: ['JetBrains Mono', 'monospace'],
      },
      colors: {
        editor: {
          bg: '#1e1e1e',
          fg: '#d4d4d4',
          sidebar: '#252526',
          selection: '#264f78',
          lineHighlight: '#2d2d30',
        },
        brand: {
          400: '#14b8a6',
          500: '#0d9488',
          600: '#0f766e',
          700: '#115e59',
        }
      }
    },
  },
  plugins: [],
}