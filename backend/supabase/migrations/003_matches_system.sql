-- ============================================
-- MATCHING SYSTEM
-- ============================================

-- ============================================
-- MATCHES TABLE
-- ============================================
CREATE TABLE public.matches (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user1_id UUID REFERENCES public.users(id) ON DELETE CASCADE NOT NULL,
  user2_id UUID REFERENCES public.users(id) ON DELETE CASCADE NOT NULL,
  
  -- Match metadata
  match_type TEXT NOT NULL, -- "dating" or "friends"
  status match_status DEFAULT 'pending',
  
  -- Who initiated
  initiated_by UUID REFERENCES public.users(id) ON DELETE SET NULL,
  
  -- Match quality score (algorithm calculated)
  compatibility_score FLOAT DEFAULT 0.0,
  distance_at_match_miles FLOAT,
  
  -- Actions
  user1_action TEXT, -- "like", "pass", "super_like"
  user2_action TEXT,
  user1_action_at TIMESTAMPTZ,
  user2_action_at TIMESTAMPTZ,
  
  -- Match result
  matched_at TIMESTAMPTZ,
  unmatched_at TIMESTAMPTZ,
  unmatched_by UUID REFERENCES public.users(id) ON DELETE SET NULL,
  
  -- Timestamps
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  
  -- Ensure unique pairing (order-independent)
  CONSTRAINT unique_match_pair UNIQUE (
    LEAST(user1_id, user2_id), 
    GREATEST(user1_id, user2_id)
  ),
  
  -- Prevent self-matching
  CONSTRAINT no_self_match CHECK (user1_id != user2_id)
);

-- Indexes
CREATE INDEX idx_matches_user1 ON public.matches(user1_id);
CREATE INDEX idx_matches_user2 ON public.matches(user2_id);
CREATE INDEX idx_matches_status ON public.matches(status);
CREATE INDEX idx_matches_type ON public.matches(match_type);
CREATE INDEX idx_matches_matched_at ON public.matches(matched_at);

-- Trigger
CREATE TRIGGER update_matches_updated_at
  BEFORE UPDATE ON public.matches
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

-- ============================================
-- SWIPE HISTORY (for algorithm learning)
-- ============================================
CREATE TABLE public.swipe_history (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  swiper_id UUID REFERENCES public.users(id) ON DELETE CASCADE NOT NULL,
  swiped_user_id UUID REFERENCES public.users(id) ON DELETE CASCADE NOT NULL,
  
  action TEXT NOT NULL, -- "like", "pass", "super_like"
  match_type TEXT NOT NULL, -- "dating" or "friends"
  
  -- Context at swipe time
  distance_miles FLOAT,
  swiper_location GEOGRAPHY(POINT, 4326),
  swiped_user_location GEOGRAPHY(POINT, 4326),
  
  created_at TIMESTAMPTZ DEFAULT NOW(),
  
  UNIQUE(swiper_id, swiped_user_id, match_type)
);

CREATE INDEX idx_swipe_history_swiper ON public.swipe_history(swiper_id);
CREATE INDEX idx_swipe_history_swiped_user ON public.swipe_history(swiped_user_id);
CREATE INDEX idx_swipe_history_action ON public.swipe_history(action);

-- ============================================
-- BLOCKS & REPORTS
-- ============================================
CREATE TABLE public.user_blocks (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  blocker_id UUID REFERENCES public.users(id) ON DELETE CASCADE NOT NULL,
  blocked_user_id UUID REFERENCES public.users(id) ON DELETE CASCADE NOT NULL,
  reason TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  
  UNIQUE(blocker_id, blocked_user_id),
  CONSTRAINT no_self_block CHECK (blocker_id != blocked_user_id)
);

CREATE INDEX idx_user_blocks_blocker ON public.user_blocks(blocker_id);
CREATE INDEX idx_user_blocks_blocked_user ON public.user_blocks(blocked_user_id);

COMMENT ON TABLE public.matches IS 'User matching system for dating and friendships';
COMMENT ON TABLE public.swipe_history IS 'Historical swipe data for algorithm optimization';
COMMENT ON TABLE public.user_blocks IS 'User blocking for safety';