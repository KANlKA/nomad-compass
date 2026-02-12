-- ============================================
-- SUBSCRIPTIONS & MONETIZATION
-- ============================================

-- ============================================
-- SUBSCRIPTION HISTORY
-- ============================================
CREATE TABLE public.subscription_history (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES public.users(id) ON DELETE CASCADE NOT NULL,
  
  -- Subscription details
  tier subscription_tier NOT NULL,
  revenuecat_transaction_id TEXT,
  revenuecat_product_id TEXT,
  
  -- Dates
  started_at TIMESTAMPTZ NOT NULL,
  expires_at TIMESTAMPTZ NOT NULL,
  cancelled_at TIMESTAMPTZ,
  renewed_at TIMESTAMPTZ,
  
  -- Pricing
  price DECIMAL(10,2),
  currency TEXT DEFAULT 'USD',
  
  -- Status
  is_active BOOLEAN DEFAULT TRUE,
  auto_renew BOOLEAN DEFAULT TRUE,
  
  -- Cancellation
  cancellation_reason TEXT,
  cancelled_by_user BOOLEAN,
  
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_subscription_history_user ON public.subscription_history(user_id);
CREATE INDEX idx_subscription_history_active ON public.subscription_history(is_active) WHERE is_active = TRUE;
CREATE INDEX idx_subscription_history_expires ON public.subscription_history(expires_at);

-- ============================================
-- IN-APP PURCHASES (one-time)
-- ============================================
CREATE TABLE public.purchases (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES public.users(id) ON DELETE CASCADE NOT NULL,
  
  -- Purchase details
  product_id TEXT NOT NULL, -- "profile_boost", "super_like_pack", "badge_pack"
  product_name TEXT NOT NULL,
  product_type TEXT NOT NULL, -- "boost", "consumable", "badge"
  
  -- Transaction
  revenuecat_transaction_id TEXT UNIQUE,
  price DECIMAL(10,2) NOT NULL,
  currency TEXT DEFAULT 'USD',
  
  -- Status
  status TEXT DEFAULT 'completed', -- "pending", "completed", "refunded", "failed"
  
  -- Usage (for consumables)
  quantity INTEGER DEFAULT 1,
  remaining_quantity INTEGER DEFAULT 1,
  consumed_at TIMESTAMPTZ,
  
  purchased_at TIMESTAMPTZ DEFAULT NOW(),
  refunded_at TIMESTAMPTZ
);

CREATE INDEX idx_purchases_user ON public.purchases(user_id);
CREATE INDEX idx_purchases_product_id ON public.purchases(product_id);
CREATE INDEX idx_purchases_status ON public.purchases(status);
CREATE INDEX idx_purchases_purchased_at ON public.purchases(purchased_at DESC);

-- ============================================
-- PROFILE BOOSTS (paid feature)
-- ============================================
CREATE TABLE public.profile_boosts (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES public.users(id) ON DELETE CASCADE NOT NULL,
  purchase_id UUID REFERENCES public.purchases(id) ON DELETE SET NULL,
  
  -- Boost details
  boost_duration_hours INTEGER DEFAULT 24,
  started_at TIMESTAMPTZ DEFAULT NOW(),
  expires_at TIMESTAMPTZ NOT NULL,
  
  -- Impact
  impressions INTEGER DEFAULT 0,
  profile_views INTEGER DEFAULT 0,
  matches_gained INTEGER DEFAULT 0,
  
  is_active BOOLEAN DEFAULT TRUE
);

CREATE INDEX idx_profile_boosts_user ON public.profile_boosts(user_id);
CREATE INDEX idx_profile_boosts_active ON public.profile_boosts(is_active, expires_at) WHERE is_active = TRUE;

-- ============================================
-- BUILDER MARKETPLACE TRANSACTIONS
-- ============================================
CREATE TABLE public.marketplace_transactions (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  booking_id UUID REFERENCES public.bookings(id) ON DELETE CASCADE NOT NULL,
  
  -- Parties
  buyer_id UUID REFERENCES public.users(id) ON DELETE CASCADE NOT NULL,
  seller_id UUID REFERENCES public.users(id) ON DELETE CASCADE NOT NULL,
  
  -- Amount breakdown
  total_amount DECIMAL(10,2) NOT NULL,
  platform_fee DECIMAL(10,2) NOT NULL, -- 15% or 10% for premium
  seller_payout DECIMAL(10,2) NOT NULL,
  
  -- Payment
  payment_method TEXT, -- "credit_card", "apple_pay", "google_pay"
  revenuecat_transaction_id TEXT,
  stripe_payment_id TEXT,
  
  -- Status
  status payment_status DEFAULT 'pending',
  
  -- Escrow
  held_in_escrow BOOLEAN DEFAULT TRUE,
  escrow_released_at TIMESTAMPTZ,
  
  -- Refunds
  refunded BOOLEAN DEFAULT FALSE,
  refund_amount DECIMAL(10,2),
  refund_reason TEXT,
  refunded_at TIMESTAMPTZ,
  
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_marketplace_transactions_buyer ON public.marketplace_transactions(buyer_id);
CREATE INDEX idx_marketplace_transactions_seller ON public.marketplace_transactions(seller_id);
CREATE INDEX idx_marketplace_transactions_booking ON public.marketplace_transactions(booking_id);
CREATE INDEX idx_marketplace_transactions_status ON public.marketplace_transactions(status);

CREATE TRIGGER update_marketplace_transactions_updated_at
  BEFORE UPDATE ON public.marketplace_transactions
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

-- ============================================
-- PROMO CODES
-- ============================================
CREATE TABLE public.promo_codes (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  
  -- Code details
  code TEXT UNIQUE NOT NULL,
  description TEXT,
  
  -- Discount
  discount_type TEXT NOT NULL, -- "percentage", "fixed_amount", "free_trial"
  discount_value DECIMAL(10,2) NOT NULL,
  
  -- Applies to
  applies_to TEXT[] DEFAULT '{}', -- ["road_warrior", "builder_pro"]
  
  -- Usage limits
  max_uses INTEGER,
  current_uses INTEGER DEFAULT 0,
  max_uses_per_user INTEGER DEFAULT 1,
  
  -- Validity
  valid_from TIMESTAMPTZ DEFAULT NOW(),
  valid_until TIMESTAMPTZ,
  is_active BOOLEAN DEFAULT TRUE,
  
  -- Created by
  created_by UUID REFERENCES public.users(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_promo_codes_code ON public.promo_codes(code);
CREATE INDEX idx_promo_codes_active ON public.promo_codes(is_active) WHERE is_active = TRUE;

-- ============================================
-- PROMO CODE REDEMPTIONS
-- ============================================
CREATE TABLE public.promo_redemptions (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  promo_code_id UUID REFERENCES public.promo_codes(id) ON DELETE CASCADE NOT NULL,
  user_id UUID REFERENCES public.users(id) ON DELETE CASCADE NOT NULL,
  
  -- Redemption details
  subscription_id UUID REFERENCES public.subscription_history(id) ON DELETE SET NULL,
  discount_applied DECIMAL(10,2) NOT NULL,
  
  redeemed_at TIMESTAMPTZ DEFAULT NOW(),
  
  UNIQUE(promo_code_id, user_id)
);

CREATE INDEX idx_promo_redemptions_promo ON public.promo_redemptions(promo_code_id);
CREATE INDEX idx_promo_redemptions_user ON public.promo_redemptions(user_id);

COMMENT ON TABLE public.subscription_history IS 'Subscription purchase and renewal history';
COMMENT ON TABLE public.purchases IS 'One-time in-app purchases';
COMMENT ON TABLE public.profile_boosts IS 'Active profile boost campaigns';
COMMENT ON TABLE public.marketplace_transactions IS 'Builder marketplace payment transactions';
COMMENT ON TABLE public.promo_codes IS 'Promotional discount codes';
COMMENT ON TABLE public.promo_redemptions IS 'Promo code usage tracking';