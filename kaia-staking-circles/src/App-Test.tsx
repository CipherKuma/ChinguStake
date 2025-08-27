import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Header } from '@components/Layout/Header';
import { BottomNav } from '@components/Layout/BottomNav';
import { CircleCard } from '@components/Circle/CircleCard';
import { CreateCircleForm } from '@components/Circle/CreateCircleForm';
import { InviteModal } from '@components/Circle/InviteModal';
import { Button } from '@components/UI/Button';
import { Leaderboard } from './pages/Leaderboard';
import { DailyRewards } from '@components/Gamification/DailyRewards';
import { Achievements } from '@components/Gamification/Achievements';
import { SocialProofNotifications, ActivityFeed } from '@components/Social/SocialProofNotifications';
import { GroupStakingPool, CreateGroupPool, type GroupPool } from '@components/GroupStaking/GroupStakingPool';
import { ThemeProvider } from './contexts/ThemeContext';
import type { Circle, User } from './types';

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
  }
];

const mockUser: User = {
  id: 'test-user-1',
  lineUserId: 'test-user-1',
  displayName: 'Test User',
  pictureUrl: undefined,
  locale: 'en',
  joinedAt: new Date()
};

function AppTest() {
  const { t } = useTranslation();
  const [circles, setCircles] = useState<Circle[]>(mockCircles);
  const [currentPage, setCurrentPage] = useState<'home' | 'leaderboard' | 'create'>('home');
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [showInviteModal, setShowInviteModal] = useState(false);
  const [selectedCircleForInvite, setSelectedCircleForInvite] = useState<Circle | null>(null);
  const [showDailyRewards, setShowDailyRewards] = useState(false);
  const [showAchievements, setShowAchievements] = useState(false);
  const [showActivityFeed, setShowActivityFeed] = useState(false);
  const [showCreatePool, setShowCreatePool] = useState(false);
  const [currentStreak, setCurrentStreak] = useState(7);
  const [achievements, setAchievements] = useState([]);
  const [groupPools, setGroupPools] = useState<GroupPool[]>([]);
  const user = mockUser;
  const currentLanguage = 'en';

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
    setSelectedCircleForInvite(newCircle);
    setShowInviteModal(true);
  };

  const handleJoinCircle = async (circleId: string) => {
    console.log('Joining circle:', circleId);
  };
  
  const handleShareAchievement = async (achievement: any) => {
    console.log('Sharing achievement:', achievement);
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
            🎁 Daily Rewards
            {currentStreak > 0 && (
              <span className="bg-white/20 px-2 py-0.5 rounded-full text-xs">
                {currentStreak} day streak
              </span>
            )}
          </button>
          <button
            onClick={() => setShowAchievements(true)}
            className="flex items-center gap-2 px-3 py-2 bg-gradient-to-r from-purple-400 to-pink-400 hover:from-purple-500 hover:to-pink-500 text-white rounded-full text-sm font-medium whitespace-nowrap shadow-lg transition-all"
            data-testid="achievements-button"
          >
            🏆 Achievements
          </button>
          <button
            onClick={() => setShowActivityFeed(true)}
            className="flex items-center gap-2 px-3 py-2 bg-gradient-to-r from-blue-400 to-cyan-400 hover:from-blue-500 hover:to-cyan-500 text-white rounded-full text-sm font-medium whitespace-nowrap shadow-lg transition-all"
            data-testid="activity-feed-button"
          >
            🔥 Live Activity
          </button>
          <button
            onClick={() => setShowCreatePool(true)}
            className="flex items-center gap-2 px-3 py-2 bg-gradient-to-r from-green-400 to-emerald-400 hover:from-green-500 hover:to-emerald-500 text-white rounded-full text-sm font-medium whitespace-nowrap shadow-lg transition-all"
            data-testid="group-pools-button"
          >
            👥 Group Pools
          </button>
        </div>
        
        {currentPage === 'leaderboard' ? (
          <Leaderboard />
        ) : (
          <main className="container mx-auto px-4 py-8 pb-24 mt-14">
            <div className="text-center mb-8">
              <h2 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">
                Welcome, {user.displayName}! 👋
              </h2>
              <p className="text-gray-600 dark:text-gray-400">
                Social Staking Platform - Stake Together, Earn Together
              </p>
              <p className="text-sm text-gray-500 dark:text-gray-500 mt-2">
                Join staking circles with friends and maximize your rewards
              </p>
            </div>

            <div className="mb-8 p-4 bg-gray-100 dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700">
              <div className="flex items-center space-x-4">
                <div className="w-12 h-12 bg-blue-500 rounded-full flex items-center justify-center text-white font-bold">
                  {user.displayName[0]}
                </div>
                <div>
                  <p className="font-medium text-gray-900 dark:text-white">
                    {user.displayName}, start social staking today!
                  </p>
                  <p className="text-sm text-gray-500 dark:text-gray-400">Connected via Test Mode</p>
                </div>
              </div>
            </div>

            <div className="mb-6 flex justify-between items-center">
              <h3 className="text-2xl font-bold text-gray-900 dark:text-white">{t('navigation.circles')}</h3>
              <div className="flex items-center gap-2">
                <span className="text-sm text-gray-600 dark:text-gray-400">
                  {circles.length} {t('circle.available', 'available')}
                </span>
                <Button 
                  onClick={() => setShowCreateForm(true)}
                  variant="primary"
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

export default AppTest;