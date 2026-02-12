import { supabase } from '../supabase';
import { locationService } from '../location';

export interface SwipeData {
  swiperId: string;
  swipedUserId: string;
  action: 'like' | 'pass' | 'super_like';
  matchType: 'dating' | 'friends';
  distanceMiles?: number;
}

export interface Match {
  id: string;
  userId: string;
  matchedUserId: string;
  matchType: 'dating' | 'friends';
  compatibilityScore: number;
  matchedAt: string;
  lastMessageAt?: string;
  otherUser: {
    id: string;
    displayName: string;
    avatarUrl?: string;
    vanVerified: boolean;
    currentLocation?: string;
  };
}

export interface CompatibilityResult {
  score: number;
  breakdown: {
    interests: string[];
    travelStyles: string[];
    distance: number;
    vanCompatibility: boolean;
  };
}

interface ProfileData {
  user_id: string;
  display_name: string;
  avatar_url?: string;
  bio?: string;
  van_type?: string;
  van_name?: string;
  interests: string[];
  travel_style: string[];
  current_location_name?: string;
  current_location?: {
    type: string;
    coordinates: [number, number];
  };
  looking_for?: string[];
  users: {
    van_verified: boolean;
    trust_score: number;
    vouch_count: number;
  }[];
}

interface NearbyUser {
  user_id: string;
}

export class MatchesAPI {
  async swipe(data: SwipeData): Promise<{ matched: boolean; matchId?: string }> {
    try {
      // Record swipe
      const { error: swipeError } = await supabase
        .from('swipe_history')
        .insert({
          swiper_id: data.swiperId,
          swiped_user_id: data.swipedUserId,
          action: data.action,
          match_type: data.matchType,
          distance_miles: data.distanceMiles,
          created_at: new Date().toISOString(),
        });

      if (swipeError) throw swipeError;

      // If it's a pass, no need to check for match
      if (data.action === 'pass') {
        return { matched: false };
      }

      // Check if the other user has already liked this user
      const { data: mutualLike, error: mutualError } = await supabase
        .from('swipe_history')
        .select('*')
        .eq('swiper_id', data.swipedUserId)
        .eq('swiped_user_id', data.swiperId)
        .in('action', ['like', 'super_like'])
        .single();

      if (mutualError && mutualError.code !== 'PGRST116') {
        throw mutualError;
      }

      // If mutual like exists, create a match
      if (mutualLike) {
        // Calculate compatibility score
        const compatibility = await this.calculateCompatibility(
          data.swiperId,
          data.swipedUserId
        );

        // Create match
        const { data: match, error: matchError } = await supabase
          .from('matches')
          .insert({
            user1_id: data.swiperId,
            user2_id: data.swipedUserId,
            match_type: data.matchType,
            status: 'accepted',
            compatibility_score: compatibility.score,
            matched_at: new Date().toISOString(),
          })
          .select()
          .single();

        if (matchError) throw matchError;

        // Create conversation
        await supabase.from('conversations').insert({
          user1_id: data.swiperId,
          user2_id: data.swipedUserId,
          match_id: match.id,
          created_at: new Date().toISOString(),
        });

        return { matched: true, matchId: match.id };
      }

      return { matched: false };
    } catch (error) {
      console.error('Error processing swipe:', error);
      throw error;
    }
  }

  async getMatches(userId: string): Promise<Match[]> {
    try {
      const { data, error } = await supabase
        .from('matches')
        .select(`
          id,
          match_type,
          compatibility_score,
          matched_at,
          user1_id,
          user2_id,
          conversations!inner (
            last_message_at,
            last_message_text
          ),
          user1:profiles!user1_id(
            user_id,
            display_name,
            avatar_url,
            van_verified,
            current_location_name
          ),
          user2:profiles!user2_id(
            user_id,
            display_name,
            avatar_url,
            van_verified,
            current_location_name
          )
        `)
        .or(`user1_id.eq.${userId},user2_id.eq.${userId}`)
        .eq('status', 'accepted')
        .order('matched_at', { ascending: false });

      if (error) throw error;

      return data.map((match: any) => {
        const isUser1 = match.user1_id === userId;
        const otherUser = isUser1 ? match.user2 : match.user1;

        return {
          id: match.id,
          userId: isUser1 ? match.user2_id : match.user1_id,
          matchedUserId: isUser1 ? match.user1_id : match.user2_id,
          matchType: match.match_type,
          compatibilityScore: match.compatibility_score,
          matchedAt: match.matched_at,
          lastMessageAt: match.conversations?.[0]?.last_message_at,
          otherUser: {
            id: otherUser.user_id,
            displayName: otherUser.display_name,
            avatarUrl: otherUser.avatar_url,
            vanVerified: otherUser.van_verified,
            currentLocation: otherUser.current_location_name,
          },
        };
      });
    } catch (error) {
      console.error('Error fetching matches:', error);
      throw error;
    }
  }

