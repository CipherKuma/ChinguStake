import React from 'react';
import { useTranslation } from 'react-i18next';

interface BottomNavProps {
  currentPage: 'home' | 'leaderboard' | 'create';
  onNavigate: (page: 'home' | 'leaderboard' | 'create') => void;
}

export const BottomNav: React.FC<BottomNavProps> = ({ currentPage, onNavigate }) => {
  const { t } = useTranslation();
  
  const navItems = [
    {
      key: 'home',
      label: t('navigation.home', 'Home'),
      icon: (
        <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
        </svg>
      ),
    },
    {
      key: 'create',
      label: t('navigation.create', 'Create'),
      icon: (
        <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v3m0 0v3m0-3h3m-3 0H9m12 0a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
      ),
      isSpecial: true,
    },
    {
      key: 'leaderboard',
      label: t('navigation.leaderboard', 'Leaderboard'),
      icon: (
        <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
        </svg>
      ),
    },
  ];
  
  return (
    <nav className="fixed bottom-0 left-0 right-0 bg-white dark:bg-gray-900 border-t border-gray-200 dark:border-gray-800 z-30 safe-area-bottom">
      <div className="flex justify-around items-center h-16">
        {navItems.map((item) => (
          <button
            key={item.key}
            onClick={() => onNavigate(item.key as 'home' | 'leaderboard' | 'create')}
            data-testid={`nav-${item.key}`}
            className={`flex flex-col items-center justify-center flex-1 h-full transition-colors relative ${
              item.isSpecial
                ? 'text-white'
                : currentPage === item.key
                ? 'text-kaia-primary'
                : 'text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-300'
            }`}
          >
            {item.isSpecial ? (
              <div className="absolute -top-4 w-14 h-14 bg-chingu-primary hover:bg-chingu-secondary rounded-full flex items-center justify-center shadow-lg transition-colors">
                {item.icon}
              </div>
            ) : (
              <>
                {item.icon}
                <span className="text-xs mt-1">{item.label}</span>
              </>
            )}
          </button>
        ))}
      </div>
    </nav>
  );
};