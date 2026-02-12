import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors, spacing, typography } from '@/src/theme';
import { Card } from '../common/Card';

interface TrustScoreProps {
  score: number;
  vouchCount: number;
  compact?: boolean;
}

const TrustScore: React.FC<TrustScoreProps> = ({
  score,
  vouchCount,
  compact = false,
}) => {
  const getScoreColor = () => {
    if (score >= 80) return colors.success;
    if (score >= 60) return colors.warning;
    if (score >= 40) return colors.info;
    return colors.danger;
  };

  const getScoreLabel = () => {
    if (score >= 80) return 'Highly Trusted';
    if (score >= 60) return 'Trusted';
    if (score >= 40) return 'Building Trust';
    return 'New Member';
  };

  if (compact) {
    return (
      <View style={styles.compactContainer}>
        <View style={[styles.compactScore, { backgroundColor: getScoreColor() }]}>
          <Text style={styles.compactScoreText}>{score}</Text>
        </View>
        <View style={styles.compactInfo}>
          <Text style={styles.compactLabel}>{getScoreLabel()}</Text>
          <View style={styles.vouchRow}>
            <Ionicons name="people" size={12} color={colors.textSecondary} />
            <Text style={styles.compactVouchCount}>{vouchCount} vouches</Text>
          </View>
        </View>
      </View>
    );
  }

  return (
    <Card variant="filled" padding="md" style={styles.container}>
      <View style={styles.header}>
        <View style={styles.scoreContainer}>
          <View style={[styles.scoreCircle, { borderColor: getScoreColor() }]}>
            <Text style={[styles.scoreText, { color: getScoreColor() }]}>
              {score}
            </Text>
          </View>
          <View style={styles.scoreInfo}>
            <Text style={styles.scoreLabel}>{getScoreLabel()}</Text>
            <Text style={styles.scoreSubtext}>Trust Score</Text>
          </View>
        </View>

        <View style={styles.divider} />

        <View style={styles.vouchContainer}>
          <Ionicons name="people" size={24} color={colors.primary} />
          <Text style={styles.vouchCount}>{vouchCount}</Text>
          <Text style={styles.vouchLabel}>Vouches</Text>
        </View>
      </View>

      <View style={styles.benefits}>
        <View style={styles.benefitItem}>
          <Ionicons name="shield-checkmark" size={16} color={colors.success} />
          <Text style={styles.benefitText}>Verified Member</Text>
        </View>
        <View style={styles.benefitItem}>
          <Ionicons name="calendar" size={16} color={colors.success} />
          <Text style={styles.benefitText}>Active Community</Text>
        </View>
      </View>
    </Card>
  );
};

const styles = StyleSheet.create({
  container: {
    marginVertical: spacing.sm,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  scoreContainer: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
  },
  scoreCircle: {
    width: 60,
    height: 60,
    borderRadius: 30,
    borderWidth: 3,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: spacing.md,
  },
  scoreText: {
    fontSize: typography.sizes.xl,
    fontWeight: 'bold',
  },
  scoreInfo: {
    flex: 1,
  },
  scoreLabel: {
    fontSize: typography.sizes.md,
    fontWeight: 'bold',
    color: colors.text,
  },
  scoreSubtext: {
    fontSize: typography.sizes.xs,
    color: colors.textSecondary,
  },
  divider: {
    width: 1,
    height: 40,
    backgroundColor: colors.border,
    marginHorizontal: spacing.lg,
  },
  vouchContainer: {
    alignItems: 'center',
    paddingHorizontal: spacing.md,
  },
  vouchCount: {
    fontSize: typography.sizes.xl,
    fontWeight: 'bold',
    color: colors.primary,
    marginTop: spacing.xs,
  },
  vouchLabel: {
    fontSize: typography.sizes.xs,
    color: colors.textSecondary,
  },
  benefits: {
    flexDirection: 'row',
    marginTop: spacing.md,
    paddingTop: spacing.md,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  benefitItem: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  benefitText: {
    fontSize: typography.sizes.xs,
    color: colors.success,
    marginLeft: spacing.xs,
    fontWeight: '500',
  },

  // Compact styles
  compactContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  compactScore: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: spacing.sm,
  },
  compactScoreText: {
    color: colors.white,
    fontSize: typography.sizes.md,
    fontWeight: 'bold',
  },
  compactInfo: {
    flex: 1,
  },
  compactLabel: {
    fontSize: typography.sizes.sm,
    fontWeight: '600',
    color: colors.text,
  },
  vouchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 2,
  },
  compactVouchCount: {
    fontSize: typography.sizes.xs,
    color: colors.textSecondary,
    marginLeft: spacing.xs,
  },
});

export { TrustScore };
export default TrustScore;