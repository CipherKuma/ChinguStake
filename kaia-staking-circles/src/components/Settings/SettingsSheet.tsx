import React, { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useLanguageDetection } from '@hooks/useLanguageDetection';
import { useTheme } from '@/contexts/ThemeContext';
import { useWallet } from '@/contexts/WalletContext';
import { formatNumber } from '@utils/culturalFormatter';

interface SettingsSheetProps {
  isOpen: boolean;
  onClose: () => void;
}

export const SettingsSheet: React.FC<SettingsSheetProps> = ({ isOpen, onClose }) => {
  const { t } = useTranslation();
  const { currentLanguage, changeLanguage } = useLanguageDetection();
  const { themeMode, setThemeMode } = useTheme();
  const { 
    address,
    isConnected,
    isConnecting,
    kaiaBalance,
    usdtBalance,
    connect,
    disconnect
  } = useWallet();
  const [isCopied, setIsCopied] = useState(false);

  const formatAddress = (address: string) => {
    if (!address) return '';
    return `${address.slice(0, 6)}...${address.slice(-4)}`;
  };

  const copyToClipboard = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setIsCopied(true);
      setTimeout(() => setIsCopied(false), 2000);
    } catch (err) {
      console.error('Failed to copy:', err);
    }
  };

  // Add escape key support
  useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isOpen) {
        onClose();
      }
    };
    
    if (isOpen) {
      document.addEventListener('keydown', handleEscape);
    }
    
    return () => {
      document.removeEventListener('keydown', handleEscape);
    };
  }, [isOpen, onClose]);

  // Don't render if not open to prevent z-index issues
  if (!isOpen) return null;

  return (
    <>
      {/* Backdrop */}
      <div 
        className="fixed inset-0 bg-black/50 backdrop-blur-sm transition-opacity z-40 opacity-100"
        onClick={onClose}
        data-testid="settings-backdrop"
      />
      
      {/* Sheet */}
      <div 
        className="fixed top-0 right-0 h-full w-80 bg-white dark:bg-gray-900 shadow-xl z-50 transform transition-transform translate-x-0"
        data-testid="settings-sheet"
      >
        <div className="h-full flex flex-col">
          {/* Header */}
          <div className="flex items-center justify-between p-4 border-b dark:border-gray-800">
            <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
              {t('settings.title', 'Settings')}
            </h2>
            <button
              onClick={onClose}
              className="p-2 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg transition-colors"
            >
              <svg className="w-5 h-5 text-gray-500 dark:text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>
          
          <div className="flex-1 overflow-y-auto">
            {/* Wallet Section */}
            <div className="p-4 border-b dark:border-gray-800">
              <div className="flex items-center justify-between mb-3">
                <h3 className="text-sm font-medium text-gray-500 dark:text-gray-400">
                  {t('settings.wallet', 'Wallet')}
                </h3>
              </div>
              
              {!isConnected ? (
                <div className="text-center py-6">
                  <div className="w-16 h-16 bg-gray-100 dark:bg-gray-800 rounded-full flex items-center justify-center mb-4 mx-auto">
                    <svg className="w-8 h-8 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z" />
                    </svg>
                  </div>
                  
                  {typeof window === 'undefined' || !window.ethereum ? (
                    <>
                      <p className="text-sm text-gray-600 dark:text-gray-400 mb-4">
                        No wallet provider detected. Please install a Web3 wallet.
                      </p>
                      <div className="space-y-2">
                        <a 
                          href="https://metamask.io/download/" 
                          target="_blank" 
                          rel="noopener noreferrer"
                          className="inline-block px-4 py-2 bg-orange-600 text-white rounded-lg hover:bg-orange-700 transition-colors"
                        >
                          Install MetaMask
                        </a>
                      </div>
                    </>
                  ) : (
                    <>
                      <p className="text-sm text-gray-600 dark:text-gray-400 mb-4">
                        Connect your Web3 wallet to start staking on Kaia
                      </p>
                      <button
                        onClick={connect}
                        disabled={isConnecting}
                        className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                      >
                        {isConnecting ? t('auth.connecting', 'Connecting...') : t('auth.connectWallet', 'Connect Wallet')}
                      </button>
                    </>
                  )}
                </div>
              ) : (
                <div className="space-y-3">
                  {/* Network Badge */}
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-gray-600 dark:text-gray-300">{t('wallet.network', 'Network')}</span>
                    <div className="flex items-center gap-2 px-3 py-1 bg-green-100 dark:bg-green-900/30 rounded-full">
                      <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
                      <span className="text-sm font-medium text-green-700 dark:text-green-400">
                        {t('wallet.network', 'Kaia Network')}
                      </span>
                    </div>
                  </div>

                  {/* Wallet Type */}
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-gray-600 dark:text-gray-300">{t('wallet.type', 'Type')}</span>
                    <span className="text-sm font-medium text-gray-900 dark:text-white">
                      {t('wallet.browserWallet', 'Browser Wallet')}
                    </span>
                  </div>
                  
                  {/* Wallet Address */}
                  <div className="bg-gray-50 dark:bg-gray-800 rounded-lg p-3">
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-xs text-gray-500 dark:text-gray-400">{t('wallet.address', 'Address')}</span>
                      <button
                        onClick={() => address && copyToClipboard(address)}
                        className="text-xs text-blue-600 dark:text-blue-400 hover:text-blue-700 dark:hover:text-blue-300"
                      >
                        {isCopied ? t('wallet.copied', 'Copied!') : t('wallet.copy', 'Copy')}
                      </button>
                    </div>
                    <p className="font-mono text-sm text-gray-900 dark:text-white">
                      {address ? formatAddress(address) : ''}
                    </p>
                  </div>
                  
                  {/* Balance */}
                  <div className="bg-gradient-to-r from-kaia-primary/10 to-kaia-secondary/10 rounded-lg p-3">
                    <div className="flex items-center justify-between mb-1">
                      <p className="text-xs text-gray-600 dark:text-gray-400">{t('wallet.balance', 'Balance')}</p>
                      <button
                        onClick={disconnect}
                        className="text-xs text-red-600 dark:text-red-400 hover:text-red-700 dark:hover:text-red-300"
                      >
                        {t('wallet.disconnect', 'Disconnect')}
                      </button>
                    </div>
                    <p className="text-xl font-bold text-gray-900 dark:text-white">
                      {formatNumber(parseFloat(usdtBalance), currentLanguage)} USDT
                    </p>
                  </div>
                </div>
              )}
            </div>
            
            {/* Theme Section */}
            <div className="p-4 border-b dark:border-gray-800">
              <h3 className="text-sm font-medium text-gray-500 dark:text-gray-400 mb-3">
                {t('settings.appearance', 'Appearance')}
              </h3>
              
              <div className="grid grid-cols-3 gap-2">
                {(['light', 'dark', 'system'] as const).map((mode) => (
                  <button
                    key={mode}
                    onClick={() => setThemeMode(mode)}
                    className={`py-2 px-3 rounded-lg border-2 transition-all ${
                      themeMode === mode
                        ? 'border-kaia-primary bg-kaia-primary/10 dark:bg-kaia-primary/20'
                        : 'border-gray-200 dark:border-gray-700 hover:border-gray-300 dark:hover:border-gray-600'
                    }`}
                  >
                    <div className="flex flex-col items-center gap-1">
                      {mode === 'light' && (
                        <svg className="w-5 h-5 text-yellow-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364 6.364l-.707-.707M6.343 6.343l-.707-.707m12.728 0l-.707.707M6.343 17.657l-.707.707M16 12a4 4 0 11-8 0 4 4 0 018 0z" />
                        </svg>
                      )}
                      {mode === 'dark' && (
                        <svg className="w-5 h-5 text-purple-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z" />
                        </svg>
                      )}
                      {mode === 'system' && (
                        <svg className="w-5 h-5 text-gray-500 dark:text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.75 17L9 20l-1 1h8l-1-1-.75-3M3 13h18M5 17h14a2 2 0 002-2V5a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                        </svg>
                      )}
                      <span className={`text-xs ${
                        themeMode === mode ? 'text-kaia-primary font-medium' : 'text-gray-600 dark:text-gray-400'
                      }`}>
                        {mode.charAt(0).toUpperCase() + mode.slice(1)}
                      </span>
                    </div>
                  </button>
                ))}
              </div>
            </div>
            
            {/* Language Section */}
            <div className="p-4">
              <h3 className="text-sm font-medium text-gray-500 dark:text-gray-400 mb-3">
                {t('settings.language', 'Language')}
              </h3>
              
              <div className="space-y-2">
                {[
                  { code: 'en', label: 'English', flag: '🇺🇸' },
                  { code: 'ko', label: '한국어', flag: '🇰🇷' },
                  { code: 'ja', label: '日本語', flag: '🇯🇵' }
                ].map((lang) => (
                  <button
                    key={lang.code}
                    onClick={() => changeLanguage(lang.code as 'en' | 'ko' | 'ja')}
                    className={`w-full flex items-center justify-between p-3 rounded-lg border transition-all ${
                      currentLanguage === lang.code
                        ? 'border-kaia-primary bg-kaia-primary/10 dark:bg-kaia-primary/20'
                        : 'border-gray-200 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-800'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <span className="text-xl">{lang.flag}</span>
                      <span className={`${
                        currentLanguage === lang.code 
                          ? 'text-kaia-primary font-medium' 
                          : 'text-gray-700 dark:text-gray-300'
                      }`}>
                        {lang.label}
                      </span>
                    </div>
                    {currentLanguage === lang.code && (
                      <svg className="w-5 h-5 text-kaia-primary" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                      </svg>
                    )}
                  </button>
                ))}
              </div>
            </div>
          </div>
          
          {/* Footer */}
          <div className="p-4 border-t dark:border-gray-800">
            <p className="text-xs text-center text-gray-500 dark:text-gray-400">
              ChinguStake v1.0.0
            </p>
          </div>
        </div>
      </div>
    </>
  );
};