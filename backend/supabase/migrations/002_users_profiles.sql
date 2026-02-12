-- ============================================
-- USERS & PROFILES TABLES
-- ============================================

-- ============================================
-- USERS TABLE (extends Supabase auth.users)
-- ============================================
CREATE TABLE public.users (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email TEXT UNIQUE NOT NULL,
  phone TEXT UNIQUE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  
  -- Van verification
  van_verified BOOLEAN DEFAULT FALSE,
  van_verification_photo TEXT,
  van_verification_document TEXT, -- Registration/insurance
  van_verification_status TEXT DEFAULT 'pending', -- pending, approved, rejected
  van_verification_notes TEXT,
  verified_at TIMESTAMPTZ,
  
  -- Trust & reputation
  trust_score INTEGER DEFAULT 0,
  vouch_count INTEGER DEFAULT 0,
  verified_meetup_count INTEGER DEFAULT 0,
  community_contribution_score INTEGER DEFAULT 0,
  
  -- Subscription & monetization
  subscription_tier subscription_tier DEFAULT 'free',
  subscription_started_at TIMESTAMPTZ,
  subscription_expires_at TIMESTAMPTZ,
  revenuecat_user_id TEXT UNIQUE,
  revenuecat_subscriber_id TEXT,
  
  -- User preferences
  mode user_mode DEFAULT 'both',
  notifications_enabled BOOLEAN DEFAULT TRUE,
  location_sharing_enabled BOOLEAN DEFAULT TRUE,
  show_on_map BOOLEAN DEFAULT TRUE,
  
  -- Safety & moderation
  is_banned BOOLEAN DEFAULT FALSE,
  ban_reason TEXT,
  banned_at TIMESTAMPTZ,
  banned_by UUID REFERENCES public.users(id),
  
  -- Activity tracking
  last_active_at TIMESTAMPTZ DEFAULT NOW(),
  last_location_update_at TIMESTAMPTZ,
  profile_views INTEGER DEFAULT 0,
  
  -- Onboarding
  onboarding_completed BOOLEAN DEFAULT FALSE,
  onboarding_step INTEGER DEFAULT 0
);

-- Add indexes
CREATE INDEX idx_users_subscription_tier ON public.users(subscription_tier);
CREATE INDEX idx_users_van_verified ON public.users(van_verified);
CREATE INDEX idx_users_last_active ON public.users(last_active_at);
CREATE INDEX idx_users_revenuecat_id ON public.users(revenuecat_user_id);

-- Add trigger for updated_at
CREATE TRIGGER update_users_updated_at
  BEFORE UPDATE ON public.users
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

-- ============================================
-- PROFILES TABLE
-- ============================================
CREATE TABLE public.profiles (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES public.users(id) ON DELETE CASCADE UNIQUE NOT NULL,
  
  -- Basic info
  display_name TEXT NOT NULL,
  bio TEXT,
  avatar_url TEXT,
  date_of_birth DATE,
  gender TEXT, -- "male", "female", "non-binary", "prefer_not_to_say"
  
  -- Van details
  van_type van_type,
  van_name TEXT,
  van_year INTEGER,
  van_make TEXT,
  van_model TEXT,
  van_photos TEXT[] DEFAULT '{}', -- Array of photo URLs
  van_description TEXT,
  
  -- Travel info
  travel_style TEXT[] DEFAULT '{}', -- ["solo", "with_pets", "family", "couple"]
  pets TEXT[] DEFAULT '{}', -- ["dog", "cat", "bird"]
  interests TEXT[] DEFAULT '{}', -- ["hiking", "surfing", "photography"]
  skills TEXT[] DEFAULT '{}', -- ["solar_installation", "carpentry"]
  languages TEXT[] DEFAULT '{}', -- ["english", "spanish"]
  
  -- Current location (PostGIS geography type)
  current_location GEOGRAPHY(POINT, 4326),
  current_location_name TEXT, -- "Moab, UT"
  current_city TEXT,
  current_state TEXT,
  current_country TEXT DEFAULT 'US',
  location_updated_at TIMESTAMPTZ,
  location_expires_at TIMESTAMPTZ, -- Auto-hide after 24hrs
  location_accuracy_meters INTEGER,
  
  -- Route planning
  route_plan JSONB DEFAULT '[]'::jsonb, 
  -- Format: [{"location": "Moab, UT", "lat": 38.5, "lng": -109.5, "arrival_date": "2026-03-15", "departure_date": "2026-03-20"}]
  next_destination TEXT,
  next_destination_date DATE,
  
  -- Preferences for matching
  looking_for TEXT[] DEFAULT '{"friends"}', -- ["friends", "dating", "community"]
  age_range_min INTEGER DEFAULT 18,
  age_range_max INTEGER DEFAULT 99,
  max_distance_miles INTEGER DEFAULT 50,
  preferred_genders TEXT[] DEFAULT '{}',
  
  -- Profile completeness
  profile_complete_percentage INTEGER DEFAULT 0,
  photos_uploaded_count INTEGER DEFAULT 0,
  
  -- Social links (optional)
  instagram_handle TEXT,
  youtube_channel TEXT,
  tiktok_handle TEXT,
  website_url TEXT,
  
  -- Timestamps
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Add indexes
CREATE INDEX idx_profiles_user_id ON public.profiles(user_id);
CREATE INDEX idx_profiles_display_name ON public.profiles(display_name);
CREATE INDEX idx_profiles_location ON public.profiles USING GIST(current_location);
CREATE INDEX idx_profiles_van_type ON public.profiles(van_type);
CREATE INDEX idx_profiles_travel_style ON public.profiles USING GIN(travel_style);
CREATE INDEX idx_profiles_interests ON public.profiles USING GIN(interests);
CREATE INDEX idx_profiles_location_updated ON public.profiles(location_updated_at);

-- Add trigger for updated_at
CREATE TRIGGER update_profiles_updated_at
  BEFORE UPDATE ON public.profiles
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

-- ============================================
-- PROFILE PHOTOS TABLE (for gallery)
-- ============================================
CREATE TABLE public.profile_photos (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES public.users(id) ON DELETE CASCADE NOT NULL,
  photo_url TEXT NOT NULL,
  display_order INTEGER DEFAULT 0,
  is_primary BOOLEAN DEFAULT FALSE,
  caption TEXT,
  uploaded_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_profile_photos_user_id ON public.profile_photos(user_id);
CREATE INDEX idx_profile_photos_display_order ON public.profile_photos(display_order);

-- ============================================
-- USER VOUCHES (trust system)
-- ============================================
CREATE TABLE public.user_vouches (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  voucher_id UUID REFERENCES public.users(id) ON DELETE CASCADE NOT NULL,
  vouched_user_id UUID REFERENCES public.users(id) ON DELETE CASCADE NOT NULL,
  comment TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  
  UNIQUE(voucher_id, vouched_user_id)
);

CREATE INDEX idx_user_vouches_vouched_user ON public.user_vouches(vouched_user_id);
CREATE INDEX idx_user_vouches_voucher ON public.user_vouches(voucher_id);

COMMENT ON TABLE public.users IS 'Core user account data';
COMMENT ON TABLE public.profiles IS 'User profile information and preferences';
COMMENT ON TABLE public.profile_photos IS 'User photo gallery';
COMMENT ON TABLE public.user_vouches IS 'Community trust vouches between users';