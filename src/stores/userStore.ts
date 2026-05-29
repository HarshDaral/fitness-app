// User Store - Zustand state management for user data
import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export interface UserProfile {
  id: string;
  email: string;
  name: string;
  age?: number;
  gender?: 'male' | 'female' | 'other';
  height?: number; // cm
  weight?: number; // kg
  goal?: 'muscle-gain' | 'fat-loss' | 'strength' | 'endurance' | 'recomp';
  experience?: 'beginner' | 'intermediate' | 'advanced';
  equipment?: string[];
  preferences: UserPreferences;
  onboardingCompleted: boolean;
}

export interface UserPreferences {
  units: 'metric' | 'imperial';
  theme: 'light' | 'dark' | 'system';
  notifications: {
    workoutReminders: boolean;
    mealReminders: boolean;
    progressUpdates: boolean;
    achievements: boolean;
  };
  privacy: {
    shareProgress: boolean;
    showOnLeaderboard: boolean;
    allowAIAnalysis: boolean;
  };
}

interface UserState {
  profile: UserProfile | null;
  isLoading: boolean;
  error: string | null;
  
  // Actions
  setProfile: (profile: UserProfile) => void;
  updateProfile: (updates: Partial<UserProfile>) => void;
  updatePreferences: (preferences: Partial<UserPreferences>) => void;
  completeOnboarding: () => void;
  clearProfile: () => void;
  setLoading: (loading: boolean) => void;
  setError: (error: string | null) => void;
}

export const useUserStore = create<UserState>()(
  persist(
    (set) => ({
      profile: null,
      isLoading: false,
      error: null,

      setProfile: (profile) => set({ profile, error: null }),

      updateProfile: (updates) =>
        set((state) => ({
          profile: state.profile
            ? { ...state.profile, ...updates }
            : null
        })),

      updatePreferences: (preferences) =>
        set((state) => ({
          profile: state.profile
            ? {
                ...state.profile,
                preferences: { ...state.profile.preferences, ...preferences }
              }
            : null
        })),

      completeOnboarding: () =>
        set((state) => ({
          profile: state.profile
            ? { ...state.profile, onboardingCompleted: true }
            : null
        })),

      clearProfile: () => set({ profile: null, error: null }),

      setLoading: (loading) => set({ isLoading: loading }),

      setError: (error) => set({ error })
    }),
    {
      name: 'user-store'
    }
  )
);
