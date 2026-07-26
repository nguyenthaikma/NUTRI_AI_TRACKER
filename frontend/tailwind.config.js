/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./app/**/*.{ts,tsx}', './src/**/*.{ts,tsx}'],
  presets: [require('nativewind/preset')],
  theme: {
    extend: {
      colors: {
        brand: '#FF7F50', // Coral — brand color duy nhất đã chốt (SAD §6.5)
      },
    },
  },
  plugins: [],
};
