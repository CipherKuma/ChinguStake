import { supabase } from '@/lib/supabase';
import type { StakingPosition, Transaction } from '@/types';

export class StakingService {
  static async getUserPositions(userId: string): Promise<StakingPosition[]> {
    try {
      const { data, error } = await supabase
        .from('chingu_stake_positions')
        .select('*')
        .eq('user_id', userId)
        .eq('status', 'active');

      if (error) throw error;

      return data.map(position => ({
        id: position.id,
        userId: position.user_id,
        circleId: position.circle_id,
        amount: position.amount,
        stakedAt: new Date(position.staked_at),
        lockPeriod: position.lock_period,
        rewards: position.rewards_earned,
        claimed: position.rewards_claimed > 0,
      }));
    } catch (error) {
      console.error('Error fetching user positions:', error);
      return [];
    }
  }

  static async getCirclePositions(circleId: string): Promise<StakingPosition[]> {
    try {
      const { data, error } = await supabase
        .from('chingu_stake_positions')
        .select('*')
        .eq('circle_id', circleId)
        .eq('status', 'active');

      if (error) throw error;

      return data.map(position => ({
        id: position.id,
        userId: position.user_id,
        circleId: position.circle_id,
        amount: position.amount,
        stakedAt: new Date(position.staked_at),
        lockPeriod: position.lock_period,
        rewards: position.rewards_earned,
        claimed: position.rewards_claimed > 0,
      }));
    } catch (error) {
      console.error('Error fetching circle positions:', error);
      return [];
    }
  }

  static async createStakingPosition(
    userId: string,
    circleId: string,
    amount: number,
    lockPeriod: number = 0
  ): Promise<StakingPosition | null> {
    try {
      // Create position
      const unlockDate = lockPeriod > 0 
        ? new Date(Date.now() + lockPeriod * 24 * 60 * 60 * 1000).toISOString()
        : null;

      const { data: positionData, error: positionError } = await supabase
        .from('chingu_stake_positions')
        .insert({
          user_id: userId,
          circle_id: circleId,
          amount,
          lock_period: lockPeriod,
          unlock_date: unlockDate,
          status: lockPeriod > 0 ? 'locked' : 'active',
        })
        .select()
        .single();

      if (positionError) throw positionError;

      // Create transaction record
      const { error: txError } = await supabase
        .from('chingu_stake_transactions')
        .insert({
          type: 'stake',
          user_id: userId,
          circle_id: circleId,
          position_id: positionData.id,
          amount,
          status: 'completed',
        });

      if (txError) throw txError;

      // Log social activity
      await supabase
        .from('chingu_stake_social_activities')
        .insert({
          type: 'stake',
          user_id: userId,
          circle_id: circleId,
          message: `staked ${amount} KAIA`,
          amount,
        });

      return {
        id: positionData.id,
        userId: positionData.user_id,
        circleId: positionData.circle_id,
        amount: positionData.amount,
        stakedAt: new Date(positionData.staked_at),
        lockPeriod: positionData.lock_period,
        rewards: 0,
        claimed: false,
      };
    } catch (error) {
      console.error('Error creating staking position:', error);
      return null;
    }
  }

  static async unstakePosition(positionId: string): Promise<boolean> {
    try {
      // Get position details
      const { data: position, error: fetchError } = await supabase
        .from('chingu_stake_positions')
        .select('*')
        .eq('id', positionId)
        .single();

      if (fetchError) throw fetchError;

      // Check if position can be unstaked
      if (position.unlock_date && new Date(position.unlock_date) > new Date()) {
        console.error('Position is still locked');
        return false;
      }

      // Update position status
      const { error: updateError } = await supabase
        .from('chingu_stake_positions')
        .update({ status: 'withdrawn' })
        .eq('id', positionId);

      if (updateError) throw updateError;

      // Create transaction record
      const { error: txError } = await supabase
        .from('chingu_stake_transactions')
        .insert({
          type: 'unstake',
          user_id: position.user_id,
          circle_id: position.circle_id,
          position_id: positionId,
          amount: position.amount,
          status: 'completed',
        });

      if (txError) throw txError;

      // Log social activity
      await supabase
        .from('chingu_stake_social_activities')
        .insert({
          type: 'unstake',
          user_id: position.user_id,
          circle_id: position.circle_id,
          message: `unstaked ${position.amount} KAIA`,
          amount: position.amount,
        });

      return true;
    } catch (error) {
      console.error('Error unstaking position:', error);
      return false;
    }
  }

  static async claimRewards(positionId: string): Promise<number> {
    try {
      const { data: position, error: fetchError } = await supabase
        .from('chingu_stake_positions')
        .select('*')
        .eq('id', positionId)
        .single();

      if (fetchError) throw fetchError;

      const unclaimedRewards = position.rewards_earned - position.rewards_claimed;
      if (unclaimedRewards <= 0) return 0;

      // Update claimed rewards
      const { error: updateError } = await supabase
        .from('chingu_stake_positions')
        .update({ rewards_claimed: position.rewards_earned })
        .eq('id', positionId);

      if (updateError) throw updateError;

      // Create transaction record
      await supabase
        .from('chingu_stake_transactions')
        .insert({
          type: 'claim',
          user_id: position.user_id,
          circle_id: position.circle_id,
          position_id: positionId,
          amount: unclaimedRewards,
          status: 'completed',
        });

      return unclaimedRewards;
    } catch (error) {
      console.error('Error claiming rewards:', error);
      return 0;
    }
  }

  static async getUserTransactions(userId: string, limit: number = 50): Promise<Transaction[]> {
    try {
      const { data, error } = await supabase
        .from('chingu_stake_transactions')
        .select('*')
        .eq('user_id', userId)
        .order('timestamp', { ascending: false })
        .limit(limit);

      if (error) throw error;

      return data.map(tx => ({
        id: tx.id,
        type: tx.type,
        userId: tx.user_id,
        circleId: tx.circle_id || '',
        amount: tx.amount,
        timestamp: new Date(tx.timestamp),
        txHash: tx.tx_hash,
        status: tx.status,
      }));
    } catch (error) {
      console.error('Error fetching transactions:', error);
      return [];
    }
  }

  static async calculateAPY(circleId: string): Promise<number> {
    // Simple APY calculation - can be enhanced based on business logic
    try {
      const { data, error } = await supabase
        .from('chingu_stake_circles')
        .select('total_staked')
        .eq('id', circleId)
        .single();

      if (error) throw error;

      // Base APY with bonuses based on total staked
      const baseAPY = 8;
      const bonus = Math.min(data.total_staked / 100000, 4); // Max 4% bonus
      return baseAPY + bonus;
    } catch (error) {
      console.error('Error calculating APY:', error);
      return 8; // Default APY
    }
  }
}