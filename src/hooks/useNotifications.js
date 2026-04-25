// src/hooks/useNotifications.js
import { useCallback, useEffect, useRef } from 'react';
import * as Notifications from 'expo-notifications';
import Constants, { ExecutionEnvironment } from 'expo-constants';
import { Platform } from 'react-native';

// ─────────────────────────────────────────────────────────────────────
// Detect execution environment
// ─────────────────────────────────────────────────────────────────────
//
//  ExecutionEnvironment values (expo-constants):
//    'storeClient'   → running inside Expo Go
//    'standalone'    → production standalone build
//    'bare'          → bare React Native
//    'development'   → development build (npx expo run:android/ios)
//
//  Expo Go (SDK 53+) removed REMOTE push support from expo-notifications.
//  LOCAL notifications (scheduling) work fine in Expo Go, but the
//  channel/permission APIs on Android may still log noisy warnings.
//  We guard every API call so the app never crashes in Expo Go.
//
const IS_EXPO_GO =
  Constants.executionEnvironment === ExecutionEnvironment.StoreClient;

// ─────────────────────────────────────────────────────────────────────
// Global foreground handler
// ─────────────────────────────────────────────────────────────────────
// Only register in real builds — in Expo Go this call is noisy and
// produces deprecation warnings. We skip it entirely.
if (!IS_EXPO_GO) {
  // SDK 53: `shouldShowAlert` was renamed to `shouldShowBanner` + `shouldShowList`
  Notifications.setNotificationHandler({
    handleNotification: async () => ({
      shouldShowBanner: true,   // heads-up notification while app is open
      shouldShowList:   true,   // keep in notification shade/list
      shouldPlaySound:  true,
      shouldSetBadge:   false,
    }),
  });
}

// ─────────────────────────────────────────────────────────────────────
// buildDailyTrigger  — platform-aware, runs ONLY in real builds
// ─────────────────────────────────────────────────────────────────────
//
//  ┌──────────┬──────────────────────────────────────────────────────┐
//  │ iOS      │ CalendarTrigger  { hour, minute, repeats: true }     │
//  │          │ Fires daily at exactly hour:minute, repeats forever  │
//  ├──────────┼──────────────────────────────────────────────────────┤
//  │ Android  │ { type: 'daily', hour, minute }                      │
//  │          │ Native daily repeat — type:'calendar' NOT supported  │
//  └──────────┴──────────────────────────────────────────────────────┘
//
const buildDailyTrigger = (hour, minute) => {
  if (Platform.OS === 'ios') {
    return { hour, minute, repeats: true };
  }
  // Android — do NOT use 'calendar': it throws on Android
  return { type: 'daily', hour, minute };
};

// ─────────────────────────────────────────────────────────────────────
// No-op stubs used when running in Expo Go
// ─────────────────────────────────────────────────────────────────────
const EXPO_GO_WARN = () =>
  console.warn(
    '[useNotifications] Notifikasi tidak tersedia di Expo Go. ' +
    'Gunakan development build: npx expo run:android / npx expo run:ios'
  );

const noop          = async () => { EXPO_GO_WARN(); return null; };
const noopBool      = async () => { EXPO_GO_WARN(); return false; };
const noopVoid      = async () => { EXPO_GO_WARN(); };
const noopList      = async () => { EXPO_GO_WARN(); return []; };

