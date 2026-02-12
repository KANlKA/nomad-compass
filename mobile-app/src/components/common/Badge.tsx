import React from 'react';
import { View, Text, StyleSheet, ViewStyle, TextStyle } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors, spacing, typography } from '@/src/theme';

interface BadgeProps {
  label: string;
  variant?: 'primary' | 'secondary' | 'success' | 'warning' | 'danger' | 'info' | 'outline';
  size?: 'sm' | 'md' | 'lg';
  icon?: keyof typeof Ionicons.glyphMap;
  iconPosition?: 'left' | 'right';
  removable?: boolean;
  onRemove?: () => void;
  style?: ViewStyle;
  textStyle?: TextStyle;
}

export const Badge: React.FC<BadgeProps> = ({
  label,
  variant = 'primary',
  size = 'md',
  icon,
  iconPosition = 'left',
  removable = false,
  onRemove,
  style,
  textStyle,
}) => {
  const getBackgroundColor = () => {
    switch (variant) {
      case 'primary':
        return colors.primary + '15';
      case 'secondary':
        return colors.secondary + '15';
      case 'success':
        return colors.success + '15';
      case 'warning':
        return colors.warning + '15';
      case 'danger':
        return colors.danger + '15';
      case 'info':
        return colors.info + '15';
      case 'outline':
        return 'transparent';
      default:
        return colors.primary + '15';
    }
  };

  const getTextColor = () => {
    switch (variant) {
      case 'primary':
        return colors.primary;
      case 'secondary':
        return colors.secondary;
      case 'success':
        return colors.success;
      case 'warning':
        return colors.warning;
      case 'danger':
        return colors.danger;
      case 'info':
        return colors.info;
      case 'outline':
        return colors.primary;
      default:
        return colors.primary;
    }
  };

  const getBorderColor = () => {
    switch (variant) {
      case 'outline':
        return colors.primary;
      default:
        return 'transparent';
    }
  };

  const getPadding = () => {
    switch (size) {
      case 'sm':
        return { paddingVertical: spacing.xs / 2, paddingHorizontal: spacing.sm };
      case 'lg':
        return { paddingVertical: spacing.sm, paddingHorizontal: spacing.md };
      default:
        return { paddingVertical: spacing.xs, paddingHorizontal: spacing.sm };
    }
  };

  const getFontSize = () => {
    switch (size) {
      case 'sm':
        return typography.sizes.xs;
      case 'lg':
        return typography.sizes.md;
      default:
        return typography.sizes.sm;
    }
  };

  const getIconSize = () => {
    switch (size) {
      case 'sm':
        return 12;
      case 'lg':
        return 18;
      default:
        return 14;
    }
  };

  return (
    <View
      style={[
        styles.badge,
        getPadding(),
        {
          backgroundColor: getBackgroundColor(),
          borderColor: getBorderColor(),
          borderWidth: variant === 'outline' ? 1 : 0,
        },
        style,
      ]}
    >
      {icon && iconPosition === 'left' && (
        <Ionicons
          name={icon}
          size={getIconSize()}
          color={getTextColor()}
          style={styles.leftIcon}
        />
      )}

      <Text
        style={[
          styles.label,
          {
            color: getTextColor(),
            fontSize: getFontSize(),
          },
          textStyle,
        ]}
      >
        {label}
      </Text>

      {icon && iconPosition === 'right' && (
        <Ionicons
          name={icon}
          size={getIconSize()}
          color={getTextColor()}
          style={styles.rightIcon}
        />
      )}

      {removable && (
        <Ionicons
          name="close-circle"
          size={getIconSize() + 2}
          color={getTextColor()}
          style={styles.removeIcon}
          onPress={onRemove}
        />
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    borderRadius: 16,
  },
  label: {
    fontWeight: '600',
  },
  leftIcon: {
    marginRight: spacing.xs,
  },
  rightIcon: {
    marginLeft: spacing.xs,
  },
  removeIcon: {
    marginLeft: spacing.xs,
  },
});