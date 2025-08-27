import { supabase } from '@/lib/supabase';
import type { Circle, Member } from '@/types';

export class CircleService {
  static async getAllCircles(): Promise<Circle[]> {
    try {
      const { data, error } = await supabase
        .from('chingu_stake_circle_stats')
        .select('*')
        .order('total_staked', { ascending: false });

      if (error) throw error;

      return data.map(circle => ({
        id: circle.id,
        name: circle.name,
        description: circle.description || '',
        creatorId: circle.creator_id,
        memberIds: [], // Will be populated separately
        minStakeAmount: circle.min_stake_amount || 0,
        maxMembers: 100, // Default, should be from circles table
        totalStaked: circle.total_staked,
        culturalTheme: 'korean' as const, // Default, should be from circles table
        rules: [],
        createdAt: new Date(),
        updatedAt: new Date(),
      }));
    } catch (error) {
      console.error('Error fetching circles:', error);
      return [];
    }
  }

  static async getCircleById(circleId: string): Promise<Circle | null> {
    try {
      const { data, error } = await supabase
        .from('chingu_stake_circles')
        .select(`
          *,
          chingu_stake_circle_members!inner(user_id)
        `)
        .eq('id', circleId)
        .single();

      if (error) throw error;

      const memberIds = data.chingu_stake_circle_members?.map((m: any) => m.user_id) || [];

      return {
        id: data.id,
        name: data.name,
        description: data.description || '',
        creatorId: data.creator_id,
        memberIds,
        minStakeAmount: data.min_stake_amount,
        maxMembers: data.max_members,
        totalStaked: data.total_staked,
        culturalTheme: data.cultural_theme,
        rules: data.rules || [],
        createdAt: new Date(data.created_at),
        updatedAt: new Date(data.updated_at),
      };
    } catch (error) {
      console.error('Error fetching circle:', error);
      return null;
    }
  }

  static async getUserCircles(userId: string): Promise<Circle[]> {
    try {
      const { data, error } = await supabase
        .from('chingu_stake_circle_members')
        .select(`
          circle_id,
          chingu_stake_circles!inner(*)
        `)
        .eq('user_id', userId)
        .eq('status', 'active');

      if (error) throw error;

      return data.map((item: any) => ({
        id: item.chingu_stake_circles.id,
        name: item.chingu_stake_circles.name,
        description: item.chingu_stake_circles.description || '',
        creatorId: item.chingu_stake_circles.creator_id,
        memberIds: [],
        minStakeAmount: item.chingu_stake_circles.min_stake_amount,
        maxMembers: item.chingu_stake_circles.max_members,
        totalStaked: item.chingu_stake_circles.total_staked,
        culturalTheme: item.chingu_stake_circles.cultural_theme,
        rules: item.chingu_stake_circles.rules || [],
        createdAt: new Date(item.chingu_stake_circles.created_at),
        updatedAt: new Date(item.chingu_stake_circles.updated_at),
      }));
    } catch (error) {
      console.error('Error fetching user circles:', error);
      return [];
    }
  }

  static async createCircle(circle: Partial<Circle>, creatorId: string): Promise<Circle | null> {
    try {
      const { data: circleData, error: circleError } = await supabase
        .from('chingu_stake_circles')
        .insert({
          name: circle.name,
          description: circle.description,
          creator_id: creatorId,
          min_stake_amount: circle.minStakeAmount || 0,
          max_members: circle.maxMembers || 100,
          cultural_theme: circle.culturalTheme || 'korean',
          rules: circle.rules || [],
          is_public: true,
          status: 'active',
        })
        .select()
        .single();

      if (circleError) throw circleError;

      // Add creator as owner
      const { error: memberError } = await supabase
        .from('chingu_stake_circle_members')
        .insert({
          user_id: creatorId,
          circle_id: circleData.id,
          role: 'owner',
          status: 'active',
        });

      if (memberError) throw memberError;

      return {
        id: circleData.id,
        name: circleData.name,
        description: circleData.description || '',
        creatorId: circleData.creator_id,
        memberIds: [creatorId],
        minStakeAmount: circleData.min_stake_amount,
        maxMembers: circleData.max_members,
        totalStaked: 0,
        culturalTheme: circleData.cultural_theme,
        rules: circleData.rules || [],
        createdAt: new Date(circleData.created_at),
        updatedAt: new Date(circleData.updated_at),
      };
    } catch (error) {
      console.error('Error creating circle:', error);
      return null;
    }
  }

