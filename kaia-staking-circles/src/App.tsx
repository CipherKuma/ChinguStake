import { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { Header } from '@components/Layout/Header';
import { BottomNav } from '@components/Layout/BottomNav';
import { CircleCard } from '@components/Circle/CircleCard';
import { CreateCircleForm } from '@components/Circle/CreateCircleForm';
import { InviteModal } from '@components/Circle/InviteModal';
import { Button } from '@components/UI/Button';
import { LoadingScreen } from '@components/UI/LoadingScreen';
import { Leaderboard } from './pages/Leaderboard';
import { DailyRewards } from '@components/Gamification/DailyRewards';
import { Achievements } from '@components/Gamification/Achievements';
import { SocialProofNotifications, ActivityFeed } from '@components/Social/SocialProofNotifications';
import { GroupStakingPool, CreateGroupPool, type GroupPool } from '@components/GroupStaking/GroupStakingPool';
import { useMiniApp } from '@hooks/useMiniApp';
import { useLanguageDetection } from '@hooks/useLanguageDetection';
import { ThemeProvider } from './contexts/ThemeContext';
import { AppProvider, useApp } from './contexts/AppContext';
import { liffService } from './services/liffService';
import { UserService } from './services/userService';
import { CircleService } from './services/circleService';
import { StakingService } from './services/stakingService';
import { GamificationService } from './services/gamificationService';
import type { Circle } from './types';

const mockCircles: Circle[] = [
  {
    id: '1',
    name: '서울 스테이킹 모임',
    description: '서울 지역 KAIA 홀더들의 소셜 스테이킹 서클입니다',
    creatorId: 'user1',
    memberIds: ['user1', 'user2', 'user3', 'user4', 'user5', 'user6', 'user7'],
    minStakeAmount: 100,
    maxMembers: 10,
    totalStaked: 15750,
    culturalTheme: 'korean',
    rules: ['최소 100 KAIA 스테이킹', '월 1회 오프라인 모임', '장기 스테이킹 보너스 제공'],
    createdAt: new Date(),
    updatedAt: new Date()
  },
  {
    id: '2',
    name: '東京ステーキングサークル',
    description: '東京のKAIAホルダーのためのソーシャルステーキングサークル',
    creatorId: 'user2',
    memberIds: ['user2', 'user4', 'user8', 'user9'],
    minStakeAmount: 200,
    maxMembers: 8,
    totalStaked: 8400,
    culturalTheme: 'japanese',
    rules: ['最小200 KAIAステーキング', '毎週オンライン会議', 'NFT報酬システム'],
    createdAt: new Date(),
    updatedAt: new Date()
  },
  {
    id: '3',
    name: 'Global DeFi Alliance',
    description: 'International staking circle for DeFi enthusiasts worldwide',
    creatorId: 'user3',
    memberIds: ['user3', 'user10', 'user11', 'user12', 'user13'],
    minStakeAmount: 500,
    maxMembers: 20,
    totalStaked: 42000,
    culturalTheme: 'korean',
    rules: ['Min 500 KAIA stake', 'Weekly yield farming strategies', 'Profit sharing model'],
    createdAt: new Date(),
    updatedAt: new Date()
  },
  {
    id: '4',
    name: 'Busan Whales Club',
    description: '부산 대규모 스테이커들을 위한 프리미엄 서클',
    creatorId: 'user5',
    memberIds: ['user5', 'user14', 'user15'],
    minStakeAmount: 1000,
    maxMembers: 5,
    totalStaked: 28500,
    culturalTheme: 'korean',
    rules: ['최소 1000 KAIA', 'VIP 혜택', '분기별 리워드'],
    createdAt: new Date(),
    updatedAt: new Date()
  },
  {
    id: '5',
    name: 'Osaka Yield Farmers',
    description: '大阪の収益農業愛好家のためのサークル',
    creatorId: 'user6',
    memberIds: ['user6', 'user16', 'user17', 'user18', 'user19', 'user20'],
    minStakeAmount: 150,
    maxMembers: 12,
    totalStaked: 11200,
    culturalTheme: 'japanese',
    rules: ['最小150 KAIA', 'DeFi教育プログラム', '自動複利システム'],
    createdAt: new Date(),
    updatedAt: new Date()
  }
];

function App() {
  const { t } = useTranslation();
  const { currentLanguage } = useLanguageDetection();
  const { isInitialized, isInClient, user, liffId, channelId, error } = useMiniApp();
  const [circles, setCircles] = useState<Circle[]>(mockCircles);
  const [showLoading, setShowLoading] = useState(true);
  const [loadingMessage, setLoadingMessage] = useState('Initializing Chingu Stake...');
  const [currentPage, setCurrentPage] = useState<'home' | 'leaderboard' | 'create'>('home');
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [showInviteModal, setShowInviteModal] = useState(false);
  const [selectedCircleForInvite, setSelectedCircleForInvite] = useState<Circle | null>(null);
  const [showDailyRewards, setShowDailyRewards] = useState(false);
  const [showAchievements, setShowAchievements] = useState(false);
  const [showActivityFeed, setShowActivityFeed] = useState(false);
  const [showCreatePool, setShowCreatePool] = useState(false);
  const [currentStreak, setCurrentStreak] = useState(7); // Mock streak
  const [achievements, setAchievements] = useState([]);
  const [groupPools, setGroupPools] = useState<GroupPool[]>([]);

  useEffect(() => {
    // Initialize LIFF
    const initLiff = async () => {
      try {
        if (liffId) {
          await liffService.init(liffId);
        }
      } catch (error) {
        console.error('LIFF init error:', error);
      }
    };
    initLiff();
    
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

  const handleCreateCircle = (data: any) => {
    const newCircle: Circle = {
      id: Date.now().toString(),
      ...data,
      creatorId: user?.lineUserId || 'user',
      memberIds: [user?.lineUserId || 'user'],
      totalStaked: 0,
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    setCircles([newCircle, ...circles]);
    setShowCreateForm(false);
    // Show invite modal for the newly created circle
    setSelectedCircleForInvite(newCircle);
    setShowInviteModal(true);
  };

  const handleJoinCircle = async (circleId: string) => {
    console.log('Joining circle:', circleId);
    // Share join message to LINE
    if (liffService.isInClient()) {
      const circle = circles.find(c => c.id === circleId);
      if (circle) {
        const message = {
          type: 'text',
          text: `I just joined ${circle.name}! 🎉\nCome stake with me on ChinguStake!`
        };
        try {
          await liffService.shareTargetPicker([message]);
        } catch (error) {
          console.error('Share failed:', error);
        }
      }
    }
  };
  
  const handleShareAchievement = async (achievement: any) => {
    if (liffService.isInClient()) {
      const message = liffService.createAchievementMessage(
        achievement.title,
        achievement.reward,
        achievement.nftReward
      );
      try {
        await liffService.shareTargetPicker([message]);
      } catch (error) {
        console.error('Share failed:', error);
      }
    }
  };
  
  const handleClaimDailyReward = (day: number) => {
    console.log('Claiming reward for day:', day);
    setCurrentStreak(prev => Math.max(prev, day));
  };
  
  const handleCreateGroupPool = (poolData: Partial<GroupPool>) => {
    const newPool: GroupPool = {
      id: Date.now().toString(),
      name: poolData.name || '',
      description: poolData.description || '',
      targetAmount: poolData.targetAmount || 10000,
      currentAmount: 0,
      participants: [],
      deadline: poolData.deadline || new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
      minContribution: poolData.minContribution || 100,
      maxContribution: poolData.maxContribution || 10000,
      rewards: poolData.rewards || { apy: 15, bonusMultiplier: 1.5 },
      isPrivate: false,
      groupType: poolData.groupType || 'friends'
    };
    setGroupPools(prev => [newPool, ...prev]);
    setShowCreatePool(false);
  };

  const handleViewCircle = (circleId: string) => {
    const circle = circles.find(c => c.id === circleId);
    if (circle) {
      setSelectedCircleForInvite(circle);
      setShowInviteModal(true);
    }
  };

  const handleNavigate = (page: 'home' | 'leaderboard' | 'create') => {
    if (page === 'create') {
      setShowCreateForm(true);
    } else {
      setCurrentPage(page);
    }
  };

  // Show main app with fade-in animation and safe area padding
  return (
    <ThemeProvider>
      <div className="mini-app-container bg-gray-50 dark:bg-gray-900 animate-fade-in min-h-screen">
        <Header currentPage={currentPage} onNavigate={handleNavigate} />
        
        {/* Social Proof Notifications */}
        <SocialProofNotifications />
        
        {/* Quick Actions Bar */}
        <div className="fixed top-20 left-4 right-4 z-20 flex gap-2 overflow-x-auto pb-2">
          <button
            onClick={() => setShowDailyRewards(true)}
            className="flex items-center gap-2 px-3 py-2 bg-gradient-to-r from-yellow-400 to-orange-400 hover:from-yellow-500 hover:to-orange-500 text-white rounded-full text-sm font-medium whitespace-nowrap shadow-lg transition-all"
            data-testid="daily-rewards-button"
          >
            🎁 {t('quickActions.dailyRewards', 'Daily Rewards')}
            {currentStreak > 0 && (
              <span className="bg-white/20 px-2 py-0.5 rounded-full text-xs">
                {t('quickActions.streak', { days: currentStreak })}
              </span>
            )}
          </button>
          <button
            onClick={() => setShowAchievements(true)}
            className="flex items-center gap-2 px-3 py-2 bg-gradient-to-r from-purple-400 to-pink-400 hover:from-purple-500 hover:to-pink-500 text-white rounded-full text-sm font-medium whitespace-nowrap shadow-lg transition-all"
            data-testid="achievements-button"
          >
            🏆 {t('quickActions.achievements', 'Achievements')}
          </button>
          <button
            onClick={() => setShowActivityFeed(true)}
            className="flex items-center gap-2 px-3 py-2 bg-gradient-to-r from-blue-400 to-cyan-400 hover:from-blue-500 hover:to-cyan-500 text-white rounded-full text-sm font-medium whitespace-nowrap shadow-lg transition-all"
            data-testid="activity-feed-button"
          >
            🔥 {t('quickActions.liveActivity', 'Live Activity')}
          </button>
          <button
            onClick={() => setShowCreatePool(true)}
            className="flex items-center gap-2 px-3 py-2 bg-gradient-to-r from-green-400 to-emerald-400 hover:from-green-500 hover:to-emerald-500 text-white rounded-full text-sm font-medium whitespace-nowrap shadow-lg transition-all"
            data-testid="group-pools-button"
          >
            👥 {t('quickActions.groupPools', 'Group Pools')}
          </button>
          {liffService.isInClient() && (
            <button
              onClick={async () => {
                const result = await liffService.scanCode();
                if (result) {
                  console.log('Scanned:', result);
                  // Handle QR code join
                }
              }}
              className="flex items-center gap-2 px-3 py-2 bg-gray-700 dark:bg-gray-700 hover:bg-gray-600 dark:hover:bg-gray-600 text-white rounded-full text-sm font-medium whitespace-nowrap shadow-lg transition-colors"
            >
              📱 {t('quickActions.scanQR', 'Scan QR')}
            </button>
          )}
        </div>
        
        {currentPage === 'leaderboard' ? (
          <Leaderboard />
        ) : (
          <main className="container mx-auto px-4 py-8 pb-24 mt-14">
        <div className="text-center mb-8">
          {user && (
            <h2 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">
              {currentLanguage === 'ko' ? `${user.displayName}님, 환영합니다! 👋` :
               currentLanguage === 'ja' ? `${user.displayName}さん、ようこそ！ 👋` :
               `Welcome, ${user.displayName}! 👋`}
            </h2>
          )}
          {!user && (
            <h2 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">
              {t('app.subtitle', 'Welcome to Chingu Stake')}
            </h2>
          )}
          <p className="text-gray-600 dark:text-gray-400">
            {currentLanguage === 'ko' ? '친구들과 함께하는 소셜 스테이킹 플랫폼' :
             currentLanguage === 'ja' ? '友達と一緒のソーシャルステーキングプラットフォーム' :
             'Social Staking Platform - Stake Together, Earn Together'}
          </p>
          <p className="text-sm text-gray-500 dark:text-gray-500 mt-2">
            {currentLanguage === 'ko' ? '함께 스테이킹하고, 함께 성장하세요' :
             currentLanguage === 'ja' ? '一緒にステーキングし、一緒に成長しましょう' :
             'Join staking circles with friends and maximize your rewards'}
          </p>
        </div>

        {!isInClient && isInitialized && (
          <div className="bg-gray-100 dark:bg-gray-800 rounded-lg shadow-md p-8 text-center mb-8 border border-gray-200 dark:border-gray-700">
            <h3 className="text-xl font-bold mb-4 text-gray-900 dark:text-white">{t('auth.welcomeMessage', 'Welcome to Chingu Stake')}</h3>
            <p className="text-gray-600 dark:text-gray-400 mb-6">
              {t('auth.loginPrompt', 'Please open this app in LINE to continue')}
            </p>
            <div className="text-sm text-gray-500 dark:text-gray-500 mt-4">
              {channelId && <p>Channel ID: {channelId}</p>}
              {error && <p className="text-red-500 dark:text-red-400 mt-2">{error.message}</p>}
              {!liffId && (
                <p className="text-amber-600 dark:text-amber-500 mt-2">
                  Please configure LIFF IDs in LINE Developer Console
                </p>
              )}
            </div>
          </div>
        )}

        {isInClient && user && (
          <div className="mb-8 p-4 bg-gray-100 dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700">
            <div className="flex items-center space-x-4">
              {user.pictureUrl && (
                <img
                  src={user.pictureUrl}
                  alt={user.displayName}
                  className="w-12 h-12 rounded-full"
                />
              )}
              <div>
                <p className="font-medium text-gray-900 dark:text-white">
                  {currentLanguage === 'ko' ? `${user.displayName}님, 소셜 스테이킹을 시작하세요!` :
                   currentLanguage === 'ja' ? `${user.displayName}さん、ソーシャルステーキングを始めましょう！` :
                   `${user.displayName}, start social staking today!`}
                </p>
                <p className="text-sm text-gray-500 dark:text-gray-400">Connected via LINE</p>
              </div>
            </div>
          </div>
        )}

            <div className="mb-6 flex justify-between items-center">
              <h3 className="text-2xl font-bold text-gray-900 dark:text-white">{t('navigation.circles')}</h3>
              <div className="flex items-center gap-2">
                <span className="text-sm text-gray-600 dark:text-gray-400">
                  {circles.length} {t('circle.available', 'available')}
                </span>
                <Button 
                  onClick={() => setShowCreateForm(true)}
                  variant={currentLanguage === 'ko' ? 'korean' : currentLanguage === 'ja' ? 'japanese' : 'primary'}
                  size="sm"
                >
                  {t('circle.create')}
                </Button>
              </div>
            </div>

            {/* Group Pools Section */}
            {groupPools.length > 0 && (
              <div className="mb-8">
                <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-4">
                  🎯 Active Group Pools
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
                  {groupPools.slice(0, 2).map(pool => (
                    <GroupStakingPool
                      key={pool.id}
                      pool={{
                        ...pool,
                        participants: [
                          { userId: '1', name: 'You', avatar: '😊', contribution: 500, joinedAt: new Date(), isLeader: true },
                          { userId: '2', name: 'Alice', avatar: '👩', contribution: 300, joinedAt: new Date() },
                          { userId: '3', name: 'Bob', avatar: '👨', contribution: 200, joinedAt: new Date() }
                        ],
                        currentAmount: 1000
                      }}
                      onContribute={(amount) => console.log('Contribute:', amount)}
                      onInvite={() => setShowInviteModal(true)}
                      onShare={() => console.log('Share pool')}
                    />
                  ))}
                </div>
              </div>
            )}
            
            {/* Circles Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {circles.map(circle => (
                <CircleCard
                  key={circle.id}
                  circle={circle}
                  onJoin={() => handleJoinCircle(circle.id)}
                  onView={() => handleViewCircle(circle.id)}
                />
              ))}
            </div>
          </main>
        )}
        
        {/* Bottom Navigation */}
        <BottomNav currentPage={currentPage} onNavigate={handleNavigate} />
        
        {/* Modals */}
        {showCreateForm && (
          <CreateCircleForm
            onSubmit={handleCreateCircle}
            onCancel={() => setShowCreateForm(false)}
          />
        )}
        
        {showInviteModal && selectedCircleForInvite && (
          <InviteModal
            isOpen={showInviteModal}
            onClose={() => {
              setShowInviteModal(false);
              setSelectedCircleForInvite(null);
            }}
            circleId={selectedCircleForInvite.id}
            circleName={selectedCircleForInvite.name}
          />
        )}
        
        {/* Gamification Modals */}
        <DailyRewards
          isOpen={showDailyRewards}
          onClose={() => setShowDailyRewards(false)}
          currentStreak={currentStreak}
          onClaim={handleClaimDailyReward}
        />
        
        <Achievements
          isOpen={showAchievements}
          onClose={() => setShowAchievements(false)}
          achievements={achievements}
          onShare={handleShareAchievement}
        />
        
        <ActivityFeed
          isOpen={showActivityFeed}
          onClose={() => setShowActivityFeed(false)}
        />
        
        <CreateGroupPool
          isOpen={showCreatePool}
          onClose={() => setShowCreatePool(false)}
          onCreate={handleCreateGroupPool}
        />
      </div>
    </ThemeProvider>
  );
}

export default App;