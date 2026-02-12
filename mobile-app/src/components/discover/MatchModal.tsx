import React, { useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Modal,
  Animated,
  TouchableOpacity,
  Dimensions,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { colors, spacing, typography } from '@/src/theme';
import { Avatar } from '../common/Avatar';
import { Button } from '../common/Button';

const { width } = Dimensions.get('window');

interface MatchModalProps {
  visible: boolean;
  user: {
    id: string;
    displayName: string;
    avatarUrl?: string;
    vanVerified: boolean;
  };
  onClose: () => void;
  onMessage: () => void;
  onKeepBrowsing: () => void;
}

const MatchModal: React.FC<MatchModalProps> = ({
  visible,
  user,
  onClose,
  onMessage,
  onKeepBrowsing,
}) => {
  const scaleAnim = useRef(new Animated.Value(0)).current;
  const rotateAnim = useRef(new Animated.Value(0)).current;
  const heartAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (visible) {
      // Entrance animation sequence
      Animated.sequence([
        Animated.timing(scaleAnim, {
          toValue: 1.2,
          duration: 300,
          useNativeDriver: true,
        }),
        Animated.spring(scaleAnim, {
          toValue: 1,
          friction: 4,
          useNativeDriver: true,
        }),
      ]).start();

      // Rotation animation
      Animated.timing(rotateAnim, {
        toValue: 1,
        duration: 500,
        useNativeDriver: true,
      }).start();

      // Heartbeat animation
      Animated.loop(
        Animated.sequence([
          Animated.timing(heartAnim, {
            toValue: 1,
            duration: 500,
            useNativeDriver: true,
          }),
          Animated.timing(heartAnim, {
            toValue: 0,
            duration: 500,
            useNativeDriver: true,
          }),
        ])
      ).start();
    } else {
      // Reset animations
      scaleAnim.setValue(0);
      rotateAnim.setValue(0);
      heartAnim.setValue(0);
    }
  }, [visible]);

  const rotate = rotateAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ['0deg', '360deg'],
  });

  const heartScale = heartAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [1, 1.2],
  });

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onClose}
    >
      <View style={styles.overlay}>
        <LinearGradient
          colors={[colors.primary + '95', colors.secondary + '95']}
          style={styles.gradient}
        >
          <View style={styles.content}>
            {/* Confetti Effect */}
            <View style={styles.confettiContainer}>
              {[...Array(20)].map((_, i) => (
                <Animated.View
                  key={i}
                  style={[
                    styles.confetti,
                    {
                      left: Math.random() * width,
                      top: -20,
                      backgroundColor: [
                        colors.success,
                        colors.warning,
                        colors.danger,
                        colors.info,
                        colors.secondary,
                      ][Math.floor(Math.random() * 5)],
                      transform: [
                        { rotate: `${Math.random() * 360}deg` },
                        { scale: Math.random() * 0.5 + 0.5 },
                      ],
                    },
                  ]}
                />
              ))}
            </View>

            {/* Close Button */}
            <TouchableOpacity style={styles.closeButton} onPress={onClose}>
              <Ionicons name="close" size={28} color={colors.white} />
            </TouchableOpacity>

            {/* Match Animation */}
            <Animated.View
              style={[
                styles.matchAnimation,
                { transform: [{ scale: scaleAnim }] },
              ]}
            >
              <Animated.View
                style={[
                  styles.heartContainer,
                  { transform: [{ rotate }, { scale: heartScale }] },
                ]}
              >
                <Ionicons name="heart" size={80} color={colors.white} />
              </Animated.View>
            </Animated.View>

            {/* Match Text */}
            <Text style={styles.matchTitle}>It's a Match!</Text>
            <Text style={styles.matchSubtitle}>
              You and {user.displayName} liked each other
            </Text>

            {/* Avatars */}
            <View style={styles.avatars}>
              <View style={styles.avatarWrapper}>
                <Avatar
                  source={user.avatarUrl}
                  name={user.displayName}
                  size="xl"
                  verified={user.vanVerified}
                />
                <View style={styles.likeBadge}>
                  <Ionicons name="heart" size={16} color={colors.white} />
                </View>
              </View>
              <View style={styles.avatarWrapper}>
                <Avatar
                  source="https://i.pravatar.cc/150?img=3"
                  name="You"
                  size="xl"
                />
                <View style={styles.likeBadge}>
                  <Ionicons name="heart" size={16} color={colors.white} />
                </View>
              </View>
            </View>

            {/* Actions */}
            <View style={styles.actions}>
              <Button
                title="Send Message"
                onPress={onMessage}
                gradient
                size="lg"
                fullWidth
                icon={<Ionicons name="chatbubble" size={20} color={colors.white} />}
                style={styles.messageButton}
              />
              <TouchableOpacity
                style={styles.keepBrowsingButton}
                onPress={onKeepBrowsing}
              >
                <Text style={styles.keepBrowsingText}>Keep Browsing</Text>
              </TouchableOpacity>
            </View>
          </View>
        </LinearGradient>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
  },
  gradient: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  content: {
    width: width * 0.9,
    maxWidth: 400,
    alignItems: 'center',
    padding: spacing.xl,
  },
  confettiContainer: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    pointerEvents: 'none',
  },
  confetti: {
    position: 'absolute',
    width: 8,
    height: 8,
    borderRadius: 2,
  },
  closeButton: {
    position: 'absolute',
    top: spacing.xl,
    right: spacing.xl,
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: 'rgba(255,255,255,0.2)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  matchAnimation: {
    marginBottom: spacing.lg,
  },
  heartContainer: {
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: 'rgba(255,255,255,0.2)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  matchTitle: {
    fontSize: typography.sizes.xxxl,
    fontWeight: 'bold',
    color: colors.white,
    marginBottom: spacing.sm,
  },
  matchSubtitle: {
    fontSize: typography.sizes.lg,
    color: colors.white,
    textAlign: 'center',
    marginBottom: spacing.xl,
    opacity: 0.9,
  },
  avatars: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: spacing.xl,
    marginBottom: spacing.xl,
  },
  avatarWrapper: {
    position: 'relative',
  },
  likeBadge: {
    position: 'absolute',
    bottom: 0,
    right: 0,
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: colors.heart,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: colors.white,
  },
  actions: {
    width: '100%',
    gap: spacing.md,
  },
  messageButton: {
    marginBottom: spacing.sm,
  },
  keepBrowsingButton: {
    padding: spacing.md,
  },
  keepBrowsingText: {
    color: colors.white,
    fontSize: typography.sizes.md,
    fontWeight: '600',
    textAlign: 'center',
    opacity: 0.9,
  },
});

export { MatchModal };
export default MatchModal;