// src/context/HabitsContext.jsx
//
// Global shared state for the entire app.
// All three screens consume this context so mutations (add, delete,
// markComplete) are instantly visible everywhere without prop drilling
// or redundant AsyncStorage reads.
//
// Usage:
//   Wrap <App /> (or <NavigationContainer />) with <HabitsProvider />.
//   In any component: const { habits, addHabit, ... } = useHabitsContext();
//
import React, { createContext, useContext } from 'react';
import { useHabits } from '../hooks/useHabits';

// ─────────────────────────────────────────────────────────────────────
const HabitsContext = createContext(null);
// ─────────────────────────────────────────────────────────────────────

/**
 * Provider — mount once at the top of the component tree.
 * Internally runs useHabits() (which owns AsyncStorage + notifications)
 * and exposes everything through context.
 */
export const HabitsProvider = ({ children }) => {
  const habitsState = useHabits();
  return (
    <HabitsContext.Provider value={habitsState}>
      {children}
    </HabitsContext.Provider>
  );
};

/**
 * Consumer hook — call this in any screen or component.
 * Throws if used outside <HabitsProvider />.
 *
 * @returns {import('../hooks/useHabits').UseHabitsReturn}
 */
export const useHabitsContext = () => {
  const ctx = useContext(HabitsContext);
  if (!ctx) {
    throw new Error('useHabitsContext must be used within a <HabitsProvider />');
  }
  return ctx;
};
