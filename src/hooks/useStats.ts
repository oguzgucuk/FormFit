import { useState, useEffect, useCallback } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

const STATS_STORAGE_KEY = '@formfit_stats';

export interface ExerciseStat {
  exerciseId: string;
  reps: number;
}

export function useStats() {
  const [stats, setStats] = useState<ExerciseStat[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // Load stats from AsyncStorage
  const loadStats = useCallback(async () => {
    try {
      setIsLoading(true);
      const data = await AsyncStorage.getItem(STATS_STORAGE_KEY);
      if (data) {
        setStats(JSON.parse(data));
      }
    } catch (e) {
      console.error('Failed to load stats:', e);
    } finally {
      setIsLoading(false);
    }
  }, []);

  // Initial load
  useEffect(() => {
    loadStats();
  }, [loadStats]);

  // Add reps to an exercise
  const addSession = useCallback(async (exerciseId: string, addedReps: number) => {
    if (addedReps <= 0) return;

    try {
      const currentData = await AsyncStorage.getItem(STATS_STORAGE_KEY);
      let currentStats: ExerciseStat[] = currentData ? JSON.parse(currentData) : [];

      const existingIndex = currentStats.findIndex(s => s.exerciseId === exerciseId);
      if (existingIndex >= 0) {
        currentStats[existingIndex].reps += addedReps;
      } else {
        currentStats.push({ exerciseId, reps: addedReps });
      }

      await AsyncStorage.setItem(STATS_STORAGE_KEY, JSON.stringify(currentStats));
      setStats(currentStats); // Update local state immediately
    } catch (e) {
      console.error('Failed to save stats:', e);
    }
  }, []);

  // Clear all stats
  const clearStats = useCallback(async () => {
    try {
      await AsyncStorage.removeItem(STATS_STORAGE_KEY);
      setStats([]);
    } catch (e) {
      console.error('Failed to clear stats:', e);
    }
  }, []);

  return {
    stats,
    isLoading,
    addSession,
    clearStats,
    reloadStats: loadStats,
  };
}
