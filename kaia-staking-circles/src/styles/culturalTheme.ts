export const culturalTheme = {
  korean: {
    colors: {
      primary: '#003478', // Taegukgi Blue
      secondary: '#C60C30', // Taegukgi Red
      accent: '#5B9BD5', // Light Blue
      background: '#FFFFFF',
      text: {
        primary: '#1A1A1A',
        secondary: '#767676',
        light: '#FFFFFF'
      },
      border: '#E0E0E0',
      shadow: 'rgba(0, 52, 120, 0.1)'
    },
    patterns: {
      traditional: 'linear-gradient(135deg, #003478 0%, #5B9BD5 100%)',
      subtle: 'linear-gradient(180deg, #FFFFFF 0%, #F0F4F8 100%)'
    },
    borderRadius: {
      small: '4px',
      medium: '8px',
      large: '16px',
      circle: '50%'
    }
  },
  japanese: {
    colors: {
      primary: '#BC002D', // Hinomaru Red
      secondary: '#4A4E69', // Indigo
      accent: '#FFB7C5', // Sakura Pink
      gold: '#D4AF37', // Traditional Gold
      background: '#FFFFFF',
      text: {
        primary: '#1A1A1A',
        secondary: '#4A4E69',
        light: '#FFFFFF'
      },
      border: '#E8E8E8',
      shadow: 'rgba(74, 78, 105, 0.08)'
    },
    patterns: {
      traditional: 'linear-gradient(135deg, #BC002D 0%, #FFB7C5 100%)',
      subtle: 'linear-gradient(180deg, #FFFFFF 0%, #FFF5F7 100%)',
      wave: 'radial-gradient(circle at 20% 80%, #FFB7C5 0%, transparent 50%)'
    },
    borderRadius: {
      small: '2px',
      medium: '4px',
      large: '8px',
      circle: '50%'
    }
  },
  common: {
    kaia: {
      primary: '#FF6B00',
      secondary: '#FF8C00',
      dark: '#1A1A1A',
      light: '#F5F5F5'
    },
    spacing: {
      xs: '4px',
      sm: '8px',
      md: '16px',
      lg: '24px',
      xl: '32px',
      xxl: '48px'
    },
    transitions: {
      fast: '150ms ease',
      normal: '250ms ease',
      slow: '350ms ease'
    }
  }
};

export type CulturalTheme = typeof culturalTheme;
export type ThemeVariant = 'korean' | 'japanese';