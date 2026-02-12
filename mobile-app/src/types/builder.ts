import { Location, SubscriptionTier } from './user';

// ============================================
// BUILDER MARKETPLACE TYPES
// ============================================

export type BuilderStatus = 'pending' | 'verified' | 'suspended';
export type RequestStatus = 'open' | 'in_progress' | 'completed' | 'cancelled';
export type ProposalStatus = 'pending' | 'accepted' | 'declined' | 'withdrawn';
export type BookingStatus = 'pending' | 'confirmed' | 'completed' | 'cancelled' | 'disputed';
export type PaymentStatus = 'pending' | 'held_in_escrow' | 'released' | 'refunded';
export type UrgencyLevel = 'low' | 'normal' | 'high' | 'emergency';

export type BuilderSpecialty = 
  | 'electrical'
  | 'plumbing'
  | 'carpentry'
  | 'solar'
  | 'mechanical'
  | 'welding'
  | 'upholstery'
  | 'flooring'
  | 'insulation'
  | 'appliances'
  | 'other';

// ============================================
// INTERFACES
// ============================================

export interface BuilderProfile {
  id: string;
  userId: string;
  
  // Verification
  status: BuilderStatus;
  verifiedAt?: string;
  verifiedBy?: string;
  
  // Skills & expertise
  specialties: BuilderSpecialty[];
  skillsDescription: string;
  yearsExperience: number;
  certifications: string[];
  
  // Service area
  serviceRadiusMiles: number;
  currentLocation?: Location;
  currentLocationName?: string;
  willingToTravel: boolean;
  travelFeePerMile?: number;
  
  // Pricing
  hourlyRate: number;
  minimumCharge?: number;
  acceptsBarter: boolean;
  paymentMethods: string[];
  
  // Portfolio
  portfolioPhotos: string[];
  portfolioDescription?: string;
  
  // Ratings
  averageRating: number;
  totalReviews: number;
  totalJobsCompleted: number;
  
  // Availability
  isAvailable: boolean;
  availabilityNotes?: string;
  
  // Business info
  businessName?: string;
  businessLicense?: string;
  insuranceInfo?: string;
  
  // Timestamps
  createdAt: string;
  updatedAt: string;
  
  // Populated fields
  profile?: {
    displayName: string;
    avatarUrl?: string;
    currentLocationName?: string;
  };
  user?: {
    trustScore: number;
    vouchCount: number;
    subscriptionTier: SubscriptionTier;
  };
}

export interface ServiceRequest {
  id: string;
  requesterId: string;
  
  // Request details
  title: string;
  description: string;
  category: BuilderSpecialty;
  urgency: UrgencyLevel;
  
  // Location
  location: Location;
  locationName: string;
  locationDetails?: string;
  
  // Budget
  budgetMin?: number;
  budgetMax?: number;
  isFlexibleBudget: boolean;
  
  // Timeline
  neededByDate?: string;
  estimatedDurationHours?: number;
  
  // Media
  photos: string[];
  
  // Status
  status: RequestStatus;
  assignedTo?: string;
  assignedAt?: string;
  completedAt?: string;
  cancelledAt?: string;
  cancellationReason?: string;
  
  // Engagement
  viewCount: number;
  proposalCount: number;
  
  // Timestamps
  createdAt: string;
  updatedAt: string;
  
  // Populated fields
  requester?: {
    displayName: string;
    avatarUrl?: string;
    currentLocationName?: string;
  };
  proposals?: ServiceProposal[];
}

export interface ServiceProposal {
  id: string;
  requestId: string;
  builderId: string;
  
  // Proposal details
  proposedPrice: number;
  estimatedHours?: number;
  proposedStartDate?: string;
  message: string;
  
  // Status
  status: ProposalStatus;
  acceptedAt?: string;
  declinedAt?: string;
  withdrawnAt?: string;
  
  // Timestamps
  createdAt: string;
  
  // Populated fields
  builder?: {
    displayName: string;
    avatarUrl?: string;
    currentLocationName?: string;
    averageRating: number;
    totalJobsCompleted: number;
  };
}

export interface Booking {
  id: string;
  requestId: string;
  proposalId: string;
  requesterId: string;
  builderId: string;
  
  // Booking details
  agreedPrice: number;
  estimatedHours?: number;
  scheduledDate?: string;
  
  // Status
  status: BookingStatus;
  confirmedAt?: string;
  startedAt?: string;
  completedAt?: string;
  cancelledAt?: string;
  cancellationReason?: string;
  cancelledBy?: string;
  
  // Payment
  paymentStatus: PaymentStatus;
  paymentId?: string;
  platformFee?: number;
  builderPayout?: number;
  
  // Work completion
  completionNotes?: string;
  completionPhotos: string[];
  
  // Timestamps
  createdAt: string;
  updatedAt: string;
}

export interface BuilderReview {
  id: string;
  bookingId: string;
  builderId: string;
  reviewerId: string;
  
  // Rating (1-5)
  rating: number;
  
  // Detailed ratings
  qualityRating?: number;
  communicationRating?: number;
  timelinessRating?: number;
  professionalismRating?: number;
  
  // Review
  reviewText: string;
  photos: string[];
  
  // Would recommend
  wouldRecommend: boolean;
  
  // Builder response
  builderResponse?: string;
  builderRespondedAt?: string;
  
  // Timestamps
  createdAt: string;
  updatedAt: string;
  
  // Populated fields
  reviewer?: {
    displayName: string;
    avatarUrl?: string;
  };
}

