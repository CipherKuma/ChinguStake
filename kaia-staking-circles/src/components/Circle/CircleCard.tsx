import React from 'react';
import { useTranslation } from 'react-i18next';
import { useLanguageDetection } from '@hooks/useLanguageDetection';
import { formatNumber } from '@utils/culturalFormatter';
import type { Circle } from '@/types';

interface CircleCardProps {
  circle: Circle;
  onJoin?: () => void;
  onView?: () => void;
}

export const CircleCard: React.FC<CircleCardProps> = ({ circle, onJoin, onView }) => {
  const { t } = useTranslation();
  const { currentLanguage } = useLanguageDetection();
  
  const isKoreanTheme = circle.culturalTheme === 'korean';
  
  return (
    <div className={`p-6 rounded-lg border transition-all duration-300 hover:shadow-lg ${
      isKoreanTheme ? 'card-korean hover:border-korean-blue' : 'card-japanese hover:border-japanese-red'
    }`}>
      <div className={`h-2 rounded-full mb-4 ${
        isKoreanTheme ? 'gradient-korean' : 'gradient-japanese'
      }`} />
      
      <h3 className="text-lg font-bold text-gray-900 mb-2">{circle.name}</h3>
      <p className="text-gray-600 text-sm mb-4 line-clamp-2">{circle.description}</p>
      
      <div className="space-y-2 mb-4">
        <div className="flex justify-between text-sm">
          <span className="text-gray-500">{t('circle.members')}:</span>
          <span className="font-medium">
            {circle.memberIds.length}/{circle.maxMembers}
          </span>
        </div>
        <div className="flex justify-between text-sm">
          <span className="text-gray-500">{t('circle.totalStaked')}:</span>
          <span className="font-medium">
            {formatNumber(circle.totalStaked, currentLanguage)} KAIA
          </span>
        </div>
        <div className="flex justify-between text-sm">
          <span className="text-gray-500">{t('staking.minStake')}:</span>
          <span className="font-medium">
            {formatNumber(circle.minStakeAmount, currentLanguage)} KAIA
          </span>
        </div>
      </div>
      
      <div className="flex space-x-2">
        {onView && (
          <button
            onClick={onView}
            className={`flex-1 py-2 px-4 rounded-lg text-sm font-medium transition-colors ${
              isKoreanTheme
                ? 'bg-korean-blue text-white hover:bg-korean-darkBlue'
                : 'bg-japanese-red text-white hover:bg-japanese-indigo'
            }`}
          >
            {t('common.view')}
          </button>
        )}
        {onJoin && circle.memberIds.length < circle.maxMembers && (
          <button
            onClick={onJoin}
            className={`flex-1 py-2 px-4 rounded-lg text-sm font-medium transition-colors ${
              isKoreanTheme
                ? 'border-2 border-korean-blue text-korean-blue hover:bg-korean-blue hover:text-white'
                : 'border-2 border-japanese-red text-japanese-red hover:bg-japanese-red hover:text-white'
            }`}
          >
            {t('circle.join')}
          </button>
        )}
      </div>
    </div>
  );
};