import { useState, useEffect } from 'react';
import { Platform } from 'react-native';
import Purchases, { PurchasesPackage, PurchasesOffering } from 'react-native-purchases';
import { supabase } from '@/src/services/supabase';
import { useAuthStore } from '@/src/stores/authStore';

const REVENUECAT_API_KEY = Platform.select({
  ios: process.env.EXPO_PUBLIC_REVENUECAT_IOS_KEY,
  android: process.env.EXPO_PUBLIC_REVENUECAT_ANDROID_KEY,
  default: process.env.EXPO_PUBLIC_REVENUECAT_API_KEY,
});

export const useSubscription = () => {
  const [offerings, setOfferings] = useState<PurchasesOffering | null>(null);
  const [packages, setPackages] = useState<PurchasesPackage[]>([]);
  const [customerInfo, setCustomerInfo] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  
  const { session, updateSubscription } = useAuthStore();

  useEffect(() => {
    initializePurchases();
  }, []);

  useEffect(() => {
    if (session?.user?.id) {
      loadCustomerInfo();
    }
  }, [session?.user?.id]);

  const initializePurchases = async () => {
    try {
      if (!REVENUECAT_API_KEY) {
        throw new Error('RevenueCat API key not configured');
      }

      await Purchases.configure({ apiKey: REVENUECAT_API_KEY });

      if (session?.user?.id) {
        await Purchases.logIn(session.user.id);
      }

      await loadOfferings();
      
      // Listen for customer info updates
      Purchases.addCustomerInfoUpdateListener((info) => {
        setCustomerInfo(info);
        syncSubscriptionStatus(info);
      });
    } catch (err: any) {
      setError(err.message);
    }
  };

  const loadOfferings = async () => {
    try {
      const offerings = await Purchases.getOfferings();
      setOfferings(offerings.current);
      
      if (offerings.current?.availablePackages) {
        setPackages(offerings.current.availablePackages);
      }
    } catch (err: any) {
      setError(err.message);
    }
  };

  const loadCustomerInfo = async () => {
    try {
      const info = await Purchases.getCustomerInfo();
      setCustomerInfo(info);
      await syncSubscriptionStatus(info);
    } catch (err: any) {
      setError(err.message);
    }
  };

  const syncSubscriptionStatus = async (info: any) => {
    if (!session?.user?.id) return;

    try {
      const entitlements = info.entitlements.active;
      let tier: 'free' | 'road_warrior' | 'builder_pro' = 'free';
      
      if (entitlements['road_warrior']) {
        tier = 'road_warrior';
      } else if (entitlements['builder_pro']) {
        tier = 'builder_pro';
      }

      // Update user's subscription tier in database
      const { error } = await supabase
        .from('users')
        .update({
          subscription_tier: tier,
          subscription_started_at: entitlements[tier]?.purchaseDate,
          subscription_expires_at: entitlements[tier]?.expirationDate,
          revenuecat_subscriber_id: info.originalAppUserId,
        })
        .eq('id', session.user.id);

      if (error) throw error;

      // Update local store
      updateSubscription(tier);
    } catch (err: any) {
      setError(err.message);
    }
  };

  const purchasePackage = async (pkg: PurchasesPackage) => {
    setLoading(true);
    setError(null);
    try {
      const { customerInfo } = await Purchases.purchasePackage(pkg);
      await syncSubscriptionStatus(customerInfo);
      return customerInfo;
    } catch (err: any) {
      if (!err.userCancelled) {
        setError(err.message);
      }
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const purchaseSubscription = async (plan: 'road_warrior' | 'builder_pro') => {
    if (!offerings) {
      await loadOfferings();
    }

    const pkg = offerings?.availablePackages?.find(
      (p: PurchasesPackage) => p.identifier === plan
    );

    if (!pkg) {
      throw new Error('Subscription package not found');
    }

    return purchasePackage(pkg);
  };

  const restorePurchases = async () => {
    setLoading(true);
    setError(null);
    try {
      const customerInfo = await Purchases.restorePurchases();
      await syncSubscriptionStatus(customerInfo);
      return customerInfo;
    } catch (err: any) {
      setError(err.message);
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const getManagementURL = async (): Promise<string | null> => {
    try {
      const PurchasesAPI = Purchases as any;
      if (typeof PurchasesAPI.getCustomerCenterURL === 'function') {
        return await PurchasesAPI.getCustomerCenterURL();
      }
      if (typeof PurchasesAPI.getManagementURL === 'function') {
        const result = await PurchasesAPI.getManagementURL();
        return result?.url ?? null;
      }
      return null;
    } catch (err: any) {
      setError(err.message);
      return null;
    }
  };

  const checkSubscriptionStatus = async () => {
    try {
      const info = await Purchases.getCustomerInfo();
      return {
        isActive: Object.keys(info.entitlements.active).length > 0,
        entitlements: info.entitlements.active,
        expirationDate: Object.values(info.entitlements.active)[0]?.expirationDate,
      };
    } catch (err: any) {
      setError(err.message);
      return null;
    }
  };

  return {
    offerings,
    packages,
    customerInfo,
    loading,
    error,
    purchaseSubscription,
    restorePurchases,
    getManagementURL,
    checkSubscriptionStatus,
    refresh: loadOfferings,
  };
};