import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Image,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors, spacing, typography } from '@/src/theme';
import { Card } from '../common/Card';
import { Badge } from '../common/Badge';
import { Avatar } from '../common/Avatar';

interface ServiceCardProps {
  request: {
    id: string;
    title: string;
    description: string;
    category: string;
    urgency: 'low' | 'normal' | 'high' | 'emergency';
    locationName: string;
    budgetMin?: number;
    budgetMax?: number;
    neededByDate?: string;
    photos?: string[];
    proposalCount: number;
    requester: {
      displayName: string;
      avatarUrl?: string;
    };
    distance_miles?: number;
  };
  onPress: () => void;
  onApply?: () => void;
}

const ServiceCard: React.FC<ServiceCardProps> = ({
  request,
  onPress,
  onApply,
}) => {
  const getUrgencyColor = (urgency: string) => {
    const colors: Record<string, string> = {
      low: '#4CAF50',
      normal: '#2196F3',
      high: '#FF9800',
      emergency: '#F44336',
    };
    return colors[urgency] || colors.normal;
  };

  const getUrgencyLabel = (urgency: string) => {
    const labels: Record<string, string> = {
      low: 'Low',
      normal: 'Normal',
      high: 'High',
      emergency: 'Emergency',
    };
    return labels[urgency] || urgency;
  };

  const formatBudget = () => {
    if (request.budgetMin && request.budgetMax) {
      return `$${request.budgetMin} - $${request.budgetMax}`;
    } else if (request.budgetMin) {
      return `From $${request.budgetMin}`;
    } else if (request.budgetMax) {
      return `Up to $${request.budgetMax}`;
    }
    return 'Flexible';
  };

  const formatDate = (dateString?: string) => {
    if (!dateString) return 'No deadline';
    const date = new Date(dateString);
    const today = new Date();
    const diffDays = Math.ceil((date.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
    
    if (diffDays < 0) return 'Overdue';
    if (diffDays === 0) return 'Today';
    if (diffDays === 1) return 'Tomorrow';
    if (diffDays < 7) return `${diffDays} days left`;
    return date.toLocaleDateString();
  };

  return (
    <TouchableOpacity
      style={styles.container}
      onPress={onPress}
      activeOpacity={0.9}
    >
      <Card variant="elevated" padding="md" style={styles.card}>
        <View style={styles.header}>
          <View style={styles.titleContainer}>
            <Text style={styles.title} numberOfLines={2}>
              {request.title}
            </Text>
            <View
              style={[
                styles.urgencyBadge,
                { backgroundColor: getUrgencyColor(request.urgency) + '15' },
              ]}
            >
              <View
                style={[
                  styles.urgencyDot,
                  { backgroundColor: getUrgencyColor(request.urgency) },
                ]}
              />
              <Text
                style={[
                  styles.urgencyText,
                  { color: getUrgencyColor(request.urgency) },
                ]}
              >
                {getUrgencyLabel(request.urgency)}
              </Text>
            </View>
          </View>

          <Badge
            label={request.category}
            variant="primary"
            size="sm"
            style={styles.categoryBadge}
          />
        </View>

        <Text style={styles.description} numberOfLines={3}>
          {request.description}
        </Text>

        <View style={styles.details}>
          <View style={styles.detailRow}>
            <Ionicons name="location-outline" size={16} color={colors.textSecondary} />
            <Text style={styles.detailText} numberOfLines={1}>
              {request.locationName}
            </Text>
            {request.distance_miles && (
              <Text style={styles.distanceText}>
                · {request.distance_miles.toFixed(1)} mi
              </Text>
            )}
          </View>

          <View style={styles.detailRow}>
            <Ionicons name="cash-outline" size={16} color={colors.textSecondary} />
            <Text style={styles.detailText}>{formatBudget()}</Text>
          </View>

          <View style={styles.detailRow}>
            <Ionicons name="time-outline" size={16} color={colors.textSecondary} />
            <Text style={styles.detailText}>{formatDate(request.neededByDate)}</Text>
          </View>
        </View>

        {request.photos && request.photos.length > 0 && (
          <View style={styles.photos}>
            <ScrollView horizontal showsHorizontalScrollIndicator={false}>
              {request.photos.slice(0, 3).map((photo, index) => (
                <Image
                  key={index}
                  source={{ uri: photo }}
                  style={styles.photo}
                />
              ))}
              {request.photos.length > 3 && (
                <View style={styles.morePhotos}>
                  <Text style={styles.morePhotosText}>+{request.photos.length - 3}</Text>
                </View>
              )}
            </ScrollView>
          </View>
        )}

        <View style={styles.footer}>
          <View style={styles.requester}>
            <Avatar
              source={request.requester.avatarUrl}
              name={request.requester.displayName}
              size="xs"
            />
            <Text style={styles.requesterName} numberOfLines={1}>
              {request.requester.displayName}
            </Text>
          </View>

          <View style={styles.stats}>
            <View style={styles.stat}>
              <Ionicons name="document-text" size={16} color={colors.textSecondary} />
              <Text style={styles.statText}>{request.proposalCount} proposals</Text>
            </View>
          </View>

          {onApply && (
            <TouchableOpacity
              style={styles.applyButton}
              onPress={onApply}
            >
              <Text style={styles.applyButtonText}>Apply</Text>
            </TouchableOpacity>
          )}
        </View>
      </Card>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  container: {
    marginBottom: spacing.md,
  },
  card: {
    width: '100%',
  },
  header: {
    marginBottom: spacing.sm,
  },
  titleContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: spacing.xs,
  },
  title: {
    flex: 1,
    fontSize: typography.sizes.lg,
    fontWeight: 'bold',
    color: colors.text,
    marginRight: spacing.sm,
  },
  urgencyBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    borderRadius: 16,
  },
  urgencyDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginRight: 4,
  },
  urgencyText: {
    fontSize: typography.sizes.xs,
    fontWeight: '600',
  },
  categoryBadge: {
    alignSelf: 'flex-start',
  },
  description: {
    fontSize: typography.sizes.sm,
    color: colors.text,
    lineHeight: 20,
    marginBottom: spacing.md,
  },
  details: {
    backgroundColor: colors.background,
    borderRadius: 8,
    padding: spacing.sm,
    marginBottom: spacing.md,
  },
  detailRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: spacing.xs,
  },
  detailText: {
    flex: 1,
    fontSize: typography.sizes.sm,
    color: colors.text,
    marginLeft: spacing.sm,
  },
  distanceText: {
    fontSize: typography.sizes.sm,
    color: colors.primary,
    marginLeft: 4,
  },
  photos: {
    marginBottom: spacing.md,
  },
  photo: {
    width: 80,
    height: 80,
    borderRadius: 8,
    marginRight: spacing.sm,
  },
  morePhotos: {
    width: 80,
    height: 80,
    borderRadius: 8,
    backgroundColor: colors.background,
    justifyContent: 'center',
    alignItems: 'center',
  },
  morePhotosText: {
    fontSize: typography.sizes.lg,
    fontWeight: 'bold',
    color: colors.primary,
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  requester: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  requesterName: {
    fontSize: typography.sizes.sm,
    color: colors.text,
    marginLeft: spacing.xs,
    flex: 1,
  },
  stats: {
    flexDirection: 'row',
    marginRight: spacing.md,
  },
  stat: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  statText: {
    fontSize: typography.sizes.xs,
    color: colors.textSecondary,
    marginLeft: 4,
  },
  applyButton: {
    backgroundColor: colors.primary,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
    borderRadius: 6,
  },
  applyButtonText: {
    color: colors.white,
    fontSize: typography.sizes.sm,
    fontWeight: '600',
  },
});

export { ServiceCard };
export default ServiceCard;