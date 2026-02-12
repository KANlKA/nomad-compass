import { SubscriptionTier } from './user';
import { PaymentStatus } from './builder';

// ============================================
// SUBSCRIPTION TYPES
// ============================================

export type SubscriptionPeriod = 'month' | 'year';
export type PurchaseStatus = 'pending' | 'completed' | 'refunded' | 'failed';
export type DiscountType = 'percentage' | 'fixed_amount' | 'free_trial';

// ============================================
// INTERFACES
// ============================================

export interface SubscriptionPlan {
  id: string;
  name: string;
  description: string;
  price: number;
  currency: string;
  period: SubscriptionPeriod;
  features: string[];
  productId: string;
  isPopular?: boolean;
  savings?: number; // Percentage saved compared to monthly
}

export interface IAPProduct {
  id: string;
  name: string;
  description: string;
  price: number;
  currency: string;
  productId: string;
  quantity?: number;
}

export interface SubscriptionHistory {
  id: string;
  userId: string;
  tier: SubscriptionTier;
  revenueCatTransactionId?: string;
  revenueCatProductId?: string;
  startedAt: string;
  expiresAt: string;
  cancelledAt?: string;
  renewedAt?: string;
  price: number;
  currency: string;
  isActive: boolean;
  autoRenew: boolean;
  cancellationReason?: string;
  cancelledByUser?: boolean;
  createdAt: string;
}

export interface Purchase {
  id: string;
  userId: string;
  productId: string;
  productName: string;
  productType: 'boost' | 'consumable' | 'badge';
  revenueCatTransactionId?: string;
  price: number;
  currency: string;
  status: PurchaseStatus;
  quantity: number;
  remainingQuantity: number;
  consumedAt?: string;
  purchasedAt: string;
  refundedAt?: string;
}

export interface ProfileBoost {
  id: string;
  userId: string;
  purchaseId?: string;
  boostDurationHours: number;
  startedAt: string;
  expiresAt: string;
  impressions: number;
  profileViews: number;
  matchesGained: number;
  isActive: boolean;
}

export interface MarketplaceTransaction {
  id: string;
  bookingId: string;
  buyerId: string;
  sellerId: string;
  totalAmount: number;
  platformFee: number;
  sellerPayout: number;
  paymentMethod?: string;
  revenueCatTransactionId?: string;
  stripePaymentId?: string;
  status: PaymentStatus;
  heldInEscrow: boolean;
  escrowReleasedAt?: string;
  refunded: boolean;
  refundAmount?: number;
  refundReason?: string;
  refundedAt?: string;
  createdAt: string;
  updatedAt: string;
}

export interface PromoCode {
  id: string;
  code: string;
  description?: string;
  discountType: DiscountType;
  discountValue: number;
  appliesTo: SubscriptionTier[];
  maxUses?: number;
  currentUses: number;
  maxUsesPerUser: number;
  validFrom: string;
  validUntil?: string;
  isActive: boolean;
  createdBy?: string;
  createdAt: string;
}

export interface PromoRedemption {
  id: string;
  promoCodeId: string;
  userId: string;
  subscriptionId?: string;
  discountApplied: number;
  redeemedAt: string;
}

// ============================================
// DTOs (Data Transfer Objects)
// ============================================

export interface PurchaseSubscriptionDTO {
  planId: string;
  userId: string;
  promoCode?: string;
}

export interface PurchaseProductDTO {
  productId: string;
  userId: string;
}

export interface ApplyPromoCodeDTO {
  code: string;
  userId: string;
  tier: SubscriptionTier;
}

// ============================================
// RESPONSES
// ============================================

export interface SubscriptionStatusResponse {
  tier: SubscriptionTier;
  isActive: boolean;
  expiresAt?: string;
  autoRenew: boolean;
  features: string[];
}

export interface PurchasesResponse {
  subscriptions: SubscriptionHistory[];
  oneTimePurchases: Purchase[];
  totalSpent: number;
}

