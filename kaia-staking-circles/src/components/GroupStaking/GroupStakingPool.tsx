import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { formatNumber } from '@utils/culturalFormatter';
import { useLanguageDetection } from '@hooks/useLanguageDetection';
import { liffService } from '@/services/liffService';

export interface GroupPool {
  id: string;
  name: string;
  description: string;
  targetAmount: number;
  currentAmount: number;
  participants: Participant[];
  deadline: Date;
  minContribution: number;
  maxContribution: number;
  rewards: {
    apy: number;
    bonusMultiplier: number;
  };
  isPrivate: boolean;
  groupType: 'friends' | 'circle' | 'public';
  chatContext?: {
    type: 'group' | 'room';
    id: string;
  };
}

interface Participant {
  userId: string;
  name: string;
  avatar: string;
  contribution: number;
  joinedAt: Date;
  isLeader?: boolean;
}

interface GroupStakingPoolProps {
  pool: GroupPool;
  onContribute: (amount: number) => void;
  onInvite: () => void;
  onShare: () => void;
}

export const GroupStakingPool: React.FC<GroupStakingPoolProps> = ({
  pool,
  onContribute,
  onInvite,
  onShare
}) => {
  const { t } = useTranslation();
  const { currentLanguage } = useLanguageDetection();
  const [contributionAmount, setContributionAmount] = useState('');
  const [showParticipants, setShowParticipants] = useState(false);
  
  const progress = (pool.currentAmount / pool.targetAmount) * 100;
  const daysLeft = Math.ceil((pool.deadline.getTime() - Date.now()) / (1000 * 60 * 60 * 24));
  const topContributor = pool.participants.sort((a, b) => b.contribution - a.contribution)[0];
  
  const handleContribute = () => {
    const amount = parseFloat(contributionAmount);
    if (amount >= pool.minContribution && amount <= pool.maxContribution) {
      onContribute(amount);
      setContributionAmount('');
    }
  };
  
  const shareToLineGroup = async () => {
    if (!liffService.isInClient()) {
      alert('Please open this in LINE app to share');
      return;
    }
    
    const message = liffService.createStakingUpdateMessage(
      pool.name,
      pool.currentAmount,
      pool.rewards.apy
    );
    
    try {
      if (pool.chatContext) {
        // Send to current chat if in group/room context
        await liffService.sendMessages([message]);
      } else {
        // Let user choose where to share
        await liffService.shareTargetPicker([message], { isMultiple: true });
      }
    } catch (error) {
      console.error('Failed to share:', error);
    }
  };
  
  return (
    <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg overflow-hidden">
      {/* Header with gradient */}
      <div className="bg-gradient-to-r from-purple-600 via-pink-600 to-red-600 p-6 text-white">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="text-2xl font-bold">{pool.name}</h3>
            <p className="text-white/80 text-sm mt-1">{pool.description}</p>
          </div>
          <div className="text-right">
            <div className="flex items-center gap-2 text-sm bg-white/20 px-3 py-1 rounded-full">
              {pool.groupType === 'friends' && '👥 Friends Only'}
              {pool.groupType === 'circle' && '🎯 Circle Members'}
              {pool.groupType === 'public' && '🌍 Public'}
            </div>
          </div>
        </div>
        
        {/* Progress Bar */}
        <div className="mb-4">
          <div className="flex justify-between text-sm mb-2">
            <span>{formatNumber(pool.currentAmount, currentLanguage)} KAIA</span>
            <span>{formatNumber(pool.targetAmount, currentLanguage)} KAIA</span>
          </div>
          <div className="w-full bg-white/20 rounded-full h-3">
            <div
              className="bg-white h-3 rounded-full transition-all duration-500"
              style={{ width: `${Math.min(progress, 100)}%` }}
            />
          </div>
          <div className="flex justify-between text-xs mt-2">
            <span>{progress.toFixed(1)}% Complete</span>
            <span>{daysLeft} days left</span>
          </div>
        </div>
        
        {/* Stats */}
        <div className="grid grid-cols-3 gap-4 text-center">
          <div>
            <p className="text-2xl font-bold">{pool.participants.length}</p>
            <p className="text-xs text-white/80">{t('groupStaking.participants', 'Participants')}</p>
          </div>
          <div>
            <p className="text-2xl font-bold">{pool.rewards.apy}%</p>
            <p className="text-xs text-white/80">APY</p>
          </div>
          <div>
            <p className="text-2xl font-bold">{pool.rewards.bonusMultiplier}x</p>
            <p className="text-xs text-white/80">{t('groupStaking.groupBonus', 'Group Bonus')}</p>
          </div>
        </div>
      </div>
      
      {/* Participants Section */}
      <div className="p-6">
        <div className="flex items-center justify-between mb-4">
          <h4 className="font-semibold text-gray-900 dark:text-white">
            Top Contributors
          </h4>
          <button
            onClick={() => setShowParticipants(!showParticipants)}
            className="text-sm text-purple-600 hover:text-purple-700"
          >
            {showParticipants ? 'Hide' : `View All (${pool.participants.length})`}
          </button>
        </div>
        
        {/* Avatar Stack */}
        <div className="flex -space-x-3 mb-4">
          {pool.participants.slice(0, 5).map((participant, index) => (
            <div
              key={participant.userId}
              className="relative"
              style={{ zIndex: pool.participants.length - index }}
            >
              <div className="w-10 h-10 rounded-full bg-gradient-to-br from-purple-400 to-pink-400 flex items-center justify-center text-white border-2 border-white dark:border-gray-800">
                {participant.avatar}
              </div>
              {participant.isLeader && (
                <div className="absolute -top-1 -right-1 w-4 h-4 bg-yellow-400 rounded-full flex items-center justify-center">
                  <span className="text-xs">👑</span>
                </div>
              )}
            </div>
          ))}
          {pool.participants.length > 5 && (
            <div className="w-10 h-10 rounded-full bg-gray-200 dark:bg-gray-700 flex items-center justify-center text-sm font-medium border-2 border-white dark:border-gray-800">
              +{pool.participants.length - 5}
            </div>
          )}
        </div>
        
        {/* Top Contributor Highlight */}
        {topContributor && (
          <div className="bg-gradient-to-r from-purple-50 to-pink-50 dark:from-purple-900/20 dark:to-pink-900/20 rounded-lg p-3 mb-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="text-lg">{topContributor.avatar}</span>
                <div>
                  <p className="text-sm font-medium text-gray-900 dark:text-white">
                    {topContributor.name} 
                    {topContributor.isLeader && <span className="ml-1">👑</span>}
                  </p>
                  <p className="text-xs text-gray-600 dark:text-gray-400">
                    Leading contributor
                  </p>
                </div>
              </div>
              <p className="text-lg font-bold text-purple-600">
                {formatNumber(topContributor.contribution, currentLanguage)} KAIA
              </p>
            </div>
          </div>
        )}
        
        {/* Participants List */}
        {showParticipants && (
          <div className="space-y-2 mb-4 max-h-48 overflow-y-auto">
            {pool.participants.map((participant, index) => (
              <div
                key={participant.userId}
                className="flex items-center justify-between p-2 hover:bg-gray-50 dark:hover:bg-gray-700 rounded-lg"
              >
                <div className="flex items-center gap-2">
                  <span className="text-sm font-medium text-gray-500">#{index + 1}</span>
                  <span>{participant.avatar}</span>
                  <span className="text-sm text-gray-900 dark:text-white">
                    {participant.name}
                  </span>
                </div>
                <span className="text-sm font-medium text-gray-900 dark:text-white">
                  {formatNumber(participant.contribution, currentLanguage)} KAIA
                </span>
              </div>
            ))}
          </div>
        )}
        
        {/* Contribution Form */}
        <div className="border-t dark:border-gray-700 pt-4">
          <div className="flex items-center justify-between mb-2">
            <label className="text-sm font-medium text-gray-700 dark:text-gray-300">
              Your Contribution
            </label>
            <span className="text-xs text-gray-500">
              Min: {pool.minContribution} | Max: {pool.maxContribution} KAIA
            </span>
          </div>
          
          <div className="flex gap-2">
            <input
              type="number"
              value={contributionAmount}
              onChange={(e) => setContributionAmount(e.target.value)}
              placeholder={`${pool.minContribution} - ${pool.maxContribution}`}
              className="flex-1 px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent dark:bg-gray-700 dark:text-white"
              min={pool.minContribution}
              max={pool.maxContribution}
            />
            <button
              onClick={handleContribute}
              disabled={!contributionAmount || parseFloat(contributionAmount) < pool.minContribution}
              className="px-6 py-2 bg-gradient-to-r from-purple-600 to-pink-600 text-white rounded-lg hover:from-purple-700 hover:to-pink-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
            >
              Contribute
            </button>
          </div>
        </div>
        
        {/* Action Buttons */}
        <div className="grid grid-cols-2 gap-2 mt-4">
          <button
            onClick={shareToLineGroup}
            className="flex items-center justify-center gap-2 px-4 py-2 bg-green-500 text-white rounded-lg hover:bg-green-600 transition-colors"
          >
            <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
              <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 15l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z"/>
            </svg>
            Share to LINE
          </button>
          <button
            onClick={onInvite}
            className="flex items-center justify-center gap-2 px-4 py-2 border border-purple-600 text-purple-600 rounded-lg hover:bg-purple-50 dark:hover:bg-purple-900/20 transition-colors"
          >
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M18 9v3m0 0v3m0-3h3m-3 0h-3m-2-5a4 4 0 11-8 0 4 4 0 018 0zM3 20a6 6 0 0112 0v1H3v-1z" />
            </svg>
            Invite Friends
          </button>
        </div>
      </div>
    </div>
  );
};

