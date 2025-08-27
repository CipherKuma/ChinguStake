import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useLanguageDetection } from '@hooks/useLanguageDetection';
import { formatNumber } from '@utils/culturalFormatter';
import { StakeModal } from '@/components/Staking/StakeModal';
import type { Circle } from '@/types';

interface CircleCardProps {
  circle: Circle;
  onJoin?: () => void;
  onView?: () => void;
  onInvite?: () => void;
  onStake?: (txHash: string, amount: number) => void;
  isUserMember?: boolean;
}

export const CircleCard: React.FC<CircleCardProps> = ({ 
  circle, 
  onJoin, 
  onView, 
  onInvite, 
  onStake, 
  isUserMember = false 
}) => {
  const { t } = useTranslation();
  const { currentLanguage } = useLanguageDetection();
  const [showStakeModal, setShowStakeModal] = useState(false);
  
  const isKoreanTheme = circle.culturalTheme === 'korean';

  const handleStakeSuccess = (txHash: string, amount: number) => {
    if (onStake) {
      onStake(txHash, amount);
    }
  };
  
  return (
    <div className={`p-6 rounded-lg border transition-all duration-300 hover:shadow-lg ${
      isKoreanTheme ? 'card-korean hover:border-korean-blue' : 'card-japanese hover:border-japanese-red'
    }`}>
      <div className="h-2 rounded-full mb-4 bg-gradient-to-r from-chingu-primary to-chingu-secondary" />
      
      <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-2">{circle.name}</h3>
      <p className="text-gray-600 dark:text-gray-400 text-sm mb-4 line-clamp-2">{circle.description}</p>
      
      <div className="space-y-2 mb-4">
        <div className="flex justify-between text-sm">
          <span className="text-gray-500 dark:text-gray-400">{t('circle.members')}:</span>
          <span className="font-medium text-gray-900 dark:text-white">
            {circle.memberIds.length}/{circle.maxMembers}
          </span>
        </div>
        <div className="flex justify-between text-sm">
          <span className="text-gray-500 dark:text-gray-400">{t('circle.totalStaked')}:</span>
          <span className="font-medium text-gray-900 dark:text-white">
            {formatNumber(circle.totalStaked, currentLanguage)} KAIA
          </span>
        </div>
        <div className="flex justify-between text-sm">
          <span className="text-gray-500 dark:text-gray-400">{t('staking.minStake')}:</span>
          <span className="font-medium text-gray-900 dark:text-white">
            {formatNumber(circle.minStakeAmount, currentLanguage)} KAIA
          </span>
        </div>
      </div>
      
      <div className="flex flex-col space-y-2">
        {/* First row of buttons */}
        <div className="flex space-x-2">
          {onView && (
            <button
              onClick={onView}
              className="flex-1 py-2 px-4 rounded-lg text-sm font-medium transition-colors bg-gray-700 dark:bg-gray-600 text-white hover:bg-gray-600 dark:hover:bg-gray-500"
            >
              {t('common.view', 'View')}
            </button>
          )}
          
          {/* Show join button if user is not a member and circle has space */}
          {!isUserMember && onJoin && circle.memberIds.length < circle.maxMembers && (
            <button
              onClick={onJoin}
              className="flex-1 py-2 px-4 rounded-lg text-sm font-medium transition-colors border-2 border-kaia-primary text-kaia-primary hover:bg-kaia-primary hover:text-white"
            >
              {t('circle.join', 'Join Circle')}
            </button>
          )}
          
          {/* Show invite button if user is a member */}
          {isUserMember && onInvite && (
            <button
              onClick={onInvite}
              className="flex-1 py-2 px-4 rounded-lg text-sm font-medium transition-colors bg-blue-600 text-white hover:bg-blue-700"
            >
              {t('circle.invite', 'Invite')}
            </button>
          )}
        </div>
        
        {/* Second row - stake button for members */}
        {isUserMember && onStake && (
          <button
            onClick={() => setShowStakeModal(true)}
            className="w-full py-2 px-4 rounded-lg text-sm font-medium transition-colors bg-green-600 text-white hover:bg-green-700"
          >
            {t('staking.stake', 'Stake KAIA')}
          </button>
        )}
        
        {/* Show membership status */}
        {isUserMember && (
          <div className="text-xs text-center text-green-600 dark:text-green-400">
            ✅ {t('circle.member', 'You are a member')}
          </div>
        )}
      </div>

      {/* Stake Modal */}
      <StakeModal
        isOpen={showStakeModal}
        onClose={() => setShowStakeModal(false)}
        circle={circle}
        onStakeSuccess={handleStakeSuccess}
      />
    </div>
  );
};