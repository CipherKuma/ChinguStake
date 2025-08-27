import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';

export interface Achievement {
  id: string;
  title: string;
  description: string;
  icon: string;
  progress: number;
  maxProgress: number;
  completed: boolean;
  reward: number;
  nftReward?: string;
  rarity: 'common' | 'rare' | 'epic' | 'legendary';
  unlockedAt?: Date;
}

interface AchievementsProps {
  isOpen: boolean;
  onClose: () => void;
  achievements: Achievement[];
  onShare: (achievement: Achievement) => void;
}

const mockAchievements: Achievement[] = [
  {
    id: '1',
    title: 'First Stake',
    description: 'Stake KAIA for the first time',
    icon: '🌱',
    progress: 1,
    maxProgress: 1,
    completed: true,
    reward: 50,
    rarity: 'common',
    unlockedAt: new Date('2025-01-15')
  },
  {
    id: '2',
    title: 'Social Butterfly',
    description: 'Join 5 different staking circles',
    icon: '🦋',
    progress: 3,
    maxProgress: 5,
    completed: false,
    reward: 200,
    rarity: 'rare'
  },
  {
    id: '3',
    title: 'Diamond Hands',
    description: 'Stake for 30 consecutive days',
    icon: '💎',
    progress: 12,
    maxProgress: 30,
    completed: false,
    reward: 500,
    nftReward: 'Diamond Hands NFT',
    rarity: 'epic'
  },
  {
    id: '4',
    title: 'Whale Status',
    description: 'Stake over 10,000 KAIA',
    icon: '🐋',
    progress: 5000,
    maxProgress: 10000,
    completed: false,
    reward: 1000,
    nftReward: 'Whale NFT',
    rarity: 'legendary'
  },
  {
    id: '5',
    title: 'Community Leader',
    description: 'Create a circle with 10+ members',
    icon: '👑',
    progress: 7,
    maxProgress: 10,
    completed: false,
    reward: 300,
    rarity: 'rare'
  },
  {
    id: '6',
    title: 'Referral Master',
    description: 'Invite 20 friends to ChinguStake',
    icon: '🎯',
    progress: 8,
    maxProgress: 20,
    completed: false,
    reward: 750,
    nftReward: 'Ambassador NFT',
    rarity: 'epic'
  },
  {
    id: '7',
    title: 'Early Bird',
    description: 'Join during launch month',
    icon: '🐦',
    progress: 1,
    maxProgress: 1,
    completed: true,
    reward: 100,
    nftReward: 'OG Member NFT',
    rarity: 'rare',
    unlockedAt: new Date('2025-01-10')
  },
  {
    id: '8',
    title: 'Streak Master',
    description: 'Maintain 7-day login streak',
    icon: '🔥',
    progress: 7,
    maxProgress: 7,
    completed: true,
    reward: 150,
    rarity: 'common',
    unlockedAt: new Date('2025-01-20')
  }
];

