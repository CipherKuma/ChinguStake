import React, { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import spinnerLight from '@/assets/spinner-light.svg';
import spinnerDark from '@/assets/spinner-dark.svg';

interface LoadingScreenProps {
  message?: string;
  subMessage?: string;
}

export const LoadingScreen: React.FC<LoadingScreenProps> = ({ 
  message, 
  subMessage 
}) => {
  const { t } = useTranslation();
  const [isDarkMode, setIsDarkMode] = useState(false);
  
  useEffect(() => {
    // Detect system dark mode preference
    const darkModeMediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
    setIsDarkMode(darkModeMediaQuery.matches);
    
    // Listen for changes in dark mode preference
    const handleChange = (e: MediaQueryListEvent) => setIsDarkMode(e.matches);
    darkModeMediaQuery.addEventListener('change', handleChange);
    
    return () => darkModeMediaQuery.removeEventListener('change', handleChange);
  }, []);
  
  return (
    <div className={`mini-app-loading fixed inset-0 flex items-center justify-center transition-colors duration-300 ${
      isDarkMode 
        ? 'bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900' 
        : 'bg-gradient-to-br from-kaia-light via-white to-kaia-light'
    }`}>
      <div className="text-center px-6">
        {/* Animated Logo */}
        <div className="mb-8 relative">
          <div className="w-24 h-24 mx-auto relative">
            <div className="absolute inset-0 bg-gradient-to-r from-kaia-primary to-kaia-secondary rounded-full animate-pulse-soft"></div>
            <div className={`absolute inset-2 rounded-full flex items-center justify-center ${
              isDarkMode ? 'bg-gray-800' : 'bg-white'
            }`}>
              <span className="text-3xl font-bold bg-gradient-to-r from-kaia-primary to-kaia-secondary bg-clip-text text-transparent">
                K
              </span>
            </div>
          </div>
          
          {/* Cultural accent decorations */}
          <div className={`absolute -top-2 -left-2 w-4 h-4 rounded-full animate-ping ${
            isDarkMode ? 'bg-blue-400' : 'bg-korean-blue'
          }`}></div>
          <div className={`absolute -bottom-2 -right-2 w-4 h-4 rounded-full animate-ping ${
            isDarkMode ? 'bg-red-400' : 'bg-japanese-red'
          }`} style={{ animationDelay: '0.5s' }}></div>
        </div>

        {/* Loading spinner - using imported SVG */}
        <div className="mb-6 flex justify-center">
          <img 
            src={isDarkMode ? spinnerDark : spinnerLight} 
            alt="Loading"
            className="w-10 h-10"
          />
        </div>

        {/* Loading text */}
        <h2 className={`text-xl font-semibold mb-2 ${
          isDarkMode ? 'text-gray-100' : 'text-gray-800'
        }`}>
          {message || t('common.loading', 'Initializing...')}
        </h2>
        
        {subMessage && (
          <p className={`text-sm animate-fade-in ${
            isDarkMode ? 'text-gray-400' : 'text-gray-600'
          }`}>
            {subMessage}
          </p>
        )}

        {/* Progress dots */}
        <div className="flex justify-center space-x-2 mt-4">
          <div className="w-2 h-2 bg-kaia-primary rounded-full animate-bounce" style={{ animationDelay: '0ms' }}></div>
          <div className="w-2 h-2 bg-kaia-primary rounded-full animate-bounce" style={{ animationDelay: '150ms' }}></div>
          <div className="w-2 h-2 bg-kaia-primary rounded-full animate-bounce" style={{ animationDelay: '300ms' }}></div>
        </div>
      </div>
    </div>
  );
};