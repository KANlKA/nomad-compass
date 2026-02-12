import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Keyboard,
  Platform,
  ActivityIndicator,
  Modal,
  FlatList,
  Dimensions,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import * as Location from 'expo-location';
import { colors, spacing, typography } from '@/src/theme';
import { Avatar } from '../common/Avatar';

const { width } = Dimensions.get('window');

interface ChatInputProps {
  onSendMessage: (text: string, type?: string, metadata?: any) => Promise<void>;
  onSendImage: (uri: string) => Promise<void>;
  onSendLocation: (location: Location.LocationObject) => Promise<void>;
  onTyping: (isTyping: boolean) => void;
  disabled?: boolean;
  placeholder?: string;
  otherUser?: {
    displayName: string;
    avatarUrl?: string;
  };
}

export const ChatInput: React.FC<ChatInputProps> = ({
  onSendMessage,
  onSendImage,
  onSendLocation,
  onTyping,
  disabled = false,
  placeholder = 'Type a message...',
  otherUser,
}) => {
  const [message, setMessage] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [showAttachments, setShowAttachments] = useState(false);
  const [sendingImage, setSendingImage] = useState(false);
  const [gettingLocation, setGettingLocation] = useState(false);
  const inputRef = useRef<TextInput>(null);

  useEffect(() => {
    const typingTimeout = setTimeout(() => {
      if (isTyping) {
        setIsTyping(false);
        onTyping(false);
      }
    }, 1000);

    return () => clearTimeout(typingTimeout);
  }, [message, isTyping, onTyping]);

  const handleTextChange = (text: string) => {
    setMessage(text);
    
    if (text.length > 0 && !isTyping) {
      setIsTyping(true);
      onTyping(true);
    } else if (text.length === 0 && isTyping) {
      setIsTyping(false);
      onTyping(false);
    }
  };

  const handleSend = async () => {
    if (message.trim().length === 0) return;

    const text = message.trim();
    setMessage('');
    setIsTyping(false);
    onTyping(false);
    
    try {
      await onSendMessage(text);
    } catch (error) {
      console.error('Failed to send message:', error);
      // Optionally show error toast
    }
  };

  const handlePickImage = async () => {
    try {
      const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
      
      if (status !== 'granted') {
        alert('Sorry, we need camera roll permissions to send images!');
        return;
      }

      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: true,
        quality: 0.8,
      });

      if (!result.canceled && result.assets[0]) {
        setSendingImage(true);
        setShowAttachments(false);
        await onSendImage(result.assets[0].uri);
      }
    } catch (error) {
      console.error('Error picking image:', error);
    } finally {
      setSendingImage(false);
    }
  };

  const handleTakePhoto = async () => {
    try {
      const { status } = await ImagePicker.requestCameraPermissionsAsync();
      
      if (status !== 'granted') {
        alert('Sorry, we need camera permissions to take photos!');
        return;
      }

      const result = await ImagePicker.launchCameraAsync({
        allowsEditing: true,
        quality: 0.8,
      });

      if (!result.canceled && result.assets[0]) {
        setSendingImage(true);
        setShowAttachments(false);
        await onSendImage(result.assets[0].uri);
      }
    } catch (error) {
      console.error('Error taking photo:', error);
    } finally {
      setSendingImage(false);
    }
  };

  const handleShareLocation = async () => {
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      
      if (status !== 'granted') {
        alert('Sorry, we need location permissions to share your location!');
        return;
      }

      setGettingLocation(true);
      setShowAttachments(false);
      
      const location = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.Balanced,
      });
      
      await onSendLocation(location);
    } catch (error) {
      console.error('Error getting location:', error);
    } finally {
      setGettingLocation(false);
    }
  };

  const renderAttachmentMenu = () => (
    <Modal
      visible={showAttachments}
      transparent
      animationType="slide"
      onRequestClose={() => setShowAttachments(false)}
    >
      <TouchableOpacity
        style={styles.modalOverlay}
        activeOpacity={1}
        onPress={() => setShowAttachments(false)}
      >
        <View style={styles.attachmentContainer}>
          <View style={styles.attachmentHeader}>
            <Text style={styles.attachmentTitle}>Share</Text>
            <TouchableOpacity onPress={() => setShowAttachments(false)}>
              <Ionicons name="close" size={24} color={colors.text} />
            </TouchableOpacity>
          </View>

          <View style={styles.attachmentGrid}>
            <TouchableOpacity
              style={styles.attachmentItem}
              onPress={handleTakePhoto}
            >
              <View style={[styles.attachmentIcon, { backgroundColor: colors.primary + '20' }]}>
                <Ionicons name="camera" size={32} color={colors.primary} />
              </View>
              <Text style={styles.attachmentLabel}>Camera</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.attachmentItem}
              onPress={handlePickImage}
            >
              <View style={[styles.attachmentIcon, { backgroundColor: colors.success + '20' }]}>
                <Ionicons name="images" size={32} color={colors.success} />
              </View>
              <Text style={styles.attachmentLabel}>Gallery</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.attachmentItem}
              onPress={handleShareLocation}
            >
              <View style={[styles.attachmentIcon, { backgroundColor: colors.info + '20' }]}>
                <Ionicons name="location" size={32} color={colors.info} />
              </View>
              <Text style={styles.attachmentLabel}>Location</Text>
            </TouchableOpacity>
          </View>
        </View>
      </TouchableOpacity>
    </Modal>
  );

  return (
    <View style={styles.container}>
      {/* Typing indicator */}
      {otherUser && isTyping && (
        <View style={styles.typingIndicator}>
          <Avatar
            source={otherUser.avatarUrl}
            name={otherUser.displayName}
            size="xs"
          />
          <View style={styles.typingBubble}>
            <View style={styles.typingDots}>
              <View style={[styles.typingDot, styles.typingDot1]} />
              <View style={[styles.typingDot, styles.typingDot2]} />
              <View style={[styles.typingDot, styles.typingDot3]} />
            </View>
          </View>
        </View>
      )}

      {/* Input bar */}
      <View style={[styles.inputBar, disabled && styles.disabled]}>
        <TouchableOpacity
          style={styles.attachButton}
          onPress={() => setShowAttachments(true)}
          disabled={disabled || sendingImage || gettingLocation}
        >
          <Ionicons
            name="add-circle"
            size={28}
            color={disabled ? colors.textSecondary : colors.primary}
          />
        </TouchableOpacity>

        <TextInput
          ref={inputRef}
          style={[styles.input, disabled && styles.disabledText]}
          value={message}
          onChangeText={handleTextChange}
          placeholder={placeholder}
          placeholderTextColor={colors.textTertiary}
          multiline
          maxLength={1000}
          editable={!disabled}
          onFocus={() => {
            // Scroll to bottom when input is focused
          }}
        />

        {sendingImage || gettingLocation ? (
          <View style={styles.sendButton}>
            <ActivityIndicator size="small" color={colors.primary} />
          </View>
        ) : message.trim().length > 0 ? (
          <TouchableOpacity
            style={styles.sendButton}
            onPress={handleSend}
            disabled={disabled}
          >
            <Ionicons
              name="send"
              size={24}
              color={disabled ? colors.textSecondary : colors.primary}
            />
          </TouchableOpacity>
        ) : null}
      </View>

      {renderAttachmentMenu()}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: colors.white,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  disabled: {
    opacity: 0.6,
  },
  disabledText: {
    color: colors.textSecondary,
  },
  typingIndicator: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
  },
  typingBubble: {
    marginLeft: spacing.sm,
    backgroundColor: colors.background,
    borderRadius: 20,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
  },
  typingDots: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    width: 40,
  },
  typingDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: colors.textSecondary,
    marginHorizontal: 2,
  },
  typingDot1: {
    opacity: 0.6,
  },
  typingDot2: {
    opacity: 0.8,
  },
  typingDot3: {
    opacity: 1,
  },
  inputBar: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    backgroundColor: colors.white,
  },
  attachButton: {
    padding: spacing.xs,
  },
  input: {
    flex: 1,
    maxHeight: 100,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    fontSize: typography.sizes.md,
    color: colors.text,
    backgroundColor: colors.background,
    borderRadius: 20,
    marginHorizontal: spacing.xs,
  },
  sendButton: {
    padding: spacing.xs,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'flex-end',
  },
  attachmentContainer: {
    backgroundColor: colors.white,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    padding: spacing.lg,
  },
  attachmentHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.lg,
  },
  attachmentTitle: {
    fontSize: typography.sizes.lg,
    fontWeight: 'bold',
    color: colors.text,
  },
  attachmentGrid: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginBottom: spacing.xl,
  },
  attachmentItem: {
    alignItems: 'center',
    width: 80,
  },
  attachmentIcon: {
    width: 64,
    height: 64,
    borderRadius: 32,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: spacing.xs,
  },
  attachmentLabel: {
    fontSize: typography.sizes.sm,
    color: colors.text,
  },
});