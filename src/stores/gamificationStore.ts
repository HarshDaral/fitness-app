// Gamification Store - Zustand state management for XP, levels, and achievements
import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export interface Achievement {
  id: string;
  name: string;
  description: string;
  icon: string;
  category: 'workout' | 'nutrition' | 'streak' | 'progress' | 'social';
  target: number;
  progress: number;
  unlocked: boolean;
  unlockedAt?: Date;
}

export interface Streak {
  current: number;
  longest: number;
  lastActivityDate?: Date;
}

interface GamificationState {
  xp: number;
  level: number;
  achievements: Achievement[];
  streaks: {
    workout: Streak;
    nutrition: Streak;
    overall: Streak;
  };
  
  // Actions
  addXP: (amount: number, reason: string) => void;
  checkLevelUp: () => boolean;
  
  // Achievements
  updateAchievementProgress: (id: string, progress: number) => void;
  unlockAchievement: (id: string) => void;
  
  // Streaks
  updateStreak: (type: 'workout' | 'nutrition' | 'overall') => void;
  resetStreak: (type: 'workout' | 'nutrition' | 'overall') => void;
  
  // Queries
  getXPForNextLevel: () => number;
  getLevelProgress: () => number;
  getUnlockedAchievements: () => Achievement[];
  getLockedAchievements: () => Achievement[];
}

const calculateXPForLevel = (level: number): number => {
  return Math.floor(100 * Math.pow(1.5, level - 1));
};

const calculateLevel = (xp: number): number => {
  let level = 1;
  let totalXP = 0;
  
  while (totalXP + calculateXPForLevel(level) <= xp) {
    totalXP += calculateXPForLevel(level);
    level++;
  }
  
  return level;
};

export const useGamificationStore = create<GamificationState>()(
  persist(
    (set, get) => ({
      xp: 0,
      level: 1,
      achievements: [],
      streaks: {
        workout: { current: 0, longest: 0 },
        nutrition: { current: 0, longest: 0 },
        overall: { current: 0, longest: 0 }
      },

      addXP: (amount, reason) => {
        set((state) => {
          const newXP = state.xp + amount;
          const newLevel = calculateLevel(newXP);
          
          return {
            xp: newXP,
            level: newLevel
          };
        });
        
        // Check for level up
        get().checkLevelUp();
      },

      checkLevelUp: () => {
        const state = get();
        const calculatedLevel = calculateLevel(state.xp);
        
        if (calculatedLevel > state.level) {
          set({ level: calculatedLevel });
          return true;
        }
        
        return false;
      },

      updateAchievementProgress: (id, progress) =>
        set((state) => ({
          achievements: state.achievements.map((achievement) =>
            achievement.id === id
              ? { ...achievement, progress }
              : achievement
          )
        })),

      unlockAchievement: (id) =>
        set((state) => ({
          achievements: state.achievements.map((achievement) =>
            achievement.id === id
              ? {
                  ...achievement,
                  unlocked: true,
                  unlockedAt: new Date()
                }
              : achievement
          )
        })),

      updateStreak: (type) =>
        set((state) => {
          const streak = state.streaks[type];
          const newCurrent = streak.current + 1;
          const newLongest = Math.max(newCurrent, streak.longest);
          
          return {
            streaks: {
              ...state.streaks,
              [type]: {
                current: newCurrent,
                longest: newLongest,
                lastActivityDate: new Date()
              }
            }
          };
        }),

      resetStreak: (type) =>
        set((state) => ({
          streaks: {
            ...state.streaks,
            [type]: {
              ...state.streaks[type],
              current: 0
            }
          }
        })),

      getXPForNextLevel: () => {
        const state = get();
        return calculateXPForLevel(state.level + 1);
      },

      getLevelProgress: () => {
        const state = get();
        const currentLevelXP = calculateXPForLevel(state.level);
        const nextLevelXP = calculateXPForLevel(state.level + 1);
        
        // Calculate XP earned in current level
        let totalXPForCurrentLevel = 0;
        for (let i = 1; i < state.level; i++) {
          totalXPForCurrentLevel += calculateXPForLevel(i);
        }
        
        const xpInCurrentLevel = state.xp - totalXPForCurrentLevel;
        
        return (xpInCurrentLevel / nextLevelXP) * 100;
      },

      getUnlockedAchievements: () => {
        const state = get();
        return state.achievements.filter((a) => a.unlocked);
      },

      getLockedAchievements: () => {
        const state = get();
        return state.achievements.filter((a) => !a.unlocked);
      }
    }),
    {
      name: 'gamification-store'
    }
  )
);
