/**
 * ExerciseCard — A single exercise list item.
 * Features a green left accent border, icon, name, description,
 * and a play button. Designed per Stitch MCP "Kinetic Precision" theme.
 */

import React from 'react';
import {
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { Colors, Radius, Spacing, Typography } from '@/constants/theme';
import { ExerciseConfig } from '@/types';

interface ExerciseCardProps {
  exercise: ExerciseConfig;
  onPress: (exercise: ExerciseConfig) => void;
}

export function ExerciseCard({ exercise, onPress }: ExerciseCardProps) {
  return (
    <Pressable
      style={({ pressed }) => [
        styles.container,
        pressed && styles.containerPressed,
      ]}
      onPress={() => onPress(exercise)}
      accessibilityRole="button"
      accessibilityLabel={`${exercise.nameTr} egzersizini başlat`}
    >
      {/* Green left accent */}
      <View style={styles.accent} />

      {/* Icon */}
      <View style={styles.iconContainer}>
        <Text style={styles.icon}>{exercise.icon}</Text>
      </View>

      {/* Text content */}
      <View style={styles.textContainer}>
        <Text style={styles.name}>{exercise.nameTr}</Text>
        <Text style={styles.description} numberOfLines={1}>
          {exercise.descriptionTr}
        </Text>
      </View>

      {/* Play button */}
      <View style={styles.playButton}>
        <Text style={styles.playIcon}>▶</Text>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.card,
    borderRadius: Radius.lg,
    borderWidth: 1,
    borderColor: Colors.cardBorder,
    marginBottom: Spacing.sm,
    overflow: 'hidden',
    height: 76,
  },
  containerPressed: {
    backgroundColor: Colors.cardElevated,
    borderColor: Colors.outlineVariant,
  },
  accent: {
    width: 3,
    height: '100%',
    backgroundColor: Colors.primary,
    borderTopLeftRadius: Radius.lg,
    borderBottomLeftRadius: Radius.lg,
  },
  iconContainer: {
    width: 48,
    height: 48,
    borderRadius: Radius.md,
    backgroundColor: Colors.surfaceContainerLowest,
    justifyContent: 'center',
    alignItems: 'center',
    marginLeft: Spacing.md,
  },
  icon: {
    fontSize: 22,
  },
  textContainer: {
    flex: 1,
    marginLeft: Spacing.md,
    gap: 2,
  },
  name: {
    ...Typography.headlineSm,
    fontSize: 16,
    lineHeight: 22,
  },
  description: {
    ...Typography.bodySm,
    color: Colors.textTertiary,
  },
  playButton: {
    width: 40,
    height: 40,
    borderRadius: Radius.full,
    backgroundColor: Colors.liveBadgeBg,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: Spacing.md,
  },
  playIcon: {
    color: Colors.primary,
    fontSize: 14,
    marginLeft: 2, // Visual centering for play icon
  },
});
