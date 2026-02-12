import { useState, useEffect } from 'react';
import { supabase } from '@/src/services/supabase';
import { useAuthStore } from '@/src/stores/authStore';
import { useLocationStore } from '@/src/stores/locationStore';

export const useActivities = (filter: 'all' | 'nearby' | 'mine' = 'nearby') => {
  const [activities, setActivities] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  
  const { session } = useAuthStore();
  const { currentLocation } = useLocationStore();

  useEffect(() => {
    fetchActivities();
  }, [filter, currentLocation, session?.user?.id]);

  const fetchActivities = async () => {
    setLoading(true);
    try {
      let query = supabase
        .from('activities')
        .select(`
          *,
          creator:profiles!creator_id (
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

      // Apply filters
      if (filter === 'mine' && session?.user?.id) {
        query = query.eq('creator_id', session.user.id);
      } else if (filter === 'nearby' && currentLocation) {
        // Get activities within 50 miles
        const { data: nearbyIds } = await supabase
          .rpc('get_nearby_activity_ids', {
            lat: currentLocation.latitude,
            lng: currentLocation.longitude,
            radius_miles: 50,
          });
        
        if (nearbyIds?.length) {
          query = query.in('id', nearbyIds);
        }
      }

      // Only show future activities
      query = query.gte('start_time', new Date().toISOString());

      const { data, error } = await query;

      if (error) throw error;

      // Calculate attendee counts
      const activitiesWithCounts = data?.map(activity => ({
        ...activity,
        attendee_count: activity.attendees?.length || 0,
        is_full: (activity.attendees?.length || 0) >= (activity.max_attendees || 100),
      })) || [];

      setActivities(activitiesWithCounts);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const createActivity = async (activityData: any) => {
    if (!session?.user?.id) throw new Error('Not authenticated');

    try {
      const { data, error } = await supabase
        .from('activities')
        .insert({
          ...activityData,
          creator_id: session.user.id,
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
        })
        .select()
        .single();

      if (error) throw error;

      // Add creator as attendee
      await supabase
        .from('activity_attendees')
        .insert({
          activity_id: data.id,
          user_id: session.user.id,
          status: 'going',
          rsvp_at: new Date().toISOString(),
        });

      await fetchActivities();
      return data;
    } catch (err: any) {
      setError(err.message);
      throw err;
    }
  };

  const joinActivity = async (activityId: string) => {
    if (!session?.user?.id) throw new Error('Not authenticated');

    try {
      const { error } = await supabase
        .from('activity_attendees')
        .insert({
          activity_id: activityId,
          user_id: session.user.id,
          status: 'going',
          rsvp_at: new Date().toISOString(),
        });

      if (error) throw error;
      await fetchActivities();
    } catch (err: any) {
      setError(err.message);
      throw err;
    }
  };

  const leaveActivity = async (activityId: string) => {
    if (!session?.user?.id) throw new Error('Not authenticated');

    try {
      const { error } = await supabase
        .from('activity_attendees')
        .delete()
        .eq('activity_id', activityId)
        .eq('user_id', session.user.id);

      if (error) throw error;
      await fetchActivities();
    } catch (err: any) {
      setError(err.message);
      throw err;
    }
  };

  const cancelActivity = async (activityId: string, reason: string) => {
    if (!session?.user?.id) throw new Error('Not authenticated');

    try {
      const { error } = await supabase
        .from('activities')
        .update({
          is_cancelled: true,
          cancellation_reason: reason,
          cancelled_at: new Date().toISOString(),
        })
        .eq('id', activityId)
        .eq('creator_id', session.user.id);

      if (error) throw error;
      await fetchActivities();
    } catch (err: any) {
      setError(err.message);
      throw err;
    }
  };

  const checkIn = async (activityId: string) => {
    if (!session?.user?.id) throw new Error('Not authenticated');

    try {
      const { error } = await supabase
        .from('activity_attendees')
        .update({
          checked_in: true,
          checked_in_at: new Date().toISOString(),
        })
        .eq('activity_id', activityId)
        .eq('user_id', session.user.id);

      if (error) throw error;
    } catch (err: any) {
      setError(err.message);
      throw err;
    }
  };

  return {
    activities,
    loading,
    error,
    createActivity,
    joinActivity,
    leaveActivity,
    cancelActivity,
    checkIn,
    refetch: fetchActivities,
  };
};