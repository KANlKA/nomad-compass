import React from 'react';
import {
  View,
  ActivityIndicator,
  Text,
  StyleSheet,
  Modal,
  ViewStyle,
} from 'react-native';
import { colors, spacing, typography } from '@/src/theme';

interface LoadingProps {
  visible?: boolean;
  size?: 'small' | 'large';
  color?: string;
  text?: string;
  fullscreen?: boolean;
  transparent?: boolean;
  style?: ViewStyle;
}

const Loading: React.FC<LoadingProps> = ({
  visible = true,
  size = 'large',
  color = colors.primary,
  text,
  fullscreen = false,
  transparent = false,
  style,
}) => {
  if (!visible) return null;

  const LoadingContent = () => (
    <View
      style={[
        styles.container,
        fullscreen && styles.fullscreen,
        transparent && styles.transparent,
        style,
      ]}
    >
      <ActivityIndicator size={size} color={color} />
      {text && <Text style={styles.text}>{text}</Text>}
    </View>
  );

  if (fullscreen) {
    return (
      <Modal
        visible={visible}
        transparent={true}
        animationType="fade"
        statusBarTranslucent
      >
        <LoadingContent />
      </Modal>
    );
  }

  return <LoadingContent />;
};

const styles = StyleSheet.create({
  container: {
    padding: spacing.lg,
    justifyContent: 'center',
    alignItems: 'center',
  },
  fullscreen: {
    flex: 1,
    backgroundColor: 'rgba(255, 255, 255, 0.95)',
  },
  transparent: {
    backgroundColor: 'transparent',
  },
  text: {
    marginTop: spacing.md,
    fontSize: typography.sizes.md,
    color: colors.textSecondary,
    textAlign: 'center',
  },
});

export { Loading };
export default Loading;