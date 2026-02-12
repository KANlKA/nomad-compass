import { View, Text, StyleSheet, Modal, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors, spacing, typography } from '@/src/theme';
import Button from '../common/Button';

interface SafetyPromptProps {
  visible: boolean;
  onClose: () => void;
  userName?: string;
}

export default function SafetyPrompt({ visible, onClose, userName }: SafetyPromptProps) {
  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onClose}
    >
      <View style={styles.overlay}>
        <View style={styles.container}>
          <View style={styles.header}>
            <View style={styles.iconContainer}>
              <Ionicons name="shield" size={40} color={colors.primary} />
            </View>
            <TouchableOpacity style={styles.closeButton} onPress={onClose}>
              <Ionicons name="close" size={24} color={colors.textSecondary} />
            </TouchableOpacity>
          </View>

          <Text style={styles.title}>Stay Safe</Text>
          <Text style={styles.subtitle}>
            {userName ? `You're chatting with ${userName}` : 'Keep these tips in mind'}
          </Text>

          <View style={styles.tipsList}>
            <View style={styles.tipItem}>
              <Ionicons name="location-outline" size={24} color={colors.primary} />
              <Text style={styles.tipText}>
                Meet in public places like coffee shops or campgrounds
              </Text>
            </View>
            <View style={styles.tipItem}>
              <Ionicons name="people-outline" size={24} color={colors.primary} />
              <Text style={styles.tipText}>
                Tell a friend where you're going
              </Text>
            </View>
            <View style={styles.tipItem}>
              <Ionicons name="cash-outline" size={24} color={colors.primary} />
              <Text style={styles.tipText}>
                Never send money or financial information
              </Text>
            </View>
            <View style={styles.tipItem}>
              <Ionicons name="flag-outline" size={24} color={colors.primary} />
              <Text style={styles.tipText}>
                Report suspicious behavior immediately
              </Text>
            </View>
          </View>

          <Button title="Got it" onPress={onClose} style={styles.button} />
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: spacing.xl,
  },
  container: {
    backgroundColor: colors.white,
    borderRadius: 16,
    padding: spacing.xl,
    width: '100%',
    maxWidth: 400,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: spacing.md,
  },
  iconContainer: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: colors.primary + '10',
    justifyContent: 'center',
    alignItems: 'center',
  },
  closeButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
  },
  title: {
    fontSize: typography.sizes.xl,
    fontWeight: 'bold',
    color: colors.text,
    marginBottom: spacing.xs,
  },
  subtitle: {
    fontSize: typography.sizes.md,
    color: colors.textSecondary,
    marginBottom: spacing.xl,
  },
  tipsList: {
    gap: spacing.lg,
    marginBottom: spacing.xl,
  },
  tipItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  tipText: {
    flex: 1,
    fontSize: typography.sizes.md,
    color: colors.text,
  },
  button: {
    width: '100%',
  },
});