import { supabase } from '../supabase';
import { locationService } from '../location';

export interface BuilderProfile {
  id: string;
  userId: string;
  displayName: string;
  avatarUrl?: string;
  specialties: string[];
  skillsDescription: string;
  yearsExperience: number;
  hourlyRate: number;
  minimumCharge?: number;
  serviceRadiusMiles: number;
  currentLocation?: {
    latitude: number;
    longitude: number;
    name: string;
  };
  willingToTravel: boolean;
  travelFeePerMile?: number;
  portfolioPhotos: string[];
  averageRating: number;
  totalReviews: number;
  totalJobsCompleted: number;
  isAvailable: boolean;
  businessName?: string;
  verified: boolean;
}

export interface ServiceRequest {
  id: string;
  requesterId: string;
  requesterName: string;
  requesterAvatar?: string;
  title: string;
  description: string;
  category: string;
  urgency: 'low' | 'normal' | 'high' | 'emergency';
  location: {
    latitude: number;
    longitude: number;
    name: string;
  };
  budgetMin?: number;
  budgetMax?: number;
  neededByDate?: string;
  photos: string[];
  status: 'open' | 'in_progress' | 'completed' | 'cancelled';
  proposalCount: number;
  createdAt: string;
}

export interface Proposal {
  id: string;
  requestId: string;
  builderId: string;
  builderName: string;
  builderAvatar?: string;
  proposedPrice: number;
  estimatedHours?: number;
  proposedStartDate?: string;
  message: string;
  status: 'pending' | 'accepted' | 'declined' | 'withdrawn';
  createdAt: string;
}

export interface Booking {
  id: string;
  requestId: string;
  proposalId: string;
  requesterId: string;
  builderId: string;
  agreedPrice: number;
  estimatedHours?: number;
  scheduledDate?: string;
  status: 'pending' | 'confirmed' | 'completed' | 'cancelled' | 'disputed';
  paymentStatus: 'pending' | 'held_in_escrow' | 'released' | 'refunded';
  completedAt?: string;
  createdAt: string;
}

export class BuildersAPI {
  // Builder Profile Management
  async createBuilderProfile(userId: string, data: Partial<BuilderProfile>): Promise<BuilderProfile> {
    try {
      const { data: profile, error } = await supabase
        .from('builder_profiles')
        .insert({
          user_id: userId,
          specialties: data.specialties,
          skills_description: data.skillsDescription,
          years_experience: data.yearsExperience,
          hourly_rate: data.hourlyRate,
          minimum_charge: data.minimumCharge,
          service_radius_miles: data.serviceRadiusMiles || 50,
          willing_to_travel: data.willingToTravel || true,
          travel_fee_per_mile: data.travelFeePerMile,
          portfolio_photos: data.portfolioPhotos || [],
          is_available: true,
          status: 'pending',
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
        })
        .select()
        .single();

      if (error) throw error;
      return this.mapBuilderProfile(profile);
    } catch (error) {
      console.error('Error creating builder profile:', error);
      throw error;
    }
  }

  async getBuilderProfile(userId: string): Promise<BuilderProfile> {
    try {
      const { data, error } = await supabase
        .from('builder_profiles')
        .select(`
          *,
          profile:profiles!user_id(
            display_name,
            avatar_url,
            current_location_name,
            current_location
          )
        `)
        .eq('user_id', userId)
        .single();

      if (error) throw error;
      return this.mapBuilderProfile(data);
    } catch (error) {
      console.error('Error fetching builder profile:', error);
      throw error;
    }
  }

  async updateBuilderProfile(userId: string, data: Partial<BuilderProfile>): Promise<BuilderProfile> {
    try {
      const { data: profile, error } = await supabase
        .from('builder_profiles')
        .update({
          specialties: data.specialties,
          skills_description: data.skillsDescription,
          years_experience: data.yearsExperience,
          hourly_rate: data.hourlyRate,
          minimum_charge: data.minimumCharge,
          service_radius_miles: data.serviceRadiusMiles,
          willing_to_travel: data.willingToTravel,
          travel_fee_per_mile: data.travelFeePerMile,
          portfolio_photos: data.portfolioPhotos,
          is_available: data.isAvailable,
          updated_at: new Date().toISOString(),
        })
        .eq('user_id', userId)
        .select()
        .single();

      if (error) throw error;
      return this.mapBuilderProfile(profile);
    } catch (error) {
      console.error('Error updating builder profile:', error);
      throw error;
    }
  }

