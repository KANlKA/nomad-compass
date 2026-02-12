import { supabase } from '../supabase';
import { revenueCatService } from '../revenucat';
import { Platform } from 'react-native';

export interface SubscriptionPlan {
  id: string;
  name: string;
  description: string;
  price: number;
  currency: string;
  period: 'month' | 'year';
  features: string[];
  productId: string;
  isPopular?: boolean;
}

export interface IAPProduct {
  id: string;
  name: string;
  description: string;
  price: number;
  currency: string;
  productId: string;
}

export interface SubscriptionHistory {
  id: string;
  tier: 'road_warrior' | 'builder_pro';
  startedAt: string;
  expiresAt: string;
  cancelledAt?: string;
  isActive: boolean;
  autoRenew: boolean;
}

export interface Purchase {
  id: string;
  productId: string;
  productName: string;
  price: number;
  currency: string;
  purchasedAt: string;
  remainingQuantity?: number;
}

export class SubscriptionsAPI {
  private readonly SUBSCRIPTION_PRODUCTS = {
    ROAD_WARRIOR_MONTHLY: 'nomad_compass_road_warrior_monthly',
    ROAD_WARRIOR_YEARLY: 'nomad_compass_road_warrior_yearly',
    BUILDER_PRO_MONTHLY: 'nomad_compass_builder_pro_monthly',
    BUILDER_PRO_YEARLY: 'nomad_compass_builder_pro_yearly',
  };

  private readonly IAP_PRODUCTS = {
    PROFILE_BOOST: 'nomad_compass_profile_boost',
    SUPER_LIKE_PACK: 'nomad_compass_super_like_pack',
    BADGE_PACK: 'nomad_compass_badge_pack',
  };

  async getSubscriptionPlans(): Promise<SubscriptionPlan[]> {
    try {
      const offerings = await revenueCatService.getOfferings();
      
      const plans: SubscriptionPlan[] = [];
      
      offerings?.availablePackages?.forEach((pkg) => {
        const product = pkg.product;
        const isYearly = product.identifier.includes('yearly');
        const isBuilderPro = product.identifier.includes('builder_pro');
        
        plans.push({
          id: pkg.identifier,
          name: isBuilderPro ? 'Builder Pro' : 'Road Warrior',
          description: product.description,
          price: product.priceAmount,
          currency: product.currencyCode,
          period: isYearly ? 'year' : 'month',
          features: isBuilderPro ? this.getBuilderProFeatures() : this.getRoadWarriorFeatures(),
          productId: product.identifier,
          isPopular: !isBuilderPro && !isYearly,
        });
      });

      return plans;
    } catch (error) {
      console.error('Error fetching subscription plans:', error);
      throw error;
    }
  }

  async getIAPProducts(): Promise<IAPProduct[]> {
    try {
      // In a real implementation, fetch products from RevenueCat
      return [
        {
          id: 'profile_boost',
          name: 'Profile Boost',
          description: 'Get 24 hours of boosted visibility',
          price: 4.99,
          currency: 'USD',
          productId: this.IAP_PRODUCTS.PROFILE_BOOST,
        },
        {
          id: 'super_like_pack',
          name: '5 Super Likes',
          description: 'Stand out with Super Likes',
          price: 2.99,
          currency: 'USD',
          productId: this.IAP_PRODUCTS.SUPER_LIKE_PACK,
        },
        {
          id: 'badge_pack',
          name: 'Premium Badge Pack',
          description: 'Exclusive badges for your profile',
          price: 3.99,
          currency: 'USD',
          productId: this.IAP_PRODUCTS.BADGE_PACK,
        },
      ];
    } catch (error) {
      console.error('Error fetching IAP products:', error);
      throw error;
    }
  }

  async getSubscriptionHistory(userId: string): Promise<SubscriptionHistory[]> {
    try {
      const { data, error } = await supabase
        .from('subscription_history')
        .select('*')
        .eq('user_id', userId)
        .order('started_at', { ascending: false });

      if (error) throw error;

      return (data || []).map(history => ({
        id: history.id,
        tier: history.tier,
        startedAt: history.started_at,
        expiresAt: history.expires_at,
        cancelledAt: history.cancelled_at,
        isActive: history.is_active,
        autoRenew: history.auto_renew,
      }));
    } catch (error) {
      console.error('Error fetching subscription history:', error);
      throw error;
    }
  }

  async getPurchases(userId: string): Promise<Purchase[]> {
    try {
      const { data, error } = await supabase
        .from('purchases')
        .select('*')
        .eq('user_id', userId)
        .order('purchased_at', { ascending: false });

      if (error) throw error;

      return (data || []).map(purchase => ({
        id: purchase.id,
        productId: purchase.product_id,
        productName: purchase.product_name,
        price: purchase.price,
        currency: purchase.currency,
        purchasedAt: purchase.purchased_at,
        remainingQuantity: purchase.remaining_quantity,
      }));
    } catch (error) {
      console.error('Error fetching purchases:', error);
      throw error;
    }
  }

  async purchaseSubscription(planId: string): Promise<void> {
    try {
      await revenueCatService.purchaseSubscription(planId);
    } catch (error) {
      console.error('Error purchasing subscription:', error);
      throw error;
    }
  }

  async purchaseProduct(productId: string): Promise<void> {
    try {
      const customerInfo = await revenueCatService.purchaseProduct(productId);
      
      // Update purchase record in database
      if (customerInfo) {
        await this.recordPurchase(customerInfo);
      }
    } catch (error) {
      console.error('Error purchasing product:', error);
      throw error;
    }
  }

