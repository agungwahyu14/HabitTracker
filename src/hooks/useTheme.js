// src/hooks/useTheme.js
import { useColorScheme } from 'react-native';
import { COLORS } from '../constants/colors';

/**
 * Simple theme hook — currently returns dark theme tokens.
 * Extend to support light mode when needed.
 */
export const useTheme = () => {
  const scheme = useColorScheme();
  // Always dark for now; swap tokens here if you add light mode.
  return {
    colors: COLORS,
    isDark: true,
  };
};
