import React from 'react';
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
import { Badge } from '../common/Badge';
import { Divider } from '../common/Divider';

interface AttendeeListProps {
  attendees: Array<{
    userId: string;
    displayName: string;
    avatarUrl?: string;
    status: string;
    checkedIn: boolean;
  }>;
  isCreator?: boolean;
  onCheckIn?: (userId: string) => void;
  onMessage?: (userId: string) => void;
}

export const AttendeeList: React.FC<AttendeeListProps> = ({
  attendees,
  isCreator = false,
  onCheckIn,
  onMessage,
}) => {
  const goingAttendees = attendees.filter((a) => a.status === 'going');
  const maybeAttendees = attendees.filter((a) => a.status === 'maybe');

  const renderAttendee = ({ item }: { item: AttendeeListProps['attendees'][0] }) => (
    <View style={styles.attendeeItem}>
      <View style={styles.attendeeInfo}>
        <Avatar
          source={item.avatarUrl}
          name={item.displayName}
          size="sm"
        />
        <View style={styles.attendeeDetails}>
          <Text style={styles.attendeeName}>{item.displayName}</Text>
          {item.checkedIn ? (
            <Badge
              label="Checked in"
              variant="success"
              size="sm"
              icon="checkmark-circle"
            />
          ) : (
            <Text style={styles.attendeeStatus}>Joined</Text>
          )}
        </View>
      </View>

      <View style={styles.attendeeActions}>
        {isCreator && !item.checkedIn && (
          <TouchableOpacity
            style={styles.checkInButton}
            onPress={() => onCheckIn?.(item.userId)}
          >
            <Ionicons name="checkbox-outline" size={20} color={colors.primary} />
          </TouchableOpacity>
        )}
        <TouchableOpacity
          style={styles.messageButton}
          onPress={() => onMessage?.(item.userId)}
        >
          <Ionicons name="chatbubble-outline" size={20} color={colors.textSecondary} />
        </TouchableOpacity>
      </View>
    </View>
  );

  return (
    <View style={styles.container}>
      {/* Going */}
      {goingAttendees.length > 0 && (
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Going</Text>
            <Badge
              label={goingAttendees.length.toString()}
              variant="primary"
              size="sm"
            />
          </View>
          <FlatList
            data={goingAttendees}
            renderItem={renderAttendee}
            keyExtractor={(item) => item.userId}
            scrollEnabled={false}
            ItemSeparatorComponent={() => <Divider />}
          />
        </View>
      )}

      {/* Maybe */}
      {maybeAttendees.length > 0 && (
        <View style={[styles.section, goingAttendees.length > 0 && styles.sectionWithGap]}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Maybe</Text>
            <Badge
              label={maybeAttendees.length.toString()}
              variant="warning"
              size="sm"
            />
          </View>
          <FlatList
            data={maybeAttendees}
            renderItem={renderAttendee}
            keyExtractor={(item) => item.userId}
            scrollEnabled={false}
            ItemSeparatorComponent={() => <Divider />}
          />
        </View>
      )}

      {/* Empty state */}
      {attendees.length === 0 && (
        <View style={styles.emptyContainer}>
          <Ionicons name="people-outline" size={48} color={colors.textSecondary} />
          <Text style={styles.emptyText}>No attendees yet</Text>
          <Text style={styles.emptySubtext}>Be the first to join!</Text>
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginTop: spacing.md,
  },
  section: {
    marginBottom: spacing.md,
  },
  sectionWithGap: {
    marginTop: spacing.lg,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.sm,
  },
  sectionTitle: {
    fontSize: typography.sizes.md,
    fontWeight: '600',
    color: colors.text,
  },
  attendeeItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: spacing.sm,
  },
  attendeeInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  attendeeDetails: {
    marginLeft: spacing.sm,
  },
  attendeeName: {
    fontSize: typography.sizes.sm,
    fontWeight: '600',
    color: colors.text,
    marginBottom: 2,
  },
  attendeeStatus: {
    fontSize: typography.sizes.xs,
    color: colors.textSecondary,
  },
  attendeeActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  checkInButton: {
    padding: spacing.xs,
  },
  messageButton: {
    padding: spacing.xs,
  },
  emptyContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: spacing.xl,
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