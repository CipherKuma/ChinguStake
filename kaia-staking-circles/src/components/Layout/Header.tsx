import React from 'react';
import { useTranslation } from 'react-i18next';
import { useLanguageDetection } from '@hooks/useLanguageDetection';

export const Header: React.FC = () => {
  const { t } = useTranslation();
  const { currentLanguage, changeLanguage } = useLanguageDetection();

  return (
    <header className="mini-app-header bg-white shadow-sm border-b border-gray-200 sticky top-0 z-50">
      <div className="container mx-auto px-4">
        <div className="flex items-center justify-between h-16">
          <div className="flex items-center space-x-2">
            <div className="w-10 h-10 bg-gradient-to-r from-kaia-primary to-kaia-secondary rounded-lg flex items-center justify-center">
              <span className="text-white font-bold text-lg">K</span>
            </div>
            <h1 className="text-xl font-bold text-gray-900">
              {t('app.title')}
            </h1>
          </div>

          <div className="flex items-center space-x-4">
            <div className="flex space-x-1 bg-gray-100 rounded-lg p-1">
              <button
                onClick={() => changeLanguage('en')}
                className={`px-3 py-1 rounded text-sm font-medium transition-colors ${
                  currentLanguage === 'en'
                    ? 'bg-white text-kaia-primary shadow-sm'
                    : 'text-gray-600 hover:text-gray-900'
                }`}
              >
                EN
              </button>
              <button
                onClick={() => changeLanguage('ko')}
                className={`px-3 py-1 rounded text-sm font-medium transition-colors ${
                  currentLanguage === 'ko'
                    ? 'bg-white text-korean-blue shadow-sm'
                    : 'text-gray-600 hover:text-gray-900'
                }`}
              >
                한국어
              </button>
              <button
                onClick={() => changeLanguage('ja')}
                className={`px-3 py-1 rounded text-sm font-medium transition-colors ${
                  currentLanguage === 'ja'
                    ? 'bg-white text-japanese-red shadow-sm'
                    : 'text-gray-600 hover:text-gray-900'
                }`}
              >
                日本語
              </button>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
};