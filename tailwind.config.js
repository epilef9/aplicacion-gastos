/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './app/**/*.{js,ts,jsx,tsx}',
    './src/components/**/*.{js,ts,jsx,tsx}',
  ],
  theme: {
    extend: {
      fontFamily: {
        heading: ['Geist', 'sans-serif'], // para títulos
        sans: ['Inter', 'sans-serif'],    // para el resto del contenido
        
      },
      colors: {
        // si querés, podés agregar colores personalizados
      },
    },
  },
  plugins: [],
};
