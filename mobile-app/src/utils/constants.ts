export const APP_CONFIG = {
  name: 'Nomad Compass',
  version: '1.0.0',
  buildNumber: '1',
  apiVersion: 'v1',
} as const;

export const STORAGE_KEYS = {
  AUTH: 'nomad_compass_auth',
  THEME: 'nomad_compass_theme',
  ONBOARDING: 'nomad_compass_onboarding',
  LOCATION: 'nomad_compass_location',
  NOTIFICATIONS: 'nomad_compass_notifications',
} as const;

export const DEFAULTS = {
  MAX_DISTANCE_MILES: 50,
  MAX_ACTIVITY_ATTENDEES: 10,
  ACTIVITY_DURATION_MINUTES: 60,
  LOCATION_EXPIRY_HOURS: 24,
  PROFILE_BOOST_HOURS: 24,
  SUPER_LIKES_PER_PACK: 5,
  DAILY_LIKES_LIMIT_FREE: 10,
  MESSAGE_MAX_LENGTH: 1000,
  BIO_MAX_LENGTH: 500,
  DISPLAY_NAME_MAX_LENGTH: 50,
  INTERESTS_MAX: 20,
  PHOTOS_MAX: 10,
} as const;

export const VAN_TYPES = [
  { id: 'sprinter', label: 'Mercedes Sprinter', icon: 'car-sport' },
  { id: 'transit', label: 'Ford Transit', icon: 'car' },
  { id: 'promaster', label: 'Ram ProMaster', icon: 'car' },
  { id: 'class_b_rv', label: 'Class B RV', icon: 'caravan' },
  { id: 'school_bus', label: 'School Bus', icon: 'bus' },
  { id: 'cargo_van', label: 'Cargo Van', icon: 'car' },
  { id: 'mini_van', label: 'Mini Van', icon: 'car' },
  { id: 'truck_camper', label: 'Truck Camper', icon: 'car-pickup' },
  { id: 'other', label: 'Other', icon: 'help-circle' },
] as const;

export const ACTIVITY_TYPES = [
  { id: 'hiking', label: 'Hiking', icon: 'walk', emoji: '🥾' },
  { id: 'surfing', label: 'Surfing', icon: 'water', emoji: '🏄' },
  { id: 'campfire', label: 'Campfire', icon: 'flame', emoji: '🔥' },
  { id: 'meal', label: 'Meal', icon: 'restaurant', emoji: '🍳' },
  { id: 'skill_share', label: 'Skill Share', icon: 'school', emoji: '📚' },
  { id: 'climbing', label: 'Climbing', icon: 'trending-up', emoji: '🧗' },
  { id: 'kayaking', label: 'Kayaking', icon: 'boat', emoji: '🛶' },
  { id: 'photography', label: 'Photography', icon: 'camera', emoji: '📸' },
  { id: 'yoga', label: 'Yoga', icon: 'body', emoji: '🧘' },
  { id: 'other', label: 'Other', icon: 'ellipsis-horizontal', emoji: '✨' },
] as const;

export const TRAVEL_STYLES = [
  { id: 'solo', label: 'Solo', icon: 'person', emoji: '🧍' },
  { id: 'couple', label: 'Couple', icon: 'people', emoji: '👥' },
  { id: 'family', label: 'Family', icon: 'people', emoji: '👪' },
  { id: 'with_pets', label: 'With Pets', icon: 'paw', emoji: '🐾' },
  { id: 'weekender', label: 'Weekender', icon: 'calendar', emoji: '🏕️' },
  { id: 'full_time', label: 'Full Time', icon: 'infinite', emoji: '🔄' },
  { id: 'minimalist', label: 'Minimalist', icon: 'leaf', emoji: '🌿' },
  { id: 'luxury', label: 'Luxury', icon: 'star', emoji: '✨' },
] as const;

export const INTERESTS = [
  'hiking',
  'surfing',
  'photography',
  'yoga',
  'climbing',
  'kayaking',
  'mountain_biking',
  'skiing',
  'snowboarding',
  'running',
  'cycling',
  'swimming',
  'fishing',
  'camping',
  'van_building',
  'solar_power',
  'off_grid',
  'digital_nomad',
  'cooking',
  'coffee',
  'craft_beer',
  'music',
  'art',
  'writing',
  'meditation',
  'wildlife',
  'sustainability',
] as const;

export const PET_TYPES = [
  { id: 'dog', label: 'Dog', icon: 'dog', emoji: '🐕' },
  { id: 'cat', label: 'Cat', icon: 'cat', emoji: '🐈' },
  { id: 'bird', label: 'Bird', icon: 'bird', emoji: '🦜' },
  { id: 'reptile', label: 'Reptile', icon: 'lizard', emoji: '🦎' },
  { id: 'other', label: 'Other', icon: 'paw', emoji: '🐾' },
] as const;

