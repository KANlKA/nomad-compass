import * as Notifications from 'expo-notifications';
import * as Device from 'expo-device';
import { Platform } from 'react-native';
import Constants from 'expo-constants';
import { supabase } from './supabase';

// Configure notification handler
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: true,
  }),
});

export interface PushNotification {
  id: string;
  title: string;
  body: string;
  data: any;
  type: 'match' | 'message' | 'activity' | 'proposal' | 'booking' | 'safety';
  read: boolean;
  created_at: string;
}

export class NotificationService {
  private static instance: NotificationService;
  private notificationListeners: (() => void)[] = [];
  private pushToken: string | null = null;

  private constructor() {}

  static getInstance(): NotificationService {
    if (!NotificationService.instance) {
      NotificationService.instance = new NotificationService();
    }
    return NotificationService.instance;
  }

  async registerForPushNotifications(): Promise<string | null> {
    try {
      // Check if device is physical
      if (!Device.isDevice) {
        console.log('Must use physical device for push notifications');
        return null;
      }

      // Check for existing permission
      const { status: existingStatus } = await Notifications.getPermissionsAsync();
      let finalStatus = existingStatus;

      // Request permission if not granted
      if (existingStatus !== 'granted') {
        const { status } = await Notifications.requestPermissionsAsync();
        finalStatus = status;
      }

      if (finalStatus !== 'granted') {
        console.log('Failed to get push token for push notification!');
        return null;
      }

      // Get Expo push token
      const token = await Notifications.getExpoPushTokenAsync({
        projectId: Constants.expoConfig?.extra?.eas?.projectId,
      });

      this.pushToken = token.data;

      // Configure Android channel
      if (Platform.OS === 'android') {
        await Notifications.setNotificationChannelAsync('default', {
          name: 'Default',
          importance: Notifications.AndroidImportance.MAX,
          vibrationPattern: [0, 250, 250, 250],
          lightColor: '#FF231F7C',
        });

        await Notifications.setNotificationChannelAsync('messages', {
          name: 'Messages',
          importance: Notifications.AndroidImportance.HIGH,
          vibrationPattern: [0, 250, 250, 250],
          lightColor: '#2E7D32',
        });

        await Notifications.setNotificationChannelAsync('matches', {
          name: 'Matches',
          importance: Notifications.AndroidImportance.HIGH,
          vibrationPattern: [0, 250, 250, 250],
          lightColor: '#F57C00',
        });

        await Notifications.setNotificationChannelAsync('activities', {
          name: 'Activities',
          importance: Notifications.AndroidImportance.DEFAULT,
          vibrationPattern: [0, 250, 250, 250],
          lightColor: '#1976D2',
        });
      }

      return token.data;
    } catch (error) {
      console.error('Error registering for push notifications:', error);
      return null;
    }
  }

  async savePushToken(userId: string, token: string) {
    try {
      const { error } = await supabase
        .from('user_push_tokens')
        .upsert({
          user_id: userId,
          push_token: token,
          platform: Platform.OS,
          updated_at: new Date().toISOString(),
        });

      if (error) throw error;
    } catch (error) {
      console.error('Error saving push token:', error);
    }
  }

  async removePushToken(userId: string, token: string) {
    try {
      const { error } = await supabase
        .from('user_push_tokens')
        .delete()
        .eq('user_id', userId)
        .eq('push_token', token);

      if (error) throw error;
    } catch (error) {
      console.error('Error removing push token:', error);
    }
  }

  async sendLocalNotification(title: string, body: string, data?: any) {
    await Notifications.scheduleNotificationAsync({
      content: {
        title,
        body,
        data,
        sound: 'default',
        badge: 1,
      },
      trigger: null, // Send immediately
    });
  }

  async sendScheduledNotification(
    title: string,
    body: string,
    trigger: Notifications.NotificationTriggerInput,
    data?: any
  ) {
    await Notifications.scheduleNotificationAsync({
      content: {
        title,
        body,
        data,
        sound: 'default',
        badge: 1,
      },
      trigger,
    });
  }

  async cancelAllNotifications() {
    await Notifications.cancelAllScheduledNotificationsAsync();
  }

  async getNotificationPermissions(): Promise<boolean> {
    const { status } = await Notifications.getPermissionsAsync();
    return status === 'granted';
  }

  addNotificationReceivedListener(callback: (notification: Notifications.Notification) => void) {
    const listener = Notifications.addNotificationReceivedListener(callback);
    this.notificationListeners.push(() => listener.remove());
    return listener;
  }

  addNotificationResponseReceivedListener(
    callback: (response: Notifications.NotificationResponse) => void
  ) {
    const listener = Notifications.addNotificationResponseReceivedListener(callback);
    this.notificationListeners.push(() => listener.remove());
    return listener;
  }

  removeAllListeners() {
    this.notificationListeners.forEach(remove => remove());
    this.notificationListeners = [];
  }

  async getLastNotificationResponse() {
    return await Notifications.getLastNotificationResponseAsync();
  }

  async setBadgeCount(count: number) {
    await Notifications.setBadgeCountAsync(count);
  }

  async scheduleMeetupReminder(activityId: string, title: string, meetupTime: Date) {
    const trigger = {
      date: new Date(meetupTime.getTime() - 30 * 60 * 1000), // 30 minutes before
    } as Notifications.NotificationTriggerInput;

    await this.sendScheduledNotification(
      'Upcoming Activity',
      `Your activity "${title}" starts in 30 minutes!`,
      trigger,
      { activityId, type: 'activity_reminder' }
    );
  }

  async scheduleCheckInReminder(userId: string, matchId: string, checkInTime: Date) {
    const trigger = {
      date: new Date(checkInTime.getTime() + 60 * 60 * 1000), // 1 hour after
    } as Notifications.NotificationTriggerInput;

    await this.sendScheduledNotification(
      'Safety Check-In',
      "Don't forget to check in after your meetup!",
      trigger,
      { matchId, userId, type: 'safety_checkin' }
    );
  }
}

export const notificationService = NotificationService.getInstance();