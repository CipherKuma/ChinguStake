import { supabase } from '@/lib/supabase';
import type { Achievement } from '@/components/Gamification/Achievements';

export class GamificationService {
  static async getUserAchievements(userId: string): Promise<Achievement[]> {
    try {
      const { data, error } = await supabase
        .from('chingu_stake_user_achievements')
        .select(`
          *,
          chingu_stake_achievements!inner(*)
        `)
        .eq('user_id', userId);

      if (error) throw error;

      // Get all achievements to show locked ones too
      const { data: allAchievements } = await supabase
        .from('chingu_stake_achievements')
        .select('*')
        .eq('is_active', true);

      const userAchievementsMap = new Map(
        data.map(ua => [ua.achievement_id, ua])
      );

      return (allAchievements || []).map(achievement => {
        const userAchievement = userAchievementsMap.get(achievement.id);
        
        return {
          id: achievement.id,
          title: achievement.title,
          description: achievement.description || '',
          icon: achievement.icon || '🏆',
          progress: userAchievement?.progress || 0,
          maxProgress: achievement.max_progress,
          completed: userAchievement?.completed || false,
          reward: achievement.reward_amount,
          nftReward: achievement.nft_reward,
          rarity: achievement.rarity,
          unlockedAt: userAchievement?.unlocked_at 
            ? new Date(userAchievement.unlocked_at)
            : undefined,
        };
      });
    } catch (error) {
      console.error('Error fetching user achievements:', error);
      return [];
    }
  }

  static async updateAchievementProgress(
    userId: string, 
    achievementId: string, 
    progress: number
  ): Promise<boolean> {
    try {
      // Get achievement details
      const { data: achievement } = await supabase
        .from('chingu_stake_achievements')
        .select('*')
        .eq('id', achievementId)
        .single();

      if (!achievement) return false;

      const completed = progress >= achievement.max_progress;
      const unlocked_at = completed ? new Date().toISOString() : null;

      const { error } = await supabase
        .from('chingu_stake_user_achievements')
        .upsert({
          user_id: userId,
          achievement_id: achievementId,
          progress: Math.min(progress, achievement.max_progress),
          completed,
          unlocked_at,
        }, {
          onConflict: 'user_id,achievement_id',
        });

      if (error) throw error;

      // Log social activity if completed
      if (completed) {
        await supabase
          .from('chingu_stake_social_activities')
          .insert({
            type: 'achievement',
            user_id: userId,
            achievement_id: achievementId,
            message: `unlocked ${achievement.title}`,
          });
      }

      return true;
    } catch (error) {
      console.error('Error updating achievement progress:', error);
      return false;
    }
  }

  static async claimAchievementReward(userId: string, achievementId: string): Promise<boolean> {
    try {
      const { error } = await supabase
        .from('chingu_stake_user_achievements')
        .update({ reward_claimed: true })
        .eq('user_id', userId)
        .eq('achievement_id', achievementId)
        .eq('completed', true);

      if (error) throw error;
      return true;
    } catch (error) {
      console.error('Error claiming achievement reward:', error);
      return false;
    }
  }

  static async getUserStreak(userId: string) {
    try {
      const { data, error } = await supabase
        .from('chingu_stake_user_streaks')
        .select('*')
        .eq('user_id', userId)
        .single();

      if (error && error.code !== 'PGRST116') throw error; // PGRST116 = no rows

      return data || {
        current_streak: 0,
        longest_streak: 0,
        last_checkin_date: null,
        total_checkins: 0,
      };
    } catch (error) {
      console.error('Error fetching user streak:', error);
      return {
        current_streak: 0,
        longest_streak: 0,
        last_checkin_date: null,
        total_checkins: 0,
      };
    }
  }

