import { supabase } from '@/lib/supabase';
import type { User } from '@/types';

export class UserService {
  static async createOrUpdateUser(lineProfile: any): Promise<User | null> {
    try {
      const userData = {
        line_user_id: lineProfile.userId,
        display_name: lineProfile.displayName,
        picture_url: lineProfile.pictureUrl,
        locale: lineProfile.language || 'en',
        status: 'active',
        last_active_at: new Date().toISOString(),
      };

      const { data, error } = await supabase
        .from('chingu_stake_users')
        .upsert(userData, {
          onConflict: 'line_user_id',
        })
        .select()
        .single();

      if (error) throw error;

      return {
        id: data.id,
        lineUserId: data.line_user_id,
        displayName: data.display_name,
        pictureUrl: data.picture_url,
        locale: data.locale as 'en' | 'ko' | 'ja',
        walletAddress: data.wallet_address,
        joinedAt: new Date(data.joined_at),
      };
    } catch (error) {
      console.error('Error creating/updating user:', error);
      return null;
    }
  }

  static async getUserById(userId: string): Promise<User | null> {
    try {
      const { data, error } = await supabase
        .from('chingu_stake_users')
        .select('*')
        .eq('id', userId)
        .single();

      if (error) throw error;

      return {
        id: data.id,
        lineUserId: data.line_user_id,
        displayName: data.display_name,
        pictureUrl: data.picture_url,
        locale: data.locale as 'en' | 'ko' | 'ja',
        walletAddress: data.wallet_address,
        joinedAt: new Date(data.joined_at),
      };
    } catch (error) {
      console.error('Error fetching user:', error);
      return null;
    }
  }

  static async getUserByLineId(lineUserId: string): Promise<User | null> {
    try {
      const { data, error } = await supabase
        .from('chingu_stake_users')
        .select('*')
        .eq('line_user_id', lineUserId)
        .single();

      if (error) throw error;

      return {
        id: data.id,
        lineUserId: data.line_user_id,
        displayName: data.display_name,
        pictureUrl: data.picture_url,
        locale: data.locale as 'en' | 'ko' | 'ja',
        walletAddress: data.wallet_address,
        joinedAt: new Date(data.joined_at),
      };
    } catch (error) {
      console.error('Error fetching user by LINE ID:', error);
      return null;
    }
  }

  static async updateWalletAddress(userId: string, walletAddress: string): Promise<boolean> {
    try {
      const { error } = await supabase
        .from('chingu_stake_users')
        .update({ wallet_address: walletAddress })
        .eq('id', userId);

      if (error) throw error;
      return true;
    } catch (error) {
      console.error('Error updating wallet address:', error);
      return false;
    }
  }

  static async getUserSummary(userId: string) {
    try {
      const { data, error } = await supabase
        .from('chingu_stake_user_summary')
        .select('*')
        .eq('id', userId)
        .single();

      if (error) throw error;
      return data;
    } catch (error) {
      console.error('Error fetching user summary:', error);
      return null;
    }
  }

  static async updateUserSettings(userId: string, settings: any): Promise<boolean> {
    try {
      const { error } = await supabase
        .from('chingu_stake_user_settings')
        .upsert({
          user_id: userId,
          ...settings,
        }, {
          onConflict: 'user_id',
        });

      if (error) throw error;
      return true;
    } catch (error) {
      console.error('Error updating user settings:', error);
      return false;
    }
  }
}