// src/utils/storage.js
import AsyncStorage from '@react-native-async-storage/async-storage';

/** ─── Storage key ─────────────────────────────────────────────────── */
const HABITS_KEY = '@habit_tracker:habits';

// ─────────────────────────────────────────────────────────────────────
// Habit model shape (for reference / JSDoc)
// {
//   id:              string   — unique id (Date.now().toString())
//   name:            string   — display name
//   emoji:           string   — single emoji icon
//   color:           string   — hex color string
//   reminderTime:    string | null  — "HH:MM" 24-h format, null = no reminder
//   notificationId:  string | null  — Expo notification identifier
//   completedDates:  string[]       — array of "YYYY-MM-DD" strings
//   createdAt:       string         — ISO 8601 timestamp
// }
// ─────────────────────────────────────────────────────────────────────

/**
 * Retrieve all habits from AsyncStorage.
 * Returns an empty array if nothing is stored yet.
 *
 * @returns {Promise<Object[]>}
 */
export const getHabits = async () => {
  try {
    const raw = await AsyncStorage.getItem(HABITS_KEY);
    if (raw === null) return [];
    const parsed = JSON.parse(raw);
    // Ensure we always return an array even if data is corrupted
    return Array.isArray(parsed) ? parsed : [];
  } catch (error) {
    console.error('[storage] getHabits error:', error);
    return [];
  }
};

/**
 * Persist the full habits array to AsyncStorage.
 * This is the single source of truth writer — all mutations go through here.
 *
 * @param {Object[]} habits
 * @returns {Promise<boolean>} true on success
 */
export const saveHabits = async (habits) => {
  try {
    await AsyncStorage.setItem(HABITS_KEY, JSON.stringify(habits));
    return true;
  } catch (error) {
    console.error('[storage] saveHabits error:', error);
    return false;
  }
};

/**
 * Add a new habit and persist.
 * Merges caller-provided fields with safe defaults.
 *
 * @param {Object} habitFields - Partial habit object
 * @param {string} habitFields.name
 * @param {string} [habitFields.emoji='✅']
 * @param {string} [habitFields.color='#6C5CE7']
 * @param {string|null} [habitFields.reminderTime=null]
 * @param {string|null} [habitFields.notificationId=null]
 * @returns {Promise<Object>} The newly created habit
 */
export const addHabit = async ({
  name,
  emoji = '✅',
  color = '#6C5CE7',
  reminderTime = null,
  notificationId = null,
}) => {
  const newHabit = {
    id: Date.now().toString(),
    name: name.trim(),
    emoji,
    color,
    reminderTime,
    notificationId,
    completedDates: [],
    createdAt: new Date().toISOString(),
  };

  const current = await getHabits();
  const updated = [...current, newHabit];
  await saveHabits(updated);
  return newHabit;
};

/**
 * Delete a single habit by id and persist.
 *
 * @param {string} id - Habit id to remove
 * @returns {Promise<boolean>} true on success
 */
export const deleteHabit = async (id) => {
  try {
    const current = await getHabits();
    const updated = current.filter((h) => h.id !== id);
    return saveHabits(updated);
  } catch (error) {
    console.error('[storage] deleteHabit error:', error);
    return false;
  }
};

/**
 * Toggle completion for a habit on a given date (defaults to today).
 * If the date is already in completedDates it is removed (undo); otherwise added.
 *
 * @param {string} id        - Habit id
 * @param {string} [dateKey] - "YYYY-MM-DD" string; defaults to today
 * @returns {Promise<Object|null>} The updated habit, or null on failure
 */
export const markComplete = async (id, dateKey) => {
  try {
    const targetDate = dateKey ?? new Date().toISOString().split('T')[0];
    const current = await getHabits();

    let updatedHabit = null;
    const updated = current.map((h) => {
      if (h.id !== id) return h;

      const alreadyDone = h.completedDates.includes(targetDate);
      updatedHabit = {
        ...h,
        completedDates: alreadyDone
          ? h.completedDates.filter((d) => d !== targetDate)
          : [...h.completedDates, targetDate],
      };
      return updatedHabit;
    });

    if (!updatedHabit) {
      console.warn('[storage] markComplete: habit not found', id);
      return null;
    }

    await saveHabits(updated);
    return updatedHabit;
  } catch (error) {
    console.error('[storage] markComplete error:', error);
    return null;
  }
};

/**
 * Update arbitrary fields on a single habit and persist.
 * Useful for editing name, emoji, reminderTime, notificationId, etc.
 *
 * @param {string} id      - Habit id
 * @param {Object} updates - Partial fields to merge
 * @returns {Promise<Object|null>} The updated habit, or null on failure
 */
export const updateHabit = async (id, updates) => {
  try {
    const current = await getHabits();
    let updatedHabit = null;

    const updated = current.map((h) => {
      if (h.id !== id) return h;
      updatedHabit = { ...h, ...updates };
      return updatedHabit;
    });

    if (!updatedHabit) {
      console.warn('[storage] updateHabit: habit not found', id);
      return null;
    }

    await saveHabits(updated);
    return updatedHabit;
  } catch (error) {
    console.error('[storage] updateHabit error:', error);
    return null;
  }
};

/**
 * Wipe all habit data from AsyncStorage.
 * Used for reset / debug purposes.
 *
 * @returns {Promise<boolean>}
 */
export const clearAllHabits = async () => {
  try {
    await AsyncStorage.removeItem(HABITS_KEY);
    return true;
  } catch (error) {
    console.error('[storage] clearAllHabits error:', error);
    return false;
  }
};

// ─────────────────────────────────────────────────────────────────────
// Backward-compat shims
// ─────────────────────────────────────────────────────────────────────
// The original storage.js had generic saveData / loadData / removeData
// helpers. These were replaced by domain-specific functions (getHabits,
// saveHabits, etc.) but Metro bundler may still serve a cached module
// that tries to import the old names. Export them here to prevent
// "saveData is not a function" runtime crashes after a cache flush.

/**
 * Generic key-value save (JSON serialised). Use saveHabits() instead.
 * @param {string} key
 * @param {*} value
 */
export const saveData = async (key, value) => {
  try {
    await AsyncStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch (e) {
    console.error('[storage] saveData error:', e);
    return false;
  }
};

/**
 * Generic key-value load (JSON parsed). Use getHabits() instead.
 * @param {string} key
 * @returns {*|null}
 */
export const loadData = async (key) => {
  try {
    const raw = await AsyncStorage.getItem(key);
    return raw != null ? JSON.parse(raw) : null;
  } catch (e) {
    console.error('[storage] loadData error:', e);
    return null;
  }
};

/**
 * Generic key removal. Use clearAllHabits() instead.
 * @param {string} key
 */
export const removeData = async (key) => {
  try {
    await AsyncStorage.removeItem(key);
    return true;
  } catch (e) {
    console.error('[storage] removeData error:', e);
    return false;
  }
};

