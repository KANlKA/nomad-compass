-- ============================================
-- SAFETY & REPORTING SYSTEM
-- ============================================

-- ============================================
-- SAFETY REPORTS
-- ============================================
CREATE TABLE public.safety_reports (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  
  -- Who is reporting
  reporter_id UUID REFERENCES public.users(id) ON DELETE CASCADE NOT NULL,
  
  -- Who/what is being reported
  reported_user_id UUID REFERENCES public.users(id) ON DELETE CASCADE,
  reported_activity_id UUID REFERENCES public.activities(id) ON DELETE CASCADE,
  reported_message_id UUID REFERENCES public.messages(id) ON DELETE CASCADE,
  reported_review_id UUID REFERENCES public.builder_reviews(id) ON DELETE CASCADE,
  
  -- Report details
  report_type TEXT NOT NULL, -- "harassment", "fake_profile", "inappropriate_content", "scam", "safety_concern", "other"
  reason TEXT NOT NULL,
  description TEXT,
  evidence_urls TEXT[] DEFAULT '{}', -- Screenshots, etc.
  
  -- Status
  status report_status DEFAULT 'pending',
  priority TEXT DEFAULT 'normal', -- "low", "normal", "high", "critical"
  
  -- Review process
  reviewed_by UUID REFERENCES public.users(id) ON DELETE SET NULL,
  reviewed_at TIMESTAMPTZ,
  reviewer_notes TEXT,
  
  -- Resolution
  resolution TEXT, -- "warning_issued", "user_banned", "content_removed", "no_action", "dismissed"
  resolved_at TIMESTAMPTZ,
  
  -- AI screening
  ai_risk_score FLOAT DEFAULT 0.0, -- 0.0 to 1.0
  ai_flagged_keywords TEXT[] DEFAULT '{}',
  
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  
  -- At least one target must be specified
  CONSTRAINT report_has_target CHECK (
    reported_user_id IS NOT NULL OR 
    reported_activity_id IS NOT NULL OR 
    reported_message_id IS NOT NULL OR
    reported_review_id IS NOT NULL
  )
);

CREATE INDEX idx_safety_reports_reporter ON public.safety_reports(reporter_id);
CREATE INDEX idx_safety_reports_reported_user ON public.safety_reports(reported_user_id);
CREATE INDEX idx_safety_reports_status ON public.safety_reports(status);
CREATE INDEX idx_safety_reports_type ON public.safety_reports(report_type);
CREATE INDEX idx_safety_reports_priority ON public.safety_reports(priority);
CREATE INDEX idx_safety_reports_created ON public.safety_reports(created_at DESC);

CREATE TRIGGER update_safety_reports_updated_at
  BEFORE UPDATE ON public.safety_reports
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

