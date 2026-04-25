// src/hooks/useHabits.js
import { useState, useEffect, useCallback, useRef } from 'react';
import {
  getHabits,
  addHabit as storageAddHabit,
  deleteHabit as storageDeleteHabit,
  markComplete as storageMarkComplete,
  updateHabit as storageUpdateHabit,
  clearAllHabits,
} from '../utils/storage';
import { useNotifications } from './useNotifications';

// ─────────────────────────────────────────────────────────────────────
// useHabits
// ─────────────────────────────────────────────────────────────────────
// Centralised state manager for the habits collection.
//
// Habit shape:
//   id:             string
//   name:           string
//   emoji:          string
//   color:          string (hex)
//   reminderTime:   string | null  — "HH:MM"
//   notificationId: string | null  — Expo notification identifier
//   completedDates: string[]       — ["YYYY-MM-DD", ...]
//   createdAt:      string         — ISO 8601
//
// Notification integration:
//   • On mount → requestPermission so the OS dialog fires once.
//   • addHabit({ ..., reminderTime }) → scheduleReminder → stores id
//     in notificationId field automatically.
//   • deleteHabit(id) → cancelReminder(habit.notificationId) first.
//   • updateHabit(id, { reminderTime }) → cancel old → schedule new.
// ─────────────────────────────────────────────────────────────────────

/**
 * @typedef {Object} Habit
 * @property {string}        id
 * @property {string}        name
 * @property {string}        emoji
 * @property {string}        color
 * @property {string|null}   reminderTime    - "HH:MM" or null
 * @property {string|null}   notificationId  - Expo notification id or null
 * @property {string[]}      completedDates  - ["YYYY-MM-DD"]
 * @property {string}        createdAt       - ISO 8601
 */

/**
 * Custom hook that owns the full habits lifecycle:
 * - load from AsyncStorage on mount
 * - expose CRUD + toggle actions
 * - each mutation updates local state optimistically, then persists
 * - notification scheduling / cancellation is handled transparently
 *
 * @returns {{
 *   habits: Habit[],
 *   loading: boolean,
 *   error: string|null,
 *   addHabit: (fields: Partial<Habit>) => Promise<Habit>,
 *   updateHabit: (id: string, updates: Partial<Habit>) => Promise<void>,
 *   deleteHabit: (id: string) => Promise<void>,
 *   markComplete: (id: string, dateKey?: string) => Promise<void>,
 *   isCompleted: (id: string, dateKey?: string) => boolean,
 *   refreshHabits: () => Promise<void>,
 *   clearAll: () => Promise<void>,
 * }}
 */
