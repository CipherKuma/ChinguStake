import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { User, Circle, StakingPosition } from '@/types';
import { UserService } from '@/services/userService';
import { CircleService } from '@/services/circleService';
import { StakingService } from '@/services/stakingService';
import { GamificationService } from '@/services/gamificationService';
import { SocialService } from '@/services/socialService';
import type { Achievement } from '@/components/Gamification/Achievements';

interface AppContextType {
  // User state
  user: User | null;
  setUser: (user: User | null) => void;
  
  // Circles state
  circles: Circle[];
  userCircles: Circle[];
  loadCircles: () => Promise<void>;
  
  // Staking state
  stakingPositions: StakingPosition[];
  loadStakingPositions: () => Promise<void>;
  
  // Gamification state
  achievements: Achievement[];
  currentStreak: number;
  loadAchievements: () => Promise<void>;
  updateStreak: () => Promise<void>;
  
  // Social state
  recentActivities: any[];
  loadRecentActivities: () => Promise<void>;
  
  // Settings
  currentLocale: 'en' | 'ko' | 'ja';
  setCurrentLocale: (locale: 'en' | 'ko' | 'ja') => void;
  culturalTheme: 'korean' | 'japanese';
  setCulturalTheme: (theme: 'korean' | 'japanese') => void;
  
  // Loading states
  isLoading: boolean;
  isLiffInitialized: boolean;
  setIsLiffInitialized: (value: boolean) => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

interface AppProviderProps {
  children: ReactNode;
}

export const AppProvider: React.FC<AppProviderProps> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [circles, setCircles] = useState<Circle[]>([]);
  const [userCircles, setUserCircles] = useState<Circle[]>([]);
  const [stakingPositions, setStakingPositions] = useState<StakingPosition[]>([]);
  const [achievements, setAchievements] = useState<Achievement[]>([]);
  const [currentStreak, setCurrentStreak] = useState(0);
  const [recentActivities, setRecentActivities] = useState<any[]>([]);
  const [currentLocale, setCurrentLocale] = useState<'en' | 'ko' | 'ja'>('en');
  const [culturalTheme, setCulturalTheme] = useState<'korean' | 'japanese'>('korean');
  const [isLoading, setIsLoading] = useState(false);
  const [isLiffInitialized, setIsLiffInitialized] = useState(false);

  // Load all circles
  const loadCircles = async () => {
    try {
      setIsLoading(true);
      const allCircles = await CircleService.getAllCircles();
      setCircles(allCircles);
      
      if (user) {
        const userCircleData = await CircleService.getUserCircles(user.id);
        setUserCircles(userCircleData);
      }
    } catch (error) {
      console.error('Error loading circles:', error);
    } finally {
      setIsLoading(false);
    }
  };

  // Load user's staking positions
  const loadStakingPositions = async () => {
    if (!user) return;
    
    try {
      setIsLoading(true);
      const positions = await StakingService.getUserPositions(user.id);
      setStakingPositions(positions);
    } catch (error) {
      console.error('Error loading staking positions:', error);
    } finally {
      setIsLoading(false);
    }
  };

  // Load user achievements
  const loadAchievements = async () => {
    if (!user) return;
    
    try {
      const userAchievements = await GamificationService.getUserAchievements(user.id);
      setAchievements(userAchievements);
    } catch (error) {
      console.error('Error loading achievements:', error);
    }
  };

  // Update user streak
  const updateStreak = async () => {
    if (!user) return;
    
    try {
      const streak = await GamificationService.updateUserStreak(user.id);
      setCurrentStreak(streak);
    } catch (error) {
      console.error('Error updating streak:', error);
    }
  };

  // Load recent activities
  const loadRecentActivities = async () => {
    try {
      const activities = await SocialService.getRecentActivities(20);
      setRecentActivities(activities);
    } catch (error) {
      console.error('Error loading activities:', error);
    }
  };

  // Load initial data when user changes
  useEffect(() => {
    if (user) {
      loadCircles();
      loadStakingPositions();
      loadAchievements();
      updateStreak();
    }
  }, [user]);

  // Load public data on mount
  useEffect(() => {
    loadCircles();
    loadRecentActivities();
    
    // Subscribe to real-time activities
    const unsubscribe = SocialService.subscribeToActivities((activity) => {
      setRecentActivities(prev => [activity, ...prev].slice(0, 20));
    });

    return unsubscribe;
  }, []);

  // Update user settings when locale or theme changes
  useEffect(() => {
    if (user) {
      UserService.updateUserSettings(user.id, {
        language: currentLocale,
        theme: culturalTheme === 'korean' ? 'light' : 'dark',
      });
    }
  }, [user, currentLocale, culturalTheme]);

  const value: AppContextType = {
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
    loadRecentActivities,
    currentLocale,
    setCurrentLocale,
    culturalTheme,
    setCulturalTheme,
    isLoading,
    isLiffInitialized,
    setIsLiffInitialized,
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (context === undefined) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
};