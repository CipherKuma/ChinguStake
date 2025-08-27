import { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { Header } from '@components/Layout/Header';
import { CircleCard } from '@components/Circle/CircleCard';
import { Button } from '@components/UI/Button';
import { LoadingScreen } from '@components/UI/LoadingScreen';
import { useMiniApp } from '@hooks/useMiniApp';
import { useLanguageDetection } from '@hooks/useLanguageDetection';
import type { Circle } from './types';

const mockCircles: Circle[] = [
  {
    id: '1',
    name: '서울 스테이킹 모임',
    description: '서울 지역 KAIA 홀더들의 소셜 스테이킹 서클입니다',
    creatorId: 'user1',
    memberIds: ['user1', 'user2', 'user3'],
    minStakeAmount: 100,
    maxMembers: 10,
    totalStaked: 5000,
    culturalTheme: 'korean',
    rules: ['최소 100 KAIA 스테이킹', '월 1회 오프라인 모임'],
    createdAt: new Date(),
    updatedAt: new Date()
  },
  {
    id: '2',
    name: '東京ステーキングサークル',
    description: '東京のKAIAホルダーのためのソーシャルステーキングサークル',
    creatorId: 'user2',
    memberIds: ['user2', 'user4'],
    minStakeAmount: 200,
    maxMembers: 8,
    totalStaked: 3000,
    culturalTheme: 'japanese',
    rules: ['最小200 KAIAステーキング', '毎週オンライン会議'],
    createdAt: new Date(),
    updatedAt: new Date()
  }
];

function App() {
  const { t } = useTranslation();
  const { currentLanguage } = useLanguageDetection();
  const { isInitialized, isInClient, user, liffId, channelId, error } = useMiniApp();
  const [circles] = useState<Circle[]>(mockCircles);
  const [showLoading, setShowLoading] = useState(true);
  const [loadingMessage, setLoadingMessage] = useState('Initializing KAIA Staking Circles...');

  useEffect(() => {
    // Show loading screen for at least 1.5 seconds for smooth UX
    const minLoadingTime = 1500;
    const startTime = Date.now();

    // Update loading messages
    const messageTimer = setTimeout(() => {
      if (!isInitialized) {
        setLoadingMessage('Detecting LINE environment...');
      }
    }, 500);

    const checkInitialization = () => {
      const elapsed = Date.now() - startTime;
      if (isInitialized && elapsed >= minLoadingTime) {
        setShowLoading(false);
      } else if (isInitialized) {
        // Wait for minimum loading time even if initialized
        setTimeout(() => {
          setShowLoading(false);
        }, minLoadingTime - elapsed);
      } else {
        // Check again in 100ms
        setTimeout(checkInitialization, 100);
      }
    };

    checkInitialization();

    return () => clearTimeout(messageTimer);
  }, [isInitialized]);

  // Show loading screen
  if (showLoading) {
    return (
      <LoadingScreen 
        message={loadingMessage}
        subMessage={isInClient ? 'Welcome to LINE Mini App' : 'Checking environment...'}
      />
    );
  }

  // Show main app with fade-in animation and safe area padding
  return (
    <div className="mini-app-container bg-gray-50 animate-fade-in">
      <Header />
      
      <main className="container mx-auto px-4 py-8 pb-[34px] landscape:px-[44px] landscape:pb-[21px]">
        <div className="text-center mb-8">
          <h2 className="text-3xl font-bold text-gray-900 mb-2">
            {t('app.subtitle')}
          </h2>
          <p className="text-gray-600">
            {currentLanguage === 'ko' ? '함께 성장하는 KAIA 스테이킹 커뮤니티' :
             currentLanguage === 'ja' ? '一緒に成長するKAIAステーキングコミュニティ' :
             'Growing Together in KAIA Staking Community'}
          </p>
        </div>

        {!isInClient && isInitialized && (
          <div className="bg-white rounded-lg shadow-md p-8 text-center mb-8">
            <h3 className="text-xl font-bold mb-4">{t('auth.welcomeMessage', 'Welcome to KAIA Staking Circles')}</h3>
            <p className="text-gray-600 mb-6">
              {t('auth.loginPrompt', 'Please open this app in LINE to continue')}
            </p>
            <div className="text-sm text-gray-500 mt-4">
              {channelId && <p>Channel ID: {channelId}</p>}
              {error && <p className="text-red-500 mt-2">{error.message}</p>}
              {!liffId && (
                <p className="text-amber-600 mt-2">
                  Please configure LIFF IDs in LINE Developer Console
                </p>
              )}
            </div>
          </div>
        )}

        {isInClient && user && (
          <div className="mb-8 p-4 bg-white rounded-lg shadow-sm">
            <div className="flex items-center space-x-4">
              {user.pictureUrl && (
                <img
                  src={user.pictureUrl}
                  alt={user.displayName}
                  className="w-12 h-12 rounded-full"
                />
              )}
              <div>
                <p className="font-medium text-gray-900">
                  {currentLanguage === 'ko' ? `${user.displayName}님 환영합니다!` :
                   currentLanguage === 'ja' ? `${user.displayName}さん、ようこそ！` :
                   `Welcome, ${user.displayName}!`}
                </p>
                <p className="text-sm text-gray-500">LINE ID: {user.lineUserId}</p>
              </div>
            </div>
          </div>
        )}

        <div className="mb-6 flex justify-between items-center">
          <h3 className="text-2xl font-bold text-gray-900">{t('navigation.circles')}</h3>
          <Button variant={currentLanguage === 'ko' ? 'korean' : currentLanguage === 'ja' ? 'japanese' : 'primary'}>
            {t('circle.create')}
          </Button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {circles.map(circle => (
            <CircleCard
              key={circle.id}
              circle={circle}
              onJoin={() => console.log('Join circle:', circle.id)}
              onView={() => console.log('View circle:', circle.id)}
            />
          ))}
        </div>
      </main>
    </div>
  );
}

export default App;