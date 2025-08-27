import { supabase } from '@/lib/supabase';

export interface SocialActivity {
  id: string;
  type: 'stake' | 'join' | 'achievement' | 'referral' | 'milestone' | 'unstake';
  userName: string;
  userAvatar: string | null;
  circleName: string | null;
  achievementTitle: string | null;
  message: string;
  amount: number | null;
  createdAt: Date;
}

export class SocialService {
  static async getRecentActivities(limit: number = 50): Promise<SocialActivity[]> {
    try {
      const { data, error } = await supabase
        .from('chingu_stake_recent_activities')
        .select('*')
        .limit(limit);

      if (error) throw error;

      return (data || []).map(activity => ({
        id: activity.id,
        type: activity.type as SocialActivity['type'],
        userName: activity.user_name,
        userAvatar: activity.user_avatar,
        circleName: activity.circle_name,
        achievementTitle: activity.achievement_title,
        message: activity.message,
        amount: activity.amount,
        createdAt: new Date(activity.created_at),
      }));
    } catch (error) {
      console.error('Error fetching recent activities:', error);
      return [];
    }
  }

  static async getUserActivities(userId: string, limit: number = 20): Promise<SocialActivity[]> {
    try {
      const { data, error } = await supabase
        .from('chingu_stake_social_activities')
        .select(`
          *,
          chingu_stake_users!inner(display_name, picture_url),
          chingu_stake_circles(name),
          chingu_stake_achievements(title)
        `)
        .eq('user_id', userId)
        .order('created_at', { ascending: false })
        .limit(limit);

      if (error) throw error;

      return (data || []).map(activity => ({
        id: activity.id,
        type: activity.type,
        userName: activity.chingu_stake_users.display_name,
        userAvatar: activity.chingu_stake_users.picture_url,
        circleName: activity.chingu_stake_circles?.name || null,
        achievementTitle: activity.chingu_stake_achievements?.title || null,
        message: activity.message,
        amount: activity.amount,
        createdAt: new Date(activity.created_at),
      }));
    } catch (error) {
      console.error('Error fetching user activities:', error);
      return [];
    }
  }

  static async getCircleActivities(circleId: string, limit: number = 20): Promise<SocialActivity[]> {
    try {
      const { data, error } = await supabase
        .from('chingu_stake_social_activities')
        .select(`
          *,
          chingu_stake_users!inner(display_name, picture_url),
          chingu_stake_circles!inner(name),
          chingu_stake_achievements(title)
        `)
        .eq('circle_id', circleId)
        .order('created_at', { ascending: false })
        .limit(limit);

      if (error) throw error;

      return (data || []).map(activity => ({
        id: activity.id,
        type: activity.type,
        userName: activity.chingu_stake_users.display_name,
        userAvatar: activity.chingu_stake_users.picture_url,
        circleName: activity.chingu_stake_circles.name,
        achievementTitle: activity.chingu_stake_achievements?.title || null,
        message: activity.message,
        amount: activity.amount,
        createdAt: new Date(activity.created_at),
      }));
    } catch (error) {
      console.error('Error fetching circle activities:', error);
      return [];
    }
  }

  static async logActivity(
    type: SocialActivity['type'],
    userId: string,
    message: string,
    metadata?: {
      circleId?: string;
      achievementId?: string;
      amount?: number;
    }
  ): Promise<boolean> {
    try {
      const { error } = await supabase
        .from('chingu_stake_social_activities')
        .insert({
          type,
          user_id: userId,
          circle_id: metadata?.circleId,
          achievement_id: metadata?.achievementId,
          message,
          amount: metadata?.amount,
          is_public: true,
        });

      if (error) throw error;
      return true;
    } catch (error) {
      console.error('Error logging activity:', error);
      return false;
    }
  }

  static async getReferralStats(userId: string) {
    try {
      const { data, error } = await supabase
        .from('chingu_stake_referrals')
        .select('*')
        .eq('referrer_id', userId);

      if (error) throw error;

      const totalReferrals = data?.length || 0;
      const completedReferrals = data?.filter(r => r.status === 'completed').length || 0;
      const totalRewards = data?.reduce((sum, r) => sum + (r.reward_amount || 0), 0) || 0;
      const unclaimedRewards = data?.filter(r => !r.reward_claimed)
        .reduce((sum, r) => sum + (r.reward_amount || 0), 0) || 0;

      return {
        totalReferrals,
        completedReferrals,
        totalRewards,
        unclaimedRewards,
      };
    } catch (error) {
      console.error('Error fetching referral stats:', error);
      return {
        totalReferrals: 0,
        completedReferrals: 0,
        totalRewards: 0,
        unclaimedRewards: 0,
      };
    }
  }

  static async createReferral(referrerId: string, referredId: string): Promise<boolean> {
    try {
      const { error } = await supabase
        .from('chingu_stake_referrals')
        .insert({
          referrer_id: referrerId,
          referred_id: referredId,
          reward_amount: 100, // Default reward
          status: 'pending',
        });

      if (error) throw error;

      // Log social activity
      await this.logActivity('referral', referrerId, 'invited a friend to ChinguStake');

      return true;
    } catch (error) {
      console.error('Error creating referral:', error);
      return false;
    }
  }

  static async claimReferralRewards(userId: string): Promise<number> {
    try {
      // Get unclaimed rewards
      const { data: referrals, error: fetchError } = await supabase
        .from('chingu_stake_referrals')
        .select('*')
        .eq('referrer_id', userId)
        .eq('reward_claimed', false)
        .eq('status', 'completed');

      if (fetchError) throw fetchError;
      if (!referrals || referrals.length === 0) return 0;

      const totalRewards = referrals.reduce((sum, r) => sum + (r.reward_amount || 0), 0);
      const referralIds = referrals.map(r => r.id);

      // Mark as claimed
      const { error: updateError } = await supabase
        .from('chingu_stake_referrals')
        .update({ reward_claimed: true })
        .in('id', referralIds);

      if (updateError) throw updateError;

      return totalRewards;
    } catch (error) {
      console.error('Error claiming referral rewards:', error);
      return 0;
    }
  }

  // Real-time subscription for live activities
  static subscribeToActivities(callback: (activity: SocialActivity) => void) {
    const channel = supabase
      .channel('social-activities')
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'chingu_stake_social_activities',
        },
        async (payload) => {
          // Fetch full activity data with joins
          const { data } = await supabase
            .from('chingu_stake_recent_activities')
            .select('*')
            .eq('id', payload.new.id)
            .single();

          if (data) {
            callback({
              id: data.id,
              type: data.type as SocialActivity['type'],
              userName: data.user_name,
              userAvatar: data.user_avatar,
              circleName: data.circle_name,
              achievementTitle: data.achievement_title,
              message: data.message,
              amount: data.amount,
              createdAt: new Date(data.created_at),
            });
          }
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }
}