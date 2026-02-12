import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors, spacing, typography } from '@/src/theme';
import { Card } from '../common/Card';
import { Badge } from '../common/Badge';
import { Avatar } from '../common/Avatar';

interface RequestCardProps {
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
    status: 'open' | 'in_progress' | 'completed' | 'cancelled';
    proposalCount: number;
    requester: {
      displayName: string;
      avatarUrl?: string;
    };
    assignedTo?: {
      displayName: string;
      avatarUrl?: string;
    };
  };
  variant?: 'requester' | 'builder';
  onPress: () => void;
  onEdit?: () => void;
  onCancel?: () => void;
  onViewProposals?: () => void;
}

export const RequestCard: React.FC<RequestCardProps> = ({
  request,
  variant = 'requester',
  onPress,
  onEdit,
  onCancel,
  onViewProposals,
}) => {
  const getStatusColor = (status: string) => {
    const colors: Record<string, string> = {
      open: '#4CAF50',
      in_progress: '#2196F3',
      completed: '#9C27B0',
      cancelled: '#F44336',
    };
    return colors[status] || colors.open;
  };

  const getStatusLabel = (status: string) => {
    const labels: Record<string, string> = {
      open: 'Open',
      in_progress: 'In Progress',
      completed: 'Completed',
      cancelled: 'Cancelled',
    };
    return labels[status] || status;
  };

  const getUrgencyColor = (urgency: string) => {
    const colors: Record<string, string> = {
      low: '#4CAF50',
      normal: '#2196F3',
      high: '#FF9800',
      emergency: '#F44336',
    };
    return colors[urgency] || colors.normal;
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
                styles.statusBadge,
                { backgroundColor: getStatusColor(request.status) + '15' },
              ]}
            >
              <View
                style={[
                  styles.statusDot,
                  { backgroundColor: getStatusColor(request.status) },
                ]}
              />
              <Text
                style={[
                  styles.statusText,
                  { color: getStatusColor(request.status) },
                ]}
              >
                {getStatusLabel(request.status)}
              </Text>
            </View>
          </View>

          <View style={styles.categoryRow}>
            <Badge
              label={request.category}
              variant="primary"
              size="sm"
              style={styles.categoryBadge}
            />
            <View
              style={[
                styles.urgencyBadge,
                { backgroundColor: getUrgencyColor(request.urgency) + '15' },
              ]}
            >
              <Text
                style={[
                  styles.urgencyText,
                  { color: getUrgencyColor(request.urgency) },
                ]}
              >
                {request.urgency}
              </Text>
            </View>
          </View>
        </View>

        <Text style={styles.description} numberOfLines={2}>
          {request.description}
        </Text>

        <View style={styles.details}>
          <View style={styles.detailRow}>
            <Ionicons name="location-outline" size={16} color={colors.textSecondary} />
            <Text style={styles.detailText} numberOfLines={1}>
              {request.locationName}
            </Text>
          </View>

          <View style={styles.detailRow}>
            <Ionicons name="cash-outline" size={16} color={colors.textSecondary} />
            <Text style={styles.detailText}>{formatBudget()}</Text>
          </View>

          {request.neededByDate && (
            <View style={styles.detailRow}>
              <Ionicons name="time-outline" size={16} color={colors.textSecondary} />
              <Text style={styles.detailText}>
                Needed by {new Date(request.neededByDate).toLocaleDateString()}
              </Text>
            </View>
          )}
        </View>

        <View style={styles.footer}>
          <View style={styles.requester}>
            <Avatar
              source={request.requester.avatarUrl}
              name={request.requester.displayName}
              size="xs"
            />
            <Text style={styles.requesterName} numberOfLines={1}>
              {variant === 'requester' ? 'You' : request.requester.displayName}
            </Text>
          </View>

          {variant === 'requester' && (
            <View style={styles.requesterActions}>
              {request.status === 'open' && (
                <>
                  <TouchableOpacity
                    style={styles.actionButton}
                    onPress={onViewProposals}
                  >
                    <View style={styles.proposalCount}>
                      <Text style={styles.proposalCountText}>
                        {request.proposalCount}
                      </Text>
                    </View>
                    <Text style={styles.actionText}>Proposals</Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={styles.actionButton}
                    onPress={onEdit}
                  >
                    <Ionicons name="create-outline" size={20} color={colors.primary} />
                    <Text style={styles.actionText}>Edit</Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={styles.actionButton}
                    onPress={onCancel}
                  >
                    <Ionicons name="close-circle-outline" size={20} color={colors.danger} />
                    <Text style={[styles.actionText, { color: colors.danger }]}>
                      Cancel
                    </Text>
                  </TouchableOpacity>
                </>
              )}

              {request.status === 'in_progress' && request.assignedTo && (
                <View style={styles.assignedContainer}>
                  <Text style={styles.assignedLabel}>Assigned to:</Text>
                  <Avatar
                    source={request.assignedTo.avatarUrl}
                    name={request.assignedTo.displayName}
                    size="xs"
                  />
                  <Text style={styles.assignedName}>
                    {request.assignedTo.displayName}
                  </Text>
                </View>
              )}

              {request.status === 'completed' && (
                <Badge
                  label="Completed"
                  variant="success"
                  size="sm"
                  icon="checkmark-circle"
                />
              )}

              {request.status === 'cancelled' && (
                <Badge
                  label="Cancelled"
                  variant="danger"
                  size="sm"
                  icon="close-circle"
                />
              )}
            </View>
          )}

          {variant === 'builder' && (
            <View style={styles.builderActions}>
              {request.status === 'open' && (
                <TouchableOpacity
                  style={styles.submitProposalButton}
                  onPress={onPress}
                >
                  <Text style={styles.submitProposalText}>Submit Proposal</Text>
                </TouchableOpacity>
              )}
              {request.status === 'in_progress' && (
                <Badge
                  label="In Progress"
                  variant="info"
                  size="sm"
                  icon="construct"
                />
              )}
            </View>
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
  statusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    borderRadius: 16,
  },
  statusDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginRight: 4,
  },
  statusText: {
    fontSize: typography.sizes.xs,
    fontWeight: '600',
  },
  categoryRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  categoryBadge: {
    alignSelf: 'flex-start',
  },
  urgencyBadge: {
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    borderRadius: 16,
  },
  urgencyText: {
    fontSize: typography.sizes.xs,
    fontWeight: '600',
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
  requesterActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  builderActions: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  actionButton: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  actionText: {
    fontSize: typography.sizes.xs,
    color: colors.primary,
    marginTop: 2,
  },
  proposalCount: {
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: colors.primary,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 2,
  },
  proposalCountText: {
    color: colors.white,
    fontSize: typography.sizes.xs,
    fontWeight: 'bold',
  },
  assignedContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
  },
  assignedLabel: {
    fontSize: typography.sizes.xs,
    color: colors.textSecondary,
  },
  assignedName: {
    fontSize: typography.sizes.sm,
    color: colors.text,
    fontWeight: '500',
  },
  submitProposalButton: {
    backgroundColor: colors.primary,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
    borderRadius: 6,
  },
  submitProposalText: {
    color: colors.white,
    fontSize: typography.sizes.sm,
    fontWeight: '600',
  },
});