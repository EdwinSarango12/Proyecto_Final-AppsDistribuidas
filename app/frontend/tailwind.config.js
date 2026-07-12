/** @type {import('tailwindcss').Config} */
// ============================================================================
//  Sistema de diseño — tokens reutilizables (paleta automotriz, tipografía,
//  sombras y radios consistentes). Estos tokens dan identidad visual coherente
//  a todo el frontend (temática de venta/gestión de vehículos premium).
// ============================================================================
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        // Azul "eléctrico" — color de marca principal (CTAs, enlaces, acentos).
        brand: {
          50: '#eef4ff', 100: '#d9e6ff', 200: '#bcd3ff', 300: '#8eb5ff',
          400: '#598cff', 500: '#2f6bff', 600: '#1a4ff5', 700: '#153de1',
          800: '#1834b6', 900: '#1a338f', 950: '#141f57',
        },
        // Grafito/navy — superficies oscuras (hero, navbar, sidebar admin).
        ink: {
          50: '#f4f6fb', 100: '#e7ebf3', 200: '#cbd4e3', 300: '#9fb0cc',
          400: '#6d84ac', 500: '#4c6591', 600: '#3a4f77', 700: '#304061',
          800: '#0f1b30', 900: '#0a1424', 950: '#060d18',
        },
        // Colores de estado del vehículo.
        estado: {
          disponible: '#16a34a',
          reservado: '#f59e0b',
          vendido: '#dc2626',
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
        display: ['Poppins', 'Inter', 'sans-serif'],
      },
      boxShadow: {
        card: '0 4px 20px -4px rgba(16, 27, 48, 0.12)',
        'card-hover': '0 16px 40px -8px rgba(16, 27, 48, 0.25)',
        glow: '0 0 0 3px rgba(47, 107, 255, 0.25)',
      },
      borderRadius: {
        xl: '0.9rem',
        '2xl': '1.25rem',
      },
      keyframes: {
        'fade-in': { '0%': { opacity: 0, transform: 'translateY(8px)' }, '100%': { opacity: 1, transform: 'translateY(0)' } },
        shimmer: { '100%': { transform: 'translateX(100%)' } },
      },
      animation: {
        'fade-in': 'fade-in 0.4s ease-out both',
      },
    },
  },
  plugins: [],
};
