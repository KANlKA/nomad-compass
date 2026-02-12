import React from 'react';
import {
  View,
  Image,
  Text,
  StyleSheet,
  TouchableOpacity,
  ViewStyle,
  ImageStyle,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors, spacing, typography } from '@/src/theme';

interface AvatarProps {
  source?: string | null;
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl';
  name?: string;
  verified?: boolean;
  online?: boolean;
  onPress?: () => void;
  style?: ViewStyle;
  imageStyle?: ImageStyle;
}

export const Avatar: React.FC<AvatarProps> = ({
  source,
  size = 'md',
  name,
  verified = false,
  online = false,
  onPress,
  style,
  imageStyle,
}) => {
  const getSize = () => {
    switch (size) {
      case 'xs':
        return 24;
      case 'sm':
        return 32;
      case 'lg':
        return 56;
      case 'xl':
        return 80;
      default:
        return 40;
    }
  };

  const getFontSize = () => {
    switch (size) {
      case 'xs':
        return typography.sizes.xs;
      case 'sm':
        return typography.sizes.sm;
      case 'lg':
        return typography.sizes.xl;
      case 'xl':
        return typography.sizes.xxl;
      default:
        return typography.sizes.lg;
    }
  };

  const getInitials = () => {
    if (!name) return '?';
    
    const parts = name.split(' ');
    if (parts.length === 1) {
      return parts[0].charAt(0).toUpperCase();
    }
    return `${parts[0].charAt(0)}${parts[parts.length - 1].charAt(0)}`.toUpperCase();
  };

  const avatarSize = getSize();
  const fontSize = getFontSize();

  const Container = onPress ? TouchableOpacity : View;

  return (
    <Container
      style={[
        styles.container,
        {
          width: avatarSize,
          height: avatarSize,
          borderRadius: avatarSize / 2,
        },
        style,
      ]}
      onPress={onPress}
      activeOpacity={0.8}
    >
      {source ? (
        <Image
          source={{ uri: source }}
          style={[
            styles.image,
            {
              width: avatarSize,
              height: avatarSize,
              borderRadius: avatarSize / 2,
            },
            imageStyle,
          ]}
        />
      ) : (
        <View
          style={[
            styles.placeholder,
            {
              width: avatarSize,
              height: avatarSize,
              borderRadius: avatarSize / 2,
            },
          ]}
        >
          <Text style={[styles.initials, { fontSize }]}>{getInitials()}</Text>
        </View>
      )}

      {online && (
        <View
          style={[
            styles.onlineIndicator,
            {
              width: avatarSize * 0.25,
              height: avatarSize * 0.25,
              borderRadius: (avatarSize * 0.25) / 2,
              right: avatarSize * 0.05,
              bottom: avatarSize * 0.05,
            },
          ]}
        />
      )}

      {verified && (
        <View
          style={[
            styles.verifiedBadge,
            {
              width: avatarSize * 0.35,
              height: avatarSize * 0.35,
              borderRadius: (avatarSize * 0.35) / 2,
              right: -avatarSize * 0.05,
              bottom: -avatarSize * 0.05,
            },
          ]}
        >
          <Ionicons
            name="checkmark-circle"
            size={avatarSize * 0.3}
            color={colors.success}
          />
        </View>
      )}
    </Container>
  );
};

const styles = StyleSheet.create({
  container: {
    position: 'relative',
    overflow: 'visible',
  },
  image: {
    resizeMode: 'cover',
  },
  placeholder: {
    backgroundColor: colors.primary + '20',
    justifyContent: 'center',
    alignItems: 'center',
  },
  initials: {
    color: colors.primary,
    fontWeight: 'bold',
  },
  onlineIndicator: {
    position: 'absolute',
    backgroundColor: colors.success,
    borderWidth: 2,
    borderColor: colors.white,
  },
  verifiedBadge: {
    position: 'absolute',
    justifyContent: 'center',
    alignItems: 'center',
  },
});