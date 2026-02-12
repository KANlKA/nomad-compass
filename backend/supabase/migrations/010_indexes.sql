-- ============================================
-- ADDITIONAL PERFORMANCE INDEXES
-- ============================================

-- ============================================
-- COMPOSITE INDEXES FOR COMMON QUERIES
-- ============================================

-- Find nearby users who are active and verified
CREATE INDEX idx_profiles_nearby_active ON public.profiles(location_updated_at, van_verified)
  WHERE current_location IS NOT NULL;

-- Find active matches for a user
CREATE INDEX idx_matches_active_user ON public.matches(user1_id, user2_id, status)
  WHERE status = 'accepted';

-- Find upcoming activities in area
CREATE INDEX idx_activities_upcoming ON public.activities(start_time, is_active)
  WHERE is_active = TRUE AND is_cancelled = FALSE;

-- Find available builders in area
CREATE INDEX idx_builders_available ON public.builder_profiles(status, is_available)
  WHERE status = 'verified' AND is_available = TRUE;

-- Find open service requests
CREATE INDEX idx_requests_open ON public.service_requests(status, created_at DESC)
  WHERE status = 'open';

-- Find unread messages
CREATE INDEX idx_messages_unread_conversation ON public.messages(conversation_id, is_read, created_at DESC)
  WHERE is_read = FALSE;

-- Find active subscriptions
CREATE INDEX idx_subscriptions_active_user ON public.subscription_history(user_id, is_active, expires_at)
  WHERE is_active = TRUE;

-- ============================================
-- TEXT SEARCH INDEXES
-- ============================================

-- Full text search on profiles
CREATE INDEX idx_profiles_fulltext ON public.profiles 
  USING GIN(to_tsvector('english', 
    COALESCE(display_name, '') || ' ' || 
    COALESCE(bio, '') || ' ' || 
    COALESCE(array_to_string(interests, ' '), '')
  ));

-- Full text search on activities
CREATE INDEX idx_activities_fulltext ON public.activities
  USING GIN(to_tsvector('english',
    COALESCE(title, '') || ' ' ||
    COALESCE(description, '')
  ));

-- Full text search on service requests
CREATE INDEX idx_requests_fulltext ON public.service_requests
  USING GIN(to_tsvector('english',
    COALESCE(title, '') || ' ' ||
    COALESCE(description, '')
  ));

-- ============================================
-- PARTIAL INDEXES FOR SPECIFIC QUERIES
-- ============================================

-- Only index non-deleted messages
CREATE INDEX idx_messages_active ON public.messages(conversation_id, created_at DESC)
  WHERE is_deleted = FALSE;

-- Only index active location shares
CREATE INDEX idx_location_shares_active_expires ON public.location_shares(user_id, expires_at)
  WHERE is_active = TRUE;

-- Only index pending safety reports
CREATE INDEX idx_safety_reports_pending ON public.safety_reports(status, priority, created_at DESC)
  WHERE status = 'pending';

-- Only index active profile boosts
CREATE INDEX idx_boosts_active ON public.profile_boosts(user_id, expires_at)
  WHERE is_active = TRUE;

-- ============================================
-- COVERING INDEXES (Include columns)
-- ============================================

-- User lookup with basic profile info
CREATE INDEX idx_users_lookup ON public.users(id)
  INCLUDE (email, van_verified, subscription_tier, last_active_at);

-- Profile lookup with location
CREATE INDEX idx_profiles_lookup ON public.profiles(user_id)
  INCLUDE (display_name, avatar_url, current_location);

-- ============================================
-- ARRAY INDEXES
-- ============================================

-- Search by interests
CREATE INDEX idx_profiles_interests_gin ON public.profiles USING GIN(interests);

-- Search by skills
CREATE INDEX idx_profiles_skills_gin ON public.profiles USING GIN(skills);

-- Search by travel style
CREATE INDEX idx_profiles_travel_style_gin ON public.profiles USING GIN(travel_style);

-- Search by builder specialties
CREATE INDEX idx_builder_specialties_gin ON public.builder_profiles USING GIN(specialties);

-- ============================================
-- STATISTICS FOR QUERY PLANNER
-- ============================================

-- Update statistics for better query planning
ANALYZE public.users;
ANALYZE public.profiles;
ANALYZE public.matches;
ANALYZE public.activities;
ANALYZE public.builder_profiles;
ANALYZE public.service_requests;
ANALYZE public.messages;

-- ============================================
-- INDEX MAINTENANCE FUNCTION
-- ============================================

CREATE OR REPLACE FUNCTION public.rebuild_indexes()
RETURNS void AS $$
BEGIN
  -- Reindex all tables for optimal performance
  REINDEX TABLE public.users;
  REINDEX TABLE public.profiles;
  REINDEX TABLE public.matches;
  REINDEX TABLE public.activities;
  REINDEX TABLE public.builder_profiles;
  REINDEX TABLE public.messages;
  
  -- Update statistics
  ANALYZE;
END;
$$ LANGUAGE plpgsql;

COMMENT ON FUNCTION public.rebuild_indexes IS 'Rebuild all indexes and update statistics - run weekly';