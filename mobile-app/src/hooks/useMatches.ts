import { useState, useEffect } from 'react';
import { supabase } from '@/src/services/supabase';
import { useAuthStore } from '@/src/stores/authStore';
import { useLocationStore } from '@/src/stores/locationStore';

export const useMatches = (mode: 'dating' | 'friends' = 'friends') => {
  const [potentialMatches, setPotentialMatches] = useState<any[]>([]);
  const [matches, setMatches] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  
  const { session } = useAuthStore();
  const { currentLocation } = useLocationStore();

  useEffect(() => {
    if (session?.user?.id) {
      fetchPotentialMatches();
      fetchMatches();
      
      // Subscribe to new matches
      const subscription = supabase
        .channel('matches')
        .on(
          'postgres_changes',
          {
            event: 'INSERT',
            schema: 'public',
            table: 'matches',
            filter: `user2_id=eq.${session.user.id}`,
          },
          (payload) => {
            // New match received
            fetchMatches();
          }
        )
        .subscribe();

      return () => {
        subscription.unsubscribe();
      };
    }
  }, [session?.user?.id, mode, currentLocation]);

  const fetchPotentialMatches = async () => {
    if (!session?.user?.id) return;

    setLoading(true);
    try {
      // Get user's preferences
      const { data: profile } = await supabase
        .from('profiles')
        .select('max_distance_miles, looking_for, age_range_min, age_range_max')
        .eq('user_id', session.user.id)
        .single();

      // Get users who haven't been swiped yet
      const { data: swipedUsers } = await supabase
        .from('swipe_history')
        .select('swiped_user_id')
        .eq('swiper_id', session.user.id);

      const swipedUserIds = swipedUsers?.map(s => s.swiped_user_id) || [];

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
          current_location_name,
          van_verified,
          users!inner (
            trust_score,
            vouch_count
          )
        `)
        .neq('user_id', session.user.id)
        .not('user_id', 'in', `(${swipedUserIds.join(',')})`)
        .eq('users.van_verified', true) // Prefer verified users
        .limit(20);

      if (profile && profile.looking_for && profile.looking_for.length > 0) {
        // Filter by looking_for preferences
        query = query.overlaps('looking_for', profile.looking_for);
      }

      const { data, error } = await query;

      if (error) throw error;

      // Calculate distance and compatibility
      const usersWithScore = await Promise.all(
        (data || []).map(async (user) => {
          // Get compatibility score from edge function
          const { data: scoreData } = await supabase.functions.invoke('match-algorithm', {
            body: { targetUserId: user.user_id },
          });

          let distance = null;
          if (currentLocation) {
            // Calculate distance using PostGIS
            const { data: distanceData } = await supabase
              .rpc('calculate_distance', {
                user1_id: session.user.id,
                user2_id: user.user_id,
              });
            distance = distanceData;
          }

          return {
            ...user,
            compatibility_score: scoreData?.compatibilityScore || 50,
            distance_miles: distance,
          };
        })
      );

      // Sort by compatibility and distance
      const sorted = usersWithScore.sort((a, b) => {
        if (a.compatibility_score !== b.compatibility_score) {
          return b.compatibility_score - a.compatibility_score;
        }
        return (a.distance_miles || Infinity) - (b.distance_miles || Infinity);
      });

      setPotentialMatches(sorted);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const fetchMatches = async () => {
    if (!session?.user?.id) return;

    try {
      const { data, error } = await supabase
        .from('matches')
        .select(`
          id,
          matched_at,
          user1_id,
          user2_id,
          profile:profiles!user1_id (
            user_id,
            display_name,
            avatar_url,
            current_location_name
          )
        `)
        .or(`user1_id.eq.${session.user.id},user2_id.eq.${session.user.id}`)
        .eq('status', 'accepted')
        .order('matched_at', { ascending: false });

      if (error) throw error;

      // Format matches to always have the other user's profile
      const formattedMatches = data?.map((match: any) => {
        const isUser1 = match.user1_id === session.user.id;
        const otherUser = isUser1 ? match.profile : null; // This needs proper join
        return {
          ...match,
          other_user: otherUser,
        };
      }) || [];

      setMatches(formattedMatches);
    } catch (err: any) {
      setError(err.message);
    }
  };

  const swipe = async (
    targetUserId: string,
    action: 'like' | 'pass' | 'super_like',
    matchType: string
  ) => {
    if (!session?.user?.id) throw new Error('Not authenticated');

    try {
      // Record swipe
      const { error: swipeError } = await supabase
        .from('swipe_history')
        .insert({
          swiper_id: session.user.id,
          swiped_user_id: targetUserId,
          action,
          match_type: matchType,
          distance_miles: currentLocation ? 0 : null, // Calculate actual distance
          created_at: new Date().toISOString(),
        });

      if (swipeError) throw swipeError;

      if (action === 'like' || action === 'super_like') {
        // Check if it's a mutual like
        const { data: mutualLike } = await supabase
          .from('swipe_history')
          .select('*')
          .eq('swiper_id', targetUserId)
          .eq('swiped_user_id', session.user.id)
          .in('action', ['like', 'super_like'])
          .single();

        if (mutualLike) {
          // Create match
          const { data: match, error: matchError } = await supabase
            .from('matches')
            .insert({
              user1_id: session.user.id,
              user2_id: targetUserId,
              match_type: matchType,
              status: 'accepted',
              matched_at: new Date().toISOString(),
              compatibility_score: 0, // Calculate actual score
            })
            .select()
            .single();

          if (matchError) throw matchError;

          // Create conversation
          await supabase
            .from('conversations')
            .insert({
              user1_id: session.user.id,
              user2_id: targetUserId,
              match_id: match.id,
              created_at: new Date().toISOString(),
            });

          // Send push notifications
          await supabase.functions.invoke('send-notification', {
            body: {
              userId: targetUserId,
              title: "It's a Match! 🎉",
              body: `You matched with ${session.user.user_metadata?.display_name || 'someone'}`,
              data: { matchId: match.id, type: 'match' },
            },
          });

          return { matched: true, matchId: match.id };
        }
      }

      return { matched: false };
    } catch (err: any) {
      setError(err.message);
      throw err;
    }
  };

  const sendLike = (userId: string) => swipe(userId, 'like', mode);
  const sendSuperLike = (userId: string) => swipe(userId, 'super_like', mode);
  const sendPass = (userId: string) => swipe(userId, 'pass', mode);

  return {
    potentialMatches,
    matches,
    loading,
    error,
    swipe,
    sendLike,
    sendSuperLike,
    sendPass,
    refetch: fetchPotentialMatches,
  };
};