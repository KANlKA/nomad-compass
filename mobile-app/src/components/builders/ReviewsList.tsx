import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors, spacing, typography } from '@/src/theme';
import { Avatar } from '../common/Avatar';
import { Card } from '../common/Card';
import { Badge } from '../common/Badge';
import { Divider } from '../common/Divider';

interface Review {
  id: string;
  bookingId: string;
  reviewerId: string;
  reviewerName: string;
  reviewerAvatar?: string;
  rating: number;
  reviewText: string;
  photos?: string[];
  qualityRating?: number;
  communicationRating?: number;
  timelinessRating?: number;
  professionalismRating?: number;
  wouldRecommend: boolean;
  builderResponse?: string;
  createdAt: string;
}

interface ReviewsListProps {
  reviews: Review[];
  averageRating: number;
  totalReviews: number;
  ratingDistribution: {
    1: number;
    2: number;
    3: number;
    4: number;
    5: number;
  };
  onReply?: (reviewId: string) => void;
  onReport?: (reviewId: string) => void;
  isBuilder?: boolean;
}

export const ReviewsList: React.FC<ReviewsListProps> = ({
  reviews,
  averageRating,
  totalReviews,
  ratingDistribution,
  onReply,
  onReport,
  isBuilder = false,
}) => {
  const [expandedReviews, setExpandedReviews] = useState<string[]>([]);
  const [filterRating, setFilterRating] = useState<number | null>(null);

  const toggleExpand = (reviewId: string) => {
    setExpandedReviews(prev =>
      prev.includes(reviewId)
        ? prev.filter(id => id !== reviewId)
        : [...prev, reviewId]
    );
  };

  const renderStars = (rating: number) => {
    const stars = [];
    for (let i = 0; i < 5; i++) {
      stars.push(
        <Ionicons
          key={i}
          name={i < rating ? 'star' : 'star-outline'}
          size={16}
          color={colors.warning}
        />
      );
    }
    return stars;
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffTime = Math.abs(now.getTime() - date.getTime());
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

    if (diffDays === 1) return 'Yesterday';
    if (diffDays < 7) return `${diffDays} days ago`;
    if (diffDays < 30) return `${Math.floor(diffDays / 7)} weeks ago`;
    return date.toLocaleDateString();
  };

  const filteredReviews = filterRating
    ? reviews.filter(r => Math.floor(r.rating) === filterRating)
    : reviews;

  const renderRatingBar = (rating: number, count: number) => {
    const percentage = totalReviews > 0 ? (count / totalReviews) * 100 : 0;

    return (
      <TouchableOpacity
        style={styles.ratingBarContainer}
        onPress={() => setFilterRating(filterRating === rating ? null : rating)}
      >
        <Text style={styles.ratingBarLabel}>{rating} star</Text>
        <View style={styles.ratingBarBackground}>
          <View
            style={[
              styles.ratingBarFill,
              { width: `${percentage}%` },
              filterRating === rating && styles.ratingBarFillActive,
            ]}
          />
        </View>
        <Text style={styles.ratingBarCount}>{count}</Text>
      </TouchableOpacity>
    );
  };

  const renderReview = ({ item }: { item: Review }) => (
    <Card variant="filled" padding="md" style={styles.reviewCard}>
      <View style={styles.reviewHeader}>
        <View style={styles.reviewer}>
          <Avatar
            source={item.reviewerAvatar}
            name={item.reviewerName}
            size="sm"
          />
          <View style={styles.reviewerInfo}>
            <Text style={styles.reviewerName}>{item.reviewerName}</Text>
            <View style={styles.reviewMeta}>
              <View style={styles.starsContainer}>
                {renderStars(item.rating)}
              </View>
              <Text style={styles.reviewDate}>{formatDate(item.createdAt)}</Text>
            </View>
          </View>
        </View>

        {isBuilder && onReport && (
          <TouchableOpacity onPress={() => onReport(item.id)}>
            <Ionicons name="flag-outline" size={20} color={colors.textSecondary} />
          </TouchableOpacity>
        )}
      </View>

      {item.reviewText && (
        <Text
          style={styles.reviewText}
          numberOfLines={expandedReviews.includes(item.id) ? undefined : 3}
        >
          {item.reviewText}
        </Text>
      )}

      {item.reviewText && item.reviewText.length > 150 && (
        <TouchableOpacity
          style={styles.readMoreButton}
          onPress={() => toggleExpand(item.id)}
        >
          <Text style={styles.readMoreText}>
            {expandedReviews.includes(item.id) ? 'Show less' : 'Read more'}
          </Text>
        </TouchableOpacity>
      )}

      {/* Detailed Ratings */}
      {(item.qualityRating || item.communicationRating || 
        item.timelinessRating || item.professionalismRating) && (
        <View style={styles.detailedRatings}>
          {item.qualityRating && (
            <View style={styles.detailedRating}>
              <Text style={styles.detailedRatingLabel}>Quality</Text>
              <View style={styles.detailedRatingStars}>
                {renderStars(item.qualityRating)}
              </View>
            </View>
          )}
          {item.communicationRating && (
            <View style={styles.detailedRating}>
              <Text style={styles.detailedRatingLabel}>Communication</Text>
              <View style={styles.detailedRatingStars}>
                {renderStars(item.communicationRating)}
              </View>
            </View>
          )}
          {item.timelinessRating && (
            <View style={styles.detailedRating}>
              <Text style={styles.detailedRatingLabel}>Timeliness</Text>
              <View style={styles.detailedRatingStars}>
                {renderStars(item.timelinessRating)}
              </View>
            </View>
          )}
          {item.professionalismRating && (
            <View style={styles.detailedRating}>
              <Text style={styles.detailedRatingLabel}>Professionalism</Text>
              <View style={styles.detailedRatingStars}>
                {renderStars(item.professionalismRating)}
              </View>
            </View>
          )}
        </View>
      )}

      {/* Would Recommend */}
      {item.wouldRecommend && (
        <View style={styles.recommendBadge}>
          <Ionicons name="thumbs-up" size={14} color={colors.success} />
          <Text style={styles.recommendText}>Would recommend</Text>
        </View>
      )}

      {/* Builder Response */}
      {item.builderResponse && (
        <View style={styles.responseContainer}>
          <Divider style={styles.responseDivider} />
          <View style={styles.responseHeader}>
            <Ionicons name="chatbubble" size={14} color={colors.primary} />
            <Text style={styles.responseTitle}>Builder Response</Text>
          </View>
          <Text style={styles.responseText}>{item.builderResponse}</Text>
        </View>
      )}

      {/* Reply Button (for builders) */}
      {isBuilder && !item.builderResponse && onReply && (
        <TouchableOpacity
          style={styles.replyButton}
          onPress={() => onReply(item.id)}
        >
          <Ionicons name="chatbubble-outline" size={16} color={colors.primary} />
          <Text style={styles.replyButtonText}>Reply</Text>
        </TouchableOpacity>
      )}
    </Card>
  );

  return (
    <View style={styles.container}>
      {/* Summary Card */}
      <Card variant="elevated" padding="lg" style={styles.summaryCard}>
        <View style={styles.summaryHeader}>
          <View style={styles.averageContainer}>
            <Text style={styles.averageRating}>{averageRating.toFixed(1)}</Text>
            <View style={styles.averageStars}>
              {renderStars(Math.round(averageRating))}
            </View>
            <Text style={styles.totalReviews}>
              {totalReviews} review{totalReviews !== 1 ? 's' : ''}
            </Text>
          </View>

          <View style={styles.distributionContainer}>
            {renderRatingBar(5, ratingDistribution[5])}
            {renderRatingBar(4, ratingDistribution[4])}
            {renderRatingBar(3, ratingDistribution[3])}
            {renderRatingBar(2, ratingDistribution[2])}
            {renderRatingBar(1, ratingDistribution[1])}
          </View>
        </View>

        {filterRating && (
          <TouchableOpacity
            style={styles.clearFilter}
            onPress={() => setFilterRating(null)}
          >
            <Ionicons name="close-circle" size={16} color={colors.primary} />
            <Text style={styles.clearFilterText}>
              Clear filter ({filterRating} star)
            </Text>
          </TouchableOpacity>
        )}
      </Card>

      {/* Reviews List */}
      <FlatList
        data={filteredReviews}
        renderItem={renderReview}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Ionicons name="star-outline" size={48} color={colors.textSecondary} />
            <Text style={styles.emptyText}>No reviews yet</Text>
            <Text style={styles.emptySubtext}>
              {isBuilder
                ? 'Complete jobs to receive reviews'
                : 'Be the first to leave a review'}
            </Text>
          </View>
        }
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  summaryCard: {
    marginHorizontal: spacing.lg,
    marginBottom: spacing.md,
  },
  summaryHeader: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  averageContainer: {
    alignItems: 'center',
    marginRight: spacing.xl,
  },
  averageRating: {
    fontSize: typography.sizes.xxxl,
    fontWeight: 'bold',
    color: colors.text,
  },
  averageStars: {
    flexDirection: 'row',
    marginVertical: spacing.xs,
  },
  totalReviews: {
    fontSize: typography.sizes.sm,
    color: colors.textSecondary,
  },
  distributionContainer: {
    flex: 1,
  },
  ratingBarContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: spacing.xs,
  },
  ratingBarLabel: {
    width: 45,
    fontSize: typography.sizes.sm,
    color: colors.textSecondary,
  },
  ratingBarBackground: {
    flex: 1,
    height: 8,
    backgroundColor: colors.border,
    borderRadius: 4,
    marginHorizontal: spacing.sm,
  },
  ratingBarFill: {
    height: 8,
    backgroundColor: colors.warning,
    borderRadius: 4,
  },
  ratingBarFillActive: {
    backgroundColor: colors.primary,
  },
  ratingBarCount: {
    width: 30,
    fontSize: typography.sizes.sm,
    color: colors.text,
    textAlign: 'right',
  },
  clearFilter: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    marginTop: spacing.sm,
    paddingVertical: spacing.xs,
    paddingHorizontal: spacing.sm,
    backgroundColor: colors.primary + '10',
    borderRadius: 16,
  },
  clearFilterText: {
    fontSize: typography.sizes.xs,
    color: colors.primary,
    marginLeft: 4,
    fontWeight: '600',
  },
  listContent: {
    padding: spacing.lg,
    gap: spacing.md,
  },
  reviewCard: {
    marginBottom: 0,
  },
  reviewHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: spacing.sm,
  },
  reviewer: {
    flexDirection: 'row',
    flex: 1,
  },
  reviewerInfo: {
    flex: 1,
    marginLeft: spacing.sm,
  },
  reviewerName: {
    fontSize: typography.sizes.md,
    fontWeight: '600',
    color: colors.text,
    marginBottom: 2,
  },
  reviewMeta: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  starsContainer: {
    flexDirection: 'row',
    marginRight: spacing.sm,
  },
  reviewDate: {
    fontSize: typography.sizes.xs,
    color: colors.textSecondary,
  },
  reviewText: {
    fontSize: typography.sizes.sm,
    color: colors.text,
    lineHeight: 20,
    marginBottom: spacing.xs,
  },
  readMoreButton: {
    marginBottom: spacing.sm,
  },
  readMoreText: {
    fontSize: typography.sizes.xs,
    color: colors.primary,
    fontWeight: '600',
  },
  detailedRatings: {
    backgroundColor: colors.background,
    borderRadius: 8,
    padding: spacing.sm,
    marginBottom: spacing.sm,
  },
  detailedRating: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
  },
  detailedRatingLabel: {
    fontSize: typography.sizes.xs,
    color: colors.textSecondary,
  },
  detailedRatingStars: {
    flexDirection: 'row',
  },
  recommendBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: spacing.sm,
  },
  recommendText: {
    fontSize: typography.sizes.xs,
    color: colors.success,
    marginLeft: 4,
    fontWeight: '600',
  },
  responseContainer: {
    marginTop: spacing.sm,
  },
  responseDivider: {
    marginBottom: spacing.sm,
  },
  responseHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: spacing.xs,
  },
  responseTitle: {
    fontSize: typography.sizes.sm,
    fontWeight: '600',
    color: colors.primary,
    marginLeft: spacing.xs,
  },
  responseText: {
    fontSize: typography.sizes.sm,
    color: colors.text,
    fontStyle: 'italic',
  },
  replyButton: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    marginTop: spacing.sm,
    paddingVertical: spacing.xs,
    paddingHorizontal: spacing.sm,
    backgroundColor: colors.primary + '10',
    borderRadius: 16,
  },
  replyButtonText: {
    fontSize: typography.sizes.xs,
    color: colors.primary,
    marginLeft: 4,
    fontWeight: '600',
  },
  emptyContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: spacing.xxl,
  },
  emptyText: {
    fontSize: typography.sizes.md,
    fontWeight: '600',
    color: colors.text,
    marginTop: spacing.md,
  },
  emptySubtext: {
    fontSize: typography.sizes.sm,
    color: colors.textSecondary,
    marginTop: spacing.xs,
  },
});