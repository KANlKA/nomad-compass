-- ============================================
-- ROW LEVEL SECURITY (RLS) POLICIES
-- ============================================

-- Enable RLS on all tables
ALTER TABLE public.users ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.profile_photos ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_vouches ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.matches ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.swipe_history ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_blocks ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.activities ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.activity_attendees ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.activity_comments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.builder_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.service_requests ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.service_proposals ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.bookings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.builder_reviews ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.conversations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.message_reactions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.safety_reports ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.safety_checkins ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_warnings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.location_shares ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.trusted_contacts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.subscription_history ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.purchases ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.profile_boosts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.marketplace_transactions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.promo_codes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.promo_redemptions ENABLE ROW LEVEL SECURITY;

-- ============================================
-- USERS & PROFILES POLICIES
-- ============================================

-- Users can read their own data
CREATE POLICY "Users can view own data"
  ON public.users FOR SELECT
  USING (auth.uid() = id);

-- Users can update their own data
CREATE POLICY "Users can update own data"
  ON public.users FOR UPDATE
  USING (auth.uid() = id);

-- Users can view non-banned users
CREATE POLICY "Users can view other users"
  ON public.users FOR SELECT
  USING (is_banned = FALSE);

-- Users can view any profile (except banned)
CREATE POLICY "Anyone can view profiles"
  ON public.profiles FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM public.users 
      WHERE users.id = profiles.user_id 
      AND users.is_banned = FALSE
    )
  );

-- Users can create their own profile
CREATE POLICY "Users can create own profile"
  ON public.profiles FOR INSERT
  WITH CHECK (auth.uid() = user_id);

-- Users can update their own profile
CREATE POLICY "Users can update own profile"
  ON public.profiles FOR UPDATE
  USING (auth.uid() = user_id);

-- Profile photos policies
CREATE POLICY "Users can view profile photos"
  ON public.profile_photos FOR SELECT
  USING (TRUE);

CREATE POLICY "Users can manage own photos"
  ON public.profile_photos FOR ALL
  USING (auth.uid() = user_id);

-- User vouches policies
CREATE POLICY "Anyone can view vouches"
  ON public.user_vouches FOR SELECT
  USING (TRUE);

CREATE POLICY "Users can create vouches"
  ON public.user_vouches FOR INSERT
  WITH CHECK (auth.uid() = voucher_id);

-- ============================================
-- MATCHING POLICIES
-- ============================================

-- Users can view their own matches
CREATE POLICY "Users can view own matches"
  ON public.matches FOR SELECT
  USING (auth.uid() = user1_id OR auth.uid() = user2_id);

-- Users can create matches (swipe)
CREATE POLICY "Users can create matches"
  ON public.matches FOR INSERT
  WITH CHECK (auth.uid() = user1_id OR auth.uid() = user2_id);

-- Users can update their matches
CREATE POLICY "Users can update own matches"
  ON public.matches FOR UPDATE
  USING (auth.uid() = user1_id OR auth.uid() = user2_id);

-- Swipe history
CREATE POLICY "Users can view own swipe history"
  ON public.swipe_history FOR SELECT
  USING (auth.uid() = swiper_id);

CREATE POLICY "Users can create swipe history"
  ON public.swipe_history FOR INSERT
  WITH CHECK (auth.uid() = swiper_id);

-- Blocks
CREATE POLICY "Users can view own blocks"
  ON public.user_blocks FOR SELECT
  USING (auth.uid() = blocker_id);

CREATE POLICY "Users can create blocks"
  ON public.user_blocks FOR INSERT
  WITH CHECK (auth.uid() = blocker_id);

CREATE POLICY "Users can delete own blocks"
  ON public.user_blocks FOR DELETE
  USING (auth.uid() = blocker_id);

-- ============================================
-- ACTIVITIES POLICIES
-- ============================================

-- Anyone can view active public activities
CREATE POLICY "Anyone can view public activities"
  ON public.activities FOR SELECT
  USING (is_public = TRUE AND is_active = TRUE);

-- Users can view their own activities
CREATE POLICY "Users can view own activities"
  ON public.activities FOR SELECT
  USING (auth.uid() = creator_id);

-- Users can create activities
CREATE POLICY "Users can create activities"
  ON public.activities FOR INSERT
  WITH CHECK (auth.uid() = creator_id);

