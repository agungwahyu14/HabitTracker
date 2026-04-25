// src/components/AddHabitModal.jsx
import React, { useState, useCallback } from 'react';
import {
  Modal,
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  StyleSheet,
  Alert,
} from 'react-native';
import { COLORS } from '../constants/colors';
import { SPACING, BORDER_RADIUS } from '../constants/spacing';
import { FONT_SIZES } from '../constants/typography';

// ─────────────────────────────────────────────────────────────────────
// Picker data
// ─────────────────────────────────────────────────────────────────────
const EMOJI_OPTIONS = [
  '✅', '💪', '📚', '🏃', '💧', '🧘', '🎯', '🌙',
  '☀️', '🥗', '🎵', '✍️', '🚴', '🧠', '💊', '🌿',
];

const COLOR_OPTIONS = [
  '#6C5CE7', '#00CEC9', '#00B894', '#FDCB6E',
  '#E17055', '#74B9FF', '#A29BFE', '#FD79A8',
  '#55EFC4', '#F8C291', '#6A89CC', '#E84393',
];

// Generate hours 00–23 and minutes 00, 15, 30, 45
const HOURS = Array.from({ length: 24 }, (_, i) =>
  String(i).padStart(2, '0')
);
const MINUTES = ['00', '15', '30', '45'];

// ─────────────────────────────────────────────────────────────────────
// AddHabitModal
// ─────────────────────────────────────────────────────────────────────
/**
 * Full-screen modal for creating a new habit.
 *
 * Props:
 *  @param {boolean}  visible     - Controls modal visibility
 *  @param {Function} onClose     - Called when user dismisses modal
 *  @param {Function} onSubmit    - Called with { name, emoji, color, reminderTime }
 */