  async restorePurchases(): Promise<void> {
    try {
      await revenueCatService.restorePurchases();
    } catch (error) {
      console.error('Error restoring purchases:', error);
      throw error;
    }
  }

  async cancelSubscription(userId: string): Promise<void> {
    try {
      const { error } = await supabase
        .from('subscription_history')
        .update({
          is_active: false,
          cancelled_at: new Date().toISOString(),
        })
        .eq('user_id', userId)
        .eq('is_active', true);

      if (error) throw error;

      // Redirect to RevenueCat management URL
      const url = await revenueCatService.getManagementURL();
      if (url) {
        // Open URL in browser
        // Linking.openURL(url);
      }
    } catch (error) {
      console.error('Error cancelling subscription:', error);
      throw error;
    }
  }

  async useSuperLike(userId: string): Promise<boolean> {
    try {
      const { data, error } = await supabase.rpc('use_super_like', {
        user_id: userId,
      });

      if (error) throw error;
      return data;
    } catch (error) {
      console.error('Error using super like:', error);
      throw error;
    }
  }

  async activateProfileBoost(userId: string): Promise<void> {
    try {
      const { error } = await supabase
        .from('profile_boosts')
        .insert({
          user_id: userId,
          boost_duration_hours: 24,
          started_at: new Date().toISOString(),
          expires_at: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(),
          is_active: true,
        });

      if (error) throw error;
    } catch (error) {
      console.error('Error activating profile boost:', error);
      throw error;
    }
  }

  async getCurrentSubscription(userId: string): Promise<SubscriptionHistory | null> {
    try {
      const { data, error } = await supabase
        .from('subscription_history')
        .select('*')
        .eq('user_id', userId)
        .eq('is_active', true)
        .gte('expires_at', new Date().toISOString())
        .order('started_at', { ascending: false })
        .limit(1)
        .single();

      if (error && error.code !== 'PGRST116') throw error;
      
      if (data) {
        return {
          id: data.id,
          tier: data.tier,
          startedAt: data.started_at,
          expiresAt: data.expires_at,
          cancelledAt: data.cancelled_at,
          isActive: data.is_active,
          autoRenew: data.auto_renew,
        };
      }

      return null;
    } catch (error) {
      console.error('Error fetching current subscription:', error);
      throw error;
    }
  }

  async getSuperLikesRemaining(userId: string): Promise<number> {
    try {
      const { data, error } = await supabase
        .from('purchases')
        .select('remaining_quantity')
        .eq('user_id', userId)
        .eq('product_id', 'super_like_pack')
        .eq('status', 'completed')
        .gt('remaining_quantity', 0)
        .single();

      if (error && error.code !== 'PGRST116') throw error;
      
      return data?.remaining_quantity || 0;
    } catch (error) {
      console.error('Error getting super likes remaining:', error);
      return 0;
    }
  }

  async getDailyLikesRemaining(userId: string): Promise<number> {
    try {
      // Check if user has active subscription
      const subscription = await this.getCurrentSubscription(userId);
      
      if (subscription) {
        return Infinity; // Unlimited for premium users
      }

      // Count today's likes for free users
      const today = new Date().toISOString().split('T')[0];
      
      const { count, error } = await supabase
        .from('swipe_history')
        .select('*', { count: 'exact', head: true })
        .eq('swiper_id', userId)
        .in('action', ['like', 'super_like'])
        .gte('created_at', today);

      if (error) throw error;

      return Math.max(0, 10 - (count || 0));
    } catch (error) {
      console.error('Error getting daily likes remaining:', error);
      return 0;
    }
  }

  private async recordPurchase(customerInfo: any): Promise<void> {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      const transaction = customerInfo.latestNonSubscriptionTransaction;
      
      if (transaction) {
        await supabase
          .from('purchases')
          .insert({
            user_id: user.id,
            product_id: transaction.productIdentifier,
            product_name: this.getProductName(transaction.productIdentifier),
            revenuecat_transaction_id: transaction.transactionIdentifier,
            price: transaction.price,
            currency: transaction.currency,
            purchased_at: new Date(transaction.purchaseDate).toISOString(),
            status: 'completed',
            quantity: this.getProductQuantity(transaction.productIdentifier),
            remaining_quantity: this.getProductQuantity(transaction.productIdentifier),
          });
      }
    } catch (error) {
      console.error('Error recording purchase:', error);
    }
  }

  private getRoadWarriorFeatures(): string[] {
    return [
      'Unlimited profile views',
      'Unlimited activity posts',
      'Advanced filters',
      'See who viewed your profile',
      'Priority in activity listings',
      'Route convergence alerts',
      'Ad-free experience',
    ];
  }

  private getBuilderProFeatures(): string[] {
    return [
      'Everything in Road Warrior',
      'Verified builder badge',
      'Unlimited help listings',
      'Portfolio showcase',
      'Featured placement in search',
      '5% lower marketplace fees',
      'Analytics dashboard',
      'Priority support',
    ];
  }

  private getProductName(productId: string): string {
    const names: Record<string, string> = {
      [this.IAP_PRODUCTS.PROFILE_BOOST]: 'Profile Boost',
      [this.IAP_PRODUCTS.SUPER_LIKE_PACK]: '5 Super Likes',
      [this.IAP_PRODUCTS.BADGE_PACK]: 'Premium Badge Pack',
    };
    return names[productId] || productId;
  }

  private getProductQuantity(productId: string): number {
    const quantities: Record<string, number> = {
      [this.IAP_PRODUCTS.SUPER_LIKE_PACK]: 5,
    };
    return quantities[productId] || 1;
  }
}

export const subscriptionsAPI = new SubscriptionsAPI();