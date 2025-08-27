import React, { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { useWallet } from '@/contexts/WalletContext';
import { Button } from '@/components/UI/Button';
import type { Circle } from '@/types';

interface StakeModalProps {
  isOpen: boolean;
  onClose: () => void;
  circle: Circle;
  onStakeSuccess: (txHash: string, amount: number) => void;
}

export const StakeModal: React.FC<StakeModalProps> = ({
  isOpen,
  onClose,
  circle,
  onStakeSuccess,
}) => {
  const { t } = useTranslation();
  const { 
    address, 
    isConnected, 
    usdtBalance,
    kaiaBalance,
    walletType,
    connect, 
    stakeInCircle,
    checkUSDTAllowance
  } = useWallet();
  const [amount, setAmount] = useState('');
  const [isStaking, setIsStaking] = useState(false);
  const [needsApproval, setNeedsApproval] = useState(false);
  const [error, setError] = useState<string>('');

  // Parse balances
  const usdtBalanceNum = parseFloat(usdtBalance) || 0;
  const kaiaBalanceNum = parseFloat(kaiaBalance) || 0;
  const numericAmount = parseFloat(amount) || 0;

  // Check if user has enough KAIA for gas (only for browser wallets)
  const hasGasForTransaction = walletType === 'LINE' || kaiaBalanceNum >= 0.001;

  // Check USDT allowance when amount changes
  useEffect(() => {
    const checkAllowance = async () => {
      if (!address || !amount || numericAmount <= 0) {
        setNeedsApproval(false);
        return;
      }

      try {
        const allowance = await checkUSDTAllowance();
        const allowanceNum = parseFloat(allowance);
        setNeedsApproval(allowanceNum < numericAmount);
      } catch (err) {
        console.error('Failed to check allowance:', err);
      }
    };

    const debounceTimer = setTimeout(checkAllowance, 500);
    return () => clearTimeout(debounceTimer);
  }, [amount, address, checkUSDTAllowance, numericAmount]);

  const handleStake = async () => {
    if (!isConnected) {
      await connect();
      return;
    }

    if (!amount || numericAmount <= 0) {
      setError('Please enter a valid amount');
      return;
    }

    if (numericAmount < circle.minStakeAmount) {
      setError(`Minimum stake amount is ${circle.minStakeAmount} USDT`);
      return;
    }

    if (numericAmount > usdtBalanceNum) {
      setError('Insufficient USDT balance');
      return;
    }

    if (!hasGasForTransaction) {
      setError('Insufficient KAIA balance for gas fees');
      return;
    }

    setIsStaking(true);
    setError('');

    try {
      // Convert circle ID to number for smart contract interaction
      const circleIdNum = parseInt(circle.id, 10) || 1;
      
      const result = await stakeInCircle(circleIdNum, amount);
      
      if (result.success) {
        onStakeSuccess(result.hash, numericAmount);
        onClose();
        setAmount('');
      } else {
        setError(result.error || 'Staking failed. Please try again.');
      }
    } catch (err: any) {
      console.error('Staking failed:', err);
      if (err.message && err.message.includes('rejected')) {
        setError('Transaction was cancelled by user');
      } else {
        setError(err.message || 'Staking failed. Please try again.');
      }
    } finally {
      setIsStaking(false);
    }
  };

  const handleMaxClick = () => {
    setAmount(usdtBalanceNum.toFixed(2));
  };

  if (!isOpen) return null;

  return (
    <>
      {/* Backdrop */}
      <div 
        className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 transition-opacity"
        onClick={onClose}
      />
      
      {/* Modal */}
      <div className="fixed left-1/2 top-1/2 transform -translate-x-1/2 -translate-y-1/2 z-50 w-full max-w-md mx-4">
        <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-xl">
          {/* Header */}
          <div className="p-6 border-b dark:border-gray-700">
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-bold text-gray-900 dark:text-white">
                Stake USDT
              </h2>
              <button
                onClick={onClose}
                className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors"
              >
                <svg className="w-5 h-5 text-gray-500 dark:text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
          </div>

          {/* Content */}
          <div className="p-6 space-y-6">
            {/* Circle Info */}
            <div className="bg-gradient-to-r from-green-500/10 to-blue-500/10 rounded-xl p-4">
              <h3 className="font-semibold text-gray-900 dark:text-white mb-1">
                {circle.name}
              </h3>
              <p className="text-sm text-gray-600 dark:text-gray-400">
                Min. stake: {circle.minStakeAmount} USDT
              </p>
            </div>

            {/* Wallet Type Indicator */}
            {isConnected && (
              <div className="flex items-center justify-between text-sm">
                <span className="text-gray-600 dark:text-gray-400">Connected with:</span>
                <span className="flex items-center gap-2">
                  {walletType === 'LINE' && (
                    <>
                      <span className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></span>
                      <span className="font-medium text-green-600 dark:text-green-400">LINE Wallet</span>
                    </>
                  )}
                  {walletType === 'Browser' && (
                    <>
                      <span className="w-2 h-2 bg-blue-500 rounded-full animate-pulse"></span>
                      <span className="font-medium text-blue-600 dark:text-blue-400">{t('wallet.browserWallet', 'Browser Wallet')}</span>
                    </>
                  )}
                </span>
              </div>
            )}

            {/* Wallet Status */}
            {!isConnected ? (
              <div className="bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-800 rounded-lg p-4">
                <div className="flex items-center gap-3">
                  <svg className="w-5 h-5 text-yellow-600 dark:text-yellow-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.732 16.5c-.77.833.192 2.5 1.732 2.5z" />
                  </svg>
                  <p className="text-sm font-medium text-yellow-800 dark:text-yellow-200">
                    Connect your wallet to stake
                  </p>
                </div>
              </div>
            ) : (
              <div className="space-y-4">
                {/* Balance Display */}
                <div className="space-y-2">
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-gray-600 dark:text-gray-400">USDT Balance:</span>
                    <span className="font-semibold text-gray-900 dark:text-white">
                      {usdtBalanceNum.toFixed(2)} USDT
                    </span>
                  </div>
                  {walletType === 'Browser' && (
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-gray-600 dark:text-gray-400">KAIA (for gas):</span>
                      <span className={`font-semibold ${hasGasForTransaction ? 'text-gray-900 dark:text-white' : 'text-red-600 dark:text-red-400'}`}>
                        {kaiaBalanceNum.toFixed(4)} KAIA
                      </span>
                    </div>
                  )}
                </div>

                {/* Amount Input */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Amount to Stake (USDT)
                  </label>
                  <div className="relative">
                    <input
                      type="number"
                      value={amount}
                      onChange={(e) => setAmount(e.target.value)}
                      placeholder="0.00"
                      className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-green-500 focus:border-transparent"
                      min="0"
                      step="0.01"
                    />
                    <button
                      onClick={handleMaxClick}
                      className="absolute right-3 top-1/2 transform -translate-y-1/2 text-sm text-green-600 hover:text-green-700 dark:text-green-400 dark:hover:text-green-300 font-medium"
                    >
                      MAX
                    </button>
                  </div>
                </div>

                {/* Transaction Details */}
                {amount && numericAmount > 0 && (
                  <div className="bg-gray-50 dark:bg-gray-700 rounded-lg p-3 space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span className="text-gray-600 dark:text-gray-400">You'll stake:</span>
                      <span className="font-semibold text-gray-900 dark:text-white">{numericAmount.toFixed(2)} USDT</span>
                    </div>
                    {needsApproval && (
                      <div className="flex justify-between">
                        <span className="text-gray-600 dark:text-gray-400">Approval needed:</span>
                        <span className="text-yellow-600 dark:text-yellow-400">{t('staking.yes', 'Yes')}</span>
                      </div>
                    )}
                    {walletType === 'LINE' && (
                      <div className="flex justify-between">
                        <span className="text-gray-600 dark:text-gray-400">Gas fees:</span>
                        <span className="text-green-600 dark:text-green-400">Free (LINE pays)</span>
                      </div>
                    )}
                  </div>
                )}

                {/* Error Message */}
                {error && (
                  <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg p-3">
                    <p className="text-sm text-red-800 dark:text-red-200">{error}</p>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Footer */}
          <div className="p-6 border-t dark:border-gray-700">
            <div className="flex gap-3">
              <Button
                onClick={onClose}
                variant="outline"
                className="flex-1"
              >
                {t('common.cancel', 'Cancel')}
              </Button>
              <Button
                onClick={handleStake}
                disabled={isStaking || (!isConnected && !isStaking)}
                className="flex-1"
              >
                {isStaking ? t('staking.processing', 'Processing...') : 
                 !isConnected ? t('wallet.connect', 'Connect Wallet') : 
                 needsApproval ? t('staking.approveAndStake', 'Approve & Stake') :
                 t('staking.stakeUSdt', 'Stake USDT')}
              </Button>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};