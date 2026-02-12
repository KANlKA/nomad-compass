import { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
} from 'react-native';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useSubscription } from '@/src/hooks/useSubscription';
import { colors, spacing, typography } from '@/src/theme';
import Button from '@/src/components/common/Button';

const ROAD_WARRIOR_FEATURES = [
  'Unlimited profile views',
  'Unlimited activity posts',
  'Advanced filters (van type, pets, travel style)',
  'See who viewed your profile',
  'Priority in activity listings',
  'Route convergence alerts',
  'Ad-free experience',
];

const BUILDER_PRO_FEATURES = [
  'Everything in Road Warrior',
  'Verified builder badge',
  'Unlimited help listings',
  'Portfolio showcase',
  'Featured placement in search',
  '5% lower marketplace fees',
  'Analytics dashboard',
  'Priority support',
];

export default function SubscriptionScreen() {
  const [selectedPlan, setSelectedPlan] = useState<'road_warrior' | 'builder_pro'>('road_warrior');
  const [loading, setLoading] = useState(false);
  const { purchaseSubscription, restorePurchases } = useSubscription();

  const handlePurchase = async () => {
    setLoading(true);
    try {
      await purchaseSubscription(selectedPlan);
      Alert.alert('Success!', 'You are now a premium member!', [
        { text: 'OK', onPress: () => router.back() },
      ]);
    } catch (error: any) {
      Alert.alert('Purchase Failed', error.message || 'Could not complete purchase');
    } finally {
      setLoading(false);
    }
  };

  const handleRestore = async () => {
    setLoading(true);
    try {
      await restorePurchases();
      Alert.alert('Restored', 'Your purchases have been restored');
    } catch (error) {
      Alert.alert('Error', 'Could not restore purchases');
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScrollView style={styles.container}>
      <View style={styles.content}>
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.emoji}>🏆</Text>
          <Text style={styles.title}>Go Premium</Text>
          <Text style={styles.subtitle}>
            Unlock the full van life experience
          </Text>
        </View>

        {/* Plan Selector */}
        <View style={styles.planSelector}>
          <TouchableOpacity
            style={[
              styles.planCard,
              selectedPlan === 'road_warrior' && styles.planCardActive,
            ]}
            onPress={() => setSelectedPlan('road_warrior')}
          >
            <View style={styles.planHeader}>
              <View style={styles.planIconContainer}>
                <Ionicons name="compass" size={32} color={colors.primary} />
              </View>
              <View style={styles.planPriceContainer}>
                <Text style={styles.planPrice}>$9.99</Text>
                <Text style={styles.planPeriod}>/month</Text>
              </View>
            </View>
            <Text style={styles.planName}>Road Warrior</Text>
            <Text style={styles.planDescription}>
              For van lifers who want the most out of their journey
            </Text>
            <View style={styles.featureList}>
              {ROAD_WARRIOR_FEATURES.map((feature, index) => (
                <View key={index} style={styles.featureItem}>
                  <Ionicons name="checkmark-circle" size={20} color={colors.success} />
                  <Text style={styles.featureText}>{feature}</Text>
                </View>
              ))}
            </View>
          </TouchableOpacity>

          <TouchableOpacity
            style={[
              styles.planCard,
              styles.builderPlanCard,
              selectedPlan === 'builder_pro' && styles.planCardActive,
            ]}
            onPress={() => setSelectedPlan('builder_pro')}
          >
            <View style={styles.popularBadge}>
              <Text style={styles.popularBadgeText}>POPULAR</Text>
            </View>
            <View style={styles.planHeader}>
              <View style={styles.planIconContainer}>
                <Ionicons name="construct" size={32} color={colors.secondary} />
              </View>
              <View style={styles.planPriceContainer}>
                <Text style={styles.planPrice}>$19.99</Text>
                <Text style={styles.planPeriod}>/month</Text>
              </View>
            </View>
            <Text style={styles.planName}>Builder Pro</Text>
            <Text style={styles.planDescription}>
              For professional van builders and mechanics
            </Text>
            <View style={styles.featureList}>
              {BUILDER_PRO_FEATURES.map((feature, index) => (
                <View key={index} style={styles.featureItem}>
                  <Ionicons name="checkmark-circle" size={20} color={colors.success} />
                  <Text style={styles.featureText}>{feature}</Text>
                </View>
              ))}
            </View>
          </TouchableOpacity>
        </View>

        {/* Action Buttons */}
        <View style={styles.actionContainer}>
          <Button
            title="Subscribe Now"
            onPress={handlePurchase}
            disabled={loading}
            style={styles.subscribeButton}
          />
          
          <TouchableOpacity style={styles.restoreButton} onPress={handleRestore}>
            <Text style={styles.restoreText}>Restore Purchases</Text>
          </TouchableOpacity>
        </View>

        {/* Guarantee */}
        <View style={styles.guarantee}>
          <Ionicons name="shield-checkmark" size={24} color={colors.success} />
          <Text style={styles.guaranteeText}>
            Cancel anytime. 30-day money-back guarantee.
          </Text>
        </View>

        {/* Footer */}
        <View style={styles.footer}>
          <Text style={styles.footerText}>
            By subscribing, you agree to our Terms of Service and Privacy Policy.
            Subscription automatically renews unless auto-renew is turned off at least
            24-hours before the end of the current period.
          </Text>
        </View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  content: {
    padding: spacing.lg,
  },
  header: {
    alignItems: 'center',
    marginBottom: spacing.xl,
  },
  emoji: {
    fontSize: 64,
    marginBottom: spacing.md,
  },
  title: {
    fontSize: typography.sizes.xxl,
    fontWeight: 'bold',
    color: colors.text,
    marginBottom: spacing.xs,
  },
  subtitle: {
    fontSize: typography.sizes.lg,
    color: colors.textSecondary,
  },
  planSelector: {
    gap: spacing.xl,
    marginBottom: spacing.xl,
  },
  planCard: {
    backgroundColor: colors.white,
    borderRadius: 16,
    padding: spacing.lg,
    borderWidth: 2,
    borderColor: colors.border,
  },
  builderPlanCard: {
    borderColor: colors.secondary,
  },
  planCardActive: {
    borderColor: colors.primary,
    borderWidth: 3,
  },
  popularBadge: {
    position: 'absolute',
    top: -12,
    right: spacing.lg,
    backgroundColor: colors.secondary,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
    borderRadius: 20,
  },
  popularBadgeText: {
    color: colors.white,
    fontSize: typography.sizes.xs,
    fontWeight: 'bold',
  },
  planHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.md,
  },
  planIconContainer: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: colors.primary + '10',
    justifyContent: 'center',
    alignItems: 'center',
  },
  planPriceContainer: {
    flexDirection: 'row',
    alignItems: 'baseline',
  },
  planPrice: {
    fontSize: typography.sizes.xxl,
    fontWeight: 'bold',
    color: colors.text,
  },
  planPeriod: {
    fontSize: typography.sizes.md,
    color: colors.textSecondary,
    marginLeft: spacing.xs,
  },
  planName: {
    fontSize: typography.sizes.xl,
    fontWeight: 'bold',
    color: colors.text,
    marginBottom: spacing.xs,
  },
  planDescription: {
    fontSize: typography.sizes.sm,
    color: colors.textSecondary,
    marginBottom: spacing.lg,
  },
  featureList: {
    gap: spacing.sm,
  },
  featureItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  featureText: {
    flex: 1,
    fontSize: typography.sizes.sm,
    color: colors.text,
  },
  actionContainer: {
    marginBottom: spacing.lg,
  },
  subscribeButton: {
    marginBottom: spacing.md,
  },
  restoreButton: {
    padding: spacing.md,
    alignItems: 'center',
  },
  restoreText: {
    fontSize: typography.sizes.md,
    color: colors.primary,
    fontWeight: '600',
  },
  guarantee: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
    marginBottom: spacing.xl,
    padding: spacing.md,
    backgroundColor: colors.success + '10',
    borderRadius: 8,
  },
  guaranteeText: {
    fontSize: typography.sizes.sm,
    color: colors.success,
    fontWeight: '600',
  },
  footer: {
    paddingVertical: spacing.xl,
  },
  footerText: {
    fontSize: typography.sizes.xs,
    color: colors.textSecondary,
    textAlign: 'center',
  },
});