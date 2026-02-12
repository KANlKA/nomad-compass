import { useState, useEffect } from 'react';
import { supabase } from '@/src/services/supabase';
import { useAuthStore } from '@/src/stores/authStore';
import { useLocationStore } from '@/src/stores/locationStore';

export const useBuilders = () => {
  const [builders, setBuilders] = useState<any[]>([]);
  const [requests, setRequests] = useState<any[]>([]);
  const [myRequests, setMyRequests] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  
  const { session } = useAuthStore();
  const { currentLocation } = useLocationStore();

  useEffect(() => {
    fetchBuilders();
    fetchServiceRequests();
    if (session?.user?.id) {
      fetchMyRequests();
    }
  }, [currentLocation, session?.user?.id]);

  const fetchBuilders = async () => {
    setLoading(true);
    try {
      let query = supabase
        .from('builder_profiles')
        .select(`
          *,
          profile:profiles!user_id (
            display_name,
            avatar_url,
            van_type,
            current_location_name
          ),
          users!user_id (
            trust_score,
            vouch_count,
            subscription_tier
          )
        `)
        .eq('status', 'verified')
        .eq('is_available', true);

      // Filter by distance if location available
      if (currentLocation) {
        const { data: nearbyIds } = await supabase
          .rpc('get_nearby_builder_ids', {
            lat: currentLocation.latitude,
            lng: currentLocation.longitude,
            radius_miles: 100,
          });
        
        if (nearbyIds?.length) {
          query = query.in('user_id', nearbyIds);
        }
      }

      // Sort by rating and trust score
      const { data, error } = await query
        .order('average_rating', { ascending: false })
        .order('total_jobs_completed', { ascending: false });

      if (error) throw error;

      setBuilders(data || []);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const fetchServiceRequests = async () => {
    try {
      const { data, error } = await supabase
        .from('service_requests')
        .select(`
          *,
          requester:profiles!requester_id (
            display_name,
            avatar_url,
            current_location_name
          ),
          proposals:service_proposals(
            id,
            builder_id,
            proposed_price,
            status
          )
        `)
        .eq('status', 'open')
        .order('created_at', { ascending: false });

      if (error) throw error;

      // Filter out requests from blocked users
      if (session?.user?.id) {
        const { data: blocks } = await supabase
          .from('user_blocks')
          .select('blocked_user_id')
          .eq('blocker_id', session.user.id);

        const blockedUserIds = blocks?.map(b => b.blocked_user_id) || [];
        
        const filteredRequests = data?.filter(
          (request: any) => !blockedUserIds.includes(request.requester_id)
        ) || [];

        setRequests(filteredRequests);
      } else {
        setRequests(data || []);
      }
    } catch (err: any) {
      setError(err.message);
    }
  };

  const fetchMyRequests = async () => {
    if (!session?.user?.id) return;

    try {
      const { data, error } = await supabase
        .from('service_requests')
        .select(`
          *,
          proposals:service_proposals(
            id,
            builder_id,
            proposed_price,
            message,
            status,
            created_at,
            builder:profiles!builder_id(
              display_name,
              avatar_url,
              current_location_name
            )
          )
        `)
        .eq('requester_id', session.user.id)
        .order('created_at', { ascending: false });

      if (error) throw error;
      setMyRequests(data || []);
    } catch (err: any) {
      setError(err.message);
    }
  };

  const createServiceRequest = async (requestData: any) => {
    if (!session?.user?.id) throw new Error('Not authenticated');

    try {
      const { data, error } = await supabase
        .from('service_requests')
        .insert({
          ...requestData,
          requester_id: session.user.id,
          status: 'open',
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
        })
        .select()
        .single();

      if (error) throw error;

      await fetchServiceRequests();
      await fetchMyRequests();
      return data;
    } catch (err: any) {
      setError(err.message);
      throw err;
    }
  };

  const submitProposal = async (
    requestId: string,
    proposedPrice: number,
    message: string,
    estimatedHours?: number
  ) => {
    if (!session?.user?.id) throw new Error('Not authenticated');

    try {
      const { data, error } = await supabase
        .from('service_proposals')
        .insert({
          request_id: requestId,
          builder_id: session.user.id,
          proposed_price: proposedPrice,
          estimated_hours: estimatedHours,
          message,
          status: 'pending',
          created_at: new Date().toISOString(),
        })
        .select()
        .single();

      if (error) throw error;

      // Notify request owner
      const { data: request } = await supabase
        .from('service_requests')
        .select('requester_id')
        .eq('id', requestId)
        .single();

      if (request) {
        await supabase.functions.invoke('send-notification', {
          body: {
            userId: request.requester_id,
            title: 'New Proposal Received',
            body: `A builder has submitted a proposal for your request`,
            data: { requestId, proposalId: data.id, type: 'proposal' },
          },
        });
      }

      return data;
    } catch (err: any) {
      setError(err.message);
      throw err;
    }
  };

  const acceptProposal = async (proposalId: string, requestId: string) => {
    if (!session?.user?.id) throw new Error('Not authenticated');

    try {
      // Accept this proposal, reject others
      await supabase
        .from('service_proposals')
        .update({ status: 'accepted', accepted_at: new Date().toISOString() })
        .eq('id', proposalId);

      await supabase
        .from('service_proposals')
        .update({ status: 'declined' })
        .eq('request_id', requestId)
        .neq('id', proposalId);

      // Get proposal details
      const { data: proposal } = await supabase
        .from('service_proposals')
        .select('builder_id, proposed_price')
        .eq('id', proposalId)
        .single();

      if (!proposal) throw new Error('Proposal not found');

      // Create booking
      const { data: booking, error } = await supabase
        .from('bookings')
        .insert({
          request_id: requestId,
          proposal_id: proposalId,
          requester_id: session.user.id,
          builder_id: proposal.builder_id,
          agreed_price: proposal.proposed_price,
          status: 'pending',
          created_at: new Date().toISOString(),
        })
        .select()
        .single();

      if (error) throw error;

      // Update request status
      await supabase
        .from('service_requests')
        .update({
          status: 'in_progress',
          assigned_to: proposal.builder_id,
          assigned_at: new Date().toISOString(),
        })
        .eq('id', requestId);

      // Notify builder
      await supabase.functions.invoke('send-notification', {
        body: {
          userId: proposal.builder_id,
          title: 'Proposal Accepted!',
          body: 'Your proposal has been accepted. Get ready to work!',
          data: { bookingId: booking.id, type: 'booking' },
        },
      });

      await fetchServiceRequests();
      await fetchMyRequests();
      return booking;
    } catch (err: any) {
      setError(err.message);
      throw err;
    }
  };

  const completeBooking = async (bookingId: string) => {
    if (!session?.user?.id) throw new Error('Not authenticated');

    try {
      const { error } = await supabase
        .from('bookings')
        .update({
          status: 'completed',
          completed_at: new Date().toISOString(),
        })
        .eq('id', bookingId);

      if (error) throw error;

      // Process payment
      await supabase.functions.invoke('process-payment', {
        body: {
          bookingId,
          action: 'release_payment',
        },
      });

      await fetchServiceRequests();
    } catch (err: any) {
      setError(err.message);
      throw err;
    }
  };

  const createReview = async (
    bookingId: string,
    rating: number,
    reviewText: string,
    photos?: string[]
  ) => {
    if (!session?.user?.id) throw new Error('Not authenticated');

    try {
      const { data: booking } = await supabase
        .from('bookings')
        .select('builder_id')
        .eq('id', bookingId)
        .single();

      if (!booking) throw new Error('Booking not found');

      const { error } = await supabase
        .from('builder_reviews')
        .insert({
          booking_id: bookingId,
          builder_id: booking.builder_id,
          reviewer_id: session.user.id,
          rating,
          review_text: reviewText,
          photos: photos || [],
          created_at: new Date().toISOString(),
        });

      if (error) throw error;

      // Update builder's average rating
      await supabase.rpc('update_builder_rating', {
        builder_id: booking.builder_id,
      });
    } catch (err: any) {
      setError(err.message);
      throw err;
    }
  };

  return {
    builders,
    requests,
    myRequests,
    loading,
    error,
    createServiceRequest,
    submitProposal,
    acceptProposal,
    completeBooking,
    createReview,
    refetch: () => {
      fetchBuilders();
      fetchServiceRequests();
      fetchMyRequests();
    },
  };
};