/**
 * StatsScreen — Workout statistics dashboard.
 * Shows total reps per exercise for the current session.
 */

import React from 'react';
import {
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Colors, Spacing, Typography, Radius } from '@/constants/theme';
import { EXERCISES } from '@/data/exercises';
import { useStatsContext } from '@/context/StatsContext';

export default function StatsScreen() {
  const insets = useSafeAreaInsets();
  const { stats } = useStatsContext();

  const totalReps = Object.values(stats).reduce((sum, reps) => sum + reps, 0);
  const exerciseCount = Object.keys(stats).filter(k => stats[k] > 0).length;

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={[
        styles.content,
        { paddingTop: insets.top + Spacing.md },
      ]}
      showsVerticalScrollIndicator={false}
    >
      <StatusBar barStyle="light-content" backgroundColor={Colors.background} />

      {/* ── Header ── */}
      <View style={styles.header}>
        <Text style={styles.appName}>📊 İstatistikler</Text>
        <Text style={styles.subtitle}>Bu Oturum</Text>
      </View>

      {/* ── Summary Card ── */}
      <View style={styles.summaryCard}>
        <View style={styles.summaryItem}>
          <Text style={styles.summaryValue}>{totalReps}</Text>
          <Text style={styles.summaryLabel}>Toplam Tekrar</Text>
        </View>
        <View style={styles.divider} />
        <View style={styles.summaryItem}>
          <Text style={styles.summaryValue}>{exerciseCount}</Text>
          <Text style={styles.summaryLabel}>Egzersiz</Text>
        </View>
      </View>

      {/* ── Per-exercise breakdown ── */}
      <Text style={styles.sectionTitle}>Egzersiz Bazında</Text>

      {EXERCISES.map(ex => {
        const reps = stats[ex.id] || 0;
        const maxReps = Math.max(...Object.values(stats), 1);
        const barWidth = maxReps > 0 ? (reps / maxReps) * 100 : 0;

        return (
          <View key={ex.id} style={styles.statRow}>
            <View style={styles.statLeft}>
              <Text style={styles.statIcon}>{ex.icon}</Text>
              <View>
                <Text style={styles.statName}>{ex.nameTr}</Text>
                <Text style={styles.statReps}>{reps} tekrar</Text>
              </View>
            </View>
            {/* Bar */}
            <View style={styles.barContainer}>
              <View style={[styles.barFill, { width: `${barWidth}%` }]} />
            </View>
          </View>
        );
      })}

      {totalReps === 0 && (
        <View style={styles.emptyState}>
          <Text style={styles.emptyIcon}>🏋️</Text>
          <Text style={styles.emptyText}>
            Henüz egzersiz yapılmadı.{'\n'}Bir egzersiz başlatarak istatistiklerini burada gör!
          </Text>
        </View>
      )}

      <View style={{ height: 100 }} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  content: {
    paddingHorizontal: Spacing.containerPadding,
  },
  header: {
    paddingBottom: Spacing.lg,
  },
  appName: {
    ...Typography.headlineLg,
    color: Colors.textPrimary,
  },
  subtitle: {
    ...Typography.bodyMd,
    color: Colors.primary,
    marginTop: 2,
  },
  summaryCard: {
    flexDirection: 'row',
    backgroundColor: Colors.surfaceContainer,
    borderRadius: Radius.xl,
    paddingVertical: Spacing.lg,
    paddingHorizontal: Spacing.md,
    marginBottom: Spacing.xl,
    alignItems: 'center',
  },
  summaryItem: {
    flex: 1,
    alignItems: 'center',
  },
  summaryValue: {
    ...Typography.headlineLg,
    color: Colors.primary,
    fontSize: 32,
  },
  summaryLabel: {
    ...Typography.labelSm,
    color: Colors.textTertiary,
    marginTop: 4,
  },
  divider: {
    width: 1,
    height: 40,
    backgroundColor: Colors.surfaceBright,
  },
  sectionTitle: {
    ...Typography.headlineSm,
    color: Colors.textPrimary,
    marginBottom: Spacing.md,
  },
  statRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.surfaceContainer,
    borderRadius: Radius.lg,
    padding: Spacing.md,
    marginBottom: Spacing.sm,
    gap: Spacing.md,
  },
  statLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    width: 140,
  },
  statIcon: {
    fontSize: 24,
  },
  statName: {
    ...Typography.bodyMd,
    color: Colors.textPrimary,
    fontFamily: 'Inter_600SemiBold',
  },
  statReps: {
    ...Typography.labelSm,
    color: Colors.textTertiary,
  },
  barContainer: {
    flex: 1,
    height: 6,
    backgroundColor: Colors.surfaceBright,
    borderRadius: Radius.full,
    overflow: 'hidden',
  },
  barFill: {
    height: '100%',
    backgroundColor: Colors.primary,
    borderRadius: Radius.full,
  },
  emptyState: {
    alignItems: 'center',
    paddingTop: Spacing.xl,
    gap: Spacing.md,
  },
  emptyIcon: {
    fontSize: 56,
    opacity: 0.3,
  },
  emptyText: {
    ...Typography.bodyMd,
    color: Colors.textTertiary,
    textAlign: 'center',
    lineHeight: 22,
  },
});
