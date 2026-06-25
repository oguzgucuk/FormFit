/**
 * HomeScreen — Main exercise listing page.
 */

import React, { useCallback } from 'react';
import {
  FlatList,
  StatusBar,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Colors, Spacing, Typography } from '@/constants/theme';
import { ExerciseCard } from '@/components/ui/ExerciseCard';
import { EXERCISES } from '@/data/exercises';
import { ExerciseConfig } from '@/types';

export default function HomeScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();

  const handleExercisePress = useCallback(
    (exercise: ExerciseConfig) => {
      router.push(`/exercise/${exercise.id}`);
    },
    [router]
  );

  const renderExerciseItem = useCallback(
    ({ item }: { item: ExerciseConfig }) => (
      <ExerciseCard exercise={item} onPress={handleExercisePress} />
    ),
    [handleExercisePress]
  );

  const keyExtractor = useCallback((item: ExerciseConfig) => item.id, []);

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      <StatusBar barStyle="light-content" backgroundColor={Colors.background} />

      {/* ── Header ── */}
      <View style={styles.header}>
        <View style={styles.headerTitleRow}>
          <Text style={styles.appLogo}>⚡</Text>
          <Text style={styles.appName}>FormFit</Text>
        </View>
        <Text style={styles.subtitle}>Canlı Form Analizi</Text>
      </View>

      {/* ── Section Title ── */}
      <View style={styles.sectionHeader}>
        <Text style={styles.sectionTitle}>Egzersizler</Text>
        <Text style={styles.sectionCount}>{EXERCISES.length} egzersiz</Text>
      </View>

      {/* ── Exercise List ── */}
      <FlatList
        data={EXERCISES}
        renderItem={renderExerciseItem}
        keyExtractor={keyExtractor}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  header: {
    paddingHorizontal: Spacing.containerPadding,
    paddingTop: Spacing.md,
    paddingBottom: Spacing.md,
  },
  headerTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
  },
  appLogo: {
    fontSize: 28,
  },
  appName: {
    ...Typography.headlineLg,
    color: Colors.textPrimary,
  },
  subtitle: {
    ...Typography.bodyMd,
    color: Colors.primary,
    marginTop: 2,
    marginLeft: 36,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: Spacing.containerPadding,
    paddingTop: Spacing.sm,
    paddingBottom: Spacing.sm,
  },
  sectionTitle: {
    ...Typography.headlineSm,
    color: Colors.textPrimary,
  },
  sectionCount: {
    ...Typography.labelMd,
    color: Colors.textTertiary,
  },
  listContent: {
    paddingHorizontal: Spacing.containerPadding,
    paddingBottom: 100,
  },
});