-- ============================================
-- SAFETY CHECK-INS (for meetups)
-- ============================================
CREATE TABLE public.safety_checkins (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES public.users(id) ON DELETE CASCADE NOT NULL,
  
  -- What they're checking in for
  activity_id UUID REFERENCES public.activities(id) ON DELETE CASCADE,
  match_id UUID REFERENCES public.matches(id) ON DELETE CASCADE,
  
  -- Check-in details
  checkin_type TEXT NOT NULL, -- "before_meetup", "after_meetup", "emergency"
  location GEOGRAPHY(POINT, 4326),
  location_name TEXT,
  
  -- Safety contact
  emergency_contact_name TEXT,
  emergency_contact_phone TEXT,
  emergency_contact_notified BOOLEAN DEFAULT FALSE,
  
  -- Status
  is_safe BOOLEAN DEFAULT TRUE,
  needs_help BOOLEAN DEFAULT FALSE,
  help_message TEXT,
  
  -- Auto-check feature
  expected_checkin_time TIMESTAMPTZ,
  actual_checkin_time TIMESTAMPTZ,
  missed_checkin BOOLEAN DEFAULT FALSE,
  
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_safety_checkins_user ON public.safety_checkins(user_id);
CREATE INDEX idx_safety_checkins_activity ON public.safety_checkins(activity_id);
CREATE INDEX idx_safety_checkins_match ON public.safety_checkins(match_id);
CREATE INDEX idx_safety_checkins_needs_help ON public.safety_checkins(needs_help) WHERE needs_help = TRUE;
CREATE INDEX idx_safety_checkins_expected_time ON public.safety_checkins(expected_checkin_time);

-- ============================================
-- USER WARNINGS (moderation actions)
-- ============================================
CREATE TABLE public.user_warnings (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES public.users(id) ON DELETE CASCADE NOT NULL,
  
  -- Warning details
  warning_type TEXT NOT NULL, -- "minor_violation", "repeated_violation", "serious_violation", "final_warning"
  reason TEXT NOT NULL,
  description TEXT,
  
  -- Related report
  report_id UUID REFERENCES public.safety_reports(id) ON DELETE SET NULL,
  
  -- Issued by
  issued_by UUID REFERENCES public.users(id) ON DELETE SET NULL,
  issued_at TIMESTAMPTZ DEFAULT NOW(),
  
  -- Expiry
  expires_at TIMESTAMPTZ,
  is_active BOOLEAN DEFAULT TRUE,
  
  -- User acknowledgment
  acknowledged BOOLEAN DEFAULT FALSE,
  acknowledged_at TIMESTAMPTZ
);

CREATE INDEX idx_user_warnings_user ON public.user_warnings(user_id);
CREATE INDEX idx_user_warnings_active ON public.user_warnings(is_active) WHERE is_active = TRUE;
CREATE INDEX idx_user_warnings_issued_at ON public.user_warnings(issued_at DESC);

-- ============================================
-- LOCATION SHARING (temporary)
-- ============================================
CREATE TABLE public.location_shares (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES public.users(id) ON DELETE CASCADE NOT NULL,
  
  -- Who can see this location
  shared_with_user_id UUID REFERENCES public.users(id) ON DELETE CASCADE NOT NULL,
  
  -- Share details
  location GEOGRAPHY(POINT, 4326) NOT NULL,
  location_name TEXT,
  
  -- Duration
  expires_at TIMESTAMPTZ NOT NULL,
  is_active BOOLEAN DEFAULT TRUE,
  
  -- Purpose
  reason TEXT, -- "meetup", "safety", "activity"
  related_activity_id UUID REFERENCES public.activities(id) ON DELETE CASCADE,
  
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_location_shares_user ON public.location_shares(user_id);
CREATE INDEX idx_location_shares_shared_with ON public.location_shares(shared_with_user_id);
CREATE INDEX idx_location_shares_active ON public.location_shares(is_active, expires_at) WHERE is_active = TRUE;

CREATE TRIGGER update_location_shares_updated_at
  BEFORE UPDATE ON public.location_shares
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

-- ============================================
-- TRUSTED CONTACTS (emergency contacts)
-- ============================================
CREATE TABLE public.trusted_contacts (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES public.users(id) ON DELETE CASCADE NOT NULL,
  
  -- Contact info
  contact_name TEXT NOT NULL,
  contact_phone TEXT NOT NULL,
  contact_email TEXT,
  relationship TEXT, -- "family", "friend", "partner"
  
  -- Preferences
  notify_on_checkin_miss BOOLEAN DEFAULT TRUE,
  notify_on_emergency BOOLEAN DEFAULT TRUE,
  
  -- Status
  is_verified BOOLEAN DEFAULT FALSE,
  verified_at TIMESTAMPTZ,
  
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_trusted_contacts_user ON public.trusted_contacts(user_id);

CREATE TRIGGER update_trusted_contacts_updated_at
  BEFORE UPDATE ON public.trusted_contacts
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

COMMENT ON TABLE public.safety_reports IS 'User-submitted safety reports and violations';
COMMENT ON TABLE public.safety_checkins IS 'Safety check-ins for meetups and activities';
COMMENT ON TABLE public.user_warnings IS 'Moderation warnings issued to users';
COMMENT ON TABLE public.location_shares IS 'Temporary location sharing for safety';
COMMENT ON TABLE public.trusted_contacts IS 'Emergency contacts for safety features';