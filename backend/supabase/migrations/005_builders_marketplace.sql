-- ============================================
-- BUILDER MARKETPLACE
-- ============================================

-- ============================================
-- BUILDER PROFILES
-- ============================================
CREATE TABLE public.builder_profiles (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES public.users(id) ON DELETE CASCADE UNIQUE NOT NULL,
  
  -- Verification
  status builder_status DEFAULT 'pending',
  verified_at TIMESTAMPTZ,
  verified_by UUID REFERENCES public.users(id) ON DELETE SET NULL,
  
  -- Skills & expertise
  specialties TEXT[] NOT NULL DEFAULT '{}', -- ["electrical", "plumbing", "solar"]
  skills_description TEXT,
  years_experience INTEGER,
  certifications TEXT[] DEFAULT '{}',
  
  -- Service area
  service_radius_miles INTEGER DEFAULT 50,
  current_location GEOGRAPHY(POINT, 4326),
  current_location_name TEXT,
  willing_to_travel BOOLEAN DEFAULT TRUE,
  travel_fee_per_mile DECIMAL(10,2),
  
  -- Pricing
  hourly_rate DECIMAL(10,2),
  minimum_charge DECIMAL(10,2),
  accepts_barter BOOLEAN DEFAULT FALSE,
  payment_methods TEXT[] DEFAULT '{"cash", "venmo", "paypal"}',
  
  -- Portfolio
  portfolio_photos TEXT[] DEFAULT '{}',
  portfolio_description TEXT,
  
  -- Ratings
  average_rating DECIMAL(3,2) DEFAULT 0.00,
  total_reviews INTEGER DEFAULT 0,
  total_jobs_completed INTEGER DEFAULT 0,
  
  -- Availability
  is_available BOOLEAN DEFAULT TRUE,
  availability_notes TEXT,
  
  -- Business info (optional)
  business_name TEXT,
  business_license TEXT,
  insurance_info TEXT,
  
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_builder_profiles_user ON public.builder_profiles(user_id);
CREATE INDEX idx_builder_profiles_status ON public.builder_profiles(status);
CREATE INDEX idx_builder_profiles_specialties ON public.builder_profiles USING GIN(specialties);
CREATE INDEX idx_builder_profiles_location ON public.builder_profiles USING GIST(current_location);
CREATE INDEX idx_builder_profiles_available ON public.builder_profiles(is_available) WHERE is_available = TRUE;

CREATE TRIGGER update_builder_profiles_updated_at
  BEFORE UPDATE ON public.builder_profiles
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

-- ============================================
-- SERVICE REQUESTS
-- ============================================
CREATE TABLE public.service_requests (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  requester_id UUID REFERENCES public.users(id) ON DELETE CASCADE NOT NULL,
  
  -- Request details
  title TEXT NOT NULL,
  description TEXT NOT NULL,
  category TEXT NOT NULL, -- "electrical", "plumbing", "carpentry", etc.
  urgency TEXT DEFAULT 'normal', -- "low", "normal", "high", "emergency"
  
  -- Location
  location GEOGRAPHY(POINT, 4326) NOT NULL,
  location_name TEXT NOT NULL,
  location_details TEXT,
  
  -- Budget
  budget_min DECIMAL(10,2),
  budget_max DECIMAL(10,2),
  is_flexible_budget BOOLEAN DEFAULT TRUE,
  
  -- Timeline
  needed_by_date DATE,
  estimated_duration_hours INTEGER,
  
  -- Media
  photos TEXT[] DEFAULT '{}',
  
  -- Status
  status request_status DEFAULT 'open',
  assigned_to UUID REFERENCES public.users(id) ON DELETE SET NULL,
  assigned_at TIMESTAMPTZ,
  completed_at TIMESTAMPTZ,
  cancelled_at TIMESTAMPTZ,
  cancellation_reason TEXT,
  
  -- Engagement
  view_count INTEGER DEFAULT 0,
  proposal_count INTEGER DEFAULT 0,
  
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_service_requests_requester ON public.service_requests(requester_id);
CREATE INDEX idx_service_requests_location ON public.service_requests USING GIST(location);
CREATE INDEX idx_service_requests_category ON public.service_requests(category);
CREATE INDEX idx_service_requests_status ON public.service_requests(status);
CREATE INDEX idx_service_requests_urgency ON public.service_requests(urgency);

CREATE TRIGGER update_service_requests_updated_at
  BEFORE UPDATE ON public.service_requests
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

-- ============================================
-- SERVICE PROPOSALS (builders respond to requests)
-- ============================================
CREATE TABLE public.service_proposals (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  request_id UUID REFERENCES public.service_requests(id) ON DELETE CASCADE NOT NULL,
  builder_id UUID REFERENCES public.users(id) ON DELETE CASCADE NOT NULL,
  
  -- Proposal details
  proposed_price DECIMAL(10,2) NOT NULL,
  estimated_hours INTEGER,
  proposed_start_date DATE,
  message TEXT,
  
  -- Status
  status TEXT DEFAULT 'pending', -- "pending", "accepted", "declined", "withdrawn"
  accepted_at TIMESTAMPTZ,
  declined_at TIMESTAMPTZ,
  withdrawn_at TIMESTAMPTZ,
  
  created_at TIMESTAMPTZ DEFAULT NOW(),
  
  UNIQUE(request_id, builder_id)
);

CREATE INDEX idx_service_proposals_request ON public.service_proposals(request_id);
CREATE INDEX idx_service_proposals_builder ON public.service_proposals(builder_id);
CREATE INDEX idx_service_proposals_status ON public.service_proposals(status);

-- ============================================
-- BOOKINGS
-- ============================================
CREATE TABLE public.bookings (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  request_id UUID REFERENCES public.service_requests(id) ON DELETE SET NULL,
  proposal_id UUID REFERENCES public.service_proposals(id) ON DELETE SET NULL,
  
  requester_id UUID REFERENCES public.users(id) ON DELETE CASCADE NOT NULL,
  builder_id UUID REFERENCES public.users(id) ON DELETE CASCADE NOT NULL,
  
  -- Booking details
  agreed_price DECIMAL(10,2) NOT NULL,
  estimated_hours INTEGER,
  scheduled_date DATE,
  
  -- Status
  status booking_status DEFAULT 'pending',
  confirmed_at TIMESTAMPTZ,
  started_at TIMESTAMPTZ,
  completed_at TIMESTAMPTZ,
  cancelled_at TIMESTAMPTZ,
  cancellation_reason TEXT,
  cancelled_by UUID REFERENCES public.users(id) ON DELETE SET NULL,
  
  -- Payment (basic tracking, RevenueCat handles actual payment)
  payment_status payment_status DEFAULT 'pending',
  payment_id TEXT, -- External payment reference
  platform_fee DECIMAL(10,2), -- 15% of agreed_price
  builder_payout DECIMAL(10,2),
  
  -- Work completion
  completion_notes TEXT,
  completion_photos TEXT[] DEFAULT '{}',
  
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_bookings_requester ON public.bookings(requester_id);
CREATE INDEX idx_bookings_builder ON public.bookings(builder_id);
CREATE INDEX idx_bookings_request ON public.bookings(request_id);
CREATE INDEX idx_bookings_status ON public.bookings(status);
CREATE INDEX idx_bookings_scheduled_date ON public.bookings(scheduled_date);

CREATE TRIGGER update_bookings_updated_at
  BEFORE UPDATE ON public.bookings
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

-- ============================================
-- BUILDER REVIEWS
-- ============================================
CREATE TABLE public.builder_reviews (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  booking_id UUID REFERENCES public.bookings(id) ON DELETE CASCADE UNIQUE NOT NULL,
  builder_id UUID REFERENCES public.users(id) ON DELETE CASCADE NOT NULL,
  reviewer_id UUID REFERENCES public.users(id) ON DELETE CASCADE NOT NULL,
  
  -- Rating (1-5 stars)
  rating INTEGER NOT NULL CHECK (rating >= 1 AND rating <= 5),
  
  -- Detailed ratings
  quality_rating INTEGER CHECK (quality_rating >= 1 AND quality_rating <= 5),
  communication_rating INTEGER CHECK (communication_rating >= 1 AND communication_rating <= 5),
  timeliness_rating INTEGER CHECK (timeliness_rating >= 1 AND timeliness_rating <= 5),
  professionalism_rating INTEGER CHECK (professionalism_rating >= 1 AND professionalism_rating <= 5),
  
  -- Review
  review_text TEXT,
  photos TEXT[] DEFAULT '{}',
  
  -- Would recommend
  would_recommend BOOLEAN DEFAULT TRUE,
  
  -- Builder response
  builder_response TEXT,
  builder_responded_at TIMESTAMPTZ,
  
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_builder_reviews_builder ON public.builder_reviews(builder_id);
CREATE INDEX idx_builder_reviews_reviewer ON public.builder_reviews(reviewer_id);
CREATE INDEX idx_builder_reviews_booking ON public.builder_reviews(booking_id);
CREATE INDEX idx_builder_reviews_rating ON public.builder_reviews(rating);

CREATE TRIGGER update_builder_reviews_updated_at
  BEFORE UPDATE ON public.builder_reviews
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

COMMENT ON TABLE public.builder_profiles IS 'Van builder/mechanic professional profiles';
COMMENT ON TABLE public.service_requests IS 'Service requests from van lifers';
COMMENT ON TABLE public.service_proposals IS 'Builder proposals for service requests';
COMMENT ON TABLE public.bookings IS 'Confirmed service bookings';
COMMENT ON TABLE public.builder_reviews IS 'Reviews for completed builder services';