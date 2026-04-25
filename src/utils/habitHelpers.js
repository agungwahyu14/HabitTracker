// src/utils/habitHelpers.js
import { getTodayKey, getLastNDays } from './dateHelpers';

/**
 * Calculate the current streak (consecutive days completed up to today)
 */
export const calculateStreak = (completedDates = []) => {
  if (!completedDates.length) return 0;

  const sorted = [...completedDates].sort((a, b) => (a < b ? 1 : -1));
  let streak = 0;
  let cursor = new Date();

  for (const dateStr of sorted) {
    const d = new Date(dateStr);
    const diff = Math.round((cursor - d) / (1000 * 60 * 60 * 24));
    if (diff === streak) {
      streak++;
    } else {
      break;
    }
  }
  return streak;
};

/**
 * Calculate completion rate over the last N days (0–100)
 */
export const calculateCompletionRate = (completedDates = [], days = 7) => {
  const window = getLastNDays(days);
  const completedSet = new Set(completedDates);
  const completed = window.filter((d) => completedSet.has(d)).length;
  return Math.round((completed / days) * 100);
};

/**
 * Check if habit is completed today
 */
export const isCompletedToday = (completedDates = []) => {
  return completedDates.includes(getTodayKey());
};
