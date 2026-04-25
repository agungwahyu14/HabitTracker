// src/components/common/SafeScreen.jsx
import React from 'react';
import { StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { COLORS } from '../../constants/colors';

/**
 * Wraps content in a SafeAreaView (from react-native-safe-area-context)
 * with the app's background colour.
 *
 * Props:
 *   children  — screen content
 *   style     — additional style overrides on the root SafeAreaView
 *   edges     — which sides get inset padding applied
 *               default: ['top', 'left', 'right']
 *               pass ['top','bottom','left','right'] if the screen
 *               does not sit inside a tab navigator.
 */
const SafeScreen = ({
  children,
  style,
  edges = ['top', 'left', 'right'],
}) => {
  return (
    <SafeAreaView
      style={[styles.container, style]}
      edges={edges}
    >
      {children}
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
});

export default SafeScreen;

