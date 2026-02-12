import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Linking,
  Platform,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors, spacing, typography } from '@/src/theme';
import { Card } from '../common/Card';
import { Button } from '../common/Button';
import { Avatar } from '../common/Avatar';
import { Badge } from '../common/Badge';
import { Divider } from '../common/Divider';
import { AttendeeList } from './AttendeeList';

interface ActivityDetailProps {
  activity: {
    id: string;
    title: string;
    description?: string;
    activityType: string;
    location: {
      latitude: number;
      longitude: number;
      name: string;
    };
    startTime: string;
    endTime?: string;
    durationMinutes?: number;
    maxAttendees: number;
    currentAttendees: number;
    difficultyLevel?: string;
    requiredGear?: string[];
    costPerPerson?: number;
    creator: {
      id: string;
      displayName: string;
      avatarUrl?: string;
      vanVerified: boolean;
      trustScore: number;
    };
    attendees: Array<{
      userId: string;
      displayName: string;
      avatarUrl?: string;
      status: string;
      checkedIn: boolean;
    }>;
    isFull?: boolean;
    isCreator?: boolean;
    isAttending?: boolean;
  };
  onJoin: () => void;
  onLeave: () => void;
  onCancel: () => void;
  onMessageCreator: () => void;
}

export const ActivityDetail: React.FC<ActivityDetailProps> = ({
  activity,
  onJoin,
  onLeave,
  onCancel,
  onMessageCreator,
}) => {
  const [showAttendees, setShowAttendees] = useState(false);

  const getActivityIcon = (type: string) => {
    const icons: Record<string, string> = {
      hiking: 'walk',
      surfing: 'water',
      campfire: 'flame',
      meal: 'restaurant',
      skill_share: 'school',
      climbing: 'trending-up',
      kayaking: 'boat',
      photography: 'camera',
      yoga: 'body',
      other: 'ellipsis-horizontal',
    };
    return icons[type] || 'calendar';
  };

  const getActivityColor = (type: string) => {
    const colors: Record<string, string> = {
      hiking: '#4CAF50',
      surfing: '#2196F3',
      campfire: '#FF9800',
      meal: '#9C27B0',
      skill_share: '#3F51B5',
      climbing: '#795548',
      kayaking: '#009688',
      photography: '#607D8B',
      yoga: '#E91E63',
      other: '#757575',
    };
    return colors[type] || colors.primary;
  };

  const formatDateTime = (timestamp: string) => {
    const date = new Date(timestamp);
    return {
      date: date.toLocaleDateString([], { weekday: 'long', month: 'long', day: 'numeric' }),
      time: date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };
  };

  const openMaps = () => {
    const { latitude, longitude } = activity.location;
    const scheme = Platform.select({ ios: 'maps:', android: 'geo:' });
    const url = Platform.select({
      ios: `${scheme}0,0?q=${latitude},${longitude}`,
      android: `${scheme}${latitude},${longitude}`,
    });
    Linking.openURL(url!);
  };

  const startTime = formatDateTime(activity.startTime);
  const endTime = activity.endTime ? formatDateTime(activity.endTime) : null;
  const activityColor = getActivityColor(activity.activityType);
  const spotsLeft = activity.maxAttendees - activity.currentAttendees;

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      {/* Header */}
      <View style={[styles.header, { backgroundColor: activityColor }]}>
        <View style={styles.headerContent}>
          <View style={styles.typeIcon}>
            <Ionicons
              name={getActivityIcon(activity.activityType) as any}
              size={40}
              color={colors.white}
            />
          </View>
          <Badge
            label={activity.activityType}
            variant="outline"
            style={styles.typeBadge}
            textStyle={{ color: colors.white }}
          />
        </View>
      </View>

      {/* Content */}
      <View style={styles.content}>
        {/* Title */}
        <Text style={styles.title}>{activity.title}</Text>

        {/* Status */}
        {activity.isFull ? (
          <Badge label="Activity Full" variant="danger" size="lg" style={styles.statusBadge} />
        ) : (
          <Badge
            label={`${spotsLeft} spot${spotsLeft > 1 ? 's' : ''} left`}
            variant="warning"
            size="lg"
            style={styles.statusBadge}
          />
        )}

        {/* Creator Info */}
        <Card variant="filled" padding="md" style={styles.creatorCard}>
          <View style={styles.creatorHeader}>
            <Text style={styles.sectionTitle}>Hosted by</Text>
            {activity.isCreator && (
              <Badge label="You" variant="primary" size="sm" />
            )}
          </View>
          <View style={styles.creatorInfo}>
            <Avatar
              source={activity.creator.avatarUrl}
              name={activity.creator.displayName}
              size="lg"
              verified={activity.creator.vanVerified}
            />
            <View style={styles.creatorDetails}>
              <Text style={styles.creatorName}>{activity.creator.displayName}</Text>
              <View style={styles.trustScore}>
                <Ionicons name="shield" size={14} color={colors.success} />
                <Text style={styles.trustScoreText}>
                  Trust Score: {activity.creator.trustScore}
                </Text>
              </View>
            </View>
            {!activity.isCreator && (
              <Button
                title="Message"
                variant="outline"
                size="sm"
                onPress={onMessageCreator}
                icon={<Ionicons name="chatbubble" size={16} color={colors.primary} />}
              />
            )}
          </View>
        </Card>

        {/* Date & Time */}
        <Card variant="filled" padding="md" style={styles.infoCard}>
          <View style={styles.infoRow}>
            <View style={styles.infoIcon}>
              <Ionicons name="calendar" size={20} color={colors.primary} />
            </View>
            <View style={styles.infoContent}>
              <Text style={styles.infoLabel}>Date</Text>
              <Text style={styles.infoValue}>{startTime.date}</Text>
            </View>
          </View>
          <Divider />
          <View style={styles.infoRow}>
            <View style={styles.infoIcon}>
              <Ionicons name="time" size={20} color={colors.primary} />
            </View>
            <View style={styles.infoContent}>
              <Text style={styles.infoLabel}>Time</Text>
              <Text style={styles.infoValue}>
                {startTime.time}
                {endTime && ` - ${endTime.time}`}
              </Text>
              {activity.durationMinutes && (
                <Text style={styles.infoSubvalue}>
                  Duration: {activity.durationMinutes} minutes
                </Text>
              )}
            </View>
          </View>
        </Card>

        {/* Location */}
        <Card variant="filled" padding="md" style={styles.infoCard}>
          <View style={styles.infoRow}>
            <View style={styles.infoIcon}>
              <Ionicons name="location" size={20} color={colors.primary} />
            </View>
            <View style={styles.infoContent}>
              <Text style={styles.infoLabel}>Location</Text>
              <Text style={styles.infoValue}>{activity.location.name}</Text>
            </View>
            <TouchableOpacity onPress={openMaps} style={styles.mapButton}>
              <Ionicons name="navigate" size={20} color={colors.primary} />
            </TouchableOpacity>
          </View>
        </Card>

        {/* Description */}
        {activity.description && (
          <Card variant="filled" padding="md" style={styles.descriptionCard}>
            <Text style={styles.sectionTitle}>Description</Text>
            <Text style={styles.description}>{activity.description}</Text>
          </Card>
        )}

        {/* Difficulty & Gear */}
        {(activity.difficultyLevel || activity.requiredGear) && (
          <Card variant="filled" padding="md" style={styles.detailsCard}>
            {activity.difficultyLevel && (
              <View style={styles.detailItem}>
                <Text style={styles.detailLabel}>Difficulty</Text>
                <Badge
                  label={activity.difficultyLevel}
                  variant={
                    activity.difficultyLevel === 'Easy' ? 'success' :
                    activity.difficultyLevel === 'Moderate' ? 'warning' :
                    activity.difficultyLevel === 'Hard' ? 'danger' : 'info'
                  }
                  size="sm"
                />
              </View>
            )}
            {activity.requiredGear && activity.requiredGear.length > 0 && (
              <View style={styles.detailItem}>
                <Text style={styles.detailLabel}>Required Gear</Text>
                <View style={styles.gearList}>
                  {activity.requiredGear.map((gear, index) => (
                    <Badge
                      key={index}
                      label={gear}
                      variant="outline"
                      size="sm"
                      style={styles.gearBadge}
                    />
                  ))}
                </View>
              </View>
            )}
          </Card>
        )}

        {/* Cost */}
        {activity.costPerPerson !== undefined && (
          <Card variant="filled" padding="md" style={styles.costCard}>
            <View style={styles.costRow}>
              <View style={styles.costIcon}>
                <Ionicons name="cash" size={24} color={colors.success} />
              </View>
              <View style={styles.costInfo}>
                <Text style={styles.costLabel}>Cost per person</Text>
                <Text style={styles.costValue}>
                  {activity.costPerPerson === 0
                    ? 'Free'
                    : `$${activity.costPerPerson}`}
                </Text>
              </View>
            </View>
          </Card>
        )}

        {/* Attendees */}
        <Card variant="filled" padding="md" style={styles.attendeesCard}>
          <TouchableOpacity
            style={styles.attendeesHeader}
            onPress={() => setShowAttendees(!showAttendees)}
          >
            <View style={styles.attendeesTitle}>
              <Ionicons name="people" size={20} color={colors.primary} />
              <Text style={styles.sectionTitle}>
                Attendees ({activity.currentAttendees}/{activity.maxAttendees})
              </Text>
            </View>
            <Ionicons
              name={showAttendees ? 'chevron-up' : 'chevron-down'}
              size={20}
              color={colors.textSecondary}
            />
          </TouchableOpacity>
          
          {showAttendees && (
            <AttendeeList
              attendees={activity.attendees}
              isCreator={activity.isCreator}
            />
          )}
        </Card>

        {/* Action Buttons */}
        <View style={styles.actions}>
          {activity.isCreator ? (
            <Button
              title="Cancel Activity"
              variant="danger"
              onPress={onCancel}
              fullWidth
              icon={<Ionicons name="close-circle" size={20} color={colors.white} />}
            />
          ) : activity.isAttending ? (
            <Button
              title="Leave Activity"
              variant="outline"
              onPress={onLeave}
              fullWidth
              icon={<Ionicons name="exit" size={20} color={colors.danger} />}
              textStyle={{ color: colors.danger }}
            />
          ) : (
            <Button
              title={activity.isFull ? 'Activity Full' : 'Join Activity'}
              onPress={onJoin}
              disabled={activity.isFull}
              gradient
              fullWidth
              icon={<Ionicons name="enter" size={20} color={colors.white} />}
            />
          )}
        </View>
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  header: {
    height: 120,
    justifyContent: 'flex-end',
    padding: spacing.lg,
  },
  headerContent: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
  },
  typeIcon: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: 'rgba(255,255,255,0.2)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  typeBadge: {
    borderColor: colors.white,
    marginBottom: spacing.sm,
  },
  content: {
    padding: spacing.lg,
  },
  title: {
    fontSize: typography.sizes.xxl,
    fontWeight: 'bold',
    color: colors.text,
    marginBottom: spacing.sm,
  },
  statusBadge: {
    alignSelf: 'flex-start',
    marginBottom: spacing.lg,
  },
  creatorCard: {
    marginBottom: spacing.md,
  },
  creatorHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.sm,
  },
  creatorInfo: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  creatorDetails: {
    flex: 1,
    marginLeft: spacing.md,
  },
  creatorName: {
    fontSize: typography.sizes.md,
    fontWeight: '600',
    color: colors.text,
    marginBottom: 2,
  },
  trustScore: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  trustScoreText: {
    fontSize: typography.sizes.xs,
    color: colors.success,
    marginLeft: 4,
  },
  infoCard: {
    marginBottom: spacing.md,
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  infoIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: colors.primary + '10',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: spacing.md,
  },
  infoContent: {
    flex: 1,
  },
  infoLabel: {
    fontSize: typography.sizes.xs,
    color: colors.textSecondary,
    marginBottom: 2,
  },
  infoValue: {
    fontSize: typography.sizes.md,
    fontWeight: '600',
    color: colors.text,
  },
  infoSubvalue: {
    fontSize: typography.sizes.xs,
    color: colors.textSecondary,
    marginTop: 2,
  },
  mapButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: colors.primary + '10',
    justifyContent: 'center',
    alignItems: 'center',
  },
  descriptionCard: {
    marginBottom: spacing.md,
  },
  sectionTitle: {
    fontSize: typography.sizes.md,
    fontWeight: '600',
    color: colors.text,
    marginBottom: spacing.sm,
  },
  description: {
    fontSize: typography.sizes.md,
    color: colors.text,
    lineHeight: 24,
  },
  detailsCard: {
    marginBottom: spacing.md,
  },
  detailItem: {
    marginBottom: spacing.sm,
  },
  detailLabel: {
    fontSize: typography.sizes.sm,
    fontWeight: '600',
    color: colors.text,
    marginBottom: spacing.xs,
  },
  gearList: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.xs,
  },
  gearBadge: {
    marginRight: spacing.xs,
    marginBottom: spacing.xs,
  },
  costCard: {
    marginBottom: spacing.md,
  },
  costRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  costIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: colors.success + '10',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: spacing.md,
  },
  costInfo: {
    flex: 1,
  },
  costLabel: {
    fontSize: typography.sizes.xs,
    color: colors.textSecondary,
    marginBottom: 2,
  },
  costValue: {
    fontSize: typography.sizes.xl,
    fontWeight: 'bold',
    color: colors.success,
  },
  attendeesCard: {
    marginBottom: spacing.xl,
  },
  attendeesHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  attendeesTitle: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  actions: {
    marginBottom: spacing.xxl,
  },
});