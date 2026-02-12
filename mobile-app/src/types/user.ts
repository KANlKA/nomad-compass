// ============================================
// USER TYPES
// ============================================

export type UserMode = 'dating' | 'friends' | 'both';
export type SubscriptionTier = 'free' | 'road_warrior' | 'builder_pro';
export type VerificationStatus = 'pending' | 'approved' | 'rejected';
export type VanType = 
  | 'sprinter'
  | 'transit'
  | 'promaster'
  | 'class_b_rv'
  | 'school_bus'
  | 'cargo_van'
  | 'mini_van'
  | 'truck_camper'
  | 'other';

export type TravelStyle = 
  | 'solo'
  | 'couple'
  | 'family'
  | 'with_pets'
  | 'weekender'
  | 'full_time'
  | 'minimalist'
  | 'luxury';

export type Interest = 
  | 'hiking'
  | 'surfing'
  | 'photography'
  | 'yoga'
  | 'climbing'
  | 'kayaking'
  | 'mountain_biking'
  | 'skiing'
  | 'snowboarding'
  | 'running'
  | 'cycling'
  | 'swimming'
  | 'fishing'
  | 'camping'
  | 'van_building'
  | 'solar_power'
  | 'off_grid'
  | 'digital_nomad'
  | 'cooking'
  | 'coffee'
  | 'craft_beer'
  | 'music'
  | 'art'
  | 'writing'
  | 'meditation'
  | 'wildlife'
  | 'sustainability';

export type PetType = 'dog' | 'cat' | 'bird' | 'reptile' | 'other';

export type Gender = 'male' | 'female' | 'non_binary' | 'prefer_not_to_say';

// ============================================
// INTERFACES
// ============================================

export interface User {
  id: string;
  email: string;
  phone?: string;
  createdAt: string;
  updatedAt: string;
  
  // Verification
  vanVerified: boolean;
  vanVerificationPhoto?: string;
  vanVerificationDocument?: string;
  vanVerificationStatus: VerificationStatus;
  vanVerificationNotes?: string;
  verifiedAt?: string;
  
  // Trust & reputation
  trustScore: number;
  vouchCount: number;
  verifiedMeetupCount: number;
  communityContributionScore: number;
  
  // Subscription
  subscriptionTier: SubscriptionTier;
  subscriptionStartedAt?: string;
  subscriptionExpiresAt?: string;
  revenueCatUserId?: string;
  revenueCatSubscriberId?: string;
  
  // Preferences
  mode: UserMode;
  notificationsEnabled: boolean;
  locationSharingEnabled: boolean;
  showOnMap: boolean;
  
  // Status
  isBanned: boolean;
  banReason?: string;
  bannedAt?: string;
  
  // Activity
  lastActiveAt: string;
  lastLocationUpdateAt?: string;
  profileViews: number;
  
  // Onboarding
  onboardingCompleted: boolean;
  onboardingStep: number;
}

export interface Profile {
  id: string;
  userId: string;
  
  // Basic info
  displayName: string;
  bio?: string;
  avatarUrl?: string;
  dateOfBirth?: string;
  age?: number;
  gender?: Gender;
  
  // Van details
  vanType?: VanType;
  vanName?: string;
  vanYear?: number;
  vanMake?: string;
  vanModel?: string;
  vanPhotos: string[];
  vanDescription?: string;
  
  // Travel info
  travelStyle: TravelStyle[];
  pets: PetType[];
  interests: Interest[];
  skills: string[];
  languages: string[];
  
  // Current location
  currentLocation?: Location;
  currentLocationName?: string;
  currentCity?: string;
  currentState?: string;
  currentCountry: string;
  locationUpdatedAt?: string;
  locationExpiresAt?: string;
  locationAccuracyMeters?: number;
  
  // Route planning
  routePlan: RouteStop[];
  nextDestination?: string;
  nextDestinationDate?: string;
  
  // Preferences for matching
  lookingFor: UserMode[];
  ageRangeMin: number;
  ageRangeMax: number;
  maxDistanceMiles: number;
  preferredGenders: Gender[];
  
  // Profile completeness
  profileCompletePercentage: number;
  photosUploadedCount: number;
  
  // Social links
  instagramHandle?: string;
  youtubeChannel?: string;
  tiktokHandle?: string;
  websiteUrl?: string;
  
  // Timestamps
  createdAt: string;
  updatedAt: string;
}

export interface RouteStop {
  location: string;
  lat: number;
  lng: number;
  arrivalDate: string;
  departureDate?: string;
  notes?: string;
}

export interface Location {
  latitude: number;
  longitude: number;
  altitude?: number;
  accuracy?: number;
}

