/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        primary: '#007BFF',
        success: '#28A745',
        warning: '#FFC107',
        danger: '#DC3545',
        emergency: '#E91E63',
        statusFade: {
          pending: '#87CEEB',
          inProgress: '#FFD700',
          resolved: '#90EE90',
          approved: '#32CD32',
          rejected: '#FFB6C6'
        }
      },
      fontFamily: {
        sans: ['Inter', 'sans-serif'],
      }
    },
  },
  plugins: [],
}
