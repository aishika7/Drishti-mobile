/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './app/**/*.{js,ts,jsx,tsx}',
    './components/**/*.{js,ts,jsx,tsx}',
  ],
  presets: [require('nativewind/preset')],
  theme: {
    extend: {
      colors: {
        // Drishti AI Design System — mirrors web theme.css
        background: '#0B1120',
        foreground: '#F9FAFB',
        card: '#111827',
        'card-foreground': '#F9FAFB',
        primary: '#3B82F6',
        'primary-foreground': '#F9FAFB',
        secondary: '#1F2937',
        muted: '#374151',
        'muted-foreground': '#9CA3AF',
        accent: '#3B82F6',
        destructive: '#F97316',
        success: '#10B981',
        border: 'rgba(59, 130, 246, 0.15)',
      },
      fontFamily: {
        sans: ['System'],
      },
      borderRadius: {
        '2xl': '16px',
        '3xl': '24px',
        '4xl': '32px',
      },
    },
  },
  plugins: [],
};
