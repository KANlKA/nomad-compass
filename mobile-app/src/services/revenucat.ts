import { Platform } from 'react-native';
import Purchases, {
  PurchasesPackage,
  PurchasesOffering,
  LOG_LEVEL,
} from 'react-native-purchases';
import { supabase } from './supabase';

// RevenueCat API keys from environment
const REVENUECAT_API_KEY = Platform.select({
  ios: process.env.EXPO_PUBLIC_REVENUECAT_IOS_KEY,
  android: process.env.EXPO_PUBLIC_REVENUECAT_ANDROID_KEY,
  default: process.env.EXPO_PUBLIC_REVENUECAT_API_KEY,
});

// Product identifiers
export const SUBSCRIPTION_PRODUCTS = {
  ROAD_WARRIOR_MONTHLY: 'nomad_compass_road_warrior_monthly',
  ROAD_WARRIOR_YEARLY: 'nomad_compass_road_warrior_yearly',
  BUILDER_PRO_MONTHLY: 'nomad_compass_builder_pro_monthly',
  BUILDER_PRO_YEARLY: 'nomad_compass_builder_pro_yearly',
} as const;

// One-time purchase products
export const IAP_PRODUCTS = {
  PROFILE_BOOST: 'nomad_compass_profile_boost',
  SUPER_LIKE_PACK: 'nomad_compass_super_like_pack',
  BADGE_PACK: 'nomad_compass_badge_pack',
} as const;

export class RevenueCatService {
  private static instance: RevenueCatService;
  private isConfigured = false;

  private constructor() {}

  static getInstance(): RevenueCatService {
    if (!RevenueCatService.instance) {
      RevenueCatService.instance = new RevenueCatService();
    }
    return RevenueCatService.instance;
  }

  async configure(userId?: string) {
    if (this.isConfigured) return;

    try {
      // Set log level for debugging
      if (__DEV__) {
        Purchases.setLogLevel(LOG_LEVEL.DEBUG);
      }

      // Configure RevenueCat
      if (!REVENUECAT_API_KEY) {
        throw new Error('RevenueCat API key not configured');
      }

      await Purchases.configure({ apiKey: REVENUECAT_API_KEY });

      // Identify user if logged in
      if (userId) {
        await Purchases.logIn(userId);
      }

      this.isConfigured = true;
      console.log('RevenueCat configured successfully');
    } catch (error) {
      console.error('Failed to configure RevenueCat:', error);
      throw error;
    }
  }

  async getOfferings(): Promise<PurchasesOffering | null> {
    try {
      const offerings = await Purchases.getOfferings();
      return offerings.current;
    } catch (error) {
      console.error('Failed to get offerings:', error);
      return null;
    }
  }

  async getPackages(): Promise<PurchasesPackage[]> {
    const offerings = await this.getOfferings();
    return offerings?.availablePackages || [];
  }

  async purchasePackage(pkg: PurchasesPackage) {
    try {
      const { customerInfo } = await Purchases.purchasePackage(pkg);
      await this.syncSubscriptionStatus(customerInfo);
      return customerInfo;
    } catch (error: any) {
      if (!error.userCancelled) {
        console.error('Purchase failed:', error);
        throw error;
      }
      return null;
    }
  }

  async purchaseSubscription(productId: string) {
    const packages = await this.getPackages();
    const pkg = packages.find(p => p.product.identifier === productId);
    
    if (!pkg) {
      throw new Error('Product not found');
    }

    return this.purchasePackage(pkg);
  }

  async purchaseProduct(productId: string) {
    try {
      const { customerInfo } = await Purchases.purchaseProduct(productId);
      await this.syncSubscriptionStatus(customerInfo);
      return customerInfo;
    } catch (error: any) {
      if (!error.userCancelled) {
        console.error('Purchase failed:', error);
        throw error;
      }
      return null;
    }
  }

  async restorePurchases() {
    try {
      const customerInfo = await Purchases.restorePurchases();
      await this.syncSubscriptionStatus(customerInfo);
      return customerInfo;
    } catch (error) {
      console.error('Restore failed:', error);
      throw error;
    }
  }

  async getCustomerInfo() {
    try {
      return await Purchases.getCustomerInfo();
    } catch (error) {
      console.error('Failed to get customer info:', error);
      return null;
    }
  }

  async getManagementURL(): Promise<string | null> {
    try {
      const PurchasesAPI = Purchases as any;
      if (typeof PurchasesAPI.getCustomerCenterURL === 'function') {
        return await PurchasesAPI.getCustomerCenterURL();
      }
      if (typeof PurchasesAPI.getManagementURL === 'function') {
        const result = await PurchasesAPI.getManagementURL();
        return result?.url ?? result ?? null;
      }
      return null;
    } catch (error) {
      console.error('Failed to get management URL:', error);
      return null;
    }
  }

  async syncSubscriptionStatus(customerInfo: any) {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      const entitlements = customerInfo.entitlements.active;
      let tier = 'free';
      
      if (entitlements.builder_pro) {
        tier = 'builder_pro';
      } else if (entitlements.road_warrior) {
        tier = 'road_warrior';
      }

      // Update user's subscription in database
      await supabase
        .from('users')
        .update({
          subscription_tier: tier,
          subscription_started_at: entitlements[tier]?.purchaseDate,
          subscription_expires_at: entitlements[tier]?.expirationDate,
          revenuecat_subscriber_id: customerInfo.originalAppUserId,
        })
        .eq('id', user.id);

      // Record subscription history
      if (entitlements[tier]) {
        await supabase
          .from('subscription_history')
          .insert({
            user_id: user.id,
            tier,
            revenuecat_transaction_id: entitlements[tier]?.transactionId,
            revenuecat_product_id: entitlements[tier]?.productIdentifier,
            started_at: entitlements[tier]?.purchaseDate,
            expires_at: entitlements[tier]?.expirationDate,
            is_active: true,
          });
      }
    } catch (error) {
      console.error('Failed to sync subscription:', error);
    }
  }

  async setUserId(userId: string) {
    try {
      await Purchases.logIn(userId);
    } catch (error) {
      console.error('Failed to set user ID:', error);
    }
  }

  async clearUserId() {
    try {
      await Purchases.logOut();
    } catch (error) {
      console.error('Failed to clear user ID:', error);
    }
  }
}

export const revenueCatService = RevenueCatService.getInstance();