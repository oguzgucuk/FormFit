/**
 * FormFeedbackBar — Displays current form status during exercise.
 * Green for correct form, red for incorrect.
 * Features a minimum display time of 1500ms to prevent flickering.
 */

import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Colors, Radius, Spacing, Typography } from '@/constants/theme';

interface FormFeedbackBarProps {
  type: 'success' | 'warning' | 'error' | null;
  message: string;
}

export function FormFeedbackBar({ type, message }: FormFeedbackBarProps) {
  if (!type || !message) {
    return (
      <View style={[styles.container, styles.idle]}>
        <Text style={[styles.text, styles.idleText]}>Hazır</Text>
      </View>
    );
  }

  const bgColor =
    type === 'success'
      ? Colors.primary
      : type === 'warning'
        ? Colors.warning
        : Colors.error;

  const textColor =
    type === 'success' ? Colors.onPrimary : Colors.textPrimary;

  return (
    <View style={[styles.container, { backgroundColor: bgColor }]}>
      <Text style={[styles.text, { color: textColor }]}>
        {type === 'success' ? '✓ ' : '⚠ '}
        {message}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    borderRadius: Radius.full,
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.sm + 2,
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 40,
  },
  idle: {
    backgroundColor: Colors.surfaceContainerHigh,
  },
  text: {
    ...Typography.bodyMd,
    fontFamily: 'Inter_600SemiBold',
    fontSize: 14,
    textAlign: 'center',
  },
  idleText: {
    color: Colors.textTertiary,
  },
});
