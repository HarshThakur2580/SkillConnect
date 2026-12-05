/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        obsidian: {
          950: '#000000',
          900: '#06060A',
          850: '#0B0B11',
          800: '#111118',
          700: '#1A1A24',
          600: '#272736',
        },
        sunlight: {
          50: '#FFFBEB',
          100: '#FEF3C7',
          200: '#FDE68A',
          300: '#FCD34D',
          400: '#FACC15',
          500: '#F59E0B',
          600: '#D97706',
        },
        navy: {
          50: '#181824',
          100: '#232334',
          200: '#32324A',
          300: '#71718A',
          400: '#9898B0',
          500: '#B4B4C7',
          600: '#D4D4E0',
          700: '#E5E7EB',
          800: '#FFFFFF',
          900: '#000000',
        },
        electric: {
          50: '#171C3A',
          100: '#1E2756',
          200: '#2B3A82',
          300: '#60A5FA',
          400: '#60A5FA',
          500: '#3B82F6',
          600: '#3B82F6',
          700: '#2563EB',
          800: '#1D4ED8',
          900: '#1E3A8A',
        },
        teal: {
          50: '#0D2626',
          100: '#133A39',
          200: '#1B5553',
          300: '#5EEAD4',
          400: '#2DD4BF',
          500: '#14B8A6',
          600: '#14B8A6',
          700: '#2DD4BF',
          800: '#5EEAD4',
          900: '#99F6E4',
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'Segoe UI', 'Roboto', 'sans-serif'],
      },
      boxShadow: {
        card: '0 1px 0 0 rgba(255, 255, 255, 0.05), 0 8px 30px rgba(0, 0, 0, 0.45)',
        'card-hover':
          '0 0 0 1px rgba(250, 204, 21, 0.25), 0 16px 40px rgba(0, 0, 0, 0.65)',
        sun: '0 0 40px rgba(250, 204, 21, 0.22)',
      },
    },
  },
  plugins: [],
};
