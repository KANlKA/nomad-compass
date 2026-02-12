import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ViewStyle,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors, spacing, typography } from '@/src/theme';

interface FeatureListProps {
  features: string[];
  variant?: 'compact' | 'detailed';
  iconColor?: string;
  textColor?: string;
  style?: ViewStyle;
  highlightedFeatures?: string[];
}

export const FeatureList: React.FC<FeatureListProps> = ({
  features,
  variant = 'detailed',
  iconColor = colors.success,
  textColor = colors.text,
  style,
  highlightedFeatures = [],
}) => {
  const getIcon = (feature: string) => {
    if (feature.toLowerCase().includes('unlimited')) {
      return 'infinite';
    }
    if (feature.toLowerCase().includes('verified')) {
      return 'checkmark-circle';
    }
    if (feature.toLowerCase().includes('priority')) {
      return 'star';
    }
    if (feature.toLowerCase().includes('analytics')) {
      return 'stats-chart';
    }
    if (feature.toLowerCase().includes('support')) {
      return 'headset';
    }
    if (feature.toLowerCase().includes('ad')) {
      return 'close-circle';
    }
    if (feature.toLowerCase().includes('fee')) {
      return 'trending-down';
    }
    if (feature.toLowerCase().includes('placement')) {
      return 'ribbon';
    }
    return 'checkmark';
  };

  if (variant === 'compact') {
    return (
      <View style={[styles.compactContainer, style]}>
        {features.slice(0, 5).map((feature, index) => (
          <View key={index} style={styles.compactFeatureRow}>
            <Ionicons
              name={getIcon(feature)}
              size={16}
              color={iconColor}
              style={styles.compactIcon}
            />
            <Text
              style={[
                styles.compactFeatureText,
                { color: textColor },
                highlightedFeatures.includes(feature) && styles.highlightedText,
              ]}
              numberOfLines={1}
            >
              {feature}
            </Text>
          </View>
        ))}
        {features.length > 5 && (
          <Text style={styles.moreFeatures}>
            +{features.length - 5} more features
          </Text>
        )}
      </View>
    );
  }

  return (
    <View style={[styles.container, style]}>
      {features.map((feature, index) => (
        <View
          key={index}
          style={[
            styles.featureRow,
            index === features.length - 1 && styles.lastFeature,
          ]}
        >
          <View style={[styles.iconContainer, { backgroundColor: iconColor + '15' }]}>
            <Ionicons name={getIcon(feature)} size={18} color={iconColor} />
          </View>
          <View style={styles.featureContent}>
            <Text
              style={[
                styles.featureText,
                { color: textColor },
                highlightedFeatures.includes(feature) && styles.highlightedText,
              ]}
            >
              {feature}
            </Text>
          </View>
        </View>
      ))}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    width: '100%',
  },
  featureRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: spacing.md,
  },
  lastFeature: {
    marginBottom: 0,
  },
  iconContainer: {
    width: 32,
    height: 32,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: spacing.md,
  },
  featureContent: {
    flex: 1,
  },
  featureText: {
    fontSize: typography.sizes.md,
    color: colors.text,
    lineHeight: 22,
  },
  highlightedText: {
    fontWeight: 'bold',
    color: colors.primary,
  },

  // Compact variant styles
  compactContainer: {
    width: '100%',
  },
  compactFeatureRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: spacing.xs,
  },
  compactIcon: {
    marginRight: spacing.sm,
  },
  compactFeatureText: {
    fontSize: typography.sizes.sm,
    color: colors.text,
    flex: 1,
  },
  moreFeatures: {
    fontSize: typography.sizes.xs,
    color: colors.textSecondary,
    marginTop: spacing.xs,
    fontStyle: 'italic',
  },
});