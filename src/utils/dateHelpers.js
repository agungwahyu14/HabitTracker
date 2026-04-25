// src/utils/dateHelpers.js

/**
 * Returns today's date as a YYYY-MM-DD string
 */
export const getTodayKey = () => {
  return new Date().toISOString().split('T')[0];
};

/**
 * Format a Date object or ISO string to a readable label
 * e.g. "Senin, 25 Apr 2026"
 */
export const formatDateLabel = (date) => {
  const d = date instanceof Date ? date : new Date(date);
  return d.toLocaleDateString('id-ID', {
    weekday: 'long',
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
};

/**
 * Get the last N days as YYYY-MM-DD strings (today included)
 */
export const getLastNDays = (n = 7) => {
  const days = [];
  for (let i = n - 1; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    days.push(d.toISOString().split('T')[0]);
  }
  return days;
};

/**
 * Check if two Date values fall on the same calendar day
 */
export const isSameDay = (a, b) => {
  const da = a instanceof Date ? a : new Date(a);
  const db = b instanceof Date ? b : new Date(b);
  return (
    da.getFullYear() === db.getFullYear() &&
    da.getMonth() === db.getMonth() &&
    da.getDate() === db.getDate()
  );
};