// ============================================
// DTOs (Data Transfer Objects)
// ============================================

export interface CreateBuilderProfileDTO {
  specialties: BuilderSpecialty[];
  skillsDescription: string;
  yearsExperience: number;
  certifications?: string[];
  hourlyRate: number;
  minimumCharge?: number;
  serviceRadiusMiles?: number;
  willingToTravel?: boolean;
  travelFeePerMile?: number;
  acceptsBarter?: boolean;
  paymentMethods?: string[];
  portfolioPhotos?: string[];
  portfolioDescription?: string;
  isAvailable?: boolean;
  availabilityNotes?: string;
  businessName?: string;
}

export interface UpdateBuilderProfileDTO {
  specialties?: BuilderSpecialty[];
  skillsDescription?: string;
  yearsExperience?: number;
  certifications?: string[];
  hourlyRate?: number;
  minimumCharge?: number;
  serviceRadiusMiles?: number;
  willingToTravel?: boolean;
  travelFeePerMile?: number;
  acceptsBarter?: boolean;
  paymentMethods?: string[];
  portfolioPhotos?: string[];
  portfolioDescription?: string;
  isAvailable?: boolean;
  availabilityNotes?: string;
}

export interface CreateServiceRequestDTO {
  title: string;
  description: string;
  category: BuilderSpecialty;
  urgency?: UrgencyLevel;
  location: {
    latitude: number;
    longitude: number;
    name: string;
  };
  locationDetails?: string;
  budgetMin?: number;
  budgetMax?: number;
  neededByDate?: string;
  estimatedDurationHours?: number;
  photos?: string[];
}

export interface CreateProposalDTO {
  requestId: string;
  proposedPrice: number;
  estimatedHours?: number;
  proposedStartDate?: string;
  message: string;
}

export interface CreateReviewDTO {
  bookingId: string;
  rating: number;
  reviewText: string;
  photos?: string[];
  qualityRating?: number;
  communicationRating?: number;
  timelinessRating?: number;
  professionalismRating?: number;
  wouldRecommend?: boolean;
}

// ============================================
// RESPONSES
// ============================================

export interface BuildersResponse {
  builders: (BuilderProfile & {
    distance_miles?: number;
  })[];
  total: number;
}

export interface ServiceRequestsResponse {
  requests: ServiceRequest[];
  total: number;
  page: number;
  limit: number;
}

export interface ProposalsResponse {
  proposals: ServiceProposal[];
  total: number;
}

export interface ReviewsResponse {
  reviews: BuilderReview[];
  averageRating: number;
  totalReviews: number;
  ratingDistribution: {
    1: number;
    2: number;
    3: number;
    4: number;
    5: number;
  };
}

// ============================================
// FILTERS
// ============================================

export interface BuilderSearchFilters {
  specialties?: BuilderSpecialty[];
  latitude?: number;
  longitude?: number;
  radiusMiles?: number;
  minRating?: number;
  minJobsCompleted?: number;
  isAvailable?: boolean;
  verified?: boolean;
  limit?: number;
  offset?: number;
}

export interface RequestSearchFilters {
  category?: BuilderSpecialty[];
  urgency?: UrgencyLevel[];
  status?: RequestStatus;
  latitude?: number;
  longitude?: number;
  radiusMiles?: number;
  minBudget?: number;
  maxBudget?: number;
  fromDate?: string;
  toDate?: string;
  limit?: number;
  offset?: number;
}

// ============================================
// ENUMS & CONSTANTS
// ============================================

export const BUILDER_SPECIALTY_LABELS: Record<BuilderSpecialty, string> = {
  electrical: 'Electrical',
  plumbing: 'Plumbing',
  carpentry: 'Carpentry',
  solar: 'Solar',
  mechanical: 'Mechanical',
  welding: 'Welding',
  upholstery: 'Upholstery',
  flooring: 'Flooring',
  insulation: 'Insulation',
  appliances: 'Appliances',
  other: 'Other',
};

export const BUILDER_SPECIALTY_ICONS: Record<BuilderSpecialty, string> = {
  electrical: 'flash',
  plumbing: 'water',
  carpentry: 'hammer',
  solar: 'sunny',
  mechanical: 'cog',
  welding: 'flame',
  upholstery: 'bed',
  flooring: 'grid',
  insulation: 'thermometer',
  appliances: 'cube',
  other: 'construct',
};

export const URGENCY_LABELS: Record<UrgencyLevel, string> = {
  low: 'Low',
  normal: 'Normal',
  high: 'High',
  emergency: 'Emergency',
};

export const URGENCY_COLORS: Record<UrgencyLevel, string> = {
  low: '#4CAF50',
  normal: '#2196F3',
  high: '#FF9800',
  emergency: '#F44336',
};

export const REQUEST_STATUS_LABELS: Record<RequestStatus, string> = {
  open: 'Open',
  in_progress: 'In Progress',
  completed: 'Completed',
  cancelled: 'Cancelled',
};

export const BOOKING_STATUS_LABELS: Record<BookingStatus, string> = {
  pending: 'Pending',
  confirmed: 'Confirmed',
  completed: 'Completed',
  cancelled: 'Cancelled',
  disputed: 'Disputed',
};

export const PAYMENT_STATUS_LABELS: Record<PaymentStatus, string> = {
  pending: 'Pending',
  held_in_escrow: 'Held in Escrow',
  released: 'Released',
  refunded: 'Refunded',
};