const AddHabitModal = ({ visible, onClose, onSubmit }) => {
  const [name, setName] = useState('');
  const [selectedEmoji, setSelectedEmoji] = useState('✅');
  const [selectedColor, setSelectedColor] = useState(COLOR_OPTIONS[0]);
  const [enableReminder, setEnableReminder] = useState(false);
  const [selectedHour, setSelectedHour] = useState('07');
  const [selectedMinute, setSelectedMinute] = useState('00');

  // ── Reset state when modal is closed ──────────────────────────
  const handleClose = useCallback(() => {
    setName('');
    setSelectedEmoji('✅');
    setSelectedColor(COLOR_OPTIONS[0]);
    setEnableReminder(false);
    setSelectedHour('07');
    setSelectedMinute('00');
    onClose();
  }, [onClose]);

  // ── Submit ─────────────────────────────────────────────────────
  const handleSubmit = useCallback(() => {
    if (!name.trim()) {
      Alert.alert('Ups!', 'Nama habit tidak boleh kosong.');
      return;
    }

    const reminderTime = enableReminder
      ? `${selectedHour}:${selectedMinute}`
      : null;

    onSubmit({
      name: name.trim(),
      emoji: selectedEmoji,
      color: selectedColor,
      reminderTime,
    });

    handleClose();
  }, [
    name,
    selectedEmoji,
    selectedColor,
    enableReminder,
    selectedHour,
    selectedMinute,
    onSubmit,
    handleClose,
  ]);

  return (
    <Modal
      visible={visible}
      animationType="slide"
      presentationStyle="pageSheet"
      onRequestClose={handleClose}
    >
      <KeyboardAvoidingView
        style={styles.keyboardView}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        {/* ── Header ── */}
        <View style={styles.header}>
          <TouchableOpacity onPress={handleClose} style={styles.headerBtn}>
            <Text style={styles.headerBtnText}>Batal</Text>
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Habit Baru</Text>
          <TouchableOpacity
            onPress={handleSubmit}
            style={[styles.headerBtn, styles.saveBtn]}
          >
            <Text style={[styles.headerBtnText, styles.saveBtnText]}>
              Simpan
            </Text>
          </TouchableOpacity>
        </View>

        <ScrollView
          contentContainerStyle={styles.scroll}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          {/* ── Preview card ── */}
          <View style={[styles.previewCard, { borderColor: selectedColor }]}>
            <View
              style={[styles.previewBadge, { backgroundColor: selectedColor + '33' }]}
            >
              <Text style={styles.previewEmoji}>{selectedEmoji}</Text>
            </View>
            <Text style={styles.previewName} numberOfLines={1}>
              {name.trim() || 'Nama habit...'}
            </Text>
          </View>

          {/* ── Name input ── */}
          <View style={styles.section}>
            <Text style={styles.sectionLabel}>Nama Habit</Text>
            <TextInput
              style={styles.input}
              placeholder="Misal: Baca buku 30 menit"
              placeholderTextColor={COLORS.textMuted}
              value={name}
              onChangeText={setName}
              maxLength={40}
              returnKeyType="done"
              autoCorrect={false}
            />
          </View>

          {/* ── Emoji picker ── */}
          <View style={styles.section}>
            <Text style={styles.sectionLabel}>Pilih Emoji</Text>
            <View style={styles.emojiGrid}>
              {EMOJI_OPTIONS.map((e) => (
                <TouchableOpacity
                  key={e}
                  onPress={() => setSelectedEmoji(e)}
                  style={[
                    styles.emojiCell,
                    selectedEmoji === e && {
                      backgroundColor: selectedColor + '33',
                      borderColor: selectedColor,
                    },
                  ]}
                >
                  <Text style={styles.emojiCellText}>{e}</Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>

          {/* ── Color picker ── */}
          <View style={styles.section}>
            <Text style={styles.sectionLabel}>Pilih Warna</Text>
            <View style={styles.colorGrid}>
              {COLOR_OPTIONS.map((c) => (
                <TouchableOpacity
                  key={c}
                  onPress={() => setSelectedColor(c)}
                  style={[
                    styles.colorDot,
                    { backgroundColor: c },
                    selectedColor === c && styles.colorDotSelected,
                  ]}
                >
                  {selectedColor === c && (
                    <Text style={styles.colorDotCheck}>✓</Text>
                  )}
                </TouchableOpacity>
              ))}
            </View>
          </View>

          {/* ── Reminder toggle ── */}
          <View style={styles.section}>
            <View style={styles.reminderRow}>
              <View>
                <Text style={styles.sectionLabel}>Pengingat Harian</Text>
                <Text style={styles.reminderSub}>
                  {enableReminder
                    ? `Setiap hari pukul ${selectedHour}:${selectedMinute}`
                    : 'Nonaktif'}
                </Text>
              </View>
              <TouchableOpacity
                onPress={() => setEnableReminder((v) => !v)}
                style={[
                  styles.toggle,
                  enableReminder && { backgroundColor: selectedColor },
                ]}
              >
                <View
                  style={[
                    styles.toggleThumb,
                    enableReminder && styles.toggleThumbOn,
                  ]}
                />
              </TouchableOpacity>
            </View>

            {/* ── Time picker ── */}
            {enableReminder && (
              <View style={styles.timePicker}>
                {/* Hour column */}
                <View style={styles.timeColumn}>
                  <Text style={styles.timeColumnLabel}>Jam</Text>
                  <ScrollView
                    style={styles.timeScroll}
                    showsVerticalScrollIndicator={false}
                    nestedScrollEnabled
                  >
                    {HOURS.map((h) => (
                      <TouchableOpacity
                        key={h}
                        onPress={() => setSelectedHour(h)}
                        style={[
                          styles.timeCell,
                          selectedHour === h && {
                            backgroundColor: selectedColor + '33',
                            borderColor: selectedColor,
                          },
                        ]}
                      >
                        <Text
                          style={[
                            styles.timeCellText,
                            selectedHour === h && { color: selectedColor, fontWeight: '700' },
                          ]}
                        >
                          {h}
                        </Text>
                      </TouchableOpacity>
                    ))}
                  </ScrollView>
                </View>

                {/* Separator */}
                <Text style={styles.timeSeparator}>:</Text>

                {/* Minute column */}
                <View style={styles.timeColumn}>
                  <Text style={styles.timeColumnLabel}>Menit</Text>
                  <View style={styles.minuteGrid}>
                    {MINUTES.map((m) => (
                      <TouchableOpacity
                        key={m}
                        onPress={() => setSelectedMinute(m)}
                        style={[
                          styles.minuteCell,
                          selectedMinute === m && {
                            backgroundColor: selectedColor + '33',
                            borderColor: selectedColor,
                          },
                        ]}
                      >
                        <Text
                          style={[
                            styles.timeCellText,
                            selectedMinute === m && {
                              color: selectedColor,
                              fontWeight: '700',
                            },
                          ]}
                        >
                          {m}
                        </Text>
                      </TouchableOpacity>
                    ))}
                  </View>
                </View>
              </View>
            )}
          </View>

          {/* ── Submit button (bottom alternative) ── */}
          <TouchableOpacity
            onPress={handleSubmit}
            style={[styles.submitBtn, { backgroundColor: selectedColor }]}
            activeOpacity={0.85}
          >
            <Text style={styles.submitBtnText}>+ Tambah Habit</Text>
          </TouchableOpacity>
        </ScrollView>
      </KeyboardAvoidingView>
    </Modal>
  );
};

// ─────────────────────────────────────────────────────────────────────
// Styles
// ─────────────────────────────────────────────────────────────────────
const styles = StyleSheet.create({
  keyboardView: {
    flex: 1,
    backgroundColor: COLORS.background,
  },

  // Header
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: SPACING.base,
    paddingTop: SPACING.xl,
    paddingBottom: SPACING.base,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  headerTitle: {
    fontSize: FONT_SIZES.lg,
    fontWeight: '700',
    color: COLORS.textPrimary,
  },
  headerBtn: {
    paddingVertical: SPACING.xs,
    paddingHorizontal: SPACING.sm,
    minWidth: 60,
  },
  headerBtnText: {
    fontSize: FONT_SIZES.base,
    color: COLORS.textSecondary,
  },
  saveBtn: {
    alignItems: 'flex-end',
  },
  saveBtnText: {
    color: COLORS.primary,
    fontWeight: '700',
  },

  scroll: {
    padding: SPACING.base,
    paddingBottom: SPACING['5xl'],
    gap: SPACING.xl,
  },

  // Preview card
  previewCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.surface,
    borderRadius: BORDER_RADIUS.lg,
    borderWidth: 1.5,
    padding: SPACING.base,
    gap: SPACING.md,
  },
  previewBadge: {
    width: 48,
    height: 48,
    borderRadius: BORDER_RADIUS.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  previewEmoji: {
    fontSize: 26,
  },
  previewName: {
    flex: 1,
    fontSize: FONT_SIZES.lg,
    fontWeight: '700',
    color: COLORS.textPrimary,
  },

  // Section
  section: {
    gap: SPACING.sm,
  },
  sectionLabel: {
    fontSize: FONT_SIZES.sm,
    fontWeight: '600',
    color: COLORS.textSecondary,
    textTransform: 'uppercase',
    letterSpacing: 0.8,
  },

  // Text input
  input: {
    backgroundColor: COLORS.surface,
    borderRadius: BORDER_RADIUS.md,
    borderWidth: 1,
    borderColor: COLORS.border,
    paddingHorizontal: SPACING.base,
    paddingVertical: SPACING.md,
    fontSize: FONT_SIZES.base,
    color: COLORS.textPrimary,
  },

  // Emoji grid
  emojiGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: SPACING.sm,
  },
  emojiCell: {
    width: 48,
    height: 48,
    borderRadius: BORDER_RADIUS.md,
    borderWidth: 2,
    borderColor: COLORS.border,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: COLORS.surface,
  },
  emojiCellText: {
    fontSize: 22,
  },

  // Color grid
  colorGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: SPACING.sm,
  },
  colorDot: {
    width: 36,
    height: 36,
    borderRadius: BORDER_RADIUS.full,
    borderWidth: 3,
    borderColor: 'transparent',
    alignItems: 'center',
    justifyContent: 'center',
  },
  colorDotSelected: {
    borderColor: COLORS.textPrimary,
  },
  colorDotCheck: {
    fontSize: FONT_SIZES.sm,
    fontWeight: '900',
    color: COLORS.textPrimary,
  },

  // Reminder
  reminderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: COLORS.surface,
    borderRadius: BORDER_RADIUS.lg,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: SPACING.base,
  },
  reminderSub: {
    fontSize: FONT_SIZES.sm,
    color: COLORS.textMuted,
    marginTop: 2,
  },
  toggle: {
    width: 50,
    height: 28,
    borderRadius: BORDER_RADIUS.full,
    backgroundColor: COLORS.surfaceLight,
    padding: 3,
    justifyContent: 'center',
  },
  toggleThumb: {
    width: 22,
    height: 22,
    borderRadius: BORDER_RADIUS.full,
    backgroundColor: COLORS.textMuted,
  },
  toggleThumbOn: {
    backgroundColor: COLORS.textPrimary,
    alignSelf: 'flex-end',
  },

  // Time picker
  timePicker: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    backgroundColor: COLORS.surface,
    borderRadius: BORDER_RADIUS.lg,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: SPACING.base,
    gap: SPACING.md,
  },
  timeColumn: {
    flex: 1,
    alignItems: 'center',
    gap: SPACING.sm,
  },
  timeColumnLabel: {
    fontSize: FONT_SIZES.xs,
    fontWeight: '600',
    color: COLORS.textMuted,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  timeScroll: {
    maxHeight: 180,
    width: '100%',
  },
  timeCell: {
    paddingVertical: SPACING.sm,
    paddingHorizontal: SPACING.md,
    borderRadius: BORDER_RADIUS.md,
    borderWidth: 1.5,
    borderColor: 'transparent',
    marginBottom: SPACING.xs,
    alignItems: 'center',
  },
  timeCellText: {
    fontSize: FONT_SIZES.base,
    color: COLORS.textSecondary,
    fontWeight: '500',
  },
  timeSeparator: {
    fontSize: FONT_SIZES['2xl'],
    fontWeight: '800',
    color: COLORS.textMuted,
    marginTop: 36,
  },
  minuteGrid: {
    gap: SPACING.sm,
    width: '100%',
  },
  minuteCell: {
    paddingVertical: SPACING.sm,
    borderRadius: BORDER_RADIUS.md,
    borderWidth: 1.5,
    borderColor: 'transparent',
    alignItems: 'center',
  },

  // Submit button
  submitBtn: {
    borderRadius: BORDER_RADIUS.lg,
    paddingVertical: SPACING.base,
    alignItems: 'center',
    marginTop: SPACING.sm,
  },
  submitBtnText: {
    fontSize: FONT_SIZES.base,
    fontWeight: '700',
    color: COLORS.textPrimary,
    letterSpacing: 0.3,
  },
});

export default AddHabitModal;
