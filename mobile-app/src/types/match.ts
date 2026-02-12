import { Profile, VanType, TravelStyle, Interest, PetType, Location } from './user';

// ============================================
// MATCH TYPES
// ============================================

export type MatchStatus = 'pending' | 'accepted' | 'declined' | 'blocked' | 'unmatched';
export type SwipeAction = 'like' | 'pass' | 'super_like';
export type MatchType = 'dating' | 'friends';

// ============================================
// INTERFACES
// ============================================

export interface Match {
  id: string;
  user1Id: string;
  user2Id: string;
  matchType: MatchType;
  status: MatchStatus;
  initiatedBy?: string;
  compatibilityScore: number;
  distanceAtMatchMiles?: number;
  matchedAt: string;
  unmatchedAt?: string;
  unmatchedBy?: string;
  createdAt: string;
  updatedAt: string;
  
  // Populated fields
  otherUser?: MatchUser;
  lastMessageAt?: string;
  lastMessageText?: string;
  unreadCount?: number;
}

export interface MatchUser {
  id: string;
  displayName: string;
  avatarUrl?: string;
  vanVerified: boolean;
  trustScore: number;
  currentLocationName?: string;
}

export interface SwipeHistory {
  id: string;
  swiperId: string;
  swipedUserId: string;
  action: SwipeAction;
  matchType: MatchType;
  distanceMiles?: number;
  swiperLocation?: Location;
  swipedUserLocation?: Location;
  createdAt: string;
  
  // Populated fields
  swipedUser?: {
    displayName: string;
    avatarUrl?: string;
  };
}

export interface CompatibilityResult {
  score: number;
  breakdown: {
    interests: number;
    skills: number;
    travelStyle: number;
    vanCompatibility: number;
    ageCompatibility: number;
    petsCompatibility: number;
    distance: number;
  };
  matches: {
    interests: string[];
    skills: string[];
    travelStyle: string[];
  };
}

export interface DailyLikeStats {
  remaining: number;
  total: number;
  resetAt: string;
}

export interface SuperLikeStats {
  remaining: number;
  total: number;
}

// ============================================
// DTOs (Data Transfer Objects)
// ============================================

export interface SwipeDTO {
  swiperId: string;
  swipedUserId: string;
  action: SwipeAction;
  matchType: MatchType;
  distanceMiles?: number;
}

export interface CreateMatchDTO {
  user1Id: string;
  user2Id: string;
  matchType: MatchType;
  compatibilityScore: number;
}

export interface UpdateMatchDTO {
  status?: MatchStatus;
  unmatchedAt?: string;
  unmatchedBy?: string;
}

// ============================================
// RESPONSES
// ============================================

export interface SwipeResponse {
  matched: boolean;
  matchId?: string;
}

export interface MatchesResponse {
  matches: Match[];
  total: number;
}

export interface PotentialMatchesResponse {
  users: (Profile & {
    compatibility_score: number;
    compatibility_breakdown: CompatibilityResult['breakdown'];
    distance_miles?: number;
    mutual_interests: string[];
    mutual_travel_styles: string[];
  })[];
  total: number;
}

// ============================================
// FILTERS
// ============================================

export interface MatchFilters {
  matchType?: MatchType;
  status?: MatchStatus;
  fromDate?: string;
  toDate?: string;
  limit?: number;
  offset?: number;
}

export interface DiscoveryFilters {
  maxDistance?: number;
  ageRange?: {
    min: number;
    max: number;
  };
  vanTypes?: VanType[];
  travelStyles?: TravelStyle[];
  interests?: Interest[];
  pets?: PetType[];
  onlyVerified?: boolean;
  minTrustScore?: number;
}