// Create Group Pool Modal
interface CreateGroupPoolProps {
  isOpen: boolean;
  onClose: () => void;
  onCreate: (pool: Partial<GroupPool>) => void;
}

export const CreateGroupPool: React.FC<CreateGroupPoolProps> = ({
  isOpen,
  onClose,
  onCreate
}) => {
  const { t } = useTranslation();
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    targetAmount: '',
    deadline: '',
    minContribution: '100',
    maxContribution: '10000',
    groupType: 'friends' as 'friends' | 'circle' | 'public',
    apy: '15',
    bonusMultiplier: '1.5'
  });
  
  if (!isOpen) return null;
  
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onCreate({
      ...formData,
      targetAmount: parseFloat(formData.targetAmount),
      minContribution: parseFloat(formData.minContribution),
      maxContribution: parseFloat(formData.maxContribution),
      deadline: new Date(formData.deadline),
      rewards: {
        apy: parseFloat(formData.apy),
        bonusMultiplier: parseFloat(formData.bonusMultiplier)
      }
    });
    onClose();
  };
  
  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4 z-40">
      <div className="bg-white dark:bg-gray-900 rounded-2xl w-full max-w-lg">
        <div className="p-6 border-b dark:border-gray-800">
          <h2 className="text-xl font-bold text-gray-900 dark:text-white">
            {t('pool.create', 'Create Group Staking Pool')}
          </h2>
        </div>
        
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              Pool Name
            </label>
            <input
              type="text"
              required
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-purple-500 dark:bg-gray-800 dark:text-white"
            />
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              Description
            </label>
            <textarea
              required
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              rows={2}
              className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-purple-500 dark:bg-gray-800 dark:text-white resize-none"
            />
          </div>
          
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Target Amount (KAIA)
              </label>
              <input
                type="number"
                required
                value={formData.targetAmount}
                onChange={(e) => setFormData({ ...formData, targetAmount: e.target.value })}
                className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-purple-500 dark:bg-gray-800 dark:text-white"
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Deadline
              </label>
              <input
                type="date"
                required
                value={formData.deadline}
                onChange={(e) => setFormData({ ...formData, deadline: e.target.value })}
                className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-purple-500 dark:bg-gray-800 dark:text-white"
              />
            </div>
          </div>
          
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Min Contribution
              </label>
              <input
                type="number"
                required
                value={formData.minContribution}
                onChange={(e) => setFormData({ ...formData, minContribution: e.target.value })}
                className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-purple-500 dark:bg-gray-800 dark:text-white"
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Max Contribution
              </label>
              <input
                type="number"
                required
                value={formData.maxContribution}
                onChange={(e) => setFormData({ ...formData, maxContribution: e.target.value })}
                className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-purple-500 dark:bg-gray-800 dark:text-white"
              />
            </div>
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              Pool Type
            </label>
            <select
              value={formData.groupType}
              onChange={(e) => setFormData({ ...formData, groupType: e.target.value as any })}
              className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-purple-500 dark:bg-gray-800 dark:text-white"
            >
              <option value="friends">{t('groupStaking.friendsOnly', 'Friends Only')}</option>
              <option value="circle">{t('groupStaking.circleMembers', 'Circle Members')}</option>
              <option value="public">{t('groupStaking.public', 'Public')}</option>
            </select>
          </div>
          
          <div className="flex gap-4 pt-4">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 px-4 py-2 border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-800"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="flex-1 px-4 py-2 bg-gradient-to-r from-purple-600 to-pink-600 text-white rounded-lg hover:from-purple-700 hover:to-pink-700"
            >
              Create Pool
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};