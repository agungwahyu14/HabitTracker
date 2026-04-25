// src/screens/SettingsScreen.jsx
import React, { useState, useCallback } from 'react';
import {
  View,
  ScrollView,
  TouchableOpacity,
  Switch,
  StyleSheet,
  Alert,
  Platform,
} from 'react-native';
import { SafeScreen, Typography, Card } from '../components';
import { COLORS } from '../constants/colors';
import { SPACING, BORDER_RADIUS } from '../constants/spacing';
import { FONT_SIZES } from '../constants/typography';
import { useHabitsContext } from '../context/HabitsContext';
import { useNotifications } from '../hooks';

// ─────────────────────────────────────────────────────────────────────
const SettingsScreen = () => {
  const {
    habits,
    deleteHabit,
    clearAll,
  } = useHabitsContext();

  const {
    isExpoGo,
    requestPermission,
    cancelAllReminders,
    getScheduledReminders,
  } = useNotifications();


  // Toggle state — track whether the user has granted notification permission
  const [notificationsEnabled, setNotificationsEnabled] = useState(true);
  const [scheduledCount, setScheduledCount] = useState(null);

  // ── Notification toggle ──────────────────────────────────────────
  const handleNotificationToggle = useCallback(async (value) => {
    if (value) {
      const granted = await requestPermission();
      setNotificationsEnabled(granted);
      if (!granted) {
        Alert.alert(
          'Izin Diperlukan',
          'Aktifkan notifikasi untuk aplikasi ini di Pengaturan perangkat kamu.',
          [{ text: 'OK' }]
        );
      }
    } else {
      // Cancel all pending reminders but keep the habit data intact
      await cancelAllReminders();
      setNotificationsEnabled(false);
      Alert.alert(
        'Notifikasi Dimatikan',
        'Semua pengingat habit telah dibatalkan. Data habit tetap tersimpan.',
        [{ text: 'OK' }]
      );
    }
  }, [requestPermission, cancelAllReminders]);

  // ── Debug: list scheduled notifications ─────────────────────────
  const handleCheckScheduled = useCallback(async () => {
    const list = await getScheduledReminders();
    setScheduledCount(list.length);
    Alert.alert(
      'Notification Debug',
      `${list.length} notifikasi terjadwal aktif.\n\n` +
        list.map((n) => `• ${n.content?.title ?? n.identifier}`).join('\n') ||
        'Tidak ada.',
      [{ text: 'OK' }]
    );
  }, [getScheduledReminders]);

  // ── Delete single habit ──────────────────────────────────────────
  const handleDeleteHabit = useCallback((habit) => {
    Alert.alert(
      'Hapus Habit',
      `Yakin ingin menghapus "${habit.name}"?\nStreak dan riwayat akan hilang permanen.`,
      [
        { text: 'Batal', style: 'cancel' },
        { text: 'Hapus', style: 'destructive', onPress: () => deleteHabit(habit.id) },
      ]
    );
  }, [deleteHabit]);

  // ── Delete ALL data ──────────────────────────────────────────────
  const handleClearAll = useCallback(() => {
    Alert.alert(
      '⚠️ Hapus Semua Data',
      'Tindakan ini akan menghapus SEMUA habit, riwayat, dan notifikasi secara permanen. Tidak dapat dibatalkan.',
      [
        { text: 'Batal', style: 'cancel' },
        {
          text: 'Hapus Semua',
          style: 'destructive',
          onPress: async () => {
            await clearAll(); // cancels all notifications + wipes storage
            setNotificationsEnabled(true);
          },
        },
      ]
    );
  }, [clearAll]);

  // ── Row helper component ─────────────────────────────────────────
  const SettingRow = ({ icon, label, sub, right }) => (
    <View style={styles.settingRow}>
      <View style={styles.settingLeft}>
        <Typography variant="h3">{icon}</Typography>
        <View style={styles.settingText}>
          <Typography variant="label">{label}</Typography>
          {sub ? (
            <Typography variant="caption" color={COLORS.textMuted}>{sub}</Typography>
          ) : null}
        </View>
      </View>
      <View style={styles.settingRight}>{right}</View>
    </View>
  );

  // ── Render ───────────────────────────────────────────────────────
  return (
    <SafeScreen>
      <ScrollView
        contentContainerStyle={styles.scroll}
        showsVerticalScrollIndicator={false}
      >
        {/* ── Header ── */}
        <View style={styles.header}>
          <Typography variant="h1">Pengaturan ⚙️</Typography>
          <Typography variant="body">
            Kelola notifikasi dan data habit-mu
          </Typography>
        </View>

        {/* ── SECTION: Notifikasi ── */}
        <View style={styles.group}>
          <Typography variant="caption" style={styles.groupLabel}>
            NOTIFIKASI
          </Typography>

          <Card style={styles.groupCard}>
            <SettingRow
              icon="🔔"
              label="Pengingat Harian"
              sub={
                isExpoGo
                  ? 'Tidak tersedia di Expo Go'
                  : notificationsEnabled
                  ? 'Notifikasi aktif untuk semua habit'
                  : 'Semua notifikasi dimatikan'
              }
              right={
                <Switch
                  value={isExpoGo ? false : notificationsEnabled}
                  onValueChange={handleNotificationToggle}
                  disabled={isExpoGo}
                  trackColor={{ false: COLORS.border, true: COLORS.primary }}
                  thumbColor={
                    Platform.OS === 'android'
                      ? (isExpoGo ? false : notificationsEnabled)
                        ? COLORS.primaryLight
                        : COLORS.textMuted
                      : undefined
                  }
                />
              }
            />


            <View style={styles.divider} />

            <SettingRow
              icon="🔍"
              label="Cek Notifikasi Aktif"
              sub={
                scheduledCount !== null
                  ? `${scheduledCount} notifikasi terjadwal`
                  : 'Tap untuk memeriksa'
              }
              right={
                <TouchableOpacity
                  onPress={handleCheckScheduled}
                  style={styles.btnOutline}
                >
                  <Typography variant="caption" color={COLORS.primary}>
                    Periksa
                  </Typography>
                </TouchableOpacity>
              }
            />
          </Card>
        </View>

        {/* ── SECTION: Data Habit ── */}
        <View style={styles.group}>
          <Typography variant="caption" style={styles.groupLabel}>
            DATA HABIT
          </Typography>

          <Card style={styles.groupCard}>
            {habits.length === 0 ? (
              <Typography variant="body" style={styles.emptyText}>
                Belum ada habit yang tersimpan.
              </Typography>
            ) : (
              habits.map((habit, i) => (
                <View key={habit.id}>
                  <View style={styles.habitRow}>
                    {/* Color accent */}
                    <View style={[styles.dot, { backgroundColor: habit.color }]} />
                    {/* Emoji */}
                    <Typography variant="h3">{habit.emoji}</Typography>
                    {/* Info */}
                    <View style={styles.habitInfo}>
                      <Typography variant="label" numberOfLines={1}>
                        {habit.name}
                      </Typography>
                      <Typography variant="caption" color={COLORS.textMuted}>
                        {habit.completedDates.length} hari selesai
                        {habit.reminderTime ? ` · 🔔 ${habit.reminderTime}` : ''}
                      </Typography>
                    </View>
                    {/* Delete */}
                    <TouchableOpacity
                      onPress={() => handleDeleteHabit(habit)}
                      style={styles.deleteBtn}
                      hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                    >
                      <Typography variant="label" color={COLORS.danger}>
                        🗑
                      </Typography>
                    </TouchableOpacity>
                  </View>
                  {i < habits.length - 1 && <View style={styles.divider} />}
                </View>
              ))
            )}
          </Card>
        </View>

        {/* ── SECTION: Bahaya ── */}
        <View style={styles.group}>
          <Typography variant="caption" style={styles.groupLabel}>
            ZONA BAHAYA
          </Typography>

          <Card style={[styles.groupCard, styles.dangerCard]}>
            <SettingRow
              icon="🗑️"
              label="Hapus Semua Data"
              sub="Hapus semua habit, riwayat & notifikasi"
              right={
                <TouchableOpacity
                  onPress={handleClearAll}
                  style={[styles.btnOutline, styles.btnDanger]}
                  disabled={habits.length === 0}
                >
                  <Typography variant="caption" color={habits.length === 0 ? COLORS.textMuted : COLORS.danger}>
                    Reset
                  </Typography>
                </TouchableOpacity>
              }
            />
          </Card>
        </View>

        {/* ── App info footer ── */}
        <View style={styles.footer}>
          <Typography variant="caption" style={styles.footerText}>
            Habit Tracker v1.0.0
          </Typography>
          <Typography variant="caption" style={styles.footerText}>
            {habits.length} habit · powered by Expo
          </Typography>
        </View>
      </ScrollView>
    </SafeScreen>
  );
};

