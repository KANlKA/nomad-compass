-- ============================================
-- NOMAD COMPASS - Initial Schema Setup
-- ============================================

-- Enable required extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "postgis";
CREATE EXTENSION IF NOT EXISTS "pg_trgm"; -- For text search

-- ============================================
-- CUSTOM TYPES (ENUMS)
-- ============================================

-- User mode for matching preferences
CREATE TYPE user_mode AS ENUM ('dating', 'friends', 'both');

-- Subscription tiers
CREATE TYPE subscription_tier AS ENUM ('free', 'road_warrior', 'builder_pro');

-- Match status
CREATE TYPE match_status AS ENUM ('pending', 'accepted', 'declined', 'blocked');

-- Activity types
CREATE TYPE activity_type AS ENUM (
  'hiking', 
  'surfing', 
  'campfire', 
  'meal', 
  'skill_share',
  'climbing',
  'kayaking',
  'photography',
  'yoga',
  'other'
);

-- Builder verification status
CREATE TYPE builder_status AS ENUM ('pending', 'verified', 'suspended');

-- Service request status
CREATE TYPE request_status AS ENUM ('open', 'in_progress', 'completed', 'cancelled');

-- Booking status
CREATE TYPE booking_status AS ENUM (
  'pending', 
  'confirmed', 
  'completed', 
  'cancelled', 
  'disputed'
);

-- Payment status
CREATE TYPE payment_status AS ENUM (
  'pending', 
  'held_in_escrow', 
  'released', 
  'refunded'
);

-- Report status
CREATE TYPE report_status AS ENUM ('pending', 'reviewed', 'resolved', 'dismissed');

-- Van types
CREATE TYPE van_type AS ENUM (
  'sprinter',
  'transit',
  'promaster',
  'class_b_rv',
  'school_bus',
  'cargo_van',
  'mini_van',
  'truck_camper',
  'other'
);

-- ============================================
-- HELPER FUNCTIONS
-- ============================================

-- Function to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Function to calculate distance between two points (in miles)
CREATE OR REPLACE FUNCTION calculate_distance_miles(
  lat1 FLOAT, 
  lon1 FLOAT, 
  lat2 FLOAT, 
  lon2 FLOAT
)
RETURNS FLOAT AS $$
BEGIN
  RETURN (
    ST_Distance(
      ST_SetSRID(ST_MakePoint(lon1, lat1), 4326)::geography,
      ST_SetSRID(ST_MakePoint(lon2, lat2), 4326)::geography
    ) * 0.000621371 -- Convert meters to miles
  );
END;
$$ LANGUAGE plpgsql IMMUTABLE;

-- ============================================
-- INITIALIZATION COMPLETE
-- ============================================

COMMENT ON EXTENSION "uuid-ossp" IS 'Generate UUIDs';
COMMENT ON EXTENSION "postgis" IS 'Geographic objects and queries';
COMMENT ON EXTENSION "pg_trgm" IS 'Text similarity and fuzzy search';