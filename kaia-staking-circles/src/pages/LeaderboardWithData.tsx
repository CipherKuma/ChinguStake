import React, { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { useLanguageDetection } from '@hooks/useLanguageDetection';
import { formatNumber } from '@utils/culturalFormatter';
import { GamificationService } from '@services/gamificationService';
import { useApp } from '@contexts/AppContext';

type LeaderboardType = 'amount' | 'hours' | 'contacts';

interface LeaderboardEntry {
  rank: number;
  userId: string;
  displayName: string;
  avatar?: string;
  value: number;
  change?: 'up' | 'down' | 'same';
  isContact?: boolean;
}

export const LeaderboardWithData: React.FC = () => {
  const { t } = useTranslation();
  const { currentLanguage } = useLanguageDetection();
  const { user } = useApp();
  const [activeTab, setActiveTab] = useState<LeaderboardType>('amount');
  const [leaderboardData, setLeaderboardData] = useState<Record<LeaderboardType, LeaderboardEntry[]>>({
    amount: [],
    hours: [],
    contacts: [],
  });
  const [isLoading, setIsLoading] = useState(false);
  
  useEffect(() => {
    loadLeaderboardData();
  }, [activeTab, user]);
  
  const loadLeaderboardData = async () => {
    setIsLoading(true);
    try {
      if (activeTab === 'amount') {
        const data = await GamificationService.getLeaderboard('amount', 20);
        const entries = data.map((item: any, index: number) => ({
          rank: item.rank,
          userId: item.user_id,
          displayName: item.display_name,
          avatar: item.picture_url,
          value: item.total_amount,
          change: 'same' as const,
        }));
        setLeaderboardData(prev => ({ ...prev, amount: entries }));
      } else if (activeTab === 'hours') {
        const data = await GamificationService.getLeaderboard('hours', 20);
        const entries = data.map((item: any, index: number) => ({
          rank: item.rank,
          userId: item.user_id,
          displayName: item.display_name,
          avatar: item.picture_url,
          value: item.kaia_hours,
          change: 'same' as const,
        }));
        setLeaderboardData(prev => ({ ...prev, hours: entries }));
      } else if (activeTab === 'contacts' && user) {
        const data = await GamificationService.getContactsLeaderboard(user.id);
        const entries = data.map((item: any) => ({
          rank: item.rank,
          userId: item.userId,
          displayName: item.displayName,
          avatar: item.pictureUrl,
          value: item.totalStaked,
          isContact: item.isContact,
          change: 'same' as const,
        }));
        setLeaderboardData(prev => ({ ...prev, contacts: entries }));
      }
    } catch (error) {
      console.error('Error loading leaderboard:', error);
    } finally {
      setIsLoading(false);
    }
  };
  
  const formatValue = (value: number, type: LeaderboardType) => {
    if (type === 'hours') {
      // Format as KAIA-hours (e.g., 2.16M)
      if (value >= 1000000) {
        return `${(value / 1000000).toFixed(2)}M`;
      } else if (value >= 1000) {
        return `${(value / 1000).toFixed(1)}K`;
      }
      return value.toString();
    }
    return formatNumber(value, currentLanguage);
  };
  
  const getRankBadge = (rank: number) => {
    switch (rank) {
      case 1:
        return '🥇';
      case 2:
        return '🥈';
      case 3:
        return '🥉';
      default:
        return `#${rank}`;
    }
  };
  
  const getChangeIcon = (change?: 'up' | 'down' | 'same') => {
    switch (change) {
      case 'up':
        return <span className="text-green-500">↑</span>;
      case 'down':
        return <span className="text-red-500">↓</span>;
      default:
        return <span className="text-gray-400">–</span>;
    }
  };
  
  const getAvatarDisplay = (entry: LeaderboardEntry) => {
    if (entry.avatar && entry.avatar.startsWith('http')) {
      return (
        <img 
          src={entry.avatar} 
          alt={entry.displayName}
          className="w-10 h-10 rounded-full"
        />
      );
    }
    // Default emoji avatar if no picture
    return <span className="text-2xl">👤</span>;
  };
  
  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      {/* Header Section */}
      <div className="bg-gradient-to-br from-kaia-primary to-kaia-secondary text-white p-6">
        <h1 className="text-2xl font-bold mb-2">
          {t('leaderboard.title', 'Leaderboard')}
        </h1>
        <p className="text-white/80">
          {t('leaderboard.subtitle', 'Top stakers in the ChinguStake community')}
        </p>
      </div>
      
      {/* Tab Navigation */}
      <div className="bg-white dark:bg-gray-800 shadow-sm sticky top-16 z-20">
        <div className="flex">
          {[
            { key: 'amount', label: t('leaderboard.byAmount', 'KAIA Staked'), icon: '💰' },
            { key: 'hours', label: t('leaderboard.byHours', 'KAIA-Hours'), icon: '⏰' },
            { key: 'contacts', label: t('leaderboard.contacts', 'My Contacts'), icon: '👥' }
          ].map((tab) => (
            <button
              key={tab.key}
              onClick={() => setActiveTab(tab.key as LeaderboardType)}
              disabled={tab.key === 'contacts' && !user}
              className={`flex-1 px-4 py-4 text-sm font-medium transition-colors border-b-2 ${
                activeTab === tab.key
                  ? 'text-kaia-primary border-kaia-primary bg-kaia-primary/5'
                  : 'text-gray-600 dark:text-gray-400 border-transparent hover:text-gray-900 dark:hover:text-gray-200'
              } ${tab.key === 'contacts' && !user ? 'opacity-50 cursor-not-allowed' : ''}`}
            >
              <span className="mr-2">{tab.icon}</span>
              {tab.label}
            </button>
          ))}
        </div>
      </div>
      
      {/* Leaderboard Content */}
      <div className="p-4">
        {/* Info Card */}
        <div className="mb-4 p-4 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
          <p className="text-sm text-blue-800 dark:text-blue-300">
            {activeTab === 'amount' && t('leaderboard.amountInfo', 'Rankings based on total KAIA staked across all circles')}
            {activeTab === 'hours' && t('leaderboard.hoursInfo', 'KAIA-Hours = Amount staked × Hours locked. Rewards long-term stakers!')}
            {activeTab === 'contacts' && t('leaderboard.contactsInfo', 'See how you rank among your circle members')}
          </p>
        </div>
        
        {/* Loading State */}
        {isLoading && (
          <div className="flex justify-center items-center py-12">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-kaia-primary"></div>
          </div>
        )}
        
        {/* Leaderboard List */}
        {!isLoading && (
          <div className="space-y-2">
            {leaderboardData[activeTab].length === 0 ? (
              <div className="text-center py-12">
                <p className="text-gray-500 dark:text-gray-400">
                  {activeTab === 'contacts' && !user
                    ? t('leaderboard.loginRequired', 'Please log in to see your contacts leaderboard')
                    : t('leaderboard.noData', 'No leaderboard data available yet')}
                </p>
              </div>
            ) : (
              leaderboardData[activeTab].map((entry, index) => (
                <div
                  key={entry.userId}
                  className={`flex items-center justify-between p-4 bg-white dark:bg-gray-800 rounded-lg shadow-sm transition-all hover:shadow-md ${
                    user && entry.userId === user.id ? 'ring-2 ring-kaia-primary ring-opacity-50' : ''
                  }`}
                  style={{
                    animationDelay: `${index * 50}ms`,
                  }}
                >
                  <div className="flex items-center gap-4">
                    {/* Rank */}
                    <div className="text-2xl font-bold min-w-[3rem] text-center">
                      {getRankBadge(entry.rank)}
                    </div>
                    
                    {/* User Info */}
                    <div className="flex items-center gap-3">
                      {getAvatarDisplay(entry)}
                      <div>
                        <p className={`font-medium ${
                          user && entry.userId === user.id
                            ? 'text-kaia-primary' 
                            : 'text-gray-900 dark:text-white'
                        }`}>
                          {entry.displayName}
                          {user && entry.userId === user.id && (
                            <span className="ml-2 text-xs bg-kaia-primary/10 text-kaia-primary px-2 py-1 rounded-full">
                              You
                            </span>
                          )}
                          {entry.isContact && (
                            <span className="ml-2 text-xs bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400 px-2 py-1 rounded-full">
                              Contact
                            </span>
                          )}
                        </p>
                        {activeTab === 'hours' && (
                          <p className="text-xs text-gray-500 dark:text-gray-400">
                            {t('leaderboard.stakingTime', 'Long-term staker')}
                          </p>
                        )}
                      </div>
                    </div>
                  </div>
                  
                  {/* Value and Change */}
                  <div className="flex items-center gap-3">
                    <div className="text-right">
                      <p className="font-bold text-gray-900 dark:text-white">
                        {formatValue(entry.value, activeTab)}
                        {activeTab === 'hours' ? ' KAIA·h' : ' KAIA'}
                      </p>
                      {activeTab === 'contacts' && entry.rank <= 3 && (
                        <p className="text-xs text-gray-500 dark:text-gray-400">
                          On podium!
                        </p>
                      )}
                    </div>
                    <div className="text-xl">
                      {getChangeIcon(entry.change)}
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        )}
        
        {/* Load More Button */}
        {!isLoading && leaderboardData[activeTab].length >= 20 && (
          <button className="w-full mt-4 py-3 text-center text-kaia-primary font-medium hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg transition-colors">
            {t('common.loadMore', 'Load More')}
          </button>
        )}
      </div>
    </div>
  );
};