  static async updateUserStreak(userId: string): Promise<number> {
    try {
      const streak = await this.getUserStreak(userId);
      const today = new Date().toISOString().split('T')[0];
      const lastCheckin = streak.last_checkin_date;
      
      let newStreak = 1;
      if (lastCheckin) {
        const lastDate = new Date(lastCheckin);
        const yesterday = new Date();
        yesterday.setDate(yesterday.getDate() - 1);
        
        if (lastCheckin === today) {
          return streak.current_streak; // Already checked in today
        } else if (lastDate.toISOString().split('T')[0] === yesterday.toISOString().split('T')[0]) {
          newStreak = streak.current_streak + 1;
        }
      }

      const longestStreak = Math.max(newStreak, streak.longest_streak || 0);

      const { error } = await supabase
        .from('chingu_stake_user_streaks')
        .upsert({
          user_id: userId,
          current_streak: newStreak,
          longest_streak: longestStreak,
          last_checkin_date: today,
          total_checkins: (streak.total_checkins || 0) + 1,
        }, {
          onConflict: 'user_id',
        });

      if (error) throw error;

      // Check for streak achievements
      if (newStreak === 7) {
        await this.updateAchievementProgress(userId, 'streak-7-days', 7);
      } else if (newStreak === 30) {
        await this.updateAchievementProgress(userId, 'streak-30-days', 30);
      }

      return newStreak;
    } catch (error) {
      console.error('Error updating user streak:', error);
      return 0;
    }
  }

  static async getDailyRewards(userId: string) {
    try {
      const { data, error } = await supabase
        .from('chingu_stake_daily_rewards')
        .select('*')
        .eq('user_id', userId)
        .order('day_number', { ascending: true });

      if (error) throw error;
      return data || [];
    } catch (error) {
      console.error('Error fetching daily rewards:', error);
      return [];
    }
  }

  static async claimDailyReward(userId: string, dayNumber: number): Promise<boolean> {
    try {
      // Check if can claim
      const streak = await this.getUserStreak(userId);
      if (streak.current_streak < dayNumber) return false;

      // Define reward amounts
      const rewards: Record<number, { amount: number; bonus?: number; nft?: string }> = {
        1: { amount: 10 },
        7: { amount: 500, bonus: 100 },
        14: { amount: 1000, bonus: 200, nft: 'Silver Staker NFT' },
        21: { amount: 1500, bonus: 300 },
        30: { amount: 3000, bonus: 500, nft: 'Gold Staker NFT' },
      };

      const defaultReward = dayNumber * 10;
      const reward = rewards[dayNumber] || { amount: defaultReward };

      const { error } = await supabase
        .from('chingu_stake_daily_rewards')
        .upsert({
          user_id: userId,
          day_number: dayNumber,
          reward_amount: reward.amount,
          bonus_reward: reward.bonus || 0,
          nft_reward: reward.nft,
          claimed: true,
          claimed_at: new Date().toISOString(),
        }, {
          onConflict: 'user_id,day_number',
        });

      if (error) throw error;
      return true;
    } catch (error) {
      console.error('Error claiming daily reward:', error);
      return false;
    }
  }

  static async getLeaderboard(type: 'amount' | 'hours', limit: number = 20) {
    try {
      const view = type === 'amount' 
        ? 'chingu_stake_leaderboard_amount'
        : 'chingu_stake_leaderboard_hours';

      const { data, error } = await supabase
        .from(view)
        .select('*')
        .limit(limit);

      if (error) throw error;
      return data || [];
    } catch (error) {
      console.error('Error fetching leaderboard:', error);
      return [];
    }
  }

  static async getContactsLeaderboard(userId: string) {
    // This would need LINE contacts integration
    // For now, return user's circle members as "contacts"
    try {
      const { data: userCircles } = await supabase
        .from('chingu_stake_circle_members')
        .select('circle_id')
        .eq('user_id', userId)
        .eq('status', 'active');

      if (!userCircles || userCircles.length === 0) return [];

      const circleIds = userCircles.map(c => c.circle_id);

      const { data, error } = await supabase
        .from('chingu_stake_circle_members')
        .select(`
          user_id,
          total_staked,
          chingu_stake_users!inner(display_name, picture_url)
        `)
        .in('circle_id', circleIds)
        .eq('status', 'active')
        .order('total_staked', { ascending: false })
        .limit(20);

      if (error) throw error;

      return (data || []).map((item: any, index) => ({
        rank: index + 1,
        userId: item.user_id,
        displayName: Array.isArray(item.chingu_stake_users) ? 
          item.chingu_stake_users[0]?.display_name || 'Unknown' : 
          item.chingu_stake_users?.display_name || 'Unknown',
        pictureUrl: Array.isArray(item.chingu_stake_users) ? 
          item.chingu_stake_users[0]?.picture_url || '' : 
          item.chingu_stake_users?.picture_url || '',
        totalStaked: item.total_staked,
        isContact: item.user_id !== userId,
      }));
    } catch (error) {
      console.error('Error fetching contacts leaderboard:', error);
      return [];
    }
  }
}