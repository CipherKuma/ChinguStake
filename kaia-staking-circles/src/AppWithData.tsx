import { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { Header } from '@components/Layout/Header';
import { BottomNav } from '@components/Layout/BottomNav';
import { CircleCard } from '@components/Circle/CircleCard';
import { CreateCircleForm } from '@components/Circle/CreateCircleForm';
import { InviteModal } from '@components/Circle/InviteModalWithLiff';
import { Button } from '@components/UI/Button';
import { LoadingScreen } from '@components/UI/LoadingScreen';
import { LeaderboardWithData } from './pages/LeaderboardWithData';
import { DailyRewards } from '@components/Gamification/DailyRewards';
import { Achievements } from '@components/Gamification/Achievements';
import { SocialProofNotifications, ActivityFeed } from '@components/Social/SocialProofNotificationsWithData';
import { GroupStakingPool, CreateGroupPool, type GroupPool } from '@components/GroupStaking/GroupStakingPool';
import { useMiniApp } from '@hooks/useMiniApp';
import { useLanguageDetection } from '@hooks/useLanguageDetection';
import { useApp } from './contexts/AppContext';
import { liffService } from './services/liffService';
import { UserService } from './services/userService';
import { CircleService } from './services/circleService';
import { StakingService } from './services/stakingService';
import { GamificationService } from './services/gamificationService';
import type { Circle } from './types';

function AppWithData() {
  const { t } = useTranslation();
  const { currentLanguage } = useLanguageDetection();
  const { isInitialized, isInClient, liffId, error } = useMiniApp();
  
  // Get data from AppContext
  const {
    user,
    setUser,
    circles,
    userCircles,
    loadCircles,
    stakingPositions,
    loadStakingPositions,
    achievements,
    currentStreak,
    loadAchievements,
    updateStreak,
    recentActivities,
    isLoading,
    isLiffInitialized,
    setIsLiffInitialized,
  } = useApp();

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
  const [groupPools, setGroupPools] = useState<GroupPool[]>([]);

  useEffect(() => {
    // Initialize LIFF and user
    const initializeApp = async () => {
      try {
        setLoadingMessage('Initializing LINE connection...');
        
        if (liffId) {
          await liffService.init(liffId);
          setIsLiffInitialized(true);
          
          // Get LINE profile and create/update user in Supabase
          const profile = await liffService.getProfile();
          if (profile) {
            setLoadingMessage('Loading your profile...');
            const userData = await UserService.createOrUpdateUser(profile);
            if (userData) {
              setUser(userData);
              
              // Update streak on login
              await updateStreak();
            }
          }
        }
        
        setLoadingMessage('Loading circles...');
        await loadCircles();
        
      } catch (error) {
        console.error('App initialization error:', error);
      } finally {
        // Show loading screen for at least 1.5 seconds for smooth UX
        setTimeout(() => setShowLoading(false), 1500);
      }
    };

    initializeApp();
  }, [liffId]);

  // Show loading screen
  if (showLoading || isLoading) {
    return (
      <LoadingScreen 
        message={loadingMessage}
        subMessage={isInClient ? 'Welcome to LINE Mini App' : 'Loading your data...'}
      />
    );
  }

  const handleCreateCircle = async (data: any) => {
    if (!user) {
      alert('Please log in to create a circle');
      return;
    }

    try {
      const newCircle = await CircleService.createCircle(data, user.id);
      if (newCircle) {
        await loadCircles(); // Reload circles to show the new one
        setShowCreateForm(false);
        
        // Show invite modal for the newly created circle
        setSelectedCircleForInvite(newCircle);
        setShowInviteModal(true);
        
        // Update achievement progress
        await GamificationService.updateAchievementProgress(
          user.id,
          'community-leader',
          1
        );
      }
    } catch (error) {
      console.error('Error creating circle:', error);
      alert('Failed to create circle. Please try again.');
    }
  };

  const handleJoinCircle = async (circleId: string) => {
    console.log('handleJoinCircle called with circleId:', circleId);
    console.log('Current user:', user);
    
    if (!user) {
      console.log('No user found, showing login alert');
      alert('Please log in to join a circle');
      return;
    }

    try {
      console.log('Calling CircleService.joinCircle...');
      const success = await CircleService.joinCircle(circleId, user.id);
      console.log('joinCircle result:', success);
      
      if (success) {
        console.log('Join successful, reloading circles...');
        await loadCircles(); // Reload to update membership
        
        // Share join message to LINE
        if (liffService.isInClient()) {
          console.log('Sharing to LINE...');
          const circle = circles.find(c => c.id === circleId);
          if (circle) {
            const message = {
              type: 'text',
              text: `I just joined ${circle.name}! 🎉\nCome stake with me on ChinguStake!`
            };
            await liffService.shareTargetPicker([message]);
          }
        }
        
        // Update achievement progress for joining circles
        const joinedCount = userCircles.length + 1;
        console.log('Updating achievement progress, joined count:', joinedCount);
        await GamificationService.updateAchievementProgress(
          user.id,
          'social-butterfly',
          joinedCount
        );
        
        alert('Successfully joined the circle! 🎉');
      } else {
        console.log('Join failed');
        alert('Failed to join circle. You may already be a member or the circle is full.');
      }
    } catch (error) {
      console.error('Error joining circle:', error);
      alert('Failed to join circle. Please try again.');
    }
  };

  const handleStake = async (circleId: string, amount: number, lockPeriod?: number) => {
    if (!user) {
      alert('Please log in to stake');
      return;
    }

    try {
      const position = await StakingService.createStakingPosition(
        user.id,
        circleId,
        amount,
        lockPeriod || 0
      );
      
      if (position) {
        await loadStakingPositions();
        await loadCircles(); // Reload to update total staked
        
        // Update achievements
        const totalStaked = stakingPositions.reduce((sum, p) => sum + p.amount, 0) + amount;
        await GamificationService.updateAchievementProgress(user.id, 'first-stake', 1);
        await GamificationService.updateAchievementProgress(user.id, 'whale-status', totalStaked);
        
        alert(`Successfully staked ${amount} KAIA!`);
      }
    } catch (error) {
      console.error('Error staking:', error);
      alert('Failed to stake. Please try again.');
    }
  };

  const handleClaimDailyReward = async (day: number) => {
    if (!user) return;
    
    try {
      const success = await GamificationService.claimDailyReward(user.id, day);
      if (success) {
        await loadAchievements();
        alert(`Claimed reward for day ${day}!`);
      }
    } catch (error) {
      console.error('Error claiming reward:', error);
    }
  };

  const handleShareAchievement = async (achievement: any) => {
    if (liffService.isInClient()) {
      const message = {
        type: 'text',
        text: `🏆 I just unlocked "${achievement.title}" on ChinguStake!\n${achievement.description}`
      };
      await liffService.shareTargetPicker([message]);
    }
  };

  const handleCreateGroupPool = async (poolData: any) => {
    // This would integrate with group pool service
    console.log('Creating group pool:', poolData);
    setShowCreatePool(false);
  };

  const renderContent = () => {
    switch (currentPage) {
      case 'leaderboard':
        return <LeaderboardWithData />;
      
      case 'create':
        return (
          <div className="p-4">
            <CreateCircleForm 
              onSubmit={handleCreateCircle}
              onCancel={() => setCurrentPage('home')}
            />
          </div>
        );
      
      default:
        return (
          <>
            {/* Quick Actions */}
            <div className="px-4 py-6 bg-gradient-to-br from-slate-800 via-slate-700 to-slate-900">
              <div className="grid grid-cols-2 gap-3">
                <Button
                  onClick={() => setShowDailyRewards(true)}
                  className="bg-white/15 backdrop-blur-sm text-white hover:bg-white/25 border border-white/20 transition-all duration-200 hover:border-white/30"
                >
                  <span className="text-xl mr-2">🎁</span>
                  {t('rewards.daily', 'Daily Rewards')}
                  {currentStreak > 0 && (
                    <span className="ml-2 text-xs bg-emerald-500/80 px-2 py-1 rounded-full font-medium">
                      🔥 {currentStreak}
                    </span>
                  )}
                </Button>
                <Button
                  onClick={() => setShowAchievements(true)}
                  className="bg-white/15 backdrop-blur-sm text-white hover:bg-white/25 border border-white/20 transition-all duration-200 hover:border-white/30"
                >
                  <span className="text-xl mr-2">🏆</span>
                  {t('achievements.title', 'Achievements')}
                  {achievements.filter(a => a.completed).length > 0 && (
                    <span className="ml-2 text-xs bg-amber-500/80 px-2 py-1 rounded-full font-medium">
                      {achievements.filter(a => a.completed).length}
                    </span>
                  )}
                </Button>
                <Button
                  onClick={() => setShowActivityFeed(true)}
                  className="bg-white/15 backdrop-blur-sm text-white hover:bg-white/25 border border-white/20 transition-all duration-200 hover:border-white/30"
                >
                  <span className="text-xl mr-2">📈</span>
                  {t('activity.feed', 'Activity Feed')}
                </Button>
                <Button
                  onClick={() => setShowCreateForm(true)}
                  className="bg-white/15 backdrop-blur-sm text-white hover:bg-white/25 border border-white/20 transition-all duration-200 hover:border-white/30"
                >
                  <span className="text-xl mr-2">➕</span>
                  {t('circles.create', 'Create Circle')}
                </Button>
              </div>
            </div>

            {/* User Stats Summary */}
            {user && stakingPositions.length > 0 && (
              <div className="px-4 py-4 bg-white dark:bg-gray-800 border-b dark:border-gray-700">
                <div className="grid grid-cols-3 gap-4 text-center">
                  <div>
                    <p className="text-2xl font-bold text-kaia-primary">
                      {stakingPositions.reduce((sum, p) => sum + p.amount, 0).toLocaleString()}
                    </p>
                    <p className="text-xs text-gray-600 dark:text-gray-400">Total Staked</p>
                  </div>
                  <div>
                    <p className="text-2xl font-bold text-green-600">
                      {stakingPositions.reduce((sum, p) => sum + p.rewards, 0).toLocaleString()}
                    </p>
                    <p className="text-xs text-gray-600 dark:text-gray-400">Rewards Earned</p>
                  </div>
                  <div>
                    <p className="text-2xl font-bold text-purple-600">
                      {userCircles.length}
                    </p>
                    <p className="text-xs text-gray-600 dark:text-gray-400">Circles Joined</p>
                  </div>
                </div>
              </div>
            )}

            {/* Circles List */}
            <div className="px-4 py-6">
              <h2 className="text-xl font-bold mb-4 text-gray-900 dark:text-white">
                {userCircles.length > 0 ? t('circles.your', 'Your Circles') : t('circles.available', 'Available Circles')}
              </h2>
              
              <div className="space-y-4">
                {(userCircles.length > 0 ? userCircles : circles).map((circle) => (
                  <CircleCard
                    key={circle.id}
                    circle={circle}
                    onJoin={() => handleJoinCircle(circle.id)}
                    onInvite={() => {
                      setSelectedCircleForInvite(circle);
                      setShowInviteModal(true);
                    }}
                    onStake={(txHash, amount) => {
                      console.log('Stake completed:', { txHash, amount, circleId: circle.id });
                      // Reload data after staking
                      loadStakingPositions();
                      loadCircles();
                    }}
                    isUserMember={userCircles.some(c => c.id === circle.id)}
                  />
                ))}
              </div>

              {circles.length === 0 && (
                <div className="text-center py-12">
                  <p className="text-gray-500 dark:text-gray-400 mb-4">
                    {t('circles.noCircles', 'No circles available yet')}
                  </p>
                  <Button onClick={() => setShowCreateForm(true)}>
                    {t('circles.createFirst', 'Create the first circle!')}
                  </Button>
                </div>
              )}
            </div>
          </>
        );
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      <Header />
      
      {/* Social Proof Notifications */}
      <SocialProofNotifications />
      
      {/* Main Content */}
      <div className="pb-20">
        {/* Welcome Message - Show on home page */}
        {currentPage === 'home' && user && !showCreateForm && (
          <div className="bg-gradient-to-r from-slate-50 to-slate-100 dark:from-slate-800/50 dark:to-slate-700/50 px-4 py-4 border-b border-slate-200 dark:border-slate-600">
            <p className="text-lg font-medium text-gray-900 dark:text-white">
              {t('welcome.message', 'Welcome')}, <span className="text-slate-700 dark:text-slate-200 font-bold">{user.displayName}</span>! 👋
            </p>
          </div>
        )}

        {showCreateForm ? (
          <CreateCircleForm
            onSubmit={handleCreateCircle}
            onCancel={() => setShowCreateForm(false)}
          />
        ) : (
          renderContent()
        )}
      </div>
      
      {/* Bottom Navigation */}
      <BottomNav
        currentPage={currentPage}
        onNavigate={setCurrentPage}
      />
      
      {/* Modals */}
      {showInviteModal && selectedCircleForInvite && (
        <InviteModal
          circle={selectedCircleForInvite}
          onClose={() => setShowInviteModal(false)}
        />
      )}
      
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
      
      {showCreatePool && (
        <CreateGroupPool
          isOpen={showCreatePool}
          onClose={() => setShowCreatePool(false)}
          onCreate={handleCreateGroupPool}
        />
      )}
    </div>
  );
}

export default AppWithData;