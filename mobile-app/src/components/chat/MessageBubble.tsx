import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Image,
  TouchableOpacity,
  Linking,
  Modal,
  Dimensions,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors, spacing, typography } from '@/src/theme';
import { Avatar } from '../common/Avatar';
import { Badge } from '../common/Badge';

const { width } = Dimensions.get('window');

interface MessageBubbleProps {
  message: {
    id: string;
    senderId: string;
    text?: string;
    type: 'text' | 'image' | 'location' | 'activity_invite' | 'proposal';
    imageUrl?: string;
    location?: {
      latitude: number;
      longitude: number;
      name: string;
    };
    metadata?: any;
    isRead: boolean;
    isDeleted: boolean;
    createdAt: string;
    sender?: {
      displayName: string;
      avatarUrl?: string;
    };
  };
  isOwnMessage: boolean;
  onImagePress?: (url: string) => void;
  onLocationPress?: (latitude: number, longitude: number) => void;
  onActivityPress?: (activityId: string) => void;
  onProposalPress?: (proposalId: string) => void;
}

const MessageBubble: React.FC<MessageBubbleProps> = ({
  message,
  isOwnMessage,
  onImagePress,
  onLocationPress,
  onActivityPress,
  onProposalPress,
}) => {
  const [imageModalVisible, setImageModalVisible] = useState(false);
  const [isExpanded, setIsExpanded] = useState(false);

  const formatTime = (timestamp: string) => {
    const date = new Date(timestamp);
    return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  const renderTextMessage = () => (
    <TouchableOpacity
      activeOpacity={0.8}
      onLongPress={() => setIsExpanded(!isExpanded)}
    >
      <Text style={styles.messageText}>
        {message.isDeleted ? (
          <Text style={styles.deletedText}>This message was deleted</Text>
        ) : (
          message.text
        )}
      </Text>
      {message.text && message.text.length > 200 && (
        <TouchableOpacity onPress={() => setIsExpanded(!isExpanded)}>
          <Text style={styles.readMoreText}>
            {isExpanded ? 'Show less' : 'Read more'}
          </Text>
        </TouchableOpacity>
      )}
    </TouchableOpacity>
  );

  const renderImageMessage = () => (
    <View>
      <TouchableOpacity
        style={styles.imageContainer}
        onPress={() => setImageModalVisible(true)}
      >
        <Image
          source={{ uri: message.imageUrl }}
          style={styles.messageImage}
          resizeMode="cover"
        />
      </TouchableOpacity>

      {message.text && (
        <Text style={styles.imageCaption}>{message.text}</Text>
      )}

      <Modal
        visible={imageModalVisible}
        transparent={true}
        animationType="fade"
        onRequestClose={() => setImageModalVisible(false)}
      >
        <View style={styles.modalContainer}>
          <TouchableOpacity
            style={styles.modalCloseButton}
            onPress={() => setImageModalVisible(false)}
          >
            <Ionicons name="close" size={32} color={colors.white} />
          </TouchableOpacity>
          <Image
            source={{ uri: message.imageUrl }}
            style={styles.modalImage}
            resizeMode="contain"
          />
        </View>
      </Modal>
    </View>
  );

  const renderLocationMessage = () => (
    <TouchableOpacity
      style={styles.locationContainer}
      onPress={() => onLocationPress?.(
        message.location!.latitude,
        message.location!.longitude
      )}
    >
      <View style={styles.locationHeader}>
        <Ionicons name="location" size={20} color={colors.primary} />
        <Text style={styles.locationTitle}>Location</Text>
      </View>
      <Text style={styles.locationName}>{message.location?.name}</Text>
      <View style={styles.locationMapPlaceholder}>
        <Ionicons name="map" size={32} color={colors.textSecondary} />
        <Text style={styles.mapText}>View on map</Text>
      </View>
    </TouchableOpacity>
  );

  const renderActivityInviteMessage = () => {
    const activity = message.metadata?.activity;
    
    return (
      <TouchableOpacity
        style={styles.activityContainer}
        onPress={() => onActivityPress?.(message.metadata?.activityId)}
      >
        <View style={styles.activityHeader}>
          <View style={styles.activityIcon}>
            <Ionicons name="calendar" size={24} color={colors.white} />
          </View>
          <View style={styles.activityInfo}>
            <Text style={styles.activityTitle}>Activity Invite</Text>
            <Text style={styles.activityName}>{activity?.title}</Text>
          </View>
        </View>
        
        <View style={styles.activityDetails}>
          <View style={styles.activityDetail}>
            <Ionicons name="time" size={14} color={colors.textSecondary} />
            <Text style={styles.activityDetailText}>
              {new Date(activity?.startTime).toLocaleDateString()} at{' '}
              {new Date(activity?.startTime).toLocaleTimeString([], { 
                hour: '2-digit', 
                minute: '2-digit' 
              })}
            </Text>
          </View>
          <View style={styles.activityDetail}>
            <Ionicons name="location" size={14} color={colors.textSecondary} />
            <Text style={styles.activityDetailText}>
              {activity?.locationName}
            </Text>
          </View>
          <View style={styles.activityDetail}>
            <Ionicons name="people" size={14} color={colors.textSecondary} />
            <Text style={styles.activityDetailText}>
              {activity?.currentAttendees}/{activity?.maxAttendees} attending
            </Text>
          </View>
        </View>

        <View style={styles.activityActions}>
          <Badge
            label="View Activity"
            variant="primary"
            size="sm"
            icon="eye"
          />
        </View>
      </TouchableOpacity>
    );
  };

  const renderProposalMessage = () => {
    const proposal = message.metadata?.proposal;
    
    return (
      <TouchableOpacity
        style={styles.proposalContainer}
        onPress={() => onProposalPress?.(message.metadata?.proposalId)}
      >
        <View style={styles.proposalHeader}>
          <View style={styles.proposalIcon}>
            <Ionicons name="construct" size={24} color={colors.white} />
          </View>
          <View style={styles.proposalInfo}>
            <Text style={styles.proposalTitle}>Service Proposal</Text>
            <Text style={styles.proposalJob}>{proposal?.jobTitle}</Text>
          </View>
        </View>

        <View style={styles.proposalPrice}>
          <Text style={styles.proposalPriceLabel}>Proposed Price</Text>
          <Text style={styles.proposalPriceValue}>
            ${proposal?.proposedPrice}
          </Text>
        </View>

        {proposal?.estimatedHours && (
          <View style={styles.proposalDetail}>
            <Ionicons name="time" size={14} color={colors.textSecondary} />
            <Text style={styles.proposalDetailText}>
              Estimated {proposal.estimatedHours} hours
            </Text>
          </View>
        )}

        {proposal?.startDate && (
          <View style={styles.proposalDetail}>
            <Ionicons name="calendar" size={14} color={colors.textSecondary} />
            <Text style={styles.proposalDetailText}>
              Start date: {new Date(proposal.startDate).toLocaleDateString()}
            </Text>
          </View>
        )}

        {message.text && (
          <Text style={styles.proposalMessage} numberOfLines={2}>
            "{message.text}"
          </Text>
        )}

        <View style={styles.proposalStatus}>
          <Badge
            label={proposal?.status || 'Pending'}
            variant={
              proposal?.status === 'accepted' ? 'success' :
              proposal?.status === 'declined' ? 'danger' :
              'warning'
            }
            size="sm"
          />
        </View>
      </TouchableOpacity>
    );
  };

  const renderMessageContent = () => {
    if (message.isDeleted) {
      return (
        <Text style={styles.deletedText}>
          <Ionicons name="trash" size={12} color={colors.textSecondary} />{' '}
          This message was deleted
        </Text>
      );
    }

    switch (message.type) {
      case 'image':
        return renderImageMessage();
      case 'location':
        return renderLocationMessage();
      case 'activity_invite':
        return renderActivityInviteMessage();
      case 'proposal':
        return renderProposalMessage();
      default:
        return renderTextMessage();
    }
  };

  return (
    <View
      style={[
        styles.container,
        isOwnMessage ? styles.ownContainer : styles.otherContainer,
      ]}
    >
      {!isOwnMessage && (
        <View style={styles.avatarContainer}>
          <Avatar
            source={message.sender?.avatarUrl}
            name={message.sender?.displayName || 'User'}
            size="xs"
          />
        </View>
      )}

      <View
        style={[
          styles.bubble,
          isOwnMessage ? styles.ownBubble : styles.otherBubble,
          message.type !== 'text' && styles.mediaBubble,
        ]}
      >
        {renderMessageContent()}
        
        <View style={styles.metadata}>
          <Text style={styles.timeText}>{formatTime(message.createdAt)}</Text>
          {isOwnMessage && (
            <Ionicons
              name={message.isRead ? 'checkmark-done' : 'checkmark'}
              size={14}
              color={message.isRead ? colors.success : colors.textSecondary}
              style={styles.statusIcon}
            />
          )}
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    marginVertical: spacing.xs,
    paddingHorizontal: spacing.md,
  },
  ownContainer: {
    justifyContent: 'flex-end',
  },
  otherContainer: {
    justifyContent: 'flex-start',
  },
  avatarContainer: {
    marginRight: spacing.xs,
    alignSelf: 'flex-end',
    marginBottom: spacing.sm,
  },
  bubble: {
    maxWidth: '75%',
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: 20,
  },
  ownBubble: {
    backgroundColor: colors.primary,
    borderBottomRightRadius: 4,
  },
  otherBubble: {
    backgroundColor: colors.white,
    borderBottomLeftRadius: 4,
  },
  mediaBubble: {
    paddingHorizontal: 0,
    paddingVertical: 0,
    overflow: 'hidden',
  },
  messageText: {
    fontSize: typography.sizes.md,
    color: colors.text,
    lineHeight: 22,
  },
  deletedText: {
    fontSize: typography.sizes.sm,
    color: colors.textSecondary,
    fontStyle: 'italic',
  },
  readMoreText: {
    fontSize: typography.sizes.xs,
    color: colors.primary,
    marginTop: spacing.xs,
    fontWeight: '600',
  },
  metadata: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-end',
    marginTop: spacing.xs,
  },
  timeText: {
    fontSize: typography.sizes.xs,
    color: colors.textSecondary,
  },
  statusIcon: {
    marginLeft: 4,
  },
  imageContainer: {
    width: 200,
    height: 200,
    overflow: 'hidden',
  },
  messageImage: {
    width: '100%',
    height: '100%',
  },
  imageCaption: {
    fontSize: typography.sizes.sm,
    color: colors.text,
    padding: spacing.sm,
  },
  modalContainer: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.9)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalCloseButton: {
    position: 'absolute',
    top: 50,
    right: 20,
    zIndex: 10,
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalImage: {
    width: width,
    height: width,
  },
  locationContainer: {
    width: 240,
    padding: spacing.md,
  },
  locationHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: spacing.sm,
  },
  locationTitle: {
    fontSize: typography.sizes.md,
    fontWeight: '600',
    color: colors.primary,
    marginLeft: spacing.xs,
  },
  locationName: {
    fontSize: typography.sizes.sm,
    color: colors.text,
    marginBottom: spacing.md,
  },
  locationMapPlaceholder: {
    height: 120,
    backgroundColor: colors.background,
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
  },
  mapText: {
    fontSize: typography.sizes.sm,
    color: colors.primary,
    marginTop: spacing.xs,
    fontWeight: '600',
  },
  activityContainer: {
    width: 280,
    padding: spacing.md,
  },
  activityHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: spacing.md,
  },
  activityIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: colors.primary,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: spacing.sm,
  },
  activityInfo: {
    flex: 1,
  },
  activityTitle: {
    fontSize: typography.sizes.xs,
    color: colors.textSecondary,
    marginBottom: 2,
  },
  activityName: {
    fontSize: typography.sizes.md,
    fontWeight: '600',
    color: colors.text,
  },
  activityDetails: {
    marginBottom: spacing.md,
  },
  activityDetail: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: spacing.xs,
  },
  activityDetailText: {
    fontSize: typography.sizes.sm,
    color: colors.text,
    marginLeft: spacing.xs,
    flex: 1,
  },
  activityActions: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
  },
  proposalContainer: {
    width: 280,
    padding: spacing.md,
  },
  proposalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: spacing.md,
  },
  proposalIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: colors.secondary,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: spacing.sm,
  },
  proposalInfo: {
    flex: 1,
  },
  proposalTitle: {
    fontSize: typography.sizes.xs,
    color: colors.textSecondary,
    marginBottom: 2,
  },
  proposalJob: {
    fontSize: typography.sizes.md,
    fontWeight: '600',
    color: colors.text,
  },
  proposalPrice: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.sm,
  },
  proposalPriceLabel: {
    fontSize: typography.sizes.sm,
    color: colors.textSecondary,
  },
  proposalPriceValue: {
    fontSize: typography.sizes.lg,
    fontWeight: 'bold',
    color: colors.secondary,
  },
  proposalDetail: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: spacing.xs,
  },
  proposalDetailText: {
    fontSize: typography.sizes.sm,
    color: colors.text,
    marginLeft: spacing.xs,
  },
  proposalMessage: {
    fontSize: typography.sizes.sm,
    color: colors.textSecondary,
    fontStyle: 'italic',
    marginTop: spacing.sm,
    marginBottom: spacing.sm,
  },
  proposalStatus: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
  },
});

export { MessageBubble };
export default MessageBubble;