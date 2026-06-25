/**
 * StatCard — Small stat display card for the stats bar.
 * Shows an icon, label, and value in a compact dark card.
 */

import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Colors, Radius, Spacing, Typography } from '@/constants/theme';

interface StatCardProps {
  icon: string;
  label: string;
  value: string;
}

export function StatCard({ icon, label, value }: StatCardProps) {
  return (
    <View style={styles.container}>
      <Text style={styles.icon}>{icon}</Text>
      <View style={styles.textContainer}>
        <Text style={styles.value}>{value}</Text>
        <Text style={styles.label}>{label}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.card,
    borderRadius: Radius.lg,
    borderWidth: 1,
    borderColor: Colors.cardBorder,
    paddingHorizontal: Spacing.sm,
    paddingVertical: Spacing.sm,
    gap: Spacing.xs,
  },
  icon: {
    fontSize: 18,
  },
  textContainer: {
    flex: 1,
  },
  value: {
    ...Typography.bodyMd,
    fontFamily: 'Sora_600SemiBold',
    color: Colors.textPrimary,
    fontSize: 13,
    lineHeight: 18,
  },
  label: {
    ...Typography.labelSm,
    color: Colors.textTertiary,
    fontSize: 9,
    lineHeight: 12,
  },
});
