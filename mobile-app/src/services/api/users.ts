import { supabase } from '../supabase';

export interface User {
  id: string;
  email: string;
  displayName: string;
  avatarUrl?: string;
  bio?: string;
  vanType?: string;
  vanName?: string;
  vanVerified: boolean;
  trustScore: number;
  vouchCount: number;
  verifiedMeetupCount?: number;
  interests: string[];
  travelStyle: string[];
  vanPhotos?: string[];
  currentLocation?: {
    latitude: number;
    longitude: number;
    name: string;
  };
  subscriptionTier: string;
}

export interface UpdateProfileData {
  displayName?: string;
  bio?: string;
  vanType?: string;
  vanName?: string;
  interests?: string[];
  travelStyle?: string[];
  avatarUrl?: string;
  vanPhotos?: string[];
}

export class UsersAPI {
  async getProfile(userId: string): Promise<User> {
    const { data, error } = await supabase
      .from('profiles')
      .select(`
        *,
        users!inner (
          van_verified,
          trust_score,
          vouch_count,
          verified_meetup_count,
          subscription_tier
        )
      `)
      .eq('user_id', userId)
      .single();

    if (error) throw error;
    return this.mapUser(data);
  }

  async updateProfile(userId: string, data: UpdateProfileData): Promise<User> {
    const { data: profile, error } = await supabase
      .from('profiles')
      .update({
        display_name: data.displayName,
        bio: data.bio,
        van_type: data.vanType,
        van_name: data.vanName,
        interests: data.interests,
        travel_style: data.travelStyle,
        avatar_url: data.avatarUrl,
        van_photos: data.vanPhotos,
        updated_at: new Date().toISOString(),
      })
      .eq('user_id', userId)
      .select()
      .single();

    if (error) throw error;
    return this.getProfile(userId);
  }

  async updateLocation(
    userId: string,
    latitude: number,
    longitude: number,
    locationName: string
  ): Promise<void> {
    const { error } = await supabase
      .from('profiles')
      .update({
        current_location: `POINT(${longitude} ${latitude})`,
        current_location_name: locationName,
        location_updated_at: new Date().toISOString(),
        location_expires_at: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(),
      })
      .eq('user_id', userId);

    if (error) throw error;
  }

  async searchUsers(query: string, limit: number = 20): Promise<User[]> {
    const { data, error } = await supabase
      .from('profiles')
      .select(`
        *,
        users!inner (
          van_verified,
          trust_score,
          vouch_count
        )
      `)
      .ilike('display_name', `%${query}%`)
      .limit(limit);

    if (error) throw error;
    return data.map(this.mapUser);
  }

  async getNearbyUsers(
    latitude: number,
    longitude: number,
    radiusMiles: number = 50
  ): Promise<User[]> {
    const { data, error } = await supabase
      .rpc('get_nearby_users', {
        lat: latitude,
        lng: longitude,
        radius_miles: radiusMiles,
      });

    if (error) throw error;
    return data.map(this.mapUser);
  }

  async vouchUser(userId: string, vouchedUserId: string, comment?: string): Promise<void> {
    const { error } = await supabase
      .from('user_vouches')
      .insert({
        voucher_id: userId,
        vouched_user_id: vouchedUserId,
        comment,
        created_at: new Date().toISOString(),
      });

    if (error) throw error;

    // Update vouch count
    await supabase.rpc('increment_vouch_count', {
      user_id: vouchedUserId,
    });
  }

  async getVouches(userId: string): Promise<any[]> {
    const { data, error } = await supabase
      .from('user_vouches')
      .select(`
        *,
        voucher:profiles!voucher_id(
          display_name,
          avatar_url
        )
      `)
      .eq('vouched_user_id', userId)
      .order('created_at', { ascending: false });

    if (error) throw error;
    return data;
  }

  async blockUser(userId: string, blockedUserId: string, reason?: string): Promise<void> {
    const { error } = await supabase
      .from('user_blocks')
      .insert({
        blocker_id: userId,
        blocked_user_id: blockedUserId,
        reason,
        created_at: new Date().toISOString(),
      });

    if (error) throw error;
  }

  async unblockUser(userId: string, blockedUserId: string): Promise<void> {
    const { error } = await supabase
      .from('user_blocks')
      .delete()
      .eq('blocker_id', userId)
      .eq('blocked_user_id', blockedUserId);

    if (error) throw error;
  }

  async reportUser(
    userId: string,
    reportedUserId: string,
    reason: string,
    description?: string
  ): Promise<void> {
    const { error } = await supabase
      .from('safety_reports')
      .insert({
        reporter_id: userId,
        reported_user_id: reportedUserId,
        reason,
        description,
        created_at: new Date().toISOString(),
      });

    if (error) throw error;
  }

  async updatePreferences(userId: string, preferences: any): Promise<void> {
    const { error } = await supabase
      .from('profiles')
      .update({
        looking_for: preferences.lookingFor,
        age_range_min: preferences.ageRangeMin,
        age_range_max: preferences.ageRangeMax,
        max_distance_miles: preferences.maxDistance,
        preferred_genders: preferences.preferredGenders,
        updated_at: new Date().toISOString(),
      })
      .eq('user_id', userId);

    if (error) throw error;
  }

  async getMatchPreferences(userId: string): Promise<any> {
    const { data, error } = await supabase
      .from('profiles')
      .select('looking_for, age_range_min, age_range_max, max_distance_miles, preferred_genders')
      .eq('user_id', userId)
      .single();

    if (error) throw error;
    return data;
  }

  private mapUser(data: any): User {
    return {
      id: data.user_id,
      email: data.email,
      displayName: data.display_name,
      avatarUrl: data.avatar_url,
      bio: data.bio,
      vanType: data.van_type,
      vanName: data.van_name,
      vanVerified: data.users?.van_verified || false,
      trustScore: data.users?.trust_score || 0,
      vouchCount: data.users?.vouch_count || 0,
      verifiedMeetupCount: data.users?.verified_meetup_count ?? 0,
      interests: data.interests || [],
      travelStyle: data.travel_style || [],
      vanPhotos: data.van_photos || [],
      currentLocation: data.current_location
        ? {
            latitude: data.current_location.coordinates[1],
            longitude: data.current_location.coordinates[0],
            name: data.current_location_name,
          }
        : undefined,
      subscriptionTier: data.users?.subscription_tier || 'free',
    };
  }
}

export const usersAPI = new UsersAPI();