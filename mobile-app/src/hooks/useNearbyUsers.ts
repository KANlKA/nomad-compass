import { useState, useEffect } from 'react';
import { supabase } from '@/src/services/supabase';
import { useAuthStore } from '@/src/stores/authStore';
import { useLocationStore } from '@/src/stores/locationStore';

export const useNearbyUsers = (radiusMiles: number = 50) => {
  const [users, setUsers] = useState<any[]>([]);
  const [activities, setActivities] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  
  const { session } = useAuthStore();
  const { currentLocation } = useLocationStore();

  useEffect(() => {
    if (currentLocation && session?.user?.id) {
      fetchNearbyUsers();
      fetchNearbyActivities();
      
      // Subscribe to location updates
      const subscription = supabase
        .channel('nearby-users')
        .on(
          'postgres_changes',
          {
            event: '*',
            schema: 'public',
            table: 'profiles',
            filter: `user_id=neq.${session.user.id}`,
          },
          () => {
            fetchNearbyUsers();
          }
        )
        .subscribe();

      return () => {
        subscription.unsubscribe();
      };
    }
  }, [currentLocation, session?.user?.id, radiusMiles]);

  const fetchNearbyUsers = async () => {
    if (!currentLocation || !session?.user?.id) return;

    setLoading(true);
    try {
      const { data, error } = await supabase
        .rpc('get_nearby_users', {
          lat: currentLocation.latitude,
          lng: currentLocation.longitude,
          radius_miles: radiusMiles,
          current_user_id: session.user.id,
        });

      if (error) throw error;

      // Filter out blocked users
      const { data: blocks } = await supabase
        .from('user_blocks')
        .select('blocked_user_id')
        .eq('blocker_id', session.user.id);

      const blockedUserIds = blocks?.map(b => b.blocked_user_id) || [];
      
      const filteredUsers = data?.filter(
        (user: any) => !blockedUserIds.includes(user.user_id)
      ) || [];

      setUsers(filteredUsers);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const fetchNearbyActivities = async () => {
    if (!currentLocation) return;

    try {
      const { data, error } = await supabase
        .rpc('get_nearby_activities', {
          lat: currentLocation.latitude,
          lng: currentLocation.longitude,
          radius_miles: radiusMiles,
        });

      if (error) throw error;
      setActivities(data || []);
    } catch (err: any) {
      setError(err.message);
    }
  };

  const refetch = () => {
    fetchNearbyUsers();
    fetchNearbyActivities();
  };

  return {
    users,
    activities,
    loading,
    error,
    refetch,
  };
};