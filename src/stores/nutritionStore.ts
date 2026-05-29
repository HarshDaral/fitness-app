// Nutrition Store - Zustand state management for nutrition tracking
import { create } from 'zustand';
import { subscribeWithSelector } from 'zustand/middleware';

export interface MacroTargets {
  calories: number;
  protein: number;
  carbs: number;
  fats: number;
}

export interface Meal {
  id: string;
  userId: string;
  date: Date;
  name: string;
  type: 'breakfast' | 'lunch' | 'dinner' | 'snack';
  calories: number;
  protein: number;
  carbs: number;
  fats: number;
  foods: Food[];
}

export interface Food {
  id: string;
  name: string;
  serving: string;
  calories: number;
  protein: number;
  carbs: number;
  fats: number;
}

export interface DailyNutrition {
  date: Date;
  consumed: MacroTargets;
  target: MacroTargets;
  meals: Meal[];
  compliance: number; // 0-100
}

interface NutritionState {
  targets: MacroTargets;
  todayConsumed: MacroTargets;
  mealLog: Meal[];
  weeklyCompliance: number;
  isLoading: boolean;
  isSyncing: boolean;
  lastSyncedAt?: Date;
  
  // Actions
  setTargets: (targets: MacroTargets) => void;
  logMeal: (meal: Omit<Meal, 'id' | 'userId'>) => void;
  updateMeal: (id: string, updates: Partial<Meal>) => void;
  deleteMeal: (id: string) => void;
  
  // Calculations
  calculateRemaining: () => MacroTargets;
  calculateCompliance: () => number;
  getTodaysMeals: () => Meal[];
  
  // Sync actions
  syncToSupabase: () => Promise<void>;
  syncFromSupabase: () => Promise<void>;
  setLoading: (loading: boolean) => void;
}

export const useNutritionStore = create<NutritionState>()(
  subscribeWithSelector((set, get) => ({
    targets: {
      calories: 2000,
      protein: 150,
      carbs: 200,
      fats: 65
    },
    todayConsumed: {
      calories: 0,
      protein: 0,
      carbs: 0,
      fats: 0
    },
    mealLog: [],
    weeklyCompliance: 0,
    isLoading: false,
    isSyncing: false,

    setTargets: (targets) => set({ targets }),

    logMeal: (meal) => {
      const newMeal: Meal = {
        ...meal,
        id: `meal-${Date.now()}`,
        userId: 'current-user' // TODO: Get from auth
      };

      set((state) => {
        const updatedLog = [...state.mealLog, newMeal];
        const todaysMeals = updatedLog.filter(
          (m) => new Date(m.date).toDateString() === new Date().toDateString()
        );

        const todayConsumed = todaysMeals.reduce(
          (acc, m) => ({
            calories: acc.calories + m.calories,
            protein: acc.protein + m.protein,
            carbs: acc.carbs + m.carbs,
            fats: acc.fats + m.fats
          }),
          { calories: 0, protein: 0, carbs: 0, fats: 0 }
        );

        return {
          mealLog: updatedLog,
          todayConsumed
        };
      });

      // Trigger sync
      get().syncToSupabase();
    },

    updateMeal: (id, updates) =>
      set((state) => {
        const updatedLog = state.mealLog.map((m) =>
          m.id === id ? { ...m, ...updates } : m
        );

        const todaysMeals = updatedLog.filter(
          (m) => new Date(m.date).toDateString() === new Date().toDateString()
        );

        const todayConsumed = todaysMeals.reduce(
          (acc, m) => ({
            calories: acc.calories + m.calories,
            protein: acc.protein + m.protein,
            carbs: acc.carbs + m.carbs,
            fats: acc.fats + m.fats
          }),
          { calories: 0, protein: 0, carbs: 0, fats: 0 }
        );

        return {
          mealLog: updatedLog,
          todayConsumed
        };
      }),

    deleteMeal: (id) =>
      set((state) => {
        const updatedLog = state.mealLog.filter((m) => m.id !== id);

        const todaysMeals = updatedLog.filter(
          (m) => new Date(m.date).toDateString() === new Date().toDateString()
        );

        const todayConsumed = todaysMeals.reduce(
          (acc, m) => ({
            calories: acc.calories + m.calories,
            protein: acc.protein + m.protein,
            carbs: acc.carbs + m.carbs,
            fats: acc.fats + m.fats
          }),
          { calories: 0, protein: 0, carbs: 0, fats: 0 }
        );

        return {
          mealLog: updatedLog,
          todayConsumed
        };
      }),

    calculateRemaining: () => {
      const state = get();
      return {
        calories: state.targets.calories - state.todayConsumed.calories,
        protein: state.targets.protein - state.todayConsumed.protein,
        carbs: state.targets.carbs - state.todayConsumed.carbs,
        fats: state.targets.fats - state.todayConsumed.fats
      };
    },

    calculateCompliance: () => {
      const state = get();
      const { targets, todayConsumed } = state;

      // Calculate how close we are to targets (0-100)
      const calorieCompliance = Math.min(
        (todayConsumed.calories / targets.calories) * 100,
        100
      );
      const proteinCompliance = Math.min(
        (todayConsumed.protein / targets.protein) * 100,
        100
      );
      const carbCompliance = Math.min(
        (todayConsumed.carbs / targets.carbs) * 100,
        100
      );
      const fatCompliance = Math.min(
        (todayConsumed.fats / targets.fats) * 100,
        100
      );

      // Average compliance
      return (
        (calorieCompliance + proteinCompliance + carbCompliance + fatCompliance) / 4
      );
    },

    getTodaysMeals: () => {
      const state = get();
      return state.mealLog.filter(
        (m) => new Date(m.date).toDateString() === new Date().toDateString()
      );
    },

    syncToSupabase: async () => {
      set({ isSyncing: true });
      try {
        // TODO: Implement Supabase sync
        console.log('Syncing nutrition to Supabase...');
        set({ lastSyncedAt: new Date() });
      } catch (error) {
        console.error('Sync error:', error);
      } finally {
        set({ isSyncing: false });
      }
    },

    syncFromSupabase: async () => {
      set({ isLoading: true });
      try {
        // TODO: Implement Supabase sync
        console.log('Loading nutrition from Supabase...');
      } catch (error) {
        console.error('Load error:', error);
      } finally {
        set({ isLoading: false });
      }
    },

    setLoading: (loading) => set({ isLoading: loading })
  }))
);
