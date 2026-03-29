/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        cream: {
          base: '#f5f0e8',
          surface: '#fefcf7',
          tint: '#edf5ee',
          border: '#ddd4c0',
        },
        sage: {
          light: '#d4ead9',
          border: '#b8d8c0',
          DEFAULT: '#3d8a5c',
          dark: '#1a4028',
          muted: '#7a9e84',
        },
        charcoal: {
          base: '#1e2420',
          surface: '#222c24',
          tint: '#1a2820',
          border: '#2e3830',
        },
        parchment: {
          DEFAULT: '#e8e0d0',
          muted: '#c8c0b0',
          faint: '#4a5e4c',
        },
      },
      fontFamily: {
        sans: ['Inter', 'Segoe UI', 'sans-serif'],
      },
      borderRadius: {
        DEFAULT: '8px',
        lg: '12px',
        xl: '16px',
        pill: '9999px',
      },
    },
  },
  plugins: [],
}