export interface PromoCodeValidationResponse {
  valid: boolean;
  discountAmount: number;
  discountType: DiscountType;
  message?: string;
}

// ============================================
// FEATURES
// ============================================

export interface SubscriptionFeatures {
  unlimitedProfileViews: boolean;
  unlimitedActivityPosts: boolean;
  advancedFilters: boolean;
  seeWhoViewed: boolean;
  priorityListing: boolean;
  routeConvergence: boolean;
  adFree: boolean;
  verifiedBuilderBadge: boolean;
  unlimitedHelpListings: boolean;
  portfolioShowcase: boolean;
  featuredPlacement: boolean;
  reducedFees: boolean;
  analytics: boolean;
  prioritySupport: boolean;
}

// ============================================
// ENUMS & CONSTANTS
// ============================================

export const SUBSCRIPTION_PRODUCT_IDS = {
  ROAD_WARRIOR_MONTHLY: 'nomad_compass_road_warrior_monthly',
  ROAD_WARRIOR_YEARLY: 'nomad_compass_road_warrior_yearly',
  BUILDER_PRO_MONTHLY: 'nomad_compass_builder_pro_monthly',
  BUILDER_PRO_YEARLY: 'nomad_compass_builder_pro_yearly',
} as const;

export const IAP_PRODUCT_IDS = {
  PROFILE_BOOST: 'nomad_compass_profile_boost',
  SUPER_LIKE_PACK: 'nomad_compass_super_like_pack',
  BADGE_PACK: 'nomad_compass_badge_pack',
} as const;

export const SUBSCRIPTION_FEATURES: Record<SubscriptionTier, SubscriptionFeatures> = {
  free: {
    unlimitedProfileViews: false,
    unlimitedActivityPosts: false,
    advancedFilters: false,
    seeWhoViewed: false,
    priorityListing: false,
    routeConvergence: false,
    adFree: false,
    verifiedBuilderBadge: false,
    unlimitedHelpListings: false,
    portfolioShowcase: false,
    featuredPlacement: false,
    reducedFees: false,
    analytics: false,
    prioritySupport: false,
  },
  road_warrior: {
    unlimitedProfileViews: true,
    unlimitedActivityPosts: true,
    advancedFilters: true,
    seeWhoViewed: true,
    priorityListing: true,
    routeConvergence: true,
    adFree: true,
    verifiedBuilderBadge: false,
    unlimitedHelpListings: false,
    portfolioShowcase: false,
    featuredPlacement: false,
    reducedFees: false,
    analytics: false,
    prioritySupport: false,
  },
  builder_pro: {
    unlimitedProfileViews: true,
    unlimitedActivityPosts: true,
    advancedFilters: true,
    seeWhoViewed: true,
    priorityListing: true,
    routeConvergence: true,
    adFree: true,
    verifiedBuilderBadge: true,
    unlimitedHelpListings: true,
    portfolioShowcase: true,
    featuredPlacement: true,
    reducedFees: true,
    analytics: true,
    prioritySupport: true,
  },
};

export const SUBSCRIPTION_PRICES = {
  road_warrior: {
    monthly: 9.99,
    yearly: 99.99, // 2 months free
  },
  builder_pro: {
    monthly: 19.99,
    yearly: 199.99, // 2 months free
  },
} as const;

export const SUBSCRIPTION_FEES = {
  free: 0.15, // 15% platform fee
  road_warrior: 0.15, // 15% platform fee
  builder_pro: 0.10, // 10% platform fee (5% discount)
} as const;

export const DAILY_LIMITS = {
  free: {
    likes: 10,
    activityPosts: 1,
    profileViews: 100,
  },
  road_warrior: {
    likes: Infinity,
    activityPosts: Infinity,
    profileViews: Infinity,
  },
  builder_pro: {
    likes: Infinity,
    activityPosts: Infinity,
    profileViews: Infinity,
  },
} as const;