// Workout Store - Zustand state management for workout tracking
import { create } from 'zustand';
import { subscribeWithSelector } from 'zustand/middleware';

export interface Exercise {
  id: string;
  name: string;
  sets: number;
  reps: number;
  weight?: number;
  rpe?: number;
  notes?: string;
  completed: boolean;
}

export interface Workout {
  id: string;
  userId: string;
  date: Date;
  name: string;
  exercises: Exercise[];
  duration?: number; // minutes
  completed: boolean;
  programId?: string;
}

export interface WorkoutTimer {
  isRunning: boolean;
  startTime?: Date;
  elapsedSeconds: number;
  restSeconds: number;
  isResting: boolean;
}

interface WorkoutState {
  currentWorkout: Workout | null;
  exercises: Exercise[];
  history: Workout[];
  timer: WorkoutTimer;
  isLoading: boolean;
  isSyncing: boolean;
  lastSyncedAt?: Date;
  
  // Actions
  startWorkout: (name: string, programId?: string) => void;
  addExercise: (exercise: Omit<Exercise, 'id' | 'completed'>) => void;
  updateExercise: (id: string, updates: Partial<Exercise>) => void;
  completeExercise: (id: string) => void;
  removeExercise: (id: string) => void;
  completeWorkout: () => void;
  cancelWorkout: () => void;
  
  // Timer actions
  startTimer: () => void;
  pauseTimer: () => void;
  resetTimer: () => void;
  startRest: (seconds: number) => void;
  
  // History actions
  loadHistory: (workouts: Workout[]) => void;
  addToHistory: (workout: Workout) => void;
  
  // Sync actions
  syncToSupabase: () => Promise<void>;
  syncFromSupabase: () => Promise<void>;
  setLoading: (loading: boolean) => void;
}

export const useWorkoutStore = create<WorkoutState>()(
  subscribeWithSelector((set, get) => ({
    currentWorkout: null,
    exercises: [],
    history: [],
    timer: {
      isRunning: false,
      elapsedSeconds: 0,
      restSeconds: 0,
      isResting: false
    },
    isLoading: false,
    isSyncing: false,

    startWorkout: (name, programId) => {
      const workout: Workout = {
        id: `workout-${Date.now()}`,
        userId: 'current-user', // TODO: Get from auth
        date: new Date(),
        name,
        exercises: [],
        completed: false,
        programId
      };
      set({ currentWorkout: workout, exercises: [] });
    },

    addExercise: (exercise) => {
      const newExercise: Exercise = {
        ...exercise,
        id: `exercise-${Date.now()}`,
        completed: false
      };
      set((state) => ({
        exercises: [...state.exercises, newExercise]
      }));
    },

    updateExercise: (id, updates) =>
      set((state) => ({
        exercises: state.exercises.map((ex) =>
          ex.id === id ? { ...ex, ...updates } : ex
        )
      })),

    completeExercise: (id) =>
      set((state) => ({
        exercises: state.exercises.map((ex) =>
          ex.id === id ? { ...ex, completed: true } : ex
        )
      })),

    removeExercise: (id) =>
      set((state) => ({
        exercises: state.exercises.filter((ex) => ex.id !== id)
      })),

    completeWorkout: () => {
      const state = get();
      if (!state.currentWorkout) return;

      const completedWorkout: Workout = {
        ...state.currentWorkout,
        exercises: state.exercises,
        duration: state.timer.elapsedSeconds / 60,
        completed: true
      };

      set({
        history: [completedWorkout, ...state.history],
        currentWorkout: null,
        exercises: [],
        timer: {
          isRunning: false,
          elapsedSeconds: 0,
          restSeconds: 0,
          isResting: false
        }
      });

      // Trigger sync
      get().syncToSupabase();
    },

    cancelWorkout: () =>
      set({
        currentWorkout: null,
        exercises: [],
        timer: {
          isRunning: false,
          elapsedSeconds: 0,
          restSeconds: 0,
          isResting: false
        }
      }),

    startTimer: () =>
      set((state) => ({
        timer: { ...state.timer, isRunning: true, startTime: new Date() }
      })),

    pauseTimer: () =>
      set((state) => ({
        timer: { ...state.timer, isRunning: false }
      })),

    resetTimer: () =>
      set({
        timer: {
          isRunning: false,
          elapsedSeconds: 0,
          restSeconds: 0,
          isResting: false
        }
      }),

    startRest: (seconds) =>
      set((state) => ({
        timer: {
          ...state.timer,
          isResting: true,
          restSeconds: seconds
        }
      })),

    loadHistory: (workouts) => set({ history: workouts }),

    addToHistory: (workout) =>
      set((state) => ({
        history: [workout, ...state.history]
      })),

    syncToSupabase: async () => {
      set({ isSyncing: true });
      try {
        // TODO: Implement Supabase sync
        console.log('Syncing to Supabase...');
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
        console.log('Loading from Supabase...');
      } catch (error) {
        console.error('Load error:', error);
      } finally {
        set({ isLoading: false });
      }
    },

    setLoading: (loading) => set({ isLoading: loading })
  }))
);

// Timer tick effect (call this in a useEffect)
export const useWorkoutTimer = () => {
  const { timer, startTimer } = useWorkoutStore();
  
  if (timer.isRunning) {
    const interval = setInterval(() => {
      useWorkoutStore.setState((state) => ({
        timer: {
          ...state.timer,
          elapsedSeconds: state.timer.elapsedSeconds + 1
        }
      }));
    }, 1000);
    
    return () => clearInterval(interval);
  }
};
