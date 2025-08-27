import { useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import liff from '@line/liff';

export const useLanguageDetection = () => {
  const { i18n } = useTranslation();

  useEffect(() => {
    const detectLanguage = () => {
      let detectedLang = 'en';
      
      try {
        const liffLang = liff.getLanguage();
        if (liffLang && ['en', 'ko', 'ja'].includes(liffLang)) {
          detectedLang = liffLang;
        }
      } catch {
        const browserLang = navigator.language.toLowerCase();
        if (browserLang.startsWith('ko')) {
          detectedLang = 'ko';
        } else if (browserLang.startsWith('ja')) {
          detectedLang = 'ja';
        }
      }

      const savedLang = localStorage.getItem('preferredLanguage');
      if (savedLang && ['en', 'ko', 'ja'].includes(savedLang)) {
        detectedLang = savedLang;
      }

      i18n.changeLanguage(detectedLang);
    };

    detectLanguage();
  }, [i18n]);

  const changeLanguage = (lang: 'en' | 'ko' | 'ja') => {
    i18n.changeLanguage(lang);
    localStorage.setItem('preferredLanguage', lang);
    document.documentElement.lang = lang;
    
    const fontClass = lang === 'ko' ? 'font-korean' : 
                     lang === 'ja' ? 'font-japanese' : 
                     'font-english';
    document.body.className = document.body.className
      .replace(/font-(korean|japanese|english)/g, '')
      .trim() + ' ' + fontClass;
  };

  return {
    currentLanguage: i18n.language as 'en' | 'ko' | 'ja',
    changeLanguage,
    t: i18n.t,
    isReady: i18n.isInitialized
  };
};