export interface PlaceInfo {
  id: string;
  name: string;
  formattedAddress: string;
  latitude: number;
  longitude: number;
  city?: string;
  state?: string;
  country?: string;
  postalCode?: string;
}

export interface ProfilePhoto {
  id: string;
  userId: string;
  photoUrl: string;
  displayOrder: number;
  isPrimary: boolean;
  caption?: string;
  uploadedAt: string;
}

export interface UserVouch {
  id: string;
  voucherId: string;
  vouchedUserId: string;
  comment?: string;
  createdAt: string;
  voucher?: {
    displayName: string;
    avatarUrl?: string;
  };
}

export interface TrustedContact {
  id: string;
  userId: string;
  contactName: string;
  contactPhone: string;
  contactEmail?: string;
  relationship: string;
  notifyOnCheckinMiss: boolean;
  notifyOnEmergency: boolean;
  isVerified: boolean;
  verifiedAt?: string;
  createdAt: string;
  updatedAt: string;
}

// ============================================
// DTOs (Data Transfer Objects)
// ============================================

export interface CreateProfileDTO {
  displayName: string;
  bio?: string;
  avatarUrl?: string;
  dateOfBirth?: string;
  gender?: Gender;
  vanType?: VanType;
  vanName?: string;
  vanYear?: number;
  vanMake?: string;
  vanModel?: string;
  travelStyle?: TravelStyle[];
  pets?: PetType[];
  interests?: Interest[];
  skills?: string[];
}

export interface UpdateProfileDTO {
  displayName?: string;
  bio?: string;
  avatarUrl?: string;
  dateOfBirth?: string;
  gender?: Gender;
  vanType?: VanType;
  vanName?: string;
  vanYear?: number;
  vanMake?: string;
  vanModel?: string;
  vanDescription?: string;
  travelStyle?: TravelStyle[];
  pets?: PetType[];
  interests?: Interest[];
  skills?: string[];
  languages?: string[];
}

export interface UpdateLocationDTO {
  latitude: number;
  longitude: number;
  locationName: string;
}

export interface UpdatePreferencesDTO {
  lookingFor?: UserMode[];
  ageRangeMin?: number;
  ageRangeMax?: number;
  maxDistanceMiles?: number;
  preferredGenders?: Gender[];
  notificationsEnabled?: boolean;
  locationSharingEnabled?: boolean;
  showOnMap?: boolean;
}

export interface UpdateRouteDTO {
  routePlan: RouteStop[];
  nextDestination?: string;
  nextDestinationDate?: string;
}

// ============================================
// RESPONSES
// ============================================

export interface UserSearchResponse {
  users: Profile[];
  total: number;
  page: number;
  limit: number;
}

export interface NearbyUsersResponse {
  users: (Profile & {
    distance_miles: number;
    compatibility_score?: number;
  })[];
  total: number;
}

// ============================================
// ENUMS & CONSTANTS
// ============================================

export const VAN_TYPE_LABELS: Record<VanType, string> = {
  sprinter: 'Mercedes Sprinter',
  transit: 'Ford Transit',
  promaster: 'Ram ProMaster',
  class_b_rv: 'Class B RV',
  school_bus: 'School Bus',
  cargo_van: 'Cargo Van',
  mini_van: 'Mini Van',
  truck_camper: 'Truck Camper',
  other: 'Other',
};

export const TRAVEL_STYLE_LABELS: Record<TravelStyle, string> = {
  solo: 'Solo',
  couple: 'Couple',
  family: 'Family',
  with_pets: 'With Pets',
  weekender: 'Weekender',
  full_time: 'Full Time',
  minimalist: 'Minimalist',
  luxury: 'Luxury',
};

export const INTEREST_LABELS: Record<Interest, string> = {
  hiking: 'Hiking',
  surfing: 'Surfing',
  photography: 'Photography',
  yoga: 'Yoga',
  climbing: 'Climbing',
  kayaking: 'Kayaking',
  mountain_biking: 'Mountain Biking',
  skiing: 'Skiing',
  snowboarding: 'Snowboarding',
  running: 'Running',
  cycling: 'Cycling',
  swimming: 'Swimming',
  fishing: 'Fishing',
  camping: 'Camping',
  van_building: 'Van Building',
  solar_power: 'Solar Power',
  off_grid: 'Off Grid',
  digital_nomad: 'Digital Nomad',
  cooking: 'Cooking',
  coffee: 'Coffee',
  craft_beer: 'Craft Beer',
  music: 'Music',
  art: 'Art',
  writing: 'Writing',
  meditation: 'Meditation',
  wildlife: 'Wildlife',
  sustainability: 'Sustainability',
};