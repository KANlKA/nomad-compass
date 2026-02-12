import { supabase } from '../supabase';
import { locationService } from '../location';

export interface Activity {
  id: string;
  creatorId: string;
  title: string;
  description?: string;
  activityType: string;
  location: {
    latitude: number;
    longitude: number;
    name: string;
  };
  startTime: string;
  endTime?: string;
  durationMinutes?: number;
  maxAttendees: number;
  currentAttendees: number;
  isFull: boolean;
  difficultyLevel?: string;
  requiredGear?: string[];
  costPerPerson?: number;
  creator: {
    displayName: string;
    avatarUrl?: string;
    vanVerified: boolean;
  };
  attendees?: Attendee[];
}

export interface Attendee {
  userId: string;
  displayName: string;
  avatarUrl?: string;
  status: 'going' | 'maybe' | 'not_going';
  checkedIn: boolean;
}

export interface CreateActivityData {
  title: string;
  description?: string;
  activityType: string;
  location: {
    latitude: number;
    longitude: number;
    name: string;
  };
  startTime: Date;
  endTime?: Date;
  maxAttendees?: number;
  difficultyLevel?: string;
  requiredGear?: string[];
  costPerPerson?: number;
}

export class ActivitiesAPI {
  async createActivity(userId: string, data: CreateActivityData): Promise<Activity> {
    try {
      const { data: activity, error } = await supabase
        .from('activities')
        .insert({
          creator_id: userId,
          title: data.title,
          description: data.description,
          activity_type: data.activityType,
          location: `POINT(${data.location.longitude} ${data.location.latitude})`,
          location_name: data.location.name,
          start_time: data.startTime.toISOString(),
          end_time: data.endTime?.toISOString(),
          max_attendees: data.maxAttendees || 10,
          duration_minutes: data.endTime
            ? Math.round((data.endTime.getTime() - data.startTime.getTime()) / 60000)
            : null,
          difficulty_level: data.difficultyLevel,
          required_gear: data.requiredGear,
          cost_per_person: data.costPerPerson,
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
        })
        .select()
        .single();

      if (error) throw error;

      // Add creator as attendee
      await this.joinActivity(activity.id, userId);

      return this.mapActivity(activity);
    } catch (error) {
      console.error('Error creating activity:', error);
      throw error;
    }
  }

  async getActivity(activityId: string): Promise<Activity> {
    try {
      const { data, error } = await supabase
        .from('activities')
        .select(`
          *,
          creator:profiles!creator_id(
            display_name,
            avatar_url,
            van_verified
          ),
          attendees:activity_attendees(
            user_id,
            status,
            checked_in,
            checked_in_at,
            profile:profiles!user_id(
              display_name,
              avatar_url
            )
          )
        `)
        .eq('id', activityId)
        .single();

      if (error) throw error;
      return this.mapActivity(data);
    } catch (error) {
      console.error('Error fetching activity:', error);
      throw error;
    }
  }

  async getActivities(options?: {
    userId?: string;
    latitude?: number;
    longitude?: number;
    radiusMiles?: number;
    activityType?: string;
    startDate?: Date;
    endDate?: Date;
    limit?: number;
  }): Promise<Activity[]> {
    try {
      let query = supabase
        .from('activities')
        .select(`
          *,
          creator:profiles!creator_id(
            display_name,
            avatar_url,
            van_verified
          ),
          attendees:activity_attendees(
            user_id,
            status
          )
        `)
        .eq('is_active', true)
        .eq('is_cancelled', false)
        .order('start_time', { ascending: true });

      // Filter by creator
      if (options?.userId) {
        query = query.eq('creator_id', options.userId);
      }

      // Filter by activity type
      if (options?.activityType) {
        query = query.eq('activity_type', options.activityType);
      }

      // Filter by date range
      if (options?.startDate) {
        query = query.gte('start_time', options.startDate.toISOString());
      }
      if (options?.endDate) {
        query = query.lte('start_time', options.endDate.toISOString());
      }

      // Filter by location
      if (options?.latitude && options?.longitude && options?.radiusMiles) {
        const { data: nearbyIds } = await supabase
          .rpc('get_nearby_activity_ids', {
            lat: options.latitude,
            lng: options.longitude,
            radius_miles: options.radiusMiles,
          });

        if (nearbyIds?.length) {
          query = query.in('id', nearbyIds);
        }
      }

      // Limit results
      if (options?.limit) {
        query = query.limit(options.limit);
      }

      const { data, error } = await query;

      if (error) throw error;

      return (data || []).map(activity => this.mapActivity(activity));
    } catch (error) {
      console.error('Error fetching activities:', error);
      throw error;
    }
  }

