import React from 'react';
import { useTranslation } from 'react-i18next';
import { useWallet } from '@/contexts/WalletContext';
import { Button } from './Button';

interface WalletButtonProps {
  size?: 'sm' | 'md' | 'lg';
  variant?: 'primary' | 'secondary' | 'korean' | 'japanese' | 'outline';
  className?: string;
  showBalance?: boolean;
  showAddress?: boolean;
}

export const WalletButton: React.FC<WalletButtonProps> = ({
  size = 'md',
  variant = 'primary',
  className = '',
  showBalance = false,
  showAddress = false,
}) => {
  const { t } = useTranslation();
  const { 
    address,
    isConnected,
    isConnecting,
    walletType,
    usdtBalance,
    kaiaBalance,
    connect,
    disconnect
  } = useWallet();

  const formatAddress = (address: string) => {
    return `${address.slice(0, 6)}...${address.slice(-4)}`;
  };

  const formatBalance = (bal: string) => {
    return parseFloat(bal).toFixed(4);
  };

  // Check if wallet is available (LINE or browser)
  const isWalletAvailable = walletType !== 'None';

  if (!isConnected) {
    return (
      <div className={className}>
        <Button
          onClick={connect}
          disabled={isConnecting || !isWalletAvailable}
          size={size}
          variant={variant}
        >
          <div className="flex items-center gap-2">
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z" />
            </svg>
            {isConnecting ? t('wallet.connecting', 'Connecting...') : 
             walletType === 'LINE' ? t('wallet.connectLineWallet', 'Connect LINE Wallet') :
             walletType === 'Browser' ? t('wallet.connectBrowserWallet', 'Connect Browser Wallet') :
             t('wallet.connect', 'Connect Wallet')}
          </div>
        </Button>
      </div>
    );
  }

  return (
    <div className={`flex items-center gap-2 ${className}`}>
      {/* Wallet Info Display */}
      <div className="flex items-center gap-2 px-3 py-2 bg-green-100 dark:bg-green-900/30 rounded-lg">
        <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
        <div className="text-sm">
          {showAddress && address && (
            <div className="font-mono text-green-700 dark:text-green-400">
              {formatAddress(address)}
            </div>
          )}
          {showBalance && (
            <div className="space-y-1">
              <div className="font-semibold text-green-700 dark:text-green-400">
                {parseFloat(usdtBalance).toFixed(2)} USDT
              </div>
              {walletType === 'Browser' && (
                <div className="text-xs text-green-600 dark:text-green-500">
                  {formatBalance(kaiaBalance)} KAIA
                </div>
              )}
            </div>
          )}
          {!showAddress && !showBalance && (
            <div className="font-medium text-green-700 dark:text-green-400 flex items-center gap-1">
              {t('wallet.connected', 'Connected')}
              {walletType === 'LINE' && (
                <span className="text-xs bg-green-200 dark:bg-green-800 px-1 rounded">LINE</span>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Disconnect Button */}
      <Button
        onClick={disconnect}
        size="sm"
        variant="outline"
        className="text-red-600 border-red-600 hover:bg-red-50 dark:hover:bg-red-900/20"
      >
        {t('wallet.disconnect', 'Disconnect')}
      </Button>
    </div>
  );
};