  // Service Requests
  async createServiceRequest(userId: string, data: Partial<ServiceRequest>): Promise<ServiceRequest> {
    try {
      const { data: request, error } = await supabase
        .from('service_requests')
        .insert({
          requester_id: userId,
          title: data.title,
          description: data.description,
          category: data.category,
          urgency: data.urgency || 'normal',
          location: `POINT(${data.location?.longitude} ${data.location?.latitude})`,
          location_name: data.location?.name,
          budget_min: data.budgetMin,
          budget_max: data.budgetMax,
          needed_by_date: data.neededByDate,
          photos: data.photos || [],
          status: 'open',
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
        })
        .select()
        .single();

      if (error) throw error;
      return this.mapServiceRequest(request);
    } catch (error) {
      console.error('Error creating service request:', error);
      throw error;
    }
  }

  async getServiceRequests(options?: {
    userId?: string;
    category?: string;
    status?: string;
    latitude?: number;
    longitude?: number;
    radiusMiles?: number;
    limit?: number;
  }): Promise<ServiceRequest[]> {
    try {
      let query = supabase
        .from('service_requests')
        .select(`
          *,
          requester:profiles!requester_id(
            display_name,
            avatar_url,
            current_location_name
          ),
          proposals:service_proposals(
            id,
            status
          )
        `)
        .order('created_at', { ascending: false });

      if (options?.userId) {
        query = query.eq('requester_id', options.userId);
      }

      if (options?.category) {
        query = query.eq('category', options.category);
      }

      if (options?.status) {
        query = query.eq('status', options.status);
      } else {
        query = query.eq('status', 'open');
      }

      if (options?.latitude && options?.longitude && options?.radiusMiles) {
        const { data: nearbyIds } = await supabase
          .rpc('get_nearby_request_ids', {
            lat: options.latitude,
            lng: options.longitude,
            radius_miles: options.radiusMiles,
          });

        if (nearbyIds?.length) {
          query = query.in('id', nearbyIds);
        }
      }

      if (options?.limit) {
        query = query.limit(options.limit);
      }

      const { data, error } = await query;

      if (error) throw error;
      return (data || []).map(r => this.mapServiceRequest(r));
    } catch (error) {
      console.error('Error fetching service requests:', error);
      throw error;
    }
  }

  // Proposals
  async submitProposal(
    requestId: string,
    builderId: string,
    data: {
      proposedPrice: number;
      estimatedHours?: number;
      proposedStartDate?: string;
      message: string;
    }
  ): Promise<Proposal> {
    try {
      const { data: proposal, error } = await supabase
        .from('service_proposals')
        .insert({
          request_id: requestId,
          builder_id: builderId,
          proposed_price: data.proposedPrice,
          estimated_hours: data.estimatedHours,
          proposed_start_date: data.proposedStartDate,
          message: data.message,
          status: 'pending',
          created_at: new Date().toISOString(),
        })
        .select()
        .single();

      if (error) throw error;

      // Update proposal count on request
      await supabase.rpc('increment_proposal_count', {
        request_id: requestId,
      });

      return this.mapProposal(proposal);
    } catch (error) {
      console.error('Error submitting proposal:', error);
      throw error;
    }
  }

  async getProposals(requestId: string): Promise<Proposal[]> {
    try {
      const { data, error } = await supabase
        .from('service_proposals')
        .select(`
          *,
          builder:profiles!builder_id(
            display_name,
            avatar_url,
            current_location_name
          ),
          builder_profile:builder_profiles!builder_id(
            hourly_rate,
            average_rating,
            total_jobs_completed
          )
        `)
        .eq('request_id', requestId)
        .order('created_at', { ascending: false });

      if (error) throw error;
      return (data || []).map(p => this.mapProposal(p));
    } catch (error) {
      console.error('Error fetching proposals:', error);
      throw error;
    }
  }

