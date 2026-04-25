// src/components/HabitCard.jsx
import React, { useRef, useCallback } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  Animated,
  StyleSheet,
} from 'react-native';
import { COLORS } from '../constants/colors';
import { SPACING, BORDER_RADIUS } from '../constants/spacing';
import { FONT_SIZES } from '../constants/typography';
import { calculateStreak } from '../utils/habitHelpers';

// ─────────────────────────────────────────────────────────────────────
// HabitCard
// ─────────────────────────────────────────────────────────────────────
/**
 * Displays a single habit with:
 *  - Colored emoji badge
 *  - Name + optional reminder time
 *  - 🔥 streak count
 *  - Animated ✓ / ○ completion toggle button
 *
 * Props:
 *  @param {Object}   habit              - Full habit object
 *  @param {boolean}  done               - Whether completed today
 *  @param {Function} onToggle           - Called with (habit.id) when tapped
 *  @param {Function} [onLongPress]      - Optional long-press handler
 */
const HabitCard = ({ habit, done, onToggle, onLongPress }) => {
  const streak = calculateStreak(habit.completedDates);

  // Scale animation for the check button
  const scaleAnim = useRef(new Animated.Value(1)).current;

  const handlePress = useCallback(() => {
    Animated.sequence([
      Animated.timing(scaleAnim, {
        toValue: 0.82,
        duration: 80,
        useNativeDriver: true,
      }),
      Animated.spring(scaleAnim, {
        toValue: 1,
        friction: 4,
        useNativeDriver: true,
      }),
    ]).start();
    onToggle(habit.id);
  }, [scaleAnim, onToggle, habit.id]);

  return (
    <TouchableOpacity
      activeOpacity={0.88}
      onLongPress={onLongPress}
      style={[
        styles.card,
        done && { borderColor: habit.color, borderWidth: 1.5 },
      ]}
    >
      {/* Left accent bar */}
      <View style={[styles.accentBar, { backgroundColor: habit.color }]} />

      {/* Emoji badge */}
      <View style={[styles.emojiBadge, { backgroundColor: habit.color + '22' }]}>
        <Text style={styles.emoji}>{habit.emoji}</Text>
      </View>

      {/* Text block */}
      <View style={styles.textBlock}>
        <Text
          style={[styles.name, done && { color: COLORS.textSecondary }]}
          numberOfLines={1}
        >
          {habit.name}
        </Text>

        <View style={styles.metaRow}>
          {/* Streak badge */}
          <View style={styles.streakBadge}>
            <Text style={styles.streakFire}>🔥</Text>
            <Text style={styles.streakCount}>{streak}</Text>
          </View>

          {/* Reminder time */}
          {habit.reminderTime && (
            <View style={styles.reminderBadge}>
              <Text style={styles.reminderText}>🔔 {habit.reminderTime}</Text>
            </View>
          )}
        </View>
      </View>

      {/* Done toggle button */}
      <Animated.View style={{ transform: [{ scale: scaleAnim }] }}>
        <TouchableOpacity
          onPress={handlePress}
          style={[
            styles.checkBtn,
            done
              ? { backgroundColor: habit.color, borderColor: habit.color }
              : { borderColor: COLORS.border },
          ]}
          hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
        >
          {done ? (
            <Text style={styles.checkMark}>✓</Text>
          ) : (
            <View style={[styles.checkRing, { borderColor: COLORS.border }]} />
          )}
        </TouchableOpacity>
      </Animated.View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.surface,
    borderRadius: BORDER_RADIUS.lg,
    borderWidth: 1,
    borderColor: COLORS.border,
    marginBottom: SPACING.sm,
    overflow: 'hidden',
  },
  accentBar: {
    width: 4,
    alignSelf: 'stretch',
    borderTopLeftRadius: BORDER_RADIUS.lg,
    borderBottomLeftRadius: BORDER_RADIUS.lg,
  },
  emojiBadge: {
    width: 46,
    height: 46,
    borderRadius: BORDER_RADIUS.md,
    alignItems: 'center',
    justifyContent: 'center',
    margin: SPACING.md,
  },
  emoji: {
    fontSize: 22,
  },
  textBlock: {
    flex: 1,
    paddingVertical: SPACING.md,
    paddingRight: SPACING.sm,
    gap: SPACING.xs,
  },
  name: {
    fontSize: FONT_SIZES.base,
    fontWeight: '600',
    color: COLORS.textPrimary,
    letterSpacing: 0.1,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
  },
  streakBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 2,
    backgroundColor: COLORS.surfaceLight,
    paddingHorizontal: SPACING.sm,
    paddingVertical: 2,
    borderRadius: BORDER_RADIUS.full,
  },
  streakFire: {
    fontSize: FONT_SIZES.xs,
  },
  streakCount: {
    fontSize: FONT_SIZES.xs,
    fontWeight: '700',
    color: COLORS.warning,
  },
  reminderBadge: {
    paddingHorizontal: SPACING.sm,
    paddingVertical: 2,
    borderRadius: BORDER_RADIUS.full,
    backgroundColor: COLORS.surfaceLight,
  },
  reminderText: {
    fontSize: FONT_SIZES.xs,
    color: COLORS.primaryLight,
    fontWeight: '500',
  },
  checkBtn: {
    width: 32,
    height: 32,
    borderRadius: BORDER_RADIUS.full,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: SPACING.md,
  },
  checkMark: {
    fontSize: FONT_SIZES.md,
    fontWeight: '800',
    color: COLORS.textPrimary,
    lineHeight: 18,
  },
  checkRing: {
    width: 14,
    height: 14,
    borderRadius: BORDER_RADIUS.full,
    borderWidth: 2,
  },
});

export default HabitCard;
