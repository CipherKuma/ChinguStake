import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || 'https://qrsdodlbzjghfxoppcsp.supabase.co';
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY || 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InFyc2RvZGxiempnaGZ4b3BwY3NwIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTQ4NDgwODUsImV4cCI6MjA3MDQyNDA4NX0.tH0OcKi2bP4rMGojkJy-vLV8OJhNKEP42gFeYoRHOQc';

// Check if the anon key is actually a service role key (dangerous!)
if (supabaseAnonKey && supabaseAnonKey.includes('service_role')) {
  console.warn('⚠️ WARNING: You are using a service_role key as the anon key. This is unsafe for client-side use!');
  console.warn('Please get your anon key from Supabase dashboard > Settings > API > anon public key');
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    persistSession: true,
    autoRefreshToken: true,
  },
});

export type Database = {
  public: {
    Tables: {
      chingu_stake_users: {
        Row: {
          id: string;
          line_user_id: string;
          display_name: string;
          picture_url: string | null;
          locale: 'en' | 'ko' | 'ja';
          wallet_address: string | null;
          email: string | null;
          status: 'active' | 'inactive' | 'suspended';
          joined_at: string;
          last_active_at: string;
          created_at: string;
          updated_at: string;
        };
        Insert: Omit<Database['public']['Tables']['chingu_stake_users']['Row'], 'id' | 'created_at' | 'updated_at'>;
        Update: Partial<Database['public']['Tables']['chingu_stake_users']['Insert']>;
      };
      chingu_stake_circles: {
        Row: {
          id: string;
          name: string;
          description: string | null;
          creator_id: string;
          min_stake_amount: number;
          max_members: number;
          total_staked: number;
          cultural_theme: 'korean' | 'japanese';
          rules: any;
          is_public: boolean;
          status: 'active' | 'inactive' | 'paused';
          invite_code: string | null;
          metadata: any;
          created_at: string;
          updated_at: string;
        };
        Insert: Omit<Database['public']['Tables']['chingu_stake_circles']['Row'], 'id' | 'created_at' | 'updated_at'>;
        Update: Partial<Database['public']['Tables']['chingu_stake_circles']['Insert']>;
      };
      chingu_stake_positions: {
        Row: {
          id: string;
          user_id: string;
          circle_id: string;
          amount: number;
          lock_period: number;
          unlock_date: string | null;
          rewards_earned: number;
          rewards_claimed: number;
          status: 'active' | 'locked' | 'unlocked' | 'withdrawn';
          staked_at: string;
          created_at: string;
          updated_at: string;
        };
        Insert: Omit<Database['public']['Tables']['chingu_stake_positions']['Row'], 'id' | 'created_at' | 'updated_at'>;
        Update: Partial<Database['public']['Tables']['chingu_stake_positions']['Insert']>;
      };
      chingu_stake_achievements: {
        Row: {
          id: string;
          title: string;
          description: string | null;
          icon: string | null;
          category: 'staking' | 'social' | 'milestone' | 'special';
          max_progress: number;
          reward_amount: number;
          nft_reward: string | null;
          rarity: 'common' | 'rare' | 'epic' | 'legendary';
          is_active: boolean;
          created_at: string;
          updated_at: string;
        };
        Insert: Omit<Database['public']['Tables']['chingu_stake_achievements']['Row'], 'id' | 'created_at' | 'updated_at'>;
        Update: Partial<Database['public']['Tables']['chingu_stake_achievements']['Insert']>;
      };
      chingu_stake_user_achievements: {
        Row: {
          id: string;
          user_id: string;
          achievement_id: string;
          progress: number;
          completed: boolean;
          reward_claimed: boolean;
          unlocked_at: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: Omit<Database['public']['Tables']['chingu_stake_user_achievements']['Row'], 'id' | 'created_at' | 'updated_at'>;
        Update: Partial<Database['public']['Tables']['chingu_stake_user_achievements']['Insert']>;
      };
      chingu_stake_daily_rewards: {
        Row: {
          id: string;
          user_id: string;
          day_number: number;
          reward_amount: number;
          bonus_reward: number;
          nft_reward: string | null;
          claimed: boolean;
          claimed_at: string | null;
          created_at: string;
        };
        Insert: Omit<Database['public']['Tables']['chingu_stake_daily_rewards']['Row'], 'id' | 'created_at'>;
        Update: Partial<Database['public']['Tables']['chingu_stake_daily_rewards']['Insert']>;
      };
      chingu_stake_transactions: {
        Row: {
          id: string;
          type: 'stake' | 'unstake' | 'reward' | 'penalty' | 'claim';
          user_id: string;
          circle_id: string | null;
          position_id: string | null;
          amount: number;
          fee_amount: number;
          tx_hash: string | null;
          block_number: number | null;
          status: 'pending' | 'completed' | 'failed' | 'cancelled';
          error_message: string | null;
          metadata: any;
          timestamp: string;
          created_at: string;
          updated_at: string;
        };
        Insert: Omit<Database['public']['Tables']['chingu_stake_transactions']['Row'], 'id' | 'created_at' | 'updated_at'>;
        Update: Partial<Database['public']['Tables']['chingu_stake_transactions']['Insert']>;
      };
      chingu_stake_circle_members: {
        Row: {
          id: string;
          user_id: string;
          circle_id: string;
          role: 'owner' | 'admin' | 'member';
          total_staked: number;
          contributions: number;
          rank: number | null;
          status: 'active' | 'inactive' | 'banned';
          joined_at: string;
          created_at: string;
          updated_at: string;
        };
        Insert: Omit<Database['public']['Tables']['chingu_stake_circle_members']['Row'], 'id' | 'created_at' | 'updated_at'>;
        Update: Partial<Database['public']['Tables']['chingu_stake_circle_members']['Insert']>;
      };
      chingu_stake_user_streaks: {
        Row: {
          id: string;
          user_id: string;
          current_streak: number;
          longest_streak: number;
          last_checkin_date: string | null;
          total_checkins: number;
          created_at: string;
          updated_at: string;
        };
        Insert: Omit<Database['public']['Tables']['chingu_stake_user_streaks']['Row'], 'id' | 'created_at' | 'updated_at'>;
        Update: Partial<Database['public']['Tables']['chingu_stake_user_streaks']['Insert']>;
      };
      chingu_stake_leaderboard: {
        Row: {
          id: string;
          user_id: string;
          leaderboard_type: 'amount' | 'hours' | 'achievements' | 'referrals';
          value: number;
          rank: number | null;
          previous_rank: number | null;
          change: 'up' | 'down' | 'same' | null;
          period: 'daily' | 'weekly' | 'monthly' | 'all_time';
          calculated_at: string;
          created_at: string;
          updated_at: string;
        };
        Insert: Omit<Database['public']['Tables']['chingu_stake_leaderboard']['Row'], 'id' | 'created_at' | 'updated_at'>;
        Update: Partial<Database['public']['Tables']['chingu_stake_leaderboard']['Insert']>;
      };
      chingu_stake_social_activities: {
        Row: {
          id: string;
          type: 'stake' | 'join' | 'achievement' | 'referral' | 'milestone' | 'unstake';
          user_id: string;
          circle_id: string | null;
          achievement_id: string | null;
          message: string;
          amount: number | null;
          metadata: any;
          is_public: boolean;
          created_at: string;
        };
        Insert: Omit<Database['public']['Tables']['chingu_stake_social_activities']['Row'], 'id' | 'created_at'>;
        Update: Partial<Database['public']['Tables']['chingu_stake_social_activities']['Insert']>;
      };
    };
    Views: {
      chingu_stake_user_summary: {
        Row: {
          id: string;
          line_user_id: string;
          display_name: string;
          picture_url: string | null;
          total_staked: number;
          total_rewards_earned: number;
          total_rewards_claimed: number;
          circles_joined: number;
          active_positions: number;
          last_stake_date: string | null;
        };
      };
      chingu_stake_circle_stats: {
        Row: {
          id: string;
          name: string;
          description: string | null;
          creator_id: string;
          total_staked: number;
          member_count: number;
          position_count: number;
          avg_stake_amount: number | null;
          max_stake_amount: number | null;
          min_stake_amount: number | null;
        };
      };
      chingu_stake_leaderboard_amount: {
        Row: {
          user_id: string;
          display_name: string;
          picture_url: string | null;
          total_amount: number;
          rank: number;
        };
      };
      chingu_stake_leaderboard_hours: {
        Row: {
          user_id: string;
          display_name: string;
          picture_url: string | null;
          kaia_hours: number;
          rank: number;
        };
      };
      chingu_stake_recent_activities: {
        Row: {
          id: string;
          type: string;
          user_name: string;
          user_avatar: string | null;
          circle_name: string | null;
          achievement_title: string | null;
          message: string;
          amount: number | null;
          created_at: string;
        };
      };
    };
  };
};