// ─────────────────────────────────────────────────────────────────────
// useNotifications hook
// ─────────────────────────────────────────────────────────────────────
export const useNotifications = () => {
  const notificationListener = useRef(null);
  const responseListener     = useRef(null);

  // ── Foreground & response listeners ─────────────────────────────
  // Only attach listeners in non-Expo-Go environments
  useEffect(() => {
    if (IS_EXPO_GO) return; // skip in Expo Go — nothing to listen to

    notificationListener.current =
      Notifications.addNotificationReceivedListener((n) => {
        console.log(
          '[useNotifications] Foreground notification:',
          n.request.identifier
        );
      });

    responseListener.current =
      Notifications.addNotificationResponseReceivedListener((res) => {
        console.log(
          '[useNotifications] Notification tapped:',
          res.notification.request.identifier
        );
      });

    return () => {
      notificationListener.current?.remove();
      responseListener.current?.remove();
    };
  }, []);

  // ── requestPermission ────────────────────────────────────────────
  /**
   * Request OS notification permission.
   * Creates the Android notification channel (required API 26+).
   * Returns false (no-op) when running in Expo Go.
   *
   * @returns {Promise<boolean>}
   */
  const requestPermission = useCallback(async () => {
    if (IS_EXPO_GO) {
      console.warn(
        '[useNotifications] Notifikasi tidak tersedia di Expo Go. ' +
        'Jalankan: npx expo run:android untuk development build.'
      );
      return false;
    }

    try {
      if (Platform.OS === 'android') {
        await Notifications.setNotificationChannelAsync('habit-reminders', {
          name:             'Habit Reminders',
          description:      'Daily reminders for your habits',
          importance:       Notifications.AndroidImportance.HIGH,
          vibrationPattern: [0, 250, 250, 250],
          lightColor:       '#6C5CE7',
          sound:            true,
        });
      }

      const { status: existing } = await Notifications.getPermissionsAsync();
      if (existing === 'granted') return true;

      const { status } = await Notifications.requestPermissionsAsync();
      if (status !== 'granted') {
        console.warn('[useNotifications] Permission denied by user.');
        return false;
      }
      return true;
    } catch (err) {
      console.error('[useNotifications] requestPermission error:', err);
      return false;
    }
  }, []);

  // ── scheduleReminder ─────────────────────────────────────────────
  /**
   * Schedule a daily repeating local notification for a habit.
   * Returns null (no-op) when running in Expo Go.
   *
   * @param {string} habitId - Habit id stored in notification payload
   * @param {string} name    - Habit display name
   * @param {string} emoji   - Emoji shown in notification title
   * @param {string} time    - "HH:MM" 24-hour format
   *
   * @returns {Promise<string|null>} Expo notification id or null
   */
  const scheduleReminder = useCallback(async (habitId, name, emoji, time) => {
    if (IS_EXPO_GO) {
      console.warn('[useNotifications] Notifikasi tidak tersedia di Expo Go.');
      return null;
    }

    try {
      const [hStr, mStr] = (time ?? '').split(':');
      const hour   = parseInt(hStr, 10);
      const minute = parseInt(mStr, 10);

      if (
        isNaN(hour) || isNaN(minute) ||
        hour < 0 || hour > 23 ||
        minute < 0 || minute > 59
      ) {
        throw new Error(
          `Waktu tidak valid: "${time}". Format yang benar: "HH:MM" (mis. "07:30").`
        );
      }

      const trigger = buildDailyTrigger(hour, minute);

      const id = await Notifications.scheduleNotificationAsync({
        content: {
          title: `${emoji} Waktunya: ${name}`,
          body:  'Jangan lupa selesaikan habit-mu hari ini! 💪',
          data:  { habitId },
          ...(Platform.OS === 'android' && { channelId: 'habit-reminders' }),
        },
        trigger,
      });

      console.log(
        `[useNotifications] Scheduled "${name}" ` +
        `setiap hari pukul ${String(hour).padStart(2, '0')}:` +
        `${String(minute).padStart(2, '0')} → id: ${id}`
      );

      return id;
    } catch (err) {
      console.error('[useNotifications] scheduleReminder error:', err);
      return null;
    }
  }, []);

  // ── cancelReminder ───────────────────────────────────────────────
  /**
   * Cancel a single scheduled notification by its id.
   * No-op in Expo Go.
   *
   * @param {string|null} notificationId
   */
  const cancelReminder = useCallback(async (notificationId) => {
    if (IS_EXPO_GO || !notificationId) return;
    try {
      await Notifications.cancelScheduledNotificationAsync(notificationId);
      console.log(`[useNotifications] Cancelled id: ${notificationId}`);
    } catch (err) {
      console.error('[useNotifications] cancelReminder error:', err);
    }
  }, []);

  // ── cancelAllReminders ───────────────────────────────────────────
  /**
   * Cancel ALL scheduled notifications.
   * No-op in Expo Go.
   */
  const cancelAllReminders = useCallback(async () => {
    if (IS_EXPO_GO) return;
    try {
      await Notifications.cancelAllScheduledNotificationsAsync();
      console.log('[useNotifications] All reminders cancelled.');
    } catch (err) {
      console.error('[useNotifications] cancelAllReminders error:', err);
    }
  }, []);

  // ── getScheduledReminders (debug) ────────────────────────────────
  /**
   * List all pending scheduled notifications.
   * Returns empty array in Expo Go.
   *
   * @returns {Promise<Notifications.NotificationRequest[]>}
   */
  const getScheduledReminders = useCallback(async () => {
    if (IS_EXPO_GO) return [];
    return Notifications.getAllScheduledNotificationsAsync();
  }, []);

  return {
    isExpoGo: IS_EXPO_GO,  // expose flag so UI can show "not available" message
    requestPermission,
    scheduleReminder,
    cancelReminder,
    cancelAllReminders,
    getScheduledReminders,
  };
};
