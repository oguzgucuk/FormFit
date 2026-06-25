/**
 * MetricCard — Shows a single metric value with a label.
 * Used in the camera/analysis screen's metrics panel.
 */

import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Colors, Radius, Spacing, Typography } from '@/constants/theme';

interface MetricCardProps {
  icon?: string;
  label: string;
  value: string;
  valueColor?: string;
}

export function MetricCard({
  icon,
  label,
  value,
  valueColor = Colors.textPrimary,
}: MetricCardProps) {
  return (
    <View style={styles.container}>
      {icon && <Text style={styles.icon}>{icon}</Text>}
      <Text style={[styles.value, { color: valueColor }]}>{value}</Text>
      <Text style={styles.label}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.card,
    borderRadius: Radius.lg,
    borderWidth: 1,
    borderColor: Colors.cardBorder,
    paddingVertical: Spacing.sm,
    paddingHorizontal: Spacing.sm,
    gap: 2,
  },
  icon: {
    fontSize: 16,
  },
  value: {
    ...Typography.counterMd,
    fontSize: 22,
    lineHeight: 28,
  },
  label: {
    ...Typography.labelSm,
    color: Colors.textTertiary,
  },
});