// ─────────────────────────────────────────────────────────────────────
const styles = StyleSheet.create({
  scroll: {
    padding: SPACING.base,
    paddingBottom: SPACING['5xl'],
  },

  // Header
  header: {
    marginTop: SPACING.lg,
    marginBottom: SPACING['2xl'],
    gap: SPACING.xs,
  },

  // Group
  group: {
    marginBottom: SPACING.xl,
    gap: SPACING.sm,
  },
  groupLabel: {
    fontSize: FONT_SIZES.xs,
    fontWeight: '700',
    color: COLORS.textMuted,
    letterSpacing: 1.2,
    paddingHorizontal: SPACING.xs,
  },
  groupCard: {
    padding: 0,
    overflow: 'hidden',
  },
  dangerCard: {
    borderColor: COLORS.danger + '55',
  },

  // Setting row
  settingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: SPACING.base,
    gap: SPACING.sm,
  },
  settingLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.md,
    flex: 1,
  },
  settingText: {
    flex: 1,
    gap: 2,
  },
  settingRight: {
    alignItems: 'flex-end',
  },

  // Divider
  divider: {
    height: 1,
    backgroundColor: COLORS.border,
    marginHorizontal: SPACING.base,
  },

  // Habit list row
  habitRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
    padding: SPACING.base,
  },
  dot: {
    width: 10,
    height: 10,
    borderRadius: BORDER_RADIUS.full,
  },
  habitInfo: {
    flex: 1,
    gap: 2,
  },
  deleteBtn: {
    padding: SPACING.xs,
  },
  emptyText: {
    textAlign: 'center',
    paddingVertical: SPACING.xl,
    paddingHorizontal: SPACING.base,
  },

  // Buttons
  btnOutline: {
    borderWidth: 1,
    borderColor: COLORS.primary,
    borderRadius: BORDER_RADIUS.full,
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.xs,
  },
  btnDanger: {
    borderColor: COLORS.danger,
  },

  // Footer
  footer: {
    alignItems: 'center',
    gap: SPACING.xs,
    paddingTop: SPACING.base,
  },
  footerText: {
    color: COLORS.textMuted,
    fontSize: FONT_SIZES.xs,
  },
});

export default SettingsScreen;