-- Users can update own activities
CREATE POLICY "Users can update own activities"
  ON public.activities FOR UPDATE
  USING (auth.uid() = creator_id);

-- Users can delete own activities
CREATE POLICY "Users can delete own activities"
  ON public.activities FOR DELETE
  USING (auth.uid() = creator_id);

-- Activity attendees
CREATE POLICY "Anyone can view attendees"
  ON public.activity_attendees FOR SELECT
  USING (TRUE);

CREATE POLICY "Users can manage own attendance"
  ON public.activity_attendees FOR ALL
  USING (auth.uid() = user_id);

-- Activity comments
CREATE POLICY "Anyone can view comments"
  ON public.activity_comments FOR SELECT
  USING (is_deleted = FALSE);

CREATE POLICY "Users can create comments"
  ON public.activity_comments FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own comments"
  ON public.activity_comments FOR UPDATE
  USING (auth.uid() = user_id);

CREATE POLICY "Users can delete own comments"
  ON public.activity_comments FOR DELETE
  USING (auth.uid() = user_id);

-- ============================================
-- BUILDER MARKETPLACE POLICIES
-- ============================================

-- Anyone can view verified builders
CREATE POLICY "Anyone can view verified builders"
  ON public.builder_profiles FOR SELECT
  USING (status = 'verified');

-- Users can view own builder profile
CREATE POLICY "Users can view own builder profile"
  ON public.builder_profiles FOR SELECT
  USING (auth.uid() = user_id);

-- Users can create builder profile
CREATE POLICY "Users can create builder profile"
  ON public.builder_profiles FOR INSERT
  WITH CHECK (auth.uid() = user_id);

-- Users can update own builder profile
CREATE POLICY "Users can update own builder profile"
  ON public.builder_profiles FOR UPDATE
  USING (auth.uid() = user_id);

-- Service requests
CREATE POLICY "Anyone can view open requests"
  ON public.service_requests FOR SELECT
  USING (status = 'open');

CREATE POLICY "Users can view own requests"
  ON public.service_requests FOR SELECT
  USING (auth.uid() = requester_id);

CREATE POLICY "Users can create requests"
  ON public.service_requests FOR INSERT
  WITH CHECK (auth.uid() = requester_id);

CREATE POLICY "Users can update own requests"
  ON public.service_requests FOR UPDATE
  USING (auth.uid() = requester_id);

-- Service proposals
CREATE POLICY "Users can view proposals for their requests"
  ON public.service_proposals FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM public.service_requests
      WHERE service_requests.id = service_proposals.request_id
      AND service_requests.requester_id = auth.uid()
    )
    OR auth.uid() = builder_id
  );

CREATE POLICY "Builders can create proposals"
  ON public.service_proposals FOR INSERT
  WITH CHECK (auth.uid() = builder_id);

CREATE POLICY "Builders can update own proposals"
  ON public.service_proposals FOR UPDATE
  USING (auth.uid() = builder_id);

-- Bookings
CREATE POLICY "Users can view own bookings"
  ON public.bookings FOR SELECT
  USING (auth.uid() = requester_id OR auth.uid() = builder_id);

CREATE POLICY "Users can create bookings"
  ON public.bookings FOR INSERT
  WITH CHECK (auth.uid() = requester_id OR auth.uid() = builder_id);

CREATE POLICY "Users can update own bookings"
  ON public.bookings FOR UPDATE
  USING (auth.uid() = requester_id OR auth.uid() = builder_id);

-- Builder reviews
CREATE POLICY "Anyone can view reviews"
  ON public.builder_reviews FOR SELECT
  USING (TRUE);

CREATE POLICY "Users can create reviews for completed bookings"
  ON public.builder_reviews FOR INSERT
  WITH CHECK (
    auth.uid() = reviewer_id
    AND EXISTS (
      SELECT 1 FROM public.bookings
      WHERE bookings.id = builder_reviews.booking_id
      AND bookings.requester_id = auth.uid()
      AND bookings.status = 'completed'
    )
  );

CREATE POLICY "Builders can respond to reviews"
  ON public.builder_reviews FOR UPDATE
  USING (auth.uid() = builder_id);

-- ============================================
-- CHAT POLICIES
-- ============================================

-- Users can view their own conversations
CREATE POLICY "Users can view own conversations"
  ON public.conversations FOR SELECT
  USING (auth.uid() = user1_id OR auth.uid() = user2_id);

