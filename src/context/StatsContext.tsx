import React, { createContext, useContext, useState, ReactNode } from 'react';

interface StatsContextType {
  stats: Record<string, number>;
  addReps: (exerciseId: string, reps: number) => void;
  clearStats: () => void;
}

const StatsContext = createContext<StatsContextType | undefined>(undefined);

export function StatsProvider({ children }: { children: ReactNode }) {
  // Store reps mapped by exercise ID. e.g., { 'squat': 15, 'biceps-curl': 20 }
  const [stats, setStats] = useState<Record<string, number>>({});

  const addReps = (exerciseId: string, reps: number) => {
    if (reps <= 0) return;
    setStats((prev) => ({
      ...prev,
      [exerciseId]: (prev[exerciseId] || 0) + reps,
    }));
  };

  const clearStats = () => {
    setStats({});
  };

  return (
    <StatsContext.Provider value={{ stats, addReps, clearStats }}>
      {children}
    </StatsContext.Provider>
  );
}

export function useStatsContext() {
  const context = useContext(StatsContext);
  if (context === undefined) {
    throw new Error('useStatsContext must be used within a StatsProvider');
  }
  return context;
}
