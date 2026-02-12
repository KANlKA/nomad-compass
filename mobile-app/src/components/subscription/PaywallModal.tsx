import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Modal,
  ScrollView,
  TouchableOpacity,
  Dimensions,
  Linking,
  ActivityIndicator,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { colors, spacing, typography } from '@/src/theme';
import { Button } from '../common/Button';
import { PricingCard } from './PricingCard';
import { FeatureList } from './FeatureList';

const { height } = Dimensions.get('window');

interface PaywallModalProps {
  visible: boolean;
  onClose: () => void;
  onSelectPlan: (planId: string) => Promise<void>;
  onRestore: () => Promise<void>;
  plans: Array<{
    id: string;
    name: string;
    description: string;
    price: number;
    currency: string;
    period: 'month' | 'year';
    features: string[];
    isPopular?: boolean;
    savings?: number;
  }>;
  loading?: boolean;
  currentTier?: string;
}

export const PaywallModal: React.FC<PaywallModalProps> = ({
  visible,
  onClose,
  onSelectPlan,
  onRestore,
  plans,
  loading = false,
  currentTier = 'free',
}) => {
  const [selectedPlanId, setSelectedPlanId] = useState<string>(
    plans.find(p => p.isPopular)?.id || plans[0]?.id || ''
  );
  const [billingPeriod, setBillingPeriod] = useState<'month' | 'year'>('month');
  const [purchasing, setPurchasing] = useState(false);

  useEffect(() => {
    if (visible) {
      setSelectedPlanId(plans.find(p => p.isPopular)?.id || plans[0]?.id || '');
    }
  }, [visible, plans]);

  const filteredPlans = plans.filter(plan => plan.period === billingPeriod);
  const selectedPlan = plans.find(p => p.id === selectedPlanId);

  const handlePurchase = async () => {
    if (!selectedPlanId) return;
    
    setPurchasing(true);
    try {
      await onSelectPlan(selectedPlanId);
    } catch (error) {
      console.error('Purchase failed:', error);
    } finally {
      setPurchasing(false);
    }
  };

  const handleRestore = async () => {
    setPurchasing(true);
    try {
      await onRestore();
    } catch (error) {
      console.error('Restore failed:', error);
    } finally {
      setPurchasing(false);
    }
  };

  const openTerms = () => {
    Linking.openURL('https://nomadcompass.app/terms');
  };

  const openPrivacy = () => {
    Linking.openURL('https://nomadcompass.app/privacy');
  };

  return (
    <Modal
      visible={visible}
      animationType="slide"
      transparent
      onRequestClose={onClose}
    >
      <View style={styles.overlay}>
        <View style={styles.container}>
          {/* Header with gradient */}
          <LinearGradient
            colors={[colors.primary, colors.forest]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={styles.header}
          >
            <TouchableOpacity style={styles.closeButton} onPress={onClose}>
              <Ionicons name="close" size={24} color={colors.white} />
            </TouchableOpacity>

            <View style={styles.headerContent}>
              <View style={styles.iconContainer}>
                <Ionicons name="trophy" size={48} color={colors.white} />
              </View>
              <Text style={styles.headerTitle}>Upgrade to Premium</Text>
              <Text style={styles.headerSubtitle}>
                Unlock the full van life experience
              </Text>
            </View>

            {/* Billing toggle */}
            <View style={styles.billingToggle}>
              <TouchableOpacity
                style={[
                  styles.toggleOption,
                  billingPeriod === 'month' && styles.toggleOptionActive,
                ]}
                onPress={() => setBillingPeriod('month')}
              >
                <Text
                  style={[
                    styles.toggleText,
                    billingPeriod === 'month' && styles.toggleTextActive,
                  ]}
                >
                  Monthly
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[
                  styles.toggleOption,
                  billingPeriod === 'year' && styles.toggleOptionActive,
                ]}
                onPress={() => setBillingPeriod('year')}
              >
                <Text
                  style={[
                    styles.toggleText,
                    billingPeriod === 'year' && styles.toggleTextActive,
                  ]}
                >
                  Yearly
                </Text>
                <View style={styles.saveBadge}>
                  <Text style={styles.saveBadgeText}>Save 20%</Text>
                </View>
              </TouchableOpacity>
            </View>
          </LinearGradient>

          {/* Plans */}
          <ScrollView
            style={styles.content}
            showsVerticalScrollIndicator={false}
            contentContainerStyle={styles.contentContainer}
          >
            {filteredPlans.map((plan) => (
              <PricingCard
                key={plan.id}
                plan={plan}
                selected={selectedPlanId === plan.id}
                onSelect={() => setSelectedPlanId(plan.id)}
                variant="compact"
              />
            ))}

            {/* Current plan info */}
            {currentTier !== 'free' && (
              <View style={styles.currentPlanContainer}>
                <Ionicons name="information-circle" size={20} color={colors.info} />
                <Text style={styles.currentPlanText}>
                  You are currently on the {currentTier} plan.
                  Upgrading will take effect immediately.
                </Text>
              </View>
            )}

            {/* Features comparison */}
            <View style={styles.comparisonSection}>
              <Text style={styles.comparisonTitle}>What's included</Text>
              {selectedPlan && (
                <FeatureList
                  features={selectedPlan.features}
                  variant="detailed"
                  iconColor={colors.primary}
                  highlightedFeatures={[
                    'Unlimited profile views',
                    'Verified builder badge',
                    '5% lower marketplace fees',
                  ]}
                />
              )}
            </View>

            {/* Guarantee */}
            <View style={styles.guaranteeContainer}>
              <View style={styles.guaranteeIcon}>
                <Ionicons name="shield-checkmark" size={32} color={colors.success} />
              </View>
              <Text style={styles.guaranteeTitle}>30-Day Money-Back Guarantee</Text>
              <Text style={styles.guaranteeText}>
                Not satisfied? Cancel within 30 days for a full refund, no questions asked.
              </Text>
            </View>

            {/* Action buttons */}
            <View style={styles.actions}>
              <Button
                title={purchasing ? 'Processing...' : 'Subscribe Now'}
                onPress={handlePurchase}
                disabled={purchasing || loading || !selectedPlanId}
                gradient
                fullWidth
                size="lg"
                icon={purchasing ? undefined : <Ionicons name="card" size={20} color={colors.white} />}
              />

              <TouchableOpacity
                style={styles.restoreButton}
                onPress={handleRestore}
                disabled={purchasing || loading}
              >
                <Text style={styles.restoreText}>
                  {purchasing ? 'Processing...' : 'Restore Purchases'}
                </Text>
              </TouchableOpacity>
            </View>

            {/* Footer */}
            <View style={styles.footer}>
              <Text style={styles.footerText}>
                By subscribing, you agree to our{' '}
                <Text style={styles.footerLink} onPress={openTerms}>
                  Terms of Service
                </Text>{' '}
                and{' '}
                <Text style={styles.footerLink} onPress={openPrivacy}>
                  Privacy Policy
                </Text>
              </Text>
              <Text style={styles.footerSubtext}>
                Subscription automatically renews unless auto-renew is turned off at least
                24-hours before the end of the current period.
              </Text>
            </View>
          </ScrollView>

          {/* Loading overlay */}
          {loading && (
            <View style={styles.loadingOverlay}>
              <ActivityIndicator size="large" color={colors.primary} />
            </View>
          )}
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'flex-end',
  },
  container: {
    backgroundColor: colors.white,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    height: height * 0.9,
    overflow: 'hidden',
  },
  header: {
    paddingTop: spacing.lg,
    paddingBottom: spacing.xl,
    position: 'relative',
  },
  closeButton: {
    position: 'absolute',
    top: spacing.md,
    right: spacing.md,
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(255,255,255,0.2)',
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 10,
  },
  headerContent: {
    alignItems: 'center',
    paddingHorizontal: spacing.xl,
  },
  iconContainer: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: 'rgba(255,255,255,0.2)',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: spacing.md,
  },
  headerTitle: {
    fontSize: typography.sizes.xxl,
    fontWeight: 'bold',
    color: colors.white,
    marginBottom: spacing.xs,
  },
  headerSubtitle: {
    fontSize: typography.sizes.md,
    color: colors.white,
    opacity: 0.9,
  },
  billingToggle: {
    flexDirection: 'row',
    backgroundColor: 'rgba(255,255,255,0.15)',
    borderRadius: 12,
    padding: 4,
    marginHorizontal: spacing.xl,
    marginTop: spacing.lg,
  },
  toggleOption: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: spacing.sm,
    borderRadius: 8,
    position: 'relative',
  },
  toggleOptionActive: {
    backgroundColor: colors.white,
  },
  toggleText: {
    fontSize: typography.sizes.md,
    fontWeight: '600',
    color: colors.white,
  },
  toggleTextActive: {
    color: colors.primary,
  },
  saveBadge: {
    backgroundColor: colors.warning,
    paddingHorizontal: spacing.xs,
    paddingVertical: 2,
    borderRadius: 12,
    marginLeft: spacing.xs,
  },
  saveBadgeText: {
    fontSize: typography.sizes.xs,
    color: colors.white,
    fontWeight: 'bold',
  },
  content: {
    flex: 1,
  },
  contentContainer: {
    padding: spacing.lg,
  },
  currentPlanContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.info + '10',
    borderRadius: 8,
    padding: spacing.md,
    marginBottom: spacing.lg,
  },
  currentPlanText: {
    flex: 1,
    fontSize: typography.sizes.sm,
    color: colors.info,
    marginLeft: spacing.sm,
  },
  comparisonSection: {
    marginTop: spacing.lg,
    marginBottom: spacing.xl,
  },
  comparisonTitle: {
    fontSize: typography.sizes.lg,
    fontWeight: 'bold',
    color: colors.text,
    marginBottom: spacing.lg,
  },
  guaranteeContainer: {
    alignItems: 'center',
    backgroundColor: colors.background,
    borderRadius: 12,
    padding: spacing.xl,
    marginBottom: spacing.xl,
  },
  guaranteeIcon: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: colors.success + '15',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: spacing.md,
  },
  guaranteeTitle: {
    fontSize: typography.sizes.lg,
    fontWeight: 'bold',
    color: colors.text,
    marginBottom: spacing.xs,
  },
  guaranteeText: {
    fontSize: typography.sizes.sm,
    color: colors.textSecondary,
    textAlign: 'center',
  },
  actions: {
    marginBottom: spacing.lg,
  },
  restoreButton: {
    paddingVertical: spacing.md,
    alignItems: 'center',
  },
  restoreText: {
    fontSize: typography.sizes.md,
    color: colors.primary,
    fontWeight: '600',
  },
  footer: {
    paddingVertical: spacing.xl,
  },
  footerText: {
    fontSize: typography.sizes.xs,
    color: colors.textSecondary,
    textAlign: 'center',
    marginBottom: spacing.sm,
  },
  footerLink: {
    color: colors.primary,
    fontWeight: '600',
  },
  footerSubtext: {
    fontSize: typography.sizes.xs,
    color: colors.textTertiary,
    textAlign: 'center',
  },
  loadingOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(255,255,255,0.9)',
    justifyContent: 'center',
    alignItems: 'center',
  },
});