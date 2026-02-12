-- ============================================
-- ACTIVITIES & EVENTS
-- ============================================

-- ============================================
-- ACTIVITIES TABLE
-- ============================================
CREATE TABLE public.activities (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  creator_id UUID REFERENCES public.users(id) ON DELETE CASCADE NOT NULL,
  
  -- Activity details
  title TEXT NOT NULL,
  description TEXT,
  activity_type activity_type NOT NULL,
  
  -- Location
  location GEOGRAPHY(POINT, 4326) NOT NULL,
  location_name TEXT NOT NULL, -- "Moab Rim Trail, Moab, UT"
  meeting_point_details TEXT, -- "Meet at the parking lot"
  
  -- Timing
  start_time TIMESTAMPTZ NOT NULL,
  end_time TIMESTAMPTZ,
  duration_minutes INTEGER,
  
  -- Capacity
  max_attendees INTEGER DEFAULT 10,
  current_attendee_count INTEGER DEFAULT 1, -- Creator counts
  is_full BOOLEAN DEFAULT FALSE,
  
  -- Visibility & access
  is_public BOOLEAN DEFAULT TRUE,
  requires_approval BOOLEAN DEFAULT FALSE,
  
  -- Metadata
  difficulty_level TEXT, -- "easy", "moderate", "hard"
  required_gear TEXT[],
  cost_per_person DECIMAL(10,2) DEFAULT 0.00,
  
  -- Status
  is_active BOOLEAN DEFAULT TRUE,
  is_cancelled BOOLEAN DEFAULT FALSE,
  cancellation_reason TEXT,
  cancelled_at TIMESTAMPTZ,
  
  -- Engagement
  view_count INTEGER DEFAULT 0,
  interested_count INTEGER DEFAULT 0,
  
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Indexes
CREATE INDEX idx_activities_creator ON public.activities(creator_id);
CREATE INDEX idx_activities_location ON public.activities USING GIST(location);
CREATE INDEX idx_activities_type ON public.activities(activity_type);
CREATE INDEX idx_activities_start_time ON public.activities(start_time);
CREATE INDEX idx_activities_is_active ON public.activities(is_active) WHERE is_active = TRUE;

-- Trigger
CREATE TRIGGER update_activities_updated_at
  BEFORE UPDATE ON public.activities
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

-- ============================================
-- ACTIVITY ATTENDEES
-- ============================================
CREATE TABLE public.activity_attendees (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  activity_id UUID REFERENCES public.activities(id) ON DELETE CASCADE NOT NULL,
  user_id UUID REFERENCES public.users(id) ON DELETE CASCADE NOT NULL,
  
  -- Status
  status TEXT DEFAULT 'going', -- "going", "maybe", "not_going"
  rsvp_at TIMESTAMPTZ DEFAULT NOW(),
  
  -- Check-in for verified attendance
  checked_in BOOLEAN DEFAULT FALSE,
  checked_in_at TIMESTAMPTZ,
  
  -- Notes
  comment TEXT,
  
  created_at TIMESTAMPTZ DEFAULT NOW(),
  
  UNIQUE(activity_id, user_id)
);

CREATE INDEX idx_activity_attendees_activity ON public.activity_attendees(activity_id);
CREATE INDEX idx_activity_attendees_user ON public.activity_attendees(user_id);
CREATE INDEX idx_activity_attendees_status ON public.activity_attendees(status);

-- ============================================
-- ACTIVITY COMMENTS
-- ============================================
CREATE TABLE public.activity_comments (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  activity_id UUID REFERENCES public.activities(id) ON DELETE CASCADE NOT NULL,
  user_id UUID REFERENCES public.users(id) ON DELETE CASCADE NOT NULL,
  
  comment TEXT NOT NULL,
  
  -- Moderation
  is_deleted BOOLEAN DEFAULT FALSE,
  deleted_at TIMESTAMPTZ,
  
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_activity_comments_activity ON public.activity_comments(activity_id);
CREATE INDEX idx_activity_comments_user ON public.activity_comments(user_id);

CREATE TRIGGER update_activity_comments_updated_at
  BEFORE UPDATE ON public.activity_comments
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

COMMENT ON TABLE public.activities IS 'User-created activities and events';
COMMENT ON TABLE public.activity_attendees IS 'Activity RSVPs and attendance';
COMMENT ON TABLE public.activity_comments IS 'Comments on activities';