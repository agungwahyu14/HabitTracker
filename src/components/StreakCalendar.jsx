// src/components/StreakCalendar.jsx
import React, { useMemo } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { COLORS } from '../constants/colors';
import { SPACING, BORDER_RADIUS } from '../constants/spacing';
import { FONT_SIZES } from '../constants/typography';

// ─────────────────────────────────────────────────────────────────────
// Helpers
// ─────────────────────────────────────────────────────────────────────
const DAY_LABELS = ['Min', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab'];

/**
 * Build a grid for a given month.
 * Returns an array of 6×7 cells where each cell is either:
 *   null  → empty leading/trailing padding
 *   { day: number, dateKey: string, isToday: boolean }
 */
const buildMonthGrid = (year, month) => {
  const todayKey = new Date().toISOString().split('T')[0];
  const firstDay = new Date(year, month, 1);
  const lastDay = new Date(year, month + 1, 0);
  const startOffset = firstDay.getDay(); // 0=Sun
  const totalDays = lastDay.getDate();

  const cells = [];

  // Leading empty cells
  for (let i = 0; i < startOffset; i++) {
    cells.push(null);
  }

  // Day cells
  for (let d = 1; d <= totalDays; d++) {
    const month0 = String(month + 1).padStart(2, '0');
    const day0 = String(d).padStart(2, '0');
    const dateKey = `${year}-${month0}-${day0}`;
    cells.push({ day: d, dateKey, isToday: dateKey === todayKey });
  }

  // Trailing empty cells to fill the last row
  while (cells.length % 7 !== 0) {
    cells.push(null);
  }

  return cells;
};

const MONTH_NAMES = [
  'Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni',
  'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember',
];

// ─────────────────────────────────────────────────────────────────────
// StreakCalendar
// ─────────────────────────────────────────────────────────────────────
/**
 * Renders a full calendar grid for the current month.
 * Highlights dates present in `completedDates` using the habit's color.
 * Today's date always has a distinct outline ring.
 *
 * Props:
 *  @param {string[]}  completedDates  - Array of "YYYY-MM-DD" strings
 *  @param {string}    [color]         - Hex color for completed cells (default primary)
 *  @param {number}    [year]          - Override year  (default: current)
 *  @param {number}    [month]         - Override month 0-based (default: current)
 */
const StreakCalendar = ({
  completedDates = [],
  color = COLORS.primary,
  year: yearProp,
  month: monthProp,
}) => {
  const now = new Date();
  const year = yearProp ?? now.getFullYear();
  const month = monthProp ?? now.getMonth();

  const completedSet = useMemo(
    () => new Set(completedDates),
    [completedDates]
  );

  const grid = useMemo(
    () => buildMonthGrid(year, month),
    [year, month]
  );

  // Stats for the month
  const monthStr = String(month + 1).padStart(2, '0');
  const doneThisMonth = completedDates.filter((d) =>
    d.startsWith(`${year}-${monthStr}`)
  ).length;
  const totalDays = new Date(year, month + 1, 0).getDate();

  return (
    <View style={styles.container}>
      {/* ── Month header ── */}
      <View style={styles.monthHeader}>
        <Text style={styles.monthTitle}>
          {MONTH_NAMES[month]} {year}
        </Text>
        <View style={styles.monthStat}>
          <Text style={[styles.monthStatNum, { color }]}>
            {doneThisMonth}
          </Text>
          <Text style={styles.monthStatLabel}>/{totalDays} hari</Text>
        </View>
      </View>

      {/* ── Day-of-week labels ── */}
      <View style={styles.dayLabelsRow}>
        {DAY_LABELS.map((label) => (
          <View key={label} style={styles.dayLabelCell}>
            <Text style={styles.dayLabel}>{label}</Text>
          </View>
        ))}
      </View>

      {/* ── Calendar grid ── */}
      <View style={styles.grid}>
        {grid.map((cell, idx) => {
          if (!cell) {
            // Empty leading/trailing cell
            return <View key={`empty-${idx}`} style={styles.cell} />;
          }

          const isDone = completedSet.has(cell.dateKey);
          const isFuture =
            cell.dateKey > new Date().toISOString().split('T')[0];

          return (
            <View
              key={cell.dateKey}
              style={[
                styles.cell,
                isDone && { backgroundColor: color },
                cell.isToday && !isDone && styles.todayCell,
                isFuture && styles.futureCell,
              ]}
            >
              {/* Inner glow for done cells */}
              {isDone && (
                <View
                  style={[styles.doneGlow, { backgroundColor: color + '44' }]}
                />
              )}

              <Text
                style={[
                  styles.cellText,
                  isDone && styles.cellTextDone,
                  cell.isToday && !isDone && styles.cellTextToday,
                  isFuture && styles.cellTextFuture,
                ]}
              >
                {cell.day}
              </Text>

              {/* Today marker dot */}
              {cell.isToday && (
                <View
                  style={[
                    styles.todayDot,
                    { backgroundColor: isDone ? COLORS.textPrimary : color },
                  ]}
                />
              )}
            </View>
          );
        })}
      </View>

      {/* ── Legend ── */}
      <View style={styles.legend}>
        <View style={styles.legendItem}>
          <View style={[styles.legendDot, { backgroundColor: color }]} />
          <Text style={styles.legendText}>Selesai</Text>
        </View>
        <View style={styles.legendItem}>
          <View style={[styles.legendDot, styles.legendDotToday]} />
          <Text style={styles.legendText}>Hari ini</Text>
        </View>
        <View style={styles.legendItem}>
          <View style={[styles.legendDot, styles.legendDotEmpty]} />
          <Text style={styles.legendText}>Belum</Text>
        </View>
      </View>
    </View>
  );
};

// ─────────────────────────────────────────────────────────────────────
// Styles
// ─────────────────────────────────────────────────────────────────────
const CELL_SIZE = 40;

const styles = StyleSheet.create({
  container: {
    backgroundColor: COLORS.surface,
    borderRadius: BORDER_RADIUS.xl,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: SPACING.base,
    gap: SPACING.sm,
  },

  // Month header
  monthHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: SPACING.xs,
  },
  monthTitle: {
    fontSize: FONT_SIZES.lg,
    fontWeight: '700',
    color: COLORS.textPrimary,
  },
  monthStat: {
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: 2,
  },
  monthStatNum: {
    fontSize: FONT_SIZES.xl,
    fontWeight: '800',
  },
  monthStatLabel: {
    fontSize: FONT_SIZES.sm,
    color: COLORS.textMuted,
  },

  // Day labels row
  dayLabelsRow: {
    flexDirection: 'row',
    marginBottom: SPACING.xs,
  },
  dayLabelCell: {
    flex: 1,
    alignItems: 'center',
  },
  dayLabel: {
    fontSize: FONT_SIZES.xs,
    fontWeight: '600',
    color: COLORS.textMuted,
    textTransform: 'uppercase',
    letterSpacing: 0.3,
  },

  // Grid
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  cell: {
    width: `${100 / 7}%`,
    aspectRatio: 1,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: BORDER_RADIUS.md,
    position: 'relative',
    overflow: 'hidden',
  },
  todayCell: {
    borderWidth: 1.5,
    borderColor: COLORS.primary,
    borderRadius: BORDER_RADIUS.md,
  },
  futureCell: {
    opacity: 0.3,
  },
  doneGlow: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    borderRadius: BORDER_RADIUS.md,
  },
  cellText: {
    fontSize: FONT_SIZES.sm,
    fontWeight: '500',
    color: COLORS.textSecondary,
    zIndex: 1,
  },
  cellTextDone: {
    color: COLORS.textPrimary,
    fontWeight: '800',
  },
  cellTextToday: {
    color: COLORS.primaryLight,
    fontWeight: '700',
  },
  cellTextFuture: {
    color: COLORS.textMuted,
  },
  todayDot: {
    position: 'absolute',
    bottom: 3,
    width: 4,
    height: 4,
    borderRadius: 2,
  },

  // Legend
  legend: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: SPACING.base,
    marginTop: SPACING.xs,
    paddingTop: SPACING.sm,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
  },
  legendItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.xs,
  },
  legendDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
  },
  legendDotToday: {
    backgroundColor: 'transparent',
    borderWidth: 1.5,
    borderColor: COLORS.primary,
  },
  legendDotEmpty: {
    backgroundColor: COLORS.surfaceLight,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  legendText: {
    fontSize: FONT_SIZES.xs,
    color: COLORS.textMuted,
    fontWeight: '500',
  },
});

export default StreakCalendar;
