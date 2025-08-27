import React, { useState, useEffect, useCallback } from 'react';
import { useTranslation } from 'react-i18next';
import { formatNumber } from '@utils/culturalFormatter';
import { useLanguageDetection } from '@hooks/useLanguageDetection';

interface DailyReward {
  day: number;
  reward: number;
  claimed: boolean;
  bonus?: string;
  nft?: string;
}

interface DailyRewardsProps {
  isOpen: boolean;
  onClose: () => void;
  currentStreak: number;
  onClaim: (day: number) => void;
}

export const DailyRewards: React.FC<DailyRewardsProps> = ({ 
  isOpen, 
  onClose, 
  currentStreak,
  onClaim 
}) => {
  const { t } = useTranslation();
  const { currentLanguage } = useLanguageDetection();
  const [rewards, setRewards] = useState<DailyReward[]>([]);
  const [canClaimToday, setCanClaimToday] = useState(false);
  
  useEffect(() => {
    // Generate 30 days of rewards
    const mockRewards: DailyReward[] = [];
    for (let i = 1; i <= 30; i++) {
      let reward = 10 * i; // Base reward increases each day
      let bonus: string | undefined;
      let nft: string | undefined;
      
      // Special rewards on certain days
      if (i === 7) {
        reward = 500;
        bonus = '🎁 Week Bonus!';
      } else if (i === 14) {
        reward = 1000;
        bonus = '💎 2 Week Milestone!';
        nft = 'Silver Staker NFT';
      } else if (i === 21) {
        reward = 1500;
        bonus = '🏆 3 Week Champion!';
      } else if (i === 30) {
        reward = 3000;
        bonus = '👑 Monthly Master!';
        nft = 'Gold Staker NFT';
      }
      
      mockRewards.push({
        day: i,
        reward,
        claimed: i <= currentStreak,
        bonus,
        nft
      });
    }
    
    setRewards(mockRewards);
    
    // Check if user can claim today
    const lastClaimTime = localStorage.getItem('lastClaimTime');
    if (lastClaimTime) {
      const lastClaim = new Date(lastClaimTime);
      const now = new Date();
      const hoursSinceLastClaim = (now.getTime() - lastClaim.getTime()) / (1000 * 60 * 60);
      setCanClaimToday(hoursSinceLastClaim >= 24);
    } else {
      setCanClaimToday(true);
    }
  }, [currentStreak]);
  
  const handleClaim = (day: number) => {
    onClaim(day);
    localStorage.setItem('lastClaimTime', new Date().toISOString());
    setCanClaimToday(false);
    
    // Update rewards
    setRewards(prev => prev.map(r => 
      r.day === day ? { ...r, claimed: true } : r
    ));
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
  
  if (!isOpen) return null;
  
  const nextRewardDay = currentStreak + 1;
  const totalClaimedRewards = rewards
    .filter(r => r.claimed)
    .reduce((sum, r) => sum + r.reward, 0);
  
  return (
    <div 
      className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4 z-40"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      data-testid="daily-rewards-backdrop">
      <div className="bg-white dark:bg-gray-900 rounded-2xl w-full max-w-2xl max-h-[90vh] overflow-hidden">
        {/* Header with streak info */}
        <div className="bg-gradient-to-r from-kaia-primary to-kaia-secondary p-6 text-white">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-2xl font-bold">
              {t('rewards.daily', 'Daily Rewards')}
            </h2>
            <button
              onClick={onClose}
              className="p-2 hover:bg-white/20 rounded-lg transition-colors"
            >
              <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>
          
          <div className="grid grid-cols-3 gap-4">
            <div className="text-center">
              <p className="text-4xl font-bold">🔥 {currentStreak}</p>
              <p className="text-sm opacity-90">{t('rewards.currentStreak', 'Current Streak')}</p>
            </div>
            <div className="text-center">
              <p className="text-2xl font-bold">{formatNumber(totalClaimedRewards, currentLanguage)}</p>
              <p className="text-sm opacity-90">{t('rewards.totalEarned', 'Total Earned')}</p>
            </div>
            <div className="text-center">
              <p className="text-2xl font-bold">
                {canClaimToday ? '✅' : '⏰'}
              </p>
              <p className="text-sm opacity-90">
                {canClaimToday ? t('rewards.claimReady', 'Ready!') : t('rewards.tomorrow', 'Tomorrow')}
              </p>
            </div>
          </div>
        </div>
        
        {/* Calendar Grid */}
        <div className="p-6 overflow-y-auto max-h-[50vh]">
          <div className="grid grid-cols-6 gap-3">
            {rewards.map((reward) => {
              const isToday = reward.day === nextRewardDay;
              const canClaim = isToday && canClaimToday;
              
              return (
                <div
                  key={reward.day}
                  className={`relative aspect-square rounded-lg p-3 flex flex-col items-center justify-center transition-all ${
                    reward.claimed
                      ? 'bg-green-100 dark:bg-green-900/30 border-2 border-green-500'
                      : canClaim
                      ? 'bg-kaia-light dark:bg-kaia-dark/30 border-2 border-kaia-primary animate-pulse cursor-pointer hover:scale-105'
                      : 'bg-gray-100 dark:bg-gray-800 border border-gray-300 dark:border-gray-700'
                  }`}
                  onClick={() => canClaim && handleClaim(reward.day)}
                >
                  {/* Day number */}
                  <div className="text-xs font-medium text-gray-600 dark:text-gray-400 mb-1">
                    Day {reward.day}
                  </div>
                  
                  {/* Reward amount */}
                  <div className={`text-lg font-bold ${
                    reward.claimed ? 'text-green-600 dark:text-green-400' : 'text-gray-900 dark:text-white'
                  }`}>
                    {reward.reward}
                  </div>
                  
                  {/* Special bonus indicator */}
                  {reward.bonus && (
                    <div className="absolute -top-2 -right-2 text-2xl animate-bounce">
                      {reward.day === 7 && '🎁'}
                      {reward.day === 14 && '💎'}
                      {reward.day === 21 && '🏆'}
                      {reward.day === 30 && '👑'}
                    </div>
                  )}
                  
                  {/* NFT indicator */}
                  {reward.nft && (
                    <div className="absolute -bottom-1 left-0 right-0 text-center">
                      <span className="text-xs bg-purple-600 text-white px-2 py-1 rounded-full">
                        NFT
                      </span>
                    </div>
                  )}
                  
                  {/* Claimed checkmark */}
                  {reward.claimed && (
                    <div className="absolute inset-0 flex items-center justify-center bg-green-500/20 rounded-lg">
                      <svg className="w-8 h-8 text-green-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                      </svg>
                    </div>
                  )}
                  
                  {/* Today indicator */}
                  {canClaim && (
                    <div className="absolute -top-3 left-1/2 transform -translate-x-1/2">
                      <span className="text-xs bg-kaia-primary text-white px-2 py-1 rounded-full animate-pulse">
                        {t('rewards.claimNow', 'CLAIM')}
                      </span>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
          
          {/* Bonus info */}
          <div className="mt-6 p-4 bg-gradient-to-r from-purple-50 to-pink-50 dark:from-purple-900/20 dark:to-pink-900/20 rounded-lg">
            <h3 className="font-bold text-gray-900 dark:text-white mb-2">
              {t('rewards.bonusRewards', '🎯 Milestone Rewards')}
            </h3>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span>Day 7: Weekly Bonus</span>
                <span className="font-bold text-kaia-primary">500 KAIA</span>
              </div>
              <div className="flex justify-between">
                <span>Day 14: Silver Staker NFT</span>
                <span className="font-bold text-purple-600">1000 KAIA + NFT</span>
              </div>
              <div className="flex justify-between">
                <span>Day 30: Gold Staker NFT</span>
                <span className="font-bold text-yellow-600">3000 KAIA + NFT</span>
              </div>
            </div>
          </div>
          
          {/* Streak multiplier info */}
          <div className="mt-4 p-4 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
            <p className="text-sm text-blue-800 dark:text-blue-300">
              💡 {t('rewards.streakTip', 'Keep your streak alive! Login daily to unlock bigger rewards and exclusive NFTs.')}
            </p>
          </div>
        </div>
        
        {/* Footer */}
        <div className="p-6 border-t dark:border-gray-800">
          <div className="flex justify-between items-center">
            <div>
              <p className="text-sm text-gray-600 dark:text-gray-400">
                {t('rewards.nextReward', 'Next reward in')}
              </p>
              <p className="text-lg font-bold text-gray-900 dark:text-white">
                {canClaimToday ? t('rewards.available', 'Available Now!') : '23:45:30'}
              </p>
            </div>
            <button
              onClick={onClose}
              className="px-6 py-2 bg-gray-200 dark:bg-gray-800 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-300 dark:hover:bg-gray-700 transition-colors"
            >
              {t('common.close', 'Close')}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};