  async joinActivity(activityId: string, userId: string): Promise<void> {
    try {
      // Check if already attending
      const { data: existing } = await supabase
        .from('activity_attendees')
        .select('*')
        .eq('activity_id', activityId)
        .eq('user_id', userId)
        .single();

      if (existing) {
        throw new Error('Already attending this activity');
      }

      // Check if activity is full
      const { data: activity } = await supabase
        .from('activities')
        .select('max_attendees, current_attendee_count')
        .eq('id', activityId)
        .single();

      if (!activity) {
        throw new Error('Activity not found');
      }

      if (activity.current_attendee_count >= activity.max_attendees) {
        throw new Error('Activity is full');
      }

      // Add attendee
      const { error } = await supabase
        .from('activity_attendees')
        .insert({
          activity_id: activityId,
          user_id: userId,
          status: 'going',
          rsvp_at: new Date().toISOString(),
        });

      if (error) throw error;

      // Update attendee count
      await supabase.rpc('increment_activity_attendee_count', {
        activity_id: activityId,
      });
    } catch (error) {
      console.error('Error joining activity:', error);
      throw error;
    }
  }

  async leaveActivity(activityId: string, userId: string): Promise<void> {
    try {
      const { error } = await supabase
        .from('activity_attendees')
        .delete()
        .eq('activity_id', activityId)
        .eq('user_id', userId);

      if (error) throw error;

      // Update attendee count
      await supabase.rpc('decrement_activity_attendee_count', {
        activity_id: activityId,
      });
    } catch (error) {
      console.error('Error leaving activity:', error);
      throw error;
    }
  }

  async cancelActivity(activityId: string, userId: string, reason: string): Promise<void> {
    try {
      const { error } = await supabase
        .from('activities')
        .update({
          is_cancelled: true,
          cancellation_reason: reason,
          cancelled_at: new Date().toISOString(),
        })
        .eq('id', activityId)
        .eq('creator_id', userId);

      if (error) throw error;

      // Notify all attendees
      const { data: attendees } = await supabase
        .from('activity_attendees')
        .select('user_id')
        .eq('activity_id', activityId)
        .neq('user_id', userId);

      for (const attendee of attendees || []) {
        await supabase.functions.invoke('send-notification', {
          body: {
            userId: attendee.user_id,
            title: 'Activity Cancelled',
            body: `The activity you were attending has been cancelled: ${reason}`,
            data: { activityId, type: 'activity_cancelled' },
          },
        });
      }
    } catch (error) {
      console.error('Error cancelling activity:', error);
      throw error;
    }
  }

  async checkIn(activityId: string, userId: string): Promise<void> {
    try {
      const { error } = await supabase
        .from('activity_attendees')
        .update({
          checked_in: true,
          checked_in_at: new Date().toISOString(),
        })
        .eq('activity_id', activityId)
        .eq('user_id', userId);

      if (error) throw error;

      // Update user's verified meetup count
      await supabase.rpc('increment_verified_meetup_count', {
        user_id: userId,
      });
    } catch (error) {
      console.error('Error checking in:', error);
      throw error;
    }
  }

  async addComment(activityId: string, userId: string, comment: string): Promise<void> {
    try {
      const { error } = await supabase
        .from('activity_comments')
        .insert({
          activity_id: activityId,
          user_id: userId,
          comment,
          created_at: new Date().toISOString(),
        });

      if (error) throw error;
    } catch (error) {
      console.error('Error adding comment:', error);
      throw error;
    }
  }

  async getComments(activityId: string): Promise<any[]> {
    try {
      const { data, error } = await supabase
        .from('activity_comments')
        .select(`
          *,
          user:profiles!user_id(
            display_name,
            avatar_url
          )
        `)
        .eq('activity_id', activityId)
        .eq('is_deleted', false)
        .order('created_at', { ascending: true });

      if (error) throw error;
      return data;
    } catch (error) {
      console.error('Error fetching comments:', error);
      throw error;
    }
  }

  async getActivityTypes(): Promise<string[]> {
    return [
      'hiking',
      'surfing',
      'campfire',
      'meal',
      'skill_share',
      'climbing',
      'kayaking',
      'photography',
      'yoga',
      'other',
    ];
  }

  private mapActivity(data: any): Activity {
    return {
      id: data.id,
      creatorId: data.creator_id,
      title: data.title,
      description: data.description,
      activityType: data.activity_type,
      location: {
        latitude: data.location.coordinates[1],
        longitude: data.location.coordinates[0],
        name: data.location_name,
      },
      startTime: data.start_time,
      endTime: data.end_time,
      durationMinutes: data.duration_minutes,
      maxAttendees: data.max_attendees,
      currentAttendees: data.attendees?.length || 0,
      isFull: (data.attendees?.length || 0) >= data.max_attendees,
      difficultyLevel: data.difficulty_level,
      requiredGear: data.required_gear,
      costPerPerson: data.cost_per_person,
      creator: {
        displayName: data.creator?.display_name,
        avatarUrl: data.creator?.avatar_url,
        vanVerified: data.creator?.van_verified,
      },
      attendees: data.attendees?.map((a: any) => ({
        userId: a.user_id,
        displayName: a.profile?.display_name,
        avatarUrl: a.profile?.avatar_url,
        status: a.status,
        checkedIn: a.checked_in,
      })),
    };
  }
}

export const activitiesAPI = new ActivitiesAPI();
