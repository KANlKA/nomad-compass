import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Dimensions,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { colors, spacing, typography } from '@/src/theme';
import { Card } from '../common/Card';
import { Badge } from '../common/Badge';
import { FeatureList } from './FeatureList';

const { width } = Dimensions.get('window');

interface PricingCardProps {
  plan: {
    id: string;
    name: string;
    description: string;
    price: number;
    currency: string;
    period: 'month' | 'year';
    features: string[];
    isPopular?: boolean;
    savings?: number;
  };
  selected?: boolean;
  onSelect: () => void;
  variant?: 'compact' | 'detailed';
}

export const PricingCard: React.FC<PricingCardProps> = ({
  plan,
  selected = false,
  onSelect,
  variant = 'detailed',
}) => {
  const getPlanColor = () => {
    switch (plan.id) {
      case 'road_warrior':
        return {
          primary: colors.primary,
          secondary: colors.forest,
          gradient: [colors.primary, colors.forest] as [string, string],
        };
      case 'builder_pro':
        return {
          primary: colors.secondary,
          secondary: colors.desert,
          gradient: [colors.secondary, colors.desert] as [string, string],
        };
      default:
        return {
          primary: colors.textSecondary,
          secondary: colors.textTertiary,
          gradient: [colors.textSecondary, colors.textTertiary] as [string, string],
        };
    }
  };

  const planColor = getPlanColor();
  const pricePerMonth = plan.period === 'year' 
    ? (plan.price / 12).toFixed(2) 
    : plan.price.toFixed(2);

  if (variant === 'compact') {
    return (
      <TouchableOpacity
        style={[
          styles.compactContainer,
          selected && styles.compactSelected,
          { borderColor: selected ? planColor.primary : colors.border },
        ]}
        onPress={onSelect}
        activeOpacity={0.9}
      >
        <View style={styles.compactHeader}>
          <View style={styles.compactTitleContainer}>
            <Text style={styles.compactName}>{plan.name}</Text>
            {plan.isPopular && (
              <Badge
                label="Popular"
                variant="primary"
                size="sm"
                style={styles.popularBadge}
              />
            )}
          </View>
          <View style={styles.compactPrice}>
            <Text style={[styles.compactPriceValue, { color: planColor.primary }]}>
              ${plan.price}
            </Text>
            <Text style={styles.compactPricePeriod}>/{plan.period}</Text>
          </View>
        </View>

        <Text style={styles.compactDescription} numberOfLines={2}>
          {plan.description}
        </Text>

        {plan.savings && (
          <View style={[styles.savingsBadge, { backgroundColor: planColor.primary + '15' }]}>
            <Ionicons name="pricetag" size={12} color={planColor.primary} />
            <Text style={[styles.savingsText, { color: planColor.primary }]}>
              Save {plan.savings}%
            </Text>
          </View>
        )}
      </TouchableOpacity>
    );
  }

  return (
    <Card
      variant={selected ? 'elevated' : 'outlined'}
      padding="lg"
      style={[
        styles.container,
        selected && styles.selectedCard,
        { borderColor: selected ? planColor.primary : colors.border },
      ]}
    >
      {plan.isPopular && (
        <LinearGradient
          colors={planColor.gradient}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 0 }}
          style={styles.popularHeader}
        >
          <Text style={styles.popularHeaderText}>MOST POPULAR</Text>
        </LinearGradient>
      )}

      <View style={styles.header}>
        <View>
          <Text style={styles.planName}>{plan.name}</Text>
          <Text style={styles.planDescription}>{plan.description}</Text>
        </View>
      </View>

      <View style={styles.priceContainer}>
        <Text style={[styles.price, { color: planColor.primary }]}>
          ${plan.price}
        </Text>
        <Text style={styles.period}>/{plan.period}</Text>
      </View>

      {plan.period === 'year' && (
        <View style={styles.monthlyPrice}>
          <Text style={styles.monthlyPriceText}>
            ${pricePerMonth}/month
          </Text>
          {plan.savings && (
            <View style={[styles.savingsPill, { backgroundColor: planColor.primary + '15' }]}>
              <Text style={[styles.savingsPillText, { color: planColor.primary }]}>
                Save {plan.savings}%
              </Text>
            </View>
          )}
        </View>
      )}

      <FeatureList
        features={plan.features}
        variant="compact"
        style={styles.features}
      />

      <TouchableOpacity
        style={[
          styles.selectButton,
          selected && styles.selectedButton,
          { backgroundColor: selected ? planColor.primary : 'transparent' },
        ]}
        onPress={onSelect}
      >
        <Text
          style={[
            styles.selectButtonText,
            { color: selected ? colors.white : planColor.primary },
          ]}
        >
          {selected ? 'Selected' : 'Select Plan'}
        </Text>
      </TouchableOpacity>
    </Card>
  );
};

const styles = StyleSheet.create({
  container: {
    marginBottom: spacing.md,
    position: 'relative',
    overflow: 'hidden',
  },
  selectedCard: {
    borderWidth: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 12,
    elevation: 8,
  },
  popularHeader: {
    position: 'absolute',
    top: 12,
    right: -32,
    paddingHorizontal: 32,
    paddingVertical: 4,
    transform: [{ rotate: '45deg' }],
  },
  popularHeaderText: {
    color: colors.white,
    fontSize: typography.sizes.xs,
    fontWeight: 'bold',
    letterSpacing: 1,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: spacing.md,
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
  },
  priceContainer: {
    flexDirection: 'row',
    alignItems: 'baseline',
    marginBottom: spacing.xs,
  },
  price: {
    fontSize: typography.sizes.xxxl,
    fontWeight: 'bold',
  },
  period: {
    fontSize: typography.sizes.md,
    color: colors.textSecondary,
    marginLeft: spacing.xs,
  },
  monthlyPrice: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: spacing.lg,
  },
  monthlyPriceText: {
    fontSize: typography.sizes.sm,
    color: colors.textSecondary,
    marginRight: spacing.sm,
  },
  savingsPill: {
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    borderRadius: 12,
  },
  savingsPillText: {
    fontSize: typography.sizes.xs,
    fontWeight: '600',
  },
  features: {
    marginBottom: spacing.lg,
  },
  selectButton: {
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.lg,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: colors.primary,
    alignItems: 'center',
  },
  selectedButton: {
    borderWidth: 0,
  },
  selectButtonText: {
    fontSize: typography.sizes.md,
    fontWeight: '600',
  },

  // Compact variant styles
  compactContainer: {
    padding: spacing.md,
    borderRadius: 12,
    borderWidth: 1,
    backgroundColor: colors.white,
    marginBottom: spacing.sm,
  },
  compactSelected: {
    borderWidth: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  compactHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: spacing.xs,
  },
  compactTitleContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  compactName: {
    fontSize: typography.sizes.lg,
    fontWeight: 'bold',
    color: colors.text,
    marginRight: spacing.sm,
  },
  popularBadge: {
    marginLeft: 0,
  },
  compactPrice: {
    flexDirection: 'row',
    alignItems: 'baseline',
  },
  compactPriceValue: {
    fontSize: typography.sizes.xl,
    fontWeight: 'bold',
  },
  compactPricePeriod: {
    fontSize: typography.sizes.sm,
    color: colors.textSecondary,
    marginLeft: 2,
  },
  compactDescription: {
    fontSize: typography.sizes.sm,
    color: colors.textSecondary,
    marginBottom: spacing.sm,
  },
  savingsBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    borderRadius: 12,
  },
  savingsText: {
    fontSize: typography.sizes.xs,
    fontWeight: '600',
    marginLeft: 4,
  },
});