-- Users can create conversations
CREATE POLICY "Users can create conversations"
  ON public.conversations FOR INSERT
  WITH CHECK (auth.uid() = user1_id OR auth.uid() = user2_id);

-- Users can update their conversations
CREATE POLICY "Users can update own conversations"
  ON public.conversations FOR UPDATE
  USING (auth.uid() = user1_id OR auth.uid() = user2_id);

-- Messages
CREATE POLICY "Users can view messages in their conversations"
  ON public.messages FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM public.conversations
      WHERE conversations.id = messages.conversation_id
      AND (conversations.user1_id = auth.uid() OR conversations.user2_id = auth.uid())
    )
  );

CREATE POLICY "Users can send messages"
  ON public.messages FOR INSERT
  WITH CHECK (auth.uid() = sender_id);

CREATE POLICY "Users can update own messages"
  ON public.messages FOR UPDATE
  USING (auth.uid() = sender_id);

-- Message reactions
CREATE POLICY "Users can view reactions"
  ON public.message_reactions FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM public.messages
      JOIN public.conversations ON conversations.id = messages.conversation_id
      WHERE messages.id = message_reactions.message_id
      AND (conversations.user1_id = auth.uid() OR conversations.user2_id = auth.uid())
    )
  );

CREATE POLICY "Users can add reactions"
  ON public.message_reactions FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete own reactions"
  ON public.message_reactions FOR DELETE
  USING (auth.uid() = user_id);

-- ============================================
-- SAFETY POLICIES
-- ============================================

-- Users can create safety reports
CREATE POLICY "Users can create reports"
  ON public.safety_reports FOR INSERT
  WITH CHECK (auth.uid() = reporter_id);

-- Users can view their own reports
CREATE POLICY "Users can view own reports"
  ON public.safety_reports FOR SELECT
  USING (auth.uid() = reporter_id);

-- Safety check-ins
CREATE POLICY "Users can manage own check-ins"
  ON public.safety_checkins FOR ALL
  USING (auth.uid() = user_id);

-- Users can view warnings issued to them
CREATE POLICY "Users can view own warnings"
  ON public.user_warnings FOR SELECT
  USING (auth.uid() = user_id);

-- Location shares
CREATE POLICY "Users can view locations shared with them"
  ON public.location_shares FOR SELECT
  USING (auth.uid() = user_id OR auth.uid() = shared_with_user_id);

CREATE POLICY "Users can create location shares"
  ON public.location_shares FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own location shares"
  ON public.location_shares FOR UPDATE
  USING (auth.uid() = user_id);

-- Trusted contacts
CREATE POLICY "Users can manage own trusted contacts"
  ON public.trusted_contacts FOR ALL
  USING (auth.uid() = user_id);

-- ============================================
-- SUBSCRIPTION POLICIES
-- ============================================

-- Users can view own subscription history
CREATE POLICY "Users can view own subscriptions"
  ON public.subscription_history FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can create subscriptions"
  ON public.subscription_history FOR INSERT
  WITH CHECK (auth.uid() = user_id);

-- Purchases
CREATE POLICY "Users can view own purchases"
  ON public.purchases FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can create purchases"
  ON public.purchases FOR INSERT
  WITH CHECK (auth.uid() = user_id);

-- Profile boosts
CREATE POLICY "Users can view own boosts"
  ON public.profile_boosts FOR SELECT
  USING (auth.uid() = user_id);

-- Marketplace transactions
CREATE POLICY "Users can view own transactions"
  ON public.marketplace_transactions FOR SELECT
  USING (auth.uid() = buyer_id OR auth.uid() = seller_id);

-- Promo codes (public read)
CREATE POLICY "Anyone can view active promo codes"
  ON public.promo_codes FOR SELECT
  USING (is_active = TRUE);

-- Promo redemptions
CREATE POLICY "Users can view own redemptions"
  ON public.promo_redemptions FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can create redemptions"
  ON public.promo_redemptions FOR INSERT
  WITH CHECK (auth.uid() = user_id);

-- ============================================
-- GRANT PERMISSIONS TO AUTHENTICATED USERS
-- ============================================

GRANT USAGE ON SCHEMA public TO authenticated;
GRANT ALL ON ALL TABLES IN SCHEMA public TO authenticated;
GRANT ALL ON ALL SEQUENCES IN SCHEMA public TO authenticated;