/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        brand: {
          primary: '#1C6375',
          'primary-dark': '#144B59',
          'primary-deep': '#0E3540',
          'primary-tint': '#EEF6F8',
          'primary-soft': '#D5E9EE',
          slate: '#687679',
          'slate-dark': '#4A5659',
          'slate-light': '#DCE3E5',
          gold: '#B98A3E',
          'gold-dark': '#996F2E',
          'gold-tint': '#FBF5EB',
          charcoal: '#182326',
          body: '#334145',
          surface: '#F7F9FA',
        },
      },
      fontFamily: {
        heading: ['"Plus Jakarta Sans"', 'system-ui', '-apple-system', 'sans-serif'],
        sans: ['Inter', 'system-ui', '-apple-system', 'sans-serif'],
        signature: ['"Dancing Script"', 'Georgia', 'cursive'],
      },
      boxShadow: {
        card: '0 1px 3px rgba(14, 53, 64, 0.06), 0 4px 12px rgba(14, 53, 64, 0.03)',
        'card-hover': '0 4px 16px rgba(14, 53, 64, 0.09), 0 2px 6px rgba(14, 53, 64, 0.04)',
        header: '0 2px 10px rgba(14, 53, 64, 0.05)',
      },
    },
  },
  plugins: [],
};