export const BUILDER_SPECIALTIES = [
  { id: 'electrical', label: 'Electrical', icon: 'flash', emoji: '⚡' },
  { id: 'plumbing', label: 'Plumbing', icon: 'water', emoji: '💧' },
  { id: 'carpentry', label: 'Carpentry', icon: 'hammer', emoji: '🔨' },
  { id: 'solar', label: 'Solar', icon: 'sunny', emoji: '☀️' },
  { id: 'mechanical', label: 'Mechanical', icon: 'cog', emoji: '🔧' },
  { id: 'welding', label: 'Welding', icon: 'flame', emoji: '🔥' },
  { id: 'upholstery', label: 'Upholstery', icon: 'bed', emoji: '🪑' },
  { id: 'flooring', label: 'Flooring', icon: 'grid', emoji: '📦' },
  { id: 'insulation', label: 'Insulation', icon: 'thermometer', emoji: '❄️' },
  { id: 'appliances', label: 'Appliances', icon: 'cube', emoji: '📺' },
] as const;

export const URGENCY_LEVELS = [
  { id: 'low', label: 'Low', color: '#4CAF50', emoji: '😊' },
  { id: 'normal', label: 'Normal', color: '#2196F3', emoji: '😐' },
  { id: 'high', label: 'High', color: '#FF9800', emoji: '😟' },
  { id: 'emergency', label: 'Emergency', color: '#F44336', emoji: '🚨' },
] as const;

export const SKILL_LEVELS = [
  { id: 'beginner', label: 'Beginner', level: 1 },
  { id: 'intermediate', label: 'Intermediate', level: 2 },
  { id: 'advanced', label: 'Advanced', level: 3 },
  { id: 'expert', label: 'Expert', level: 4 },
] as const;

export const SUBSCRIPTION_TIERS = [
  {
    id: 'free',
    name: 'Free',
    price: 0,
    period: 'month',
    features: [
      'Basic profile',
      '10 likes per day',
      '1 activity post per week',
      'View builder marketplace',
    ],
  },
  {
    id: 'road_warrior',
    name: 'Road Warrior',
    price: 9.99,
    period: 'month',
    features: [
      'Unlimited profile views',
      'Unlimited activity posts',
      'Advanced filters',
      'See who viewed your profile',
      'Priority in activity listings',
      'Route convergence alerts',
      'Ad-free experience',
    ],
  },
  {
    id: 'builder_pro',
    name: 'Builder Pro',
    price: 19.99,
    period: 'month',
    features: [
      'Everything in Road Warrior',
      'Verified builder badge',
      'Unlimited help listings',
      'Portfolio showcase',
      'Featured placement in search',
      '5% lower marketplace fees',
      'Analytics dashboard',
      'Priority support',
    ],
  },
] as const;

export const ERROR_MESSAGES = {
  NETWORK: 'Unable to connect. Please check your internet connection.',
  UNAUTHORIZED: 'Your session has expired. Please sign in again.',
  NOT_FOUND: 'The requested resource was not found.',
  SERVER: 'Something went wrong on our end. Please try again later.',
  VALIDATION: 'Please check your input and try again.',
  PERMISSION: "You don't have permission to perform this action.",
  UPLOAD_FAILED: 'Failed to upload image. Please try again.',
  PAYMENT_FAILED: 'Payment processing failed. Please try again.',
  LOCATION_REQUIRED: 'Location access is required for this feature.',
  PHONE_VERIFICATION: 'Phone verification is required.',
  VAN_VERIFICATION: 'Van verification is required for this feature.',
} as const;

export const SUCCESS_MESSAGES = {
  PROFILE_UPDATED: 'Profile updated successfully!',
  ACTIVITY_CREATED: 'Activity created successfully!',
  REQUEST_POSTED: 'Help request posted successfully!',
  PROPOSAL_SENT: 'Proposal sent successfully!',
  BOOKING_CONFIRMED: 'Booking confirmed!',
  REVIEW_SUBMITTED: 'Review submitted successfully!',
  PAYMENT_SUCCESS: 'Payment successful!',
  VERIFICATION_SUBMITTED: 'Verification submitted for review!',
  MATCH_CREATED: "It's a match!",
  MESSAGE_SENT: 'Message sent!',
} as const;

export const SAFETY_TIPS = [
  'Always meet in public places',
  'Tell a friend where you are going',
  'Trust your instincts',
  'Keep conversations on the app',
  'Never send money to strangers',
  'Share your location with trusted contacts',
  'Check in during meetups',
  'Report suspicious behavior immediately',
] as const;

export const ONBOARDING_STEPS = [
  {
    title: 'Welcome to Nomad Compass',
    description: 'Connect with van lifers, find friends, and get help on the road.',
    image: 'welcome',
  },
  {
    title: 'Create Your Profile',
    description: 'Show off your van and travel style. Let others know who you are.',
    image: 'profile',
  },
  {
    title: 'Verify Your Van',
    description: 'Build trust with the community. Verified users get more matches.',
    image: 'verify',
  },
  {
    title: 'Discover & Connect',
    description: 'Find van lifers nearby, join activities, and build your tribe.',
    image: 'discover',
  },
] as const;