export const useHabits = () => {
  const [habits, setHabits] = useState(/** @type {Habit[]} */ ([]));
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(/** @type {string|null} */ (null));

  // Tracks whether initial load is complete — prevents spurious saves
  const initialized = useRef(false);

  // Notification helpers
  const {
    requestPermission,
    scheduleReminder,
    cancelReminder,
    cancelAllReminders,
  } = useNotifications();

  // ── Request permission on first mount ──────────────────────────
  useEffect(() => {
    requestPermission().then((granted) => {
      if (!granted) {
        console.warn(
          '[useHabits] Notification permission not granted. ' +
          'Reminders will not fire.'
        );
      }
    });
  }, [requestPermission]);

  // ── Initial load ────────────────────────────────────────────────
  const loadHabits = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const stored = await getHabits();
      setHabits(stored);
    } catch (err) {
      console.error('[useHabits] loadHabits error:', err);
      setError('Gagal memuat data habit.');
    } finally {
      initialized.current = true;
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadHabits();
  }, [loadHabits]);

  // ── Public: force refresh from storage ─────────────────────────
  const refreshHabits = useCallback(async () => {
    await loadHabits();
  }, [loadHabits]);

  // ── Add habit ──────────────────────────────────────────────────
  /**
   * Create and persist a new habit.
   * If `reminderTime` is provided, a daily notification is scheduled
   * automatically and the resulting `notificationId` is saved.
   *
   * @param {Object}      fields
   * @param {string}      fields.name
   * @param {string}      [fields.emoji='✅']
   * @param {string}      [fields.color='#6C5CE7']
   * @param {string|null} [fields.reminderTime=null] - "HH:MM"
   * @returns {Promise<Habit>}
   */
  const addHabit = useCallback(async ({
    name,
    emoji = '✅',
    color = '#6C5CE7',
    reminderTime = null,
  }) => {
    if (!name?.trim()) throw new Error('Nama habit tidak boleh kosong.');

    // ① Schedule notification BEFORE saving so we have the id
    let notificationId = null;
    if (reminderTime) {
      notificationId = await scheduleReminder(
        Date.now().toString(), // temp id — real id assigned by storage next
        name,
        emoji,
        reminderTime
      );
    }

    // ② Persist to AsyncStorage (storage generates the real habit.id)
    const newHabit = await storageAddHabit({
      name,
      emoji,
      color,
      reminderTime,
      notificationId,
    });

    // ③ Mirror in local state
    setHabits((prev) => [...prev, newHabit]);
    return newHabit;
  }, [scheduleReminder]);

  // ── Update habit fields ────────────────────────────────────────
  /**
   * Merge `updates` into an existing habit and persist.
   *
   * If `reminderTime` changes:
   *   - Old notification is cancelled.
   *   - New notification is scheduled (or not, if reminderTime → null).
   *   - `notificationId` in the update is set automatically.
   *
   * @param {string}         id
   * @param {Partial<Habit>} updates
   */
  const updateHabit = useCallback(async (id, updates) => {
    // Find the current habit to obtain old notificationId & fields
    const current = habits.find((h) => h.id === id);
    if (!current) {
      console.warn('[useHabits] updateHabit: habit not found', id);
      return;
    }

    let finalUpdates = { ...updates };

    // Handle reminderTime change
    const reminderChanged =
      'reminderTime' in updates &&
      updates.reminderTime !== current.reminderTime;

    if (reminderChanged) {
      // Cancel old notification
      if (current.notificationId) {
        await cancelReminder(current.notificationId);
      }

      // Schedule new notification (or clear if null)
      if (updates.reminderTime) {
        const newNotificationId = await scheduleReminder(
          id,
          updates.name ?? current.name,
          updates.emoji ?? current.emoji,
          updates.reminderTime
        );
        finalUpdates.notificationId = newNotificationId;
      } else {
        finalUpdates.notificationId = null;
      }
    }

    // Optimistic local update
    setHabits((prev) =>
      prev.map((h) => (h.id === id ? { ...h, ...finalUpdates } : h))
    );

    const result = await storageUpdateHabit(id, finalUpdates);
    if (!result) {
      console.warn('[useHabits] updateHabit failed, rolling back...');
      await loadHabits();
    }
  }, [habits, scheduleReminder, cancelReminder, loadHabits]);

  // ── Delete habit ───────────────────────────────────────────────
  /**
   * Remove a habit by id.
   * Cancels its scheduled notification before deleting from storage.
   *
   * @param {string} id
   */
  const deleteHabit = useCallback(async (id) => {
    // Find habit first to get notificationId
    const target = habits.find((h) => h.id === id);

    // Cancel notification BEFORE removing from state
    if (target?.notificationId) {
      await cancelReminder(target.notificationId);
    }

    // Optimistic local state update
    setHabits((prev) => prev.filter((h) => h.id !== id));

    const success = await storageDeleteHabit(id);
    if (!success) {
      console.warn('[useHabits] deleteHabit failed, rolling back...');
      await loadHabits();
    }
  }, [habits, cancelReminder, loadHabits]);

  // ── Mark complete / toggle ─────────────────────────────────────
  /**
   * Toggle the completion status of a habit for `dateKey`.
   * Defaults to today if `dateKey` is omitted.
   *
   * @param {string}  id
   * @param {string}  [dateKey] - "YYYY-MM-DD"; defaults to today
   */
  const markComplete = useCallback(async (id, dateKey) => {
    const targetDate = dateKey ?? new Date().toISOString().split('T')[0];

    // Optimistic update
    setHabits((prev) =>
      prev.map((h) => {
        if (h.id !== id) return h;
        const done = h.completedDates.includes(targetDate);
        return {
          ...h,
          completedDates: done
            ? h.completedDates.filter((d) => d !== targetDate)
            : [...h.completedDates, targetDate],
        };
      })
    );

    const result = await storageMarkComplete(id, targetDate);
    if (!result) {
      console.warn('[useHabits] markComplete failed, rolling back...');
      await loadHabits();
    }
  }, [loadHabits]);

  // ── isCompleted helper ─────────────────────────────────────────
  /**
   * Returns true if the habit with `id` is completed on `dateKey`.
   * Synchronous — reads directly from local state.
   *
   * @param {string}  id
   * @param {string}  [dateKey] - "YYYY-MM-DD"; defaults to today
   * @returns {boolean}
   */
  const isCompleted = useCallback((id, dateKey) => {
    const targetDate = dateKey ?? new Date().toISOString().split('T')[0];
    const habit = habits.find((h) => h.id === id);
    return habit?.completedDates.includes(targetDate) ?? false;
  }, [habits]);

  // ── Clear all ──────────────────────────────────────────────────
  /**
   * Wipe all habits from state, storage, AND cancel all notifications.
   * Primarily for dev / reset flows.
   */
  const clearAll = useCallback(async () => {
    await cancelAllReminders();
    setHabits([]);
    await clearAllHabits();
  }, [cancelAllReminders]);

  // ─────────────────────────────────────────────────────────────
  return {
    habits,
    loading,
    error,
    addHabit,
    updateHabit,
    deleteHabit,
    markComplete,
    isCompleted,
    refreshHabits,
    clearAll,
  };
};
