/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        kaia: {
          primary: '#00D4AA',    // Kaia brand primary
          secondary: '#00A88A',  // Darker shade
          light: '#E6FFF9',      // Light background
          dark: '#008066',       // Dark shade
        },
        korean: {
          blue: '#003478',
          red: '#C60C30',
          white: '#FFFFFF',
          gray: '#767676',
          lightBlue: '#5B9BD5',
          darkBlue: '#002868'
        },
        japanese: {
          red: '#BC002D',
          white: '#FFFFFF',
          sakura: '#FFB7C5',
          indigo: '#4A4E69',
          gray: '#E8E8E8',
          gold: '#D4AF37'
        },
        chingu: {
          primary: '#FF6B6B',    // Coral from logo
          secondary: '#FF8B8B',  // Lighter coral
          accent: '#FFB3B3',     // Even lighter
          dark: '#1A1A1A',
          light: '#FFF5F5',      // Slight coral tint
          background: '#FFF9F9'  // Very light coral background
        }
      },
      fontFamily: {
        korean: ['Noto Sans KR', 'sans-serif'],
        japanese: ['Noto Sans JP', 'sans-serif'],
        english: ['Inter', 'sans-serif']
      },
      animation: {
        'fade-in': 'fadeIn 0.5s ease-in-out',
        'slide-up': 'slideUp 0.3s ease-out',
        'pulse-soft': 'pulseSoft 2s infinite'
      },
      keyframes: {
        fadeIn: {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' }
        },
        slideUp: {
          '0%': { transform: 'translateY(10px)', opacity: '0' },
          '100%': { transform: 'translateY(0)', opacity: '1' }
        },
        pulseSoft: {
          '0%, 100%': { opacity: '1' },
          '50%': { opacity: '0.8' }
        }
      }
    }
  },
  plugins: []
}