// src/components/common/Typography.jsx
import React from 'react';
import { Text, StyleSheet } from 'react-native';
import { COLORS } from '../../constants/colors';
import { FONT_SIZES } from '../../constants/typography';

/**
 * Reusable text component with preset variants.
 * variant: 'h1' | 'h2' | 'h3' | 'body' | 'caption' | 'label'
 */
const Typography = ({ variant = 'body', children, style, color, ...props }) => {
  return (
    <Text
      style={[
        styles.base,
        styles[variant],
        color ? { color } : null,
        style,
      ]}
      {...props}
    >
      {children}
    </Text>
  );
};

const styles = StyleSheet.create({
  base: {
    color: COLORS.textPrimary,
  },
  h1: {
    fontSize: FONT_SIZES['3xl'],
    fontWeight: '800',
    letterSpacing: -0.5,
  },
  h2: {
    fontSize: FONT_SIZES['2xl'],
    fontWeight: '700',
  },
  h3: {
    fontSize: FONT_SIZES.xl,
    fontWeight: '600',
  },
  body: {
    fontSize: FONT_SIZES.base,
    fontWeight: '400',
    color: COLORS.textSecondary,
    lineHeight: FONT_SIZES.base * 1.5,
  },
  caption: {
    fontSize: FONT_SIZES.sm,
    fontWeight: '400',
    color: COLORS.textMuted,
  },
  label: {
    fontSize: FONT_SIZES.md,
    fontWeight: '600',
    letterSpacing: 0.3,
  },
});

export default Typography;
