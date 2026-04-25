// src/screens/HomeScreen.jsx
import React, { useState, useCallback } from 'react';
import {
  View,
  FlatList,
  TouchableOpacity,
  Text,
  StyleSheet,
  ActivityIndicator,
} from 'react-native';
import { SafeScreen, Typography, HabitCard, AddHabitModal } from '../components';
import { COLORS } from '../constants/colors';
import { SPACING, BORDER_RADIUS } from '../constants/spacing';
import { FONT_SIZES } from '../constants/typography';
import { useHabitsContext } from '../context/HabitsContext';
import { formatDateLabel, getTodayKey } from '../utils';

// ─────────────────────────────────────────────────────────────────────
const HomeScreen = () => {
  const {
    habits,
    loading,
    error,
    addHabit,
    deleteHabit,
    markComplete,
    isCompleted,
  } = useHabitsContext();

  const [modalVisible, setModalVisible] = useState(false);

  const todayKey   = getTodayKey();
  const todayLabel = formatDateLabel(new Date());

  const totalCount     = habits.length;
  const completedCount = habits.filter((h) => isCompleted(h.id, todayKey)).length;
  const pct            = totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0;

  // ── Handlers ────────────────────────────────────────────────────
  const handleSubmit = useCallback(async (fields) => {
    try {
      await addHabit(fields);
    } catch (e) {
      console.error('[HomeScreen] addHabit error:', e.message);
    }
  }, [addHabit]);

  const handleDelete = useCallback((habit) => {
    deleteHabit(habit.id);
  }, [deleteHabit]);

  // ── FlatList renderers ───────────────────────────────────────────
  const renderItem = useCallback(({ item: habit }) => (
    <HabitCard
      habit={habit}
      done={isCompleted(habit.id, todayKey)}
      onToggle={(id) => markComplete(id, todayKey)}
      onLongPress={() => handleDelete(habit)}
    />
  ), [isCompleted, markComplete, handleDelete, todayKey]);

  const keyExtractor = useCallback((item) => item.id, []);

  // ── Header component (passed as ListHeaderComponent) ────────────
  const ListHeader = (
    <View>
      {/* Title row */}
      <View style={styles.header}>
        <View>
          <Typography variant="caption" color={COLORS.primaryLight}>
            {todayLabel}
          </Typography>
          <Typography variant="h1">Halo! 👋</Typography>
        </View>

        {/* Circular progress indicator */}
        <View style={[styles.progressRing, { borderColor: pct === 100 ? COLORS.success : COLORS.primary }]}>
          <Typography variant="h3" color={pct === 100 ? COLORS.success : COLORS.primary}>
            {pct}%
          </Typography>
        </View>
      </View>

      {/* Daily progress bar */}
      {totalCount > 0 && (
        <View style={styles.progressSection}>
          <View style={styles.progressLabelRow}>
            <Typography variant="label">Hari ini</Typography>
            <Typography variant="caption" color={COLORS.textMuted}>
              {completedCount} / {totalCount} selesai
            </Typography>
          </View>
          <View style={styles.progressTrack}>
            <View style={[styles.progressFill, { width: `${pct}%` }]} />
          </View>
          {pct === 100 && (
            <Typography variant="caption" color={COLORS.success} style={styles.allDoneLabel}>
              🎉 Semua habit selesai hari ini!
            </Typography>
          )}
        </View>
      )}

      {/* Section title + add button */}
      <View style={styles.sectionHeader}>
        <Typography variant="h3">Habit Hari Ini</Typography>
        <TouchableOpacity
          onPress={() => setModalVisible(true)}
          style={styles.addChip}
        >
          <Text style={styles.addChipText}>+ Tambah</Text>
        </TouchableOpacity>
      </View>

      {/* Error banner */}
      {error && (
        <View style={styles.errorBanner}>
          <Typography variant="caption" color={COLORS.danger}>{error}</Typography>
        </View>
      )}
    </View>
  );

  // ── Empty state (passed as ListEmptyComponent) ───────────────────
  const ListEmpty = !loading ? (
    <TouchableOpacity
      onPress={() => setModalVisible(true)}
      style={styles.emptyState}
      activeOpacity={0.8}
    >
      <Text style={styles.emptyEmoji}>🎯</Text>
      <Typography variant="h3" style={styles.centerText}>
        Mulai tracking habit-mu!
      </Typography>
      <Typography variant="body" style={styles.centerText}>
        Tap untuk menambahkan habit pertamamu
      </Typography>
    </TouchableOpacity>
  ) : null;

  // ── Render ───────────────────────────────────────────────────────
  if (loading) {
    return (
      <SafeScreen style={styles.centered}>
        <ActivityIndicator size="large" color={COLORS.primary} />
        <Typography variant="body" style={{ marginTop: SPACING.md }}>
          Memuat habit...
        </Typography>
      </SafeScreen>
    );
  }

  return (
    <SafeScreen>
      <FlatList
        data={habits}
        keyExtractor={keyExtractor}
        renderItem={renderItem}
        ListHeaderComponent={ListHeader}
        ListEmptyComponent={ListEmpty}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
        // Avoid re-render on parent state change for non-list parts
        removeClippedSubviews={false}
      />

      {/* FAB — only when there are habits */}
      {totalCount > 0 && (
        <TouchableOpacity
          onPress={() => setModalVisible(true)}
          style={styles.fab}
          activeOpacity={0.85}
        >
          <Text style={styles.fabIcon}>＋</Text>
        </TouchableOpacity>
      )}

      {/* Modal */}
      <AddHabitModal
        visible={modalVisible}
        onClose={() => setModalVisible(false)}
        onSubmit={handleSubmit}
      />
    </SafeScreen>
  );
};

