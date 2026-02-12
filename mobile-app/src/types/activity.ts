import { Location } from './user';

// ============================================
// ACTIVITY TYPES
// ============================================

export type ActivityType = 
  | 'hiking'
  | 'surfing'
  | 'campfire'
  | 'meal'
  | 'skill_share'
  | 'climbing'
  | 'kayaking'
  | 'photography'
  | 'yoga'
  | 'other';

export type AttendeeStatus = 'going' | 'maybe' | 'not_going';
export type DifficultyLevel = 'easy' | 'moderate' | 'hard' | 'expert';

// ============================================
// INTERFACES
// ============================================

export interface Activity {
  id: string;
  creatorId: string;
  
  // Activity details
  title: string;
  description?: string;
  activityType: ActivityType;
  
  // Location
  location: Location;
  locationName: string;
  meetingPointDetails?: string;
  
  // Timing
  startTime: string;
  endTime?: string;
  durationMinutes?: number;
  
  // Capacity
  maxAttendees: number;
  currentAttendeeCount: number;
  isFull: boolean;
  
  // Visibility
  isPublic: boolean;
  requiresApproval: boolean;
  
  // Metadata
  difficultyLevel?: DifficultyLevel;
  requiredGear?: string[];
  costPerPerson?: number;
  
  // Status
  isActive: boolean;
  isCancelled: boolean;
  cancellationReason?: string;
  cancelledAt?: string;
  
  // Engagement
  viewCount: number;
  interestedCount: number;
  
  // Timestamps
  createdAt: string;
  updatedAt: string;
  
  // Populated fields
  creator?: ActivityCreator;
  attendees?: ActivityAttendee[];
  comments?: ActivityComment[];
  distance_miles?: number;
}

export interface ActivityCreator {
  id: string;
  displayName: string;
  avatarUrl?: string;
  vanVerified: boolean;
  trustScore: number;
}

export interface ActivityAttendee {
  id: string;
  activityId: string;
  userId: string;
  status: AttendeeStatus;
  rsvpAt: string;
  checkedIn: boolean;
  checkedInAt?: string;
  comment?: string;
  
  // Populated fields
  user?: {
    displayName: string;
    avatarUrl?: string;
    vanVerified: boolean;
  };
}

export interface ActivityComment {
  id: string;
  activityId: string;
  userId: string;
  comment: string;
  isDeleted: boolean;
  deletedAt?: string;
  createdAt: string;
  updatedAt: string;
  
  // Populated fields
  user?: {
    displayName: string;
    avatarUrl?: string;
  };
}

// ============================================
// DTOs (Data Transfer Objects)
// ============================================

export interface CreateActivityDTO {
  title: string;
  description?: string;
  activityType: ActivityType;
  location: {
    latitude: number;
    longitude: number;
    name: string;
  };
  startTime: Date;
  endTime?: Date;
  maxAttendees?: number;
  difficultyLevel?: DifficultyLevel;
  requiredGear?: string[];
  costPerPerson?: number;
  isPublic?: boolean;
  requiresApproval?: boolean;
  meetingPointDetails?: string;
}

export interface UpdateActivityDTO {
  title?: string;
  description?: string;
  activityType?: ActivityType;
  startTime?: Date;
  endTime?: Date;
  maxAttendees?: number;
  difficultyLevel?: DifficultyLevel;
  requiredGear?: string[];
  costPerPerson?: number;
  isPublic?: boolean;
  requiresApproval?: boolean;
  meetingPointDetails?: string;
}

export interface ActivityRSVPDTO {
  status: AttendeeStatus;
  comment?: string;
}

export interface ActivityCommentDTO {
  comment: string;
}

// ============================================
// RESPONSES
// ============================================

export interface ActivitiesResponse {
  activities: Activity[];
  total: number;
  page: number;
  limit: number;
}

export interface NearbyActivitiesResponse {
  activities: (Activity & {
    distance_miles: number;
  })[];
  total: number;
}

// ============================================
// FILTERS
// ============================================

export interface ActivityFilters {
  activityType?: ActivityType[];
  creatorId?: string;
  fromDate?: string;
  toDate?: string;
  maxDistance?: number;
  latitude?: number;
  longitude?: number;
  difficultyLevel?: DifficultyLevel[];
  isFree?: boolean;
  hasSpots?: boolean;
  limit?: number;
  offset?: number;
}

// ============================================
// ENUMS & CONSTANTS
// ============================================

export const ACTIVITY_TYPE_LABELS: Record<ActivityType, string> = {
  hiking: 'Hiking',
  surfing: 'Surfing',
  campfire: 'Campfire',
  meal: 'Meal',
  skill_share: 'Skill Share',
  climbing: 'Climbing',
  kayaking: 'Kayaking',
  photography: 'Photography',
  yoga: 'Yoga',
  other: 'Other',
};

export const ACTIVITY_TYPE_ICONS: Record<ActivityType, string> = {
  hiking: 'walk',
  surfing: 'water',
  campfire: 'flame',
  meal: 'restaurant',
  skill_share: 'school',
  climbing: 'trending-up',
  kayaking: 'boat',
  photography: 'camera',
  yoga: 'body',
  other: 'ellipsis-horizontal',
};

export const ACTIVITY_TYPE_EMOJIS: Record<ActivityType, string> = {
  hiking: '🥾',
  surfing: '🏄',
  campfire: '🔥',
  meal: '🍳',
  skill_share: '📚',
  climbing: '🧗',
  kayaking: '🛶',
  photography: '📸',
  yoga: '🧘',
  other: '✨',
};

export const DIFFICULTY_LABELS: Record<DifficultyLevel, string> = {
  easy: 'Easy',
  moderate: 'Moderate',
  hard: 'Hard',
  expert: 'Expert',
};

export const DIFFICULTY_COLORS: Record<DifficultyLevel, string> = {
  easy: '#4CAF50',
  moderate: '#FF9800',
  hard: '#F44336',
  expert: '#9C27B0',
};

export const ATTENDEE_STATUS_LABELS: Record<AttendeeStatus, string> = {
  going: 'Going',
  maybe: 'Maybe',
  not_going: 'Not Going',
};