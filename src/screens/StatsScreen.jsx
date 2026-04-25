// src/screens/StatsScreen.jsx
import React, { useMemo } from 'react';
import { View, ScrollView, StyleSheet } from 'react-native';
import { SafeScreen, Typography, Card, StreakCalendar } from '../components';
import { COLORS } from '../constants/colors';
import { SPACING, BORDER_RADIUS } from '../constants/spacing';
import { useHabitsContext } from '../context/HabitsContext';
import { calculateStreak, calculateCompletionRate, getLastNDays } from '../utils';

// ─────────────────────────────────────────────────────────────────────
const StatsScreen = () => {
  const { habits, loading } = useHabitsContext();

  // ── Aggregate stats (memoized) ───────────────────────────────────
  const stats = useMemo(() => {
    if (!habits.length) {
      return {
        longestStreak: 0,
        longestStreakHabit: null,
        weekTotal: 0,
        weekPossible: 0,
        weekRate: 0,
        totalCompletions: 0,
        completedToday: 0,
      };
    }

    const todayKey = new Date().toISOString().split('T')[0];
    const last7    = new Set(getLastNDays(7));

    let longestStreak       = 0;
    let longestStreakHabit  = null;
    let weekTotal           = 0;
    let totalCompletions    = 0;
    let completedToday      = 0;

    for (const h of habits) {
      const streak = calculateStreak(h.completedDates);
      if (streak > longestStreak) {
        longestStreak      = streak;
        longestStreakHabit = h;
      }
      // Week completions for this habit
      const doneThisWeek = h.completedDates.filter((d) => last7.has(d)).length;
      weekTotal += doneThisWeek;

      totalCompletions += h.completedDates.length;

      if (h.completedDates.includes(todayKey)) completedToday++;
    }

    const weekPossible = habits.length * 7;
    const weekRate     = weekPossible > 0
      ? Math.round((weekTotal / weekPossible) * 100)
      : 0;

    return {
      longestStreak,
      longestStreakHabit,
      weekTotal,
      weekPossible,
      weekRate,
      totalCompletions,
      completedToday,
    };
  }, [habits]);

  // ── Render ───────────────────────────────────────────────────────
  return (
    <SafeScreen>
      <ScrollView
        contentContainerStyle={styles.scroll}
        showsVerticalScrollIndicator={false}
      >
        {/* ── Header ── */}
        <View style={styles.header}>
          <Typography variant="h1">Statistik 📊</Typography>
          <Typography variant="body">Pantau perkembangan habit-mu</Typography>
        </View>

        {/* ── Top summary strip ── */}
        <View style={styles.summaryStrip}>
          {/* Longest streak */}
          <View style={styles.summaryTile}>
            <Typography variant="h1" color={COLORS.warning}>
              🔥 {stats.longestStreak}
            </Typography>
            <Typography variant="caption">Streak Terpanjang</Typography>
            {stats.longestStreakHabit && (
              <Typography variant="caption" color={COLORS.primaryLight}>
                {stats.longestStreakHabit.emoji} {stats.longestStreakHabit.name}
              </Typography>
            )}
          </View>

          {/* Week completions */}
          <View style={styles.summaryTile}>
            <Typography variant="h1" color={COLORS.accent}>
              {stats.weekTotal}
            </Typography>
            <Typography variant="caption">Selesai Minggu Ini</Typography>
            <Typography variant="caption" color={COLORS.primaryLight}>
              dari {stats.weekPossible} target
            </Typography>
          </View>
        </View>

        {/* ── Secondary stat row ── */}
        <View style={styles.secondaryRow}>
          <Card style={styles.secondaryCard}>
            <Typography variant="h2" color={COLORS.primary}>
              {stats.completedToday}
            </Typography>
            <Typography variant="caption">Selesai Hari Ini</Typography>
          </Card>

          <Card style={styles.secondaryCard}>
            <Typography variant="h2" color={COLORS.success}>
              {stats.weekRate}%
            </Typography>
            <Typography variant="caption">Rate Minggu Ini</Typography>
          </Card>

          <Card style={styles.secondaryCard}>
            <Typography variant="h2" color={COLORS.info}>
              {stats.totalCompletions}
            </Typography>
            <Typography variant="caption">Total Selesai</Typography>
          </Card>
        </View>

        {/* ── Weekly rate bar ── */}
        {habits.length > 0 && (
          <Card style={styles.weekBarCard}>
            <View style={styles.weekBarHeader}>
              <Typography variant="label">Konsistensi 7 Hari</Typography>
              <Typography variant="label" color={COLORS.accent}>
                {stats.weekRate}%
              </Typography>
            </View>
            <View style={styles.progressTrack}>
              <View
                style={[
                  styles.progressFill,
                  {
                    width: `${stats.weekRate}%`,
                    backgroundColor:
                      stats.weekRate >= 80
                        ? COLORS.success
                        : stats.weekRate >= 50
                        ? COLORS.warning
                        : COLORS.danger,
                  },
                ]}
              />
            </View>
          </Card>
        )}

        {/* ── Per-habit detail ── */}
        <View style={styles.section}>
          <Typography variant="h3" style={styles.sectionTitle}>
            Detail per Habit
          </Typography>

          {loading && (
            <Typography variant="body">Memuat data...</Typography>
          )}

          {!loading && habits.length === 0 && (
            <Card style={styles.emptyCard}>
              <Typography variant="body" style={styles.centerText}>
                Belum ada habit untuk ditampilkan statistiknya. 📈
              </Typography>
            </Card>
          )}

          {!loading &&
            habits.map((habit) => {
              const streak  = calculateStreak(habit.completedDates);
              const rate7   = calculateCompletionRate(habit.completedDates, 7);
              const rate30  = calculateCompletionRate(habit.completedDates, 30);

              return (
                <Card key={habit.id} style={styles.habitCard}>
                  {/* Title */}
                  <View style={styles.habitTitleRow}>
                    <View style={[styles.habitAccent, { backgroundColor: habit.color }]} />
                    <Typography variant="h2">{habit.emoji}</Typography>
                    <Typography variant="label" style={styles.habitName}>
                      {habit.name}
                    </Typography>
                    {habit.reminderTime && (
                      <Typography variant="caption" color={COLORS.primaryLight}>
                        🔔 {habit.reminderTime}
                      </Typography>
                    )}
                  </View>

                  {/* Stat chips */}
                  <View style={styles.chipRow}>
                    <View style={[styles.chip, { backgroundColor: COLORS.warning + '22' }]}>
                      <Typography variant="label" color={COLORS.warning}>
                        🔥 {streak}
                      </Typography>
                      <Typography variant="caption">Streak</Typography>
                    </View>
                    <View style={[styles.chip, { backgroundColor: COLORS.success + '22' }]}>
                      <Typography variant="label" color={COLORS.success}>
                        {rate7}%
                      </Typography>
                      <Typography variant="caption">7 Hari</Typography>
                    </View>
                    <View style={[styles.chip, { backgroundColor: COLORS.info + '22' }]}>
                      <Typography variant="label" color={COLORS.info}>
                        {rate30}%
                      </Typography>
                      <Typography variant="caption">30 Hari</Typography>
                    </View>
                    <View style={[styles.chip, { backgroundColor: COLORS.surfaceLight }]}>
                      <Typography variant="label" color={COLORS.textSecondary}>
                        {habit.completedDates.length}
                      </Typography>
                      <Typography variant="caption">Total</Typography>
                    </View>
                  </View>

                  {/* 7-day progress bar */}
                  <View style={styles.progressTrack}>
                    <View
                      style={[
                        styles.progressFill,
                        { width: `${rate7}%`, backgroundColor: habit.color },
                      ]}
                    />
                  </View>

                  {/* Streak calendar */}
                  <StreakCalendar
                    completedDates={habit.completedDates}
                    color={habit.color}
                  />
                </Card>
              );
            })}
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
    marginBottom: SPACING.xl,
    gap: SPACING.xs,
  },

  // Top summary strip (2 tiles)
  summaryStrip: {
    flexDirection: 'row',
    gap: SPACING.md,
    marginBottom: SPACING.md,
  },
  summaryTile: {
    flex: 1,
    backgroundColor: COLORS.surface,
    borderRadius: BORDER_RADIUS.lg,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: SPACING.base,
    gap: SPACING.xs,
    alignItems: 'center',
  },

  // Secondary stat row (3 cards)
  secondaryRow: {
    flexDirection: 'row',
    gap: SPACING.sm,
    marginBottom: SPACING.md,
  },
  secondaryCard: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: SPACING.base,
    gap: 4,
  },

  // Weekly bar card
  weekBarCard: {
    gap: SPACING.sm,
    marginBottom: SPACING.xl,
  },
  weekBarHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  progressTrack: {
    height: 8,
    backgroundColor: COLORS.surfaceLight,
    borderRadius: BORDER_RADIUS.full,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    borderRadius: BORDER_RADIUS.full,
  },

  // Section
  section: { gap: SPACING.md },
  sectionTitle: { marginBottom: SPACING.sm },

  // Empty
  emptyCard: { alignItems: 'center', paddingVertical: SPACING['2xl'] },
  centerText: { textAlign: 'center' },

  // Per-habit card
  habitCard: {
    gap: SPACING.md,
  },
  habitTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
  },
  habitAccent: {
    width: 4,
    height: 28,
    borderRadius: 2,
  },
  habitName: {
    flex: 1,
  },

  // Stat chips
  chipRow: {
    flexDirection: 'row',
    gap: SPACING.sm,
  },
  chip: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: SPACING.sm,
    borderRadius: BORDER_RADIUS.md,
    gap: 2,
  },
});

export default StatsScreen;