// ─────────────────────────────────────────────────────────────────────
const styles = StyleSheet.create({
  centered: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  listContent: {
    paddingHorizontal: SPACING.base,
    paddingBottom: SPACING['5xl'] + SPACING.xl,
  },

  // Header
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: SPACING.lg,
    marginBottom: SPACING.md,
  },
  progressRing: {
    width: 64,
    height: 64,
    borderRadius: BORDER_RADIUS.full,
    borderWidth: 2.5,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: COLORS.primary + '12',
  },

  // Progress bar
  progressSection: {
    marginBottom: SPACING.xl,
    gap: SPACING.xs,
  },
  progressLabelRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  progressTrack: {
    height: 8,
    backgroundColor: COLORS.surfaceLight,
    borderRadius: BORDER_RADIUS.full,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    backgroundColor: COLORS.primary,
    borderRadius: BORDER_RADIUS.full,
  },
  allDoneLabel: {
    textAlign: 'center',
    marginTop: SPACING.xs,
  },

  // Section header row
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: SPACING.md,
  },
  addChip: {
    backgroundColor: COLORS.primary + '22',
    borderWidth: 1,
    borderColor: COLORS.primary,
    borderRadius: BORDER_RADIUS.full,
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.xs,
  },
  addChipText: {
    fontSize: FONT_SIZES.sm,
    fontWeight: '700',
    color: COLORS.primaryLight,
  },

  // Error
  errorBanner: {
    backgroundColor: COLORS.danger + '18',
    borderRadius: BORDER_RADIUS.md,
    borderWidth: 1,
    borderColor: COLORS.danger,
    padding: SPACING.sm,
    marginBottom: SPACING.sm,
  },

  // Empty state
  emptyState: {
    alignItems: 'center',
    paddingVertical: SPACING['3xl'],
    backgroundColor: COLORS.surface,
    borderRadius: BORDER_RADIUS.xl,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderStyle: 'dashed',
    gap: SPACING.sm,
    marginTop: SPACING.sm,
  },
  emptyEmoji: { fontSize: 48 },
  centerText: { textAlign: 'center' },

  // FAB
  fab: {
    position: 'absolute',
    bottom: SPACING['2xl'],
    right: SPACING.base,
    width: 58,
    height: 58,
    borderRadius: BORDER_RADIUS.full,
    backgroundColor: COLORS.primary,
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 10,
    shadowColor: COLORS.primary,
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.45,
    shadowRadius: 12,
  },
  fabIcon: {
    fontSize: 28,
    color: COLORS.textPrimary,
    fontWeight: '300',
    lineHeight: 32,
  },
});

export default HomeScreen;