  // Bookings
  async acceptProposal(proposalId: string, requestId: string): Promise<Booking> {
    try {
      // Accept this proposal
      await supabase
        .from('service_proposals')
        .update({
          status: 'accepted',
          accepted_at: new Date().toISOString(),
        })
        .eq('id', proposalId);

      // Decline all other proposals
      await supabase
        .from('service_proposals')
        .update({ status: 'declined' })
        .eq('request_id', requestId)
        .neq('id', proposalId);

      // Get proposal details
      const { data: proposal } = await supabase
        .from('service_proposals')
        .select('*')
        .eq('id', proposalId)
        .single();

      // Get request details
      const { data: request } = await supabase
        .from('service_requests')
        .select('requester_id')
        .eq('id', requestId)
        .single();

      if (!proposal) {
        throw new Error('Proposal not found');
      }
      if (!request) {
        throw new Error('Service request not found');
      }

      // Create booking
      const { data: booking, error } = await supabase
        .from('bookings')
        .insert({
          request_id: requestId,
          proposal_id: proposalId,
          requester_id: request.requester_id,
          builder_id: proposal.builder_id,
          agreed_price: proposal.proposed_price,
          estimated_hours: proposal.estimated_hours,
          scheduled_date: proposal.proposed_start_date,
          status: 'confirmed',
          payment_status: 'pending',
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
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

      return this.mapBooking(booking);
    } catch (error) {
      console.error('Error accepting proposal:', error);
      throw error;
    }
  }

  async completeBooking(bookingId: string, userId: string): Promise<void> {
    try {
      const { error } = await supabase
        .from('bookings')
        .update({
          status: 'completed',
          completed_at: new Date().toISOString(),
        })
        .eq('id', bookingId)
        .eq('requester_id', userId);

      if (error) throw error;

      const { data: bookingData, error: bookingError } = await supabase
        .from('bookings')
        .select('request_id')
        .eq('id', bookingId)
        .single();

      if (bookingError) throw bookingError;
      if (!bookingData) throw new Error('Booking not found');

      // Update request status
      await supabase
        .from('service_requests')
        .update({ status: 'completed' })
        .eq('id', bookingData.request_id);

      // Process payment release
      await supabase.functions.invoke('process-payment', {
        body: {
          bookingId,
          action: 'release_payment',
        },
      });
    } catch (error) {
      console.error('Error completing booking:', error);
      throw error;
    }
  }

  // Reviews
  async createReview(
    bookingId: string,
    userId: string,
    data: {
      rating: number;
      reviewText: string;
      photos?: string[];
      qualityRating?: number;
      communicationRating?: number;
      timelinessRating?: number;
      professionalismRating?: number;
    }
  ): Promise<void> {
    try {
      const { data: booking } = await supabase
        .from('bookings')
        .select('builder_id')
        .eq('id', bookingId)
        .single();

      if (!booking) {
        throw new Error('Booking not found');
      }

      const { error } = await supabase
        .from('builder_reviews')
        .insert({
          booking_id: bookingId,
          builder_id: booking.builder_id,
          reviewer_id: userId,
          rating: data.rating,
          review_text: data.reviewText,
          photos: data.photos || [],
          quality_rating: data.qualityRating,
          communication_rating: data.communicationRating,
          timeliness_rating: data.timelinessRating,
          professionalism_rating: data.professionalismRating,
          created_at: new Date().toISOString(),
        });

      if (error) throw error;

      // Update builder's average rating
      await supabase.rpc('update_builder_rating', {
        builder_id: booking.builder_id,
      });
    } catch (error) {
      console.error('Error creating review:', error);
      throw error;
    }
  }

  async getReviews(builderId: string): Promise<any[]> {
    try {
      const { data, error } = await supabase
        .from('builder_reviews')
        .select(`
          *,
          reviewer:profiles!reviewer_id(
            display_name,
            avatar_url
          )
        `)
        .eq('builder_id', builderId)
        .order('created_at', { ascending: false });

      if (error) throw error;
      return data;
    } catch (error) {
      console.error('Error fetching reviews:', error);
      throw error;
    }
  }

  // Search builders
  async searchBuilders(options?: {
    specialties?: string[];
    latitude?: number;
    longitude?: number;
    radiusMiles?: number;
    minRating?: number;
    isAvailable?: boolean;
    limit?: number;
  }): Promise<BuilderProfile[]> {
    try {
      let query = supabase
        .from('builder_profiles')
        .select(`
          *,
          profile:profiles!user_id(
            display_name,
            avatar_url,
            current_location_name,
            current_location
          )
        `)
        .eq('status', 'verified');

      if (options?.isAvailable !== undefined) {
        query = query.eq('is_available', options.isAvailable);
      }

      if (options?.specialties && options.specialties.length > 0) {
        query = query.overlaps('specialties', options.specialties);
      }

      if (options?.minRating) {
        query = query.gte('average_rating', options.minRating);
      }

      if (options?.latitude && options?.longitude && options?.radiusMiles) {
        const { data: nearbyIds } = await supabase
          .rpc('get_nearby_builder_ids', {
            lat: options.latitude,
            lng: options.longitude,
            radius_miles: options.radiusMiles,
          });

        if (nearbyIds?.length) {
          query = query.in('user_id', nearbyIds);
        }
      }

      if (options?.limit) {
        query = query.limit(options.limit);
      }

      const { data, error } = await query
        .order('average_rating', { ascending: false })
        .order('total_jobs_completed', { ascending: false });

      if (error) throw error;
      return (data || []).map(b => this.mapBuilderProfile(b));
    } catch (error) {
      console.error('Error searching builders:', error);
      throw error;
    }
  }

  private mapBuilderProfile(data: any): BuilderProfile {
    return {
      id: data.id,
      userId: data.user_id,
      displayName: data.profile?.display_name,
      avatarUrl: data.profile?.avatar_url,
      specialties: data.specialties || [],
      skillsDescription: data.skills_description,
      yearsExperience: data.years_experience,
      hourlyRate: data.hourly_rate,
      minimumCharge: data.minimum_charge,
      serviceRadiusMiles: data.service_radius_miles,
      currentLocation: data.profile?.current_location ? {
        latitude: data.profile.current_location.coordinates[1],
        longitude: data.profile.current_location.coordinates[0],
        name: data.profile.current_location_name,
      } : undefined,
      willingToTravel: data.willing_to_travel,
      travelFeePerMile: data.travel_fee_per_mile,
      portfolioPhotos: data.portfolio_photos || [],
      averageRating: data.average_rating || 0,
      totalReviews: data.total_reviews || 0,
      totalJobsCompleted: data.total_jobs_completed || 0,
      isAvailable: data.is_available,
      businessName: data.business_name,
      verified: data.status === 'verified',
    };
  }

  private mapServiceRequest(data: any): ServiceRequest {
    return {
      id: data.id,
      requesterId: data.requester_id,
      requesterName: data.requester?.display_name,
      requesterAvatar: data.requester?.avatar_url,
      title: data.title,
      description: data.description,
      category: data.category,
      urgency: data.urgency,
      location: {
        latitude: data.location.coordinates[1],
        longitude: data.location.coordinates[0],
        name: data.location_name,
      },
      budgetMin: data.budget_min,
      budgetMax: data.budget_max,
      neededByDate: data.needed_by_date,
      photos: data.photos || [],
      status: data.status,
      proposalCount: data.proposal_count || 0,
      createdAt: data.created_at,
    };
  }

  private mapProposal(data: any): Proposal {
    return {
      id: data.id,
      requestId: data.request_id,
      builderId: data.builder_id,
      builderName: data.builder?.display_name,
      builderAvatar: data.builder?.avatar_url,
      proposedPrice: data.proposed_price,
      estimatedHours: data.estimated_hours,
      proposedStartDate: data.proposed_start_date,
      message: data.message,
      status: data.status,
      createdAt: data.created_at,
    };
  }

  private mapBooking(data: any): Booking {
    return {
      id: data.id,
      requestId: data.request_id,
      proposalId: data.proposal_id,
      requesterId: data.requester_id,
      builderId: data.builder_id,
      agreedPrice: data.agreed_price,
      estimatedHours: data.estimated_hours,
      scheduledDate: data.scheduled_date,
      status: data.status,
      paymentStatus: data.payment_status,
      completedAt: data.completed_at,
      createdAt: data.created_at,
    };
  }
}

export const buildersAPI = new BuildersAPI();