export const Achievements: React.FC<AchievementsProps> = ({ 
  isOpen, 
  onClose,
  achievements = mockAchievements,
  onShare
}) => {
  const { t } = useTranslation();
  const [selectedTab, setSelectedTab] = useState<'all' | 'completed' | 'nft'>('all');
  
  if (!isOpen) return null;
  
  const getRarityColor = (rarity: Achievement['rarity']) => {
    switch (rarity) {
      case 'common': return 'border-gray-400 bg-gray-50 dark:bg-gray-800';
      case 'rare': return 'border-blue-400 bg-blue-50 dark:bg-blue-900/30';
      case 'epic': return 'border-purple-400 bg-purple-50 dark:bg-purple-900/30';
      case 'legendary': return 'border-yellow-400 bg-gradient-to-br from-yellow-50 to-orange-50 dark:from-yellow-900/30 dark:to-orange-900/30';
      default: return 'border-gray-400 bg-gray-50';
    }
  };
  
  const getRarityLabel = (rarity: Achievement['rarity']) => {
    const colors = {
      common: 'text-gray-600',
      rare: 'text-blue-600',
      epic: 'text-purple-600',
      legendary: 'text-yellow-600'
    };
    
    return (
      <span className={`text-xs font-bold uppercase ${colors[rarity]}`}>
        {rarity}
      </span>
    );
  };
  
  const filteredAchievements = achievements.filter(a => {
    if (selectedTab === 'completed') return a.completed;
    if (selectedTab === 'nft') return a.nftReward;
    return true;
  });
  
  const totalRewardsEarned = achievements
    .filter(a => a.completed)
    .reduce((sum, a) => sum + a.reward, 0);
  
  const completionRate = Math.round(
    (achievements.filter(a => a.completed).length / achievements.length) * 100
  );
  
  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4 z-40">
      <div className="bg-white dark:bg-gray-900 rounded-2xl w-full max-w-4xl max-h-[90vh] overflow-hidden">
        {/* Header */}
        <div className="bg-gradient-to-r from-purple-600 to-pink-600 p-6 text-white">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-2xl font-bold flex items-center gap-2">
              🏆 {t('achievements.title', 'Achievements')}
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
          
          {/* Stats */}
          <div className="grid grid-cols-3 gap-4">
            <div className="text-center">
              <p className="text-3xl font-bold">{completionRate}%</p>
              <p className="text-sm opacity-90">{t('achievements.completed', 'Completed')}</p>
            </div>
            <div className="text-center">
              <p className="text-3xl font-bold">{totalRewardsEarned}</p>
              <p className="text-sm opacity-90">{t('achievements.kaiaEarned', 'KAIA Earned')}</p>
            </div>
            <div className="text-center">
              <p className="text-3xl font-bold">
                {achievements.filter(a => a.completed && a.nftReward).length}
              </p>
              <p className="text-sm opacity-90">{t('achievements.nftsUnlocked', 'NFTs Unlocked')}</p>
            </div>
          </div>
        </div>
        
        {/* Tabs */}
        <div className="flex border-b dark:border-gray-800">
          {[
            { key: 'all', label: t('achievements.all', 'All'), count: achievements.length },
            { key: 'completed', label: t('achievements.completed', 'Completed'), count: achievements.filter(a => a.completed).length },
            { key: 'nft', label: t('achievements.nftRewards', 'NFT Rewards'), count: achievements.filter(a => a.nftReward).length }
          ].map(tab => (
            <button
              key={tab.key}
              onClick={() => setSelectedTab(tab.key as 'all' | 'completed' | 'nft')}
              className={`flex-1 px-4 py-3 text-sm font-medium transition-colors ${
                selectedTab === tab.key
                  ? 'text-purple-600 border-b-2 border-purple-600'
                  : 'text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-200'
              }`}
            >
              {tab.label} ({tab.count})
            </button>
          ))}
        </div>
        
        {/* Achievements Grid */}
        <div className="p-6 overflow-y-auto max-h-[50vh]">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {filteredAchievements.map(achievement => (
              <div
                key={achievement.id}
                className={`relative border-2 rounded-xl p-4 transition-all hover:shadow-lg ${
                  getRarityColor(achievement.rarity)
                } ${achievement.completed ? 'opacity-100' : 'opacity-75'}`}
              >
                {/* Rarity Badge */}
                <div className="absolute top-2 right-2">
                  {getRarityLabel(achievement.rarity)}
                </div>
                
                <div className="flex gap-4">
                  {/* Icon */}
                  <div className="text-4xl flex-shrink-0">
                    {achievement.icon}
                  </div>
                  
                  {/* Content */}
                  <div className="flex-1">
                    <h3 className="font-bold text-gray-900 dark:text-white">
                      {achievement.title}
                    </h3>
                    <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
                      {achievement.description}
                    </p>
                    
                    {/* Progress Bar */}
                    {!achievement.completed && (
                      <div className="mt-3">
                        <div className="flex justify-between text-xs text-gray-600 dark:text-gray-400 mb-1">
                          <span>Progress</span>
                          <span>{achievement.progress}/{achievement.maxProgress}</span>
                        </div>
                        <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
                          <div
                            className="bg-gradient-to-r from-purple-500 to-pink-500 h-2 rounded-full transition-all"
                            style={{ width: `${(achievement.progress / achievement.maxProgress) * 100}%` }}
                          />
                        </div>
                      </div>
                    )}
                    
                    {/* Rewards */}
                    <div className="mt-3 flex items-center gap-4">
                      <div className="flex items-center gap-1">
                        <span className="text-sm text-gray-600 dark:text-gray-400">Reward:</span>
                        <span className="font-bold text-kaia-primary">{achievement.reward} KAIA</span>
                      </div>
                      {achievement.nftReward && (
                        <div className="flex items-center gap-1">
                          <span className="text-xs bg-purple-600 text-white px-2 py-1 rounded-full">
                            {achievement.nftReward}
                          </span>
                        </div>
                      )}
                    </div>
                    
                    {/* Completed Status */}
                    {achievement.completed && (
                      <div className="mt-3 flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <svg className="w-5 h-5 text-green-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                          </svg>
                          <span className="text-sm text-green-600 dark:text-green-400">
                            {achievement.unlockedAt?.toLocaleDateString()}
                          </span>
                        </div>
                        <button
                          onClick={() => onShare(achievement)}
                          className="text-sm text-purple-600 hover:text-purple-700 font-medium"
                        >
                          Share
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
        
        {/* Footer */}
        <div className="p-6 border-t dark:border-gray-800 bg-gray-50 dark:bg-gray-800/50">
          <div className="flex justify-between items-center">
            <p className="text-sm text-gray-600 dark:text-gray-400">
              {t('achievements.keepGoing', 'Keep staking to unlock more achievements and exclusive NFTs!')}
            </p>
            <button
              onClick={onClose}
              className="px-6 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors"
            >
              {t('common.close', 'Close')}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};