  async getPotentialMatches(
    userId: string,
    matchType: 'dating' | 'friends',
    options?: {
      limit?: number;
      maxDistance?: number;
      minAge?: number;
      maxAge?: number;
    }
  ): Promise<any[]> {
    try {
      // Get user's preferences
      const { data: profile } = await supabase
        .from('profiles')
        .select('*, current_location')
        .eq('user_id', userId)
        .single();

      // Get users the current user has already swiped on
      const { data: swipedUsers } = await supabase
        .from('swipe_history')
        .select('swiped_user_id')
        .eq('swiper_id', userId);

      const swipedUserIds = swipedUsers?.map((s) => s.swiped_user_id) || [];

      // Get potential matches
      let query = supabase
        .from('profiles')
        .select(`
          user_id,
          display_name,
          avatar_url,
          bio,
          van_type,
          van_name,
          interests,
          travel_style,
          current_location,
          current_location_name,
          users!inner (
            van_verified,
            trust_score,
            vouch_count
          )
        `)
        .neq('user_id', userId)
        .not('user_id', 'in', `(${swipedUserIds.join(',')})`)
        .eq('users.van_verified', true)
        .limit(options?.limit || 20);

      // Apply filters
      if (profile?.looking_for?.length > 0) {
        query = query.overlaps('looking_for', profile.looking_for);
      }

      if (options?.maxDistance && profile?.current_location) {
        // Filter by distance using PostGIS
        const { data: nearbyUsers } = await supabase
          .rpc('get_nearby_users', {
            lat: profile.current_location.coordinates[1],
            lng: profile.current_location.coordinates[0],
            radius_miles: options.maxDistance,
          });

        const nearbyUserIds = nearbyUsers?.map((u: NearbyUser) => u.user_id) || [];
        query = query.in('user_id', nearbyUserIds);
      }

      const { data, error } = await query;

      if (error) throw error;


      const potentialMatches = await Promise.all(
        (data || []).map(async (user: ProfileData) => {
          const compatibility = await this.calculateCompatibility(userId, user.user_id);
          
          let distance = null;
          if (profile?.current_location && user.current_location) {
            distance = await locationService.calculateDistance(
              profile.current_location.coordinates[1],
              profile.current_location.coordinates[0],
              user.current_location.coordinates[1],
              user.current_location.coordinates[0]
            );
          }

          return {
            ...user,
            compatibility_score: compatibility.score,
            compatibility_breakdown: compatibility.breakdown,
            distance_miles: distance,
          };
        })
      );

      // Sort by compatibility score and distance
      return potentialMatches.sort((a, b) => {
        if (a.compatibility_score !== b.compatibility_score) {
          return b.compatibility_score - a.compatibility_score;
        }
        return (a.distance_miles || Infinity) - (b.distance_miles || Infinity);
      });
    } catch (error) {
      console.error('Error fetching potential matches:', error);
      throw error;
    }
  }

  async calculateCompatibility(
    userId1: string,
    userId2: string
  ): Promise<CompatibilityResult> {
    try {
      const { data, error } = await supabase.functions.invoke('match-algorithm', {
        body: { userId1, userId2 },
      });

      if (error) throw error;

      return {
        score: data.compatibilityScore,
        breakdown: {
          interests: data.breakdown.interests || [],
          travelStyles: data.breakdown.travelStyles || [],
          distance: data.breakdown.distance || 0,
          vanCompatibility: data.breakdown.vanCompatibility || false,
        },
      };
    } catch (error) {
      console.error('Error calculating compatibility:', error);
      return {
        score: 50,
        breakdown: {
          interests: [],
          travelStyles: [],
          distance: 0,
          vanCompatibility: false,
        },
      };
    }
  }

  async unmatch(userId: string, matchId: string): Promise<void> {
    try {
      const { error } = await supabase
        .from('matches')
        .update({
          status: 'unmatched',
          unmatched_at: new Date().toISOString(),
          unmatched_by: userId,
        })
        .eq('id', matchId);

      if (error) throw error;

      // Archive conversation
      await supabase
        .from('conversations')
        .update({
          is_active: false,
          archived_by_user1: true,
          archived_by_user2: true,
        })
        .eq('match_id', matchId);
    } catch (error) {
      console.error('Error unmatching:', error);
      throw error;
    }
  }

  async getSwipeHistory(userId: string): Promise<any[]> {
    try {
      const { data, error } = await supabase
        .from('swipe_history')
        .select(`
          *,
          swiped_user:profiles!swiped_user_id(
            display_name,
            avatar_url
          )
        `)
        .eq('swiper_id', userId)
        .order('created_at', { ascending: false })
        .limit(100);

      if (error) throw error;
      return data;
    } catch (error) {
      console.error('Error fetching swipe history:', error);
      throw error;
    }
  }

  async getDailyLikesRemaining(userId: string): Promise<number> {
    try {
      // Get user's subscription tier
      const { data: user } = await supabase
        .from('users')
        .select('subscription_tier')
        .eq('id', userId)
        .single();

      // Free users get 10 likes per day
      if (user?.subscription_tier === 'free') {
        const today = new Date().toISOString().split('T')[0];
        
        const { count, error } = await supabase
          .from('swipe_history')
          .select('*', { count: 'exact', head: true })
          .eq('swiper_id', userId)
          .in('action', ['like', 'super_like'])
          .gte('created_at', today);

        if (error) throw error;

        return Math.max(0, 10 - (count || 0));
      }

      // Premium users have unlimited likes
      return Infinity;
    } catch (error) {
      console.error('Error getting daily likes remaining:', error);
      return 0;
    }
  }

  async getSuperLikesRemaining(userId: string): Promise<number> {
    try {
      // Check if user has super likes from purchases
      const { data: purchases } = await supabase
        .from('purchases')
        .select('remaining_quantity')
        .eq('user_id', userId)
        .eq('product_id', 'super_like_pack')
        .eq('status', 'completed')
        .single();

      return purchases?.remaining_quantity || 0;
    } catch (error) {
      console.error('Error getting super likes remaining:', error);
      return 0;
    }
  }

  async useSuperLike(userId: string): Promise<void> {
    try {
      const { error } = await supabase.rpc('use_super_like', {
        user_id: userId,
      });

      if (error) throw error;
    } catch (error) {
      console.error('Error using super like:', error);
      throw error;
    }
  }
}

export const matchesAPI = new MatchesAPI();