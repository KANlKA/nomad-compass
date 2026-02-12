import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Dimensions,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors, spacing, typography } from '@/src/theme';
import { Avatar } from '../common/Avatar';
import { Badge } from '../common/Badge';
import { Card } from '../common/Card';
import { Divider } from '../common/Divider';

const { width } = Dimensions.get('window');

interface BuilderCardProps {
  builder: {
    id: string;
    userId: string;
    displayName: string;
    avatarUrl?: string;
    specialties: string[];
    hourlyRate: number;
    averageRating: number;
    totalReviews: number;
    totalJobsCompleted: number;
    serviceRadiusMiles: number;
    currentLocationName?: string;
    distance_miles?: number;
    isAvailable: boolean;
    verified: boolean;
    yearsExperience: number;
  };
  variant?: 'grid' | 'list';
  onPress: () => void;
  onMessage?: () => void;
  onHire?: () => void;
}

const BuilderCard: React.FC<BuilderCardProps> = ({
  builder,
  variant = 'list',
  onPress,
  onMessage,
  onHire,
}) => {
  const renderStars = (rating: number) => {
    const stars = [];
    const fullStars = Math.floor(rating);
    const hasHalfStar = rating % 1 >= 0.5;

    for (let i = 0; i < 5; i++) {
      if (i < fullStars) {
        stars.push(
          <Ionicons key={i} name="star" size={14} color={colors.warning} />
        );
      } else if (i === fullStars && hasHalfStar) {
        stars.push(
          <Ionicons key={i} name="star-half" size={14} color={colors.warning} />
        );
      } else {
        stars.push(
          <Ionicons key={i} name="star-outline" size={14} color={colors.warning} />
        );
      }
    }
    return stars;
  };

  const getSpecialtyIcon = (specialty: string) => {
    const icons: Record<string, string> = {
      electrical: 'flash',
      plumbing: 'water',
      carpentry: 'hammer',
      solar: 'sunny',
      mechanical: 'cog',
      welding: 'flame',
      upholstery: 'bed',
      flooring: 'grid',
      insulation: 'thermometer',
      appliances: 'cube',
      other: 'construct',
    };
    return icons[specialty] || 'build';
  };

  if (variant === 'grid') {
    return (
      <TouchableOpacity
        style={[styles.gridContainer, { width: (width - spacing.lg * 3) / 2 }]}
        onPress={onPress}
        activeOpacity={0.9}
      >
        <Card variant="elevated" padding="md" style={styles.gridCard}>
          <View style={styles.gridHeader}>
            <Avatar
              source={builder.avatarUrl}
              name={builder.displayName}
              size="lg"
              verified={builder.verified}
            />
            {builder.isAvailable && (
              <View style={styles.availableBadge}>
                <View style={styles.availableDot} />
              </View>
            )}
          </View>

          <Text style={styles.gridName} numberOfLines={1}>
            {builder.displayName}
          </Text>

          <View style={styles.gridRating}>
            <View style={styles.starsContainer}>
              {renderStars(builder.averageRating)}
            </View>
            <Text style={styles.gridRatingText}>
              ({builder.totalReviews})
            </Text>
          </View>

          <View style={styles.gridSpecialties}>
            {builder.specialties.slice(0, 2).map((specialty, index) => (
              <Badge
                key={index}
                label={specialty}
                variant="primary"
                size="sm"
                icon={getSpecialtyIcon(specialty) as any}
                style={styles.gridSpecialtyBadge}
              />
            ))}
            {builder.specialties.length > 2 && (
              <Badge
                label={`+${builder.specialties.length - 2}`}
                variant="outline"
                size="sm"
              />
            )}
          </View>

          <Divider style={styles.divider} />

          <View style={styles.gridFooter}>
            <View style={styles.gridPrice}>
              <Text style={styles.gridPriceValue}>
                ${builder.hourlyRate}
              </Text>
              <Text style={styles.gridPriceLabel}>/hr</Text>
            </View>

            <View style={styles.gridJobs}>
              <Ionicons name="briefcase" size={14} color={colors.textSecondary} />
              <Text style={styles.gridJobsText}>
                {builder.totalJobsCompleted}
              </Text>
            </View>
          </View>

          {builder.distance_miles && (
            <View style={styles.gridDistance}>
              <Ionicons name="location" size={12} color={colors.primary} />
              <Text style={styles.gridDistanceText}>
                {builder.distance_miles.toFixed(1)} mi
              </Text>
            </View>
          )}
        </Card>
      </TouchableOpacity>
    );
  }

  return (
    <TouchableOpacity
      style={styles.listContainer}
      onPress={onPress}
      activeOpacity={0.9}
    >
      <Card variant="elevated" padding="md" style={styles.listCard}>
        <View style={styles.listHeader}>
          <View style={styles.listProfile}>
            <Avatar
              source={builder.avatarUrl}
              name={builder.displayName}
              size="lg"
              verified={builder.verified}
            />
            <View style={styles.listInfo}>
              <View style={styles.listNameRow}>
                <Text style={styles.listName}>{builder.displayName}</Text>
                {builder.isAvailable && (
                  <Badge
                    label="Available"
                    variant="success"
                    size="sm"
                    icon="checkmark-circle"
                  />
                )}
              </View>

              <View style={styles.listRating}>
                <View style={styles.starsContainer}>
                  {renderStars(builder.averageRating)}
                </View>
                <Text style={styles.listRatingText}>
                  {builder.averageRating.toFixed(1)} ({builder.totalReviews})
                </Text>
              </View>

              <View style={styles.listMeta}>
                <View style={styles.listMetaItem}>
                  <Ionicons name="briefcase" size={14} color={colors.textSecondary} />
                  <Text style={styles.listMetaText}>
                    {builder.totalJobsCompleted} jobs
                  </Text>
                </View>
                <View style={styles.listMetaItem}>
                  <Ionicons name="time" size={14} color={colors.textSecondary} />
                  <Text style={styles.listMetaText}>
                    {builder.yearsExperience} years
                  </Text>
                </View>
              </View>
            </View>
          </View>

          <View style={styles.listPrice}>
            <Text style={styles.listPriceValue}>${builder.hourlyRate}</Text>
            <Text style={styles.listPriceLabel}>/hr</Text>
          </View>
        </View>

        <Divider style={styles.divider} />

        <View style={styles.listBody}>
          <View style={styles.specialtiesContainer}>
            <Text style={styles.specialtiesLabel}>Specialties:</Text>
            <View style={styles.specialtiesList}>
              {builder.specialties.map((specialty, index) => (
                <Badge
                  key={index}
                  label={specialty}
                  variant="primary"
                  size="sm"
                  icon={getSpecialtyIcon(specialty) as any}
                  style={styles.specialtyBadge}
                />
              ))}
            </View>
          </View>

          <View style={styles.listFooter}>
            <View style={styles.location}>
              <Ionicons name="location-outline" size={14} color={colors.textSecondary} />
              <Text style={styles.locationText} numberOfLines={1}>
                {builder.currentLocationName || 'Location not set'}
              </Text>
              {builder.distance_miles && (
                <Text style={styles.distanceText}>
                  · {builder.distance_miles.toFixed(1)} mi
                </Text>
              )}
            </View>

            <View style={styles.listActions}>
              {onMessage && (
                <TouchableOpacity
                  style={styles.actionButton}
                  onPress={onMessage}
                >
                  <Ionicons name="chatbubble-outline" size={20} color={colors.primary} />
                </TouchableOpacity>
              )}
              {onHire && (
                <TouchableOpacity
                  style={[styles.actionButton, styles.hireButton]}
                  onPress={onHire}
                >
                  <Text style={styles.hireButtonText}>Hire</Text>
                </TouchableOpacity>
              )}
            </View>
          </View>
        </View>
      </Card>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  // Grid variant
  gridContainer: {
    marginBottom: spacing.md,
  },
  gridCard: {
    alignItems: 'center',
  },
  gridHeader: {
    position: 'relative',
    marginBottom: spacing.sm,
  },
  availableBadge: {
    position: 'absolute',
    bottom: 0,
    right: 0,
    width: 16,
    height: 16,
    borderRadius: 8,
    backgroundColor: colors.white,
    justifyContent: 'center',
    alignItems: 'center',
  },
  availableDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: colors.success,
  },
  gridName: {
    fontSize: typography.sizes.md,
    fontWeight: 'bold',
    color: colors.text,
    marginBottom: spacing.xs,
  },
  gridRating: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: spacing.sm,
  },
  starsContainer: {
    flexDirection: 'row',
    marginRight: spacing.xs,
  },
  gridRatingText: {
    fontSize: typography.sizes.xs,
    color: colors.textSecondary,
  },
  gridSpecialties: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    marginBottom: spacing.sm,
    gap: spacing.xs,
  },
  gridSpecialtyBadge: {
    marginRight: 0,
  },
  divider: {
    marginVertical: spacing.sm,
  },
  gridFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    width: '100%',
    marginBottom: spacing.xs,
  },
  gridPrice: {
    flexDirection: 'row',
    alignItems: 'baseline',
  },
  gridPriceValue: {
    fontSize: typography.sizes.lg,
    fontWeight: 'bold',
    color: colors.primary,
  },
  gridPriceLabel: {
    fontSize: typography.sizes.xs,
    color: colors.textSecondary,
    marginLeft: 2,
  },
  gridJobs: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  gridJobsText: {
    fontSize: typography.sizes.sm,
    color: colors.textSecondary,
    marginLeft: 4,
  },
  gridDistance: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
  },
  gridDistanceText: {
    fontSize: typography.sizes.xs,
    color: colors.primary,
    marginLeft: 4,
  },

  // List variant
  listContainer: {
    marginBottom: spacing.md,
  },
  listCard: {
    width: '100%',
  },
  listHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  listProfile: {
    flexDirection: 'row',
    flex: 1,
  },
  listInfo: {
    flex: 1,
    marginLeft: spacing.md,
  },
  listNameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: spacing.xs,
  },
  listName: {
    fontSize: typography.sizes.lg,
    fontWeight: 'bold',
    color: colors.text,
    flex: 1,
  },
  listRating: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: spacing.xs,
  },
  listRatingText: {
    fontSize: typography.sizes.sm,
    color: colors.textSecondary,
    marginLeft: spacing.xs,
  },
  listMeta: {
    flexDirection: 'row',
    gap: spacing.md,
  },
  listMetaItem: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  listMetaText: {
    fontSize: typography.sizes.xs,
    color: colors.textSecondary,
    marginLeft: 4,
  },
  listPrice: {
    alignItems: 'flex-end',
  },
  listPriceValue: {
    fontSize: typography.sizes.xl,
    fontWeight: 'bold',
    color: colors.primary,
  },
  listPriceLabel: {
    fontSize: typography.sizes.xs,
    color: colors.textSecondary,
  },
  listBody: {
    marginTop: spacing.xs,
  },
  specialtiesContainer: {
    marginBottom: spacing.sm,
  },
  specialtiesLabel: {
    fontSize: typography.sizes.xs,
    color: colors.textSecondary,
    marginBottom: spacing.xs,
  },
  specialtiesList: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.xs,
  },
  specialtyBadge: {
    marginRight: 0,
  },
  listFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  location: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  locationText: {
    fontSize: typography.sizes.xs,
    color: colors.textSecondary,
    marginLeft: 4,
    flex: 1,
  },
  distanceText: {
    fontSize: typography.sizes.xs,
    color: colors.primary,
    marginLeft: 4,
  },
  listActions: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  actionButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: colors.primary + '10',
    justifyContent: 'center',
    alignItems: 'center',
  },
  hireButton: {
    backgroundColor: colors.primary,
    paddingHorizontal: spacing.md,
    width: 'auto',
  },
  hireButtonText: {
    color: colors.white,
    fontSize: typography.sizes.sm,
    fontWeight: '600',
  },
});

export { BuilderCard };
export default BuilderCard;