  static async joinCircle(circleId: string, userId: string): Promise<boolean> {
    try {
      console.log('Attempting to join circle:', { circleId, userId });
      
      // Check if user is already a member
      const { data: existingMember } = await supabase
        .from('chingu_stake_circle_members')
        .select('id')
        .eq('user_id', userId)
        .eq('circle_id', circleId)
        .single();

      if (existingMember) {
        console.log('User is already a member of this circle');
        return false;
      }

      const { error } = await supabase
        .from('chingu_stake_circle_members')
        .insert({
          user_id: userId,
          circle_id: circleId,
          role: 'member',
          status: 'active',
        });

      if (error) {
        console.error('Database error joining circle:', error);
        throw error;
      }
      
      console.log('Successfully joined circle, logging social activity...');
      
      // Log social activity
      const { error: activityError } = await supabase
        .from('chingu_stake_social_activities')
        .insert({
          type: 'join',
          user_id: userId,
          circle_id: circleId,
          message: 'joined a staking circle',
        });

      if (activityError) {
        console.error('Error logging social activity:', activityError);
        // Don't fail the whole operation if activity logging fails
      }

      console.log('Circle join completed successfully');
      return true;
    } catch (error) {
      console.error('Error joining circle:', error);
      return false;
    }
  }

  static async leaveCircle(circleId: string, userId: string): Promise<boolean> {
    try {
      const { error } = await supabase
        .from('chingu_stake_circle_members')
        .update({ status: 'inactive' })
        .eq('circle_id', circleId)
        .eq('user_id', userId);

      if (error) throw error;
      return true;
    } catch (error) {
      console.error('Error leaving circle:', error);
      return false;
    }
  }

  static async getCircleMembers(circleId: string): Promise<Member[]> {
    try {
      const { data, error } = await supabase
        .from('chingu_stake_circle_members')
        .select(`
          *,
          chingu_stake_users!inner(display_name, picture_url)
        `)
        .eq('circle_id', circleId)
        .eq('status', 'active');

      if (error) throw error;

      return data.map((member: any) => ({
        userId: member.user_id,
        circleId: member.circle_id,
        role: member.role,
        totalStaked: member.total_staked,
        contributions: member.contributions,
        joinedAt: new Date(member.joined_at),
        rank: member.rank,
        displayName: member.chingu_stake_users.display_name,
        pictureUrl: member.chingu_stake_users.picture_url,
      }));
    } catch (error) {
      console.error('Error fetching circle members:', error);
      return [];
    }
  }

  static async searchCircles(query: string): Promise<Circle[]> {
    try {
      const { data, error } = await supabase
        .from('chingu_stake_circles')
        .select('*')
        .or(`name.ilike.%${query}%,description.ilike.%${query}%`)
        .eq('is_public', true)
        .eq('status', 'active')
        .limit(10);

      if (error) throw error;

      return data.map(circle => ({
        id: circle.id,
        name: circle.name,
        description: circle.description || '',
        creatorId: circle.creator_id,
        memberIds: [],
        minStakeAmount: circle.min_stake_amount,
        maxMembers: circle.max_members,
        totalStaked: circle.total_staked,
        culturalTheme: circle.cultural_theme,
        rules: circle.rules || [],
        createdAt: new Date(circle.created_at),
        updatedAt: new Date(circle.updated_at),
      }));
    } catch (error) {
      console.error('Error searching circles:', error);
      return [];
    }
  }
}