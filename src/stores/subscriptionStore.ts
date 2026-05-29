// Subscription Store - Zustand state management for subscription and feature gating
import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export type SubscriptionTier = 'free' | 'pro';

export interface SubscriptionState {
  tier: SubscriptionTier;
  features: FeatureFlags;
  subscriptionId?: string;
  expiresAt?: Date;
  cancelAtPeriodEnd: boolean;
  
  // Actions
  setTier: (tier: SubscriptionTier) => void;
  setSubscription: (subscription: {
    tier: SubscriptionTier;
    subscriptionId: string;
    expiresAt: Date;
    cancelAtPeriodEnd: boolean;
  }) => void;
  cancelSubscription: () => void;
  canAccess: (feature: string) => boolean;
}

export interface FeatureFlags {
  // Pro features
  projections: boolean;
  unlimitedInsights: boolean;
  customWorkoutPlans: boolean;
  carbCycling: boolean;
  mealPrepStrategy: boolean;
  groceryOptimization: boolean;
  advancedAnalytics: boolean;
  exportData: boolean;
  
  // Free features (always true)
  basicWorkouts: boolean;
  basicNutrition: boolean;
  progressTracking: boolean;
  aiInsights: boolean; // Limited to 3/day
}

const FREE_FEATURES: FeatureFlags = {
  projections: false,
  unlimitedInsights: false,
  customWorkoutPlans: false,
  carbCycling: false,
  mealPrepStrategy: false,
  groceryOptimization: false,
  advancedAnalytics: false,
  exportData: false,
  basicWorkouts: true,
  basicNutrition: true,
  progressTracking: true,
  aiInsights: true
};

const PRO_FEATURES: FeatureFlags = {
  projections: true,
  unlimitedInsights: true,
  customWorkoutPlans: true,
  carbCycling: true,
  mealPrepStrategy: true,
  groceryOptimization: true,
  advancedAnalytics: true,
  exportData: true,
  basicWorkouts: true,
  basicNutrition: true,
  progressTracking: true,
  aiInsights: true
};

export const useSubscriptionStore = create<SubscriptionState>()(
  persist(
    (set, get) => ({
      tier: 'free',
      features: FREE_FEATURES,
      cancelAtPeriodEnd: false,

      setTier: (tier) =>
        set({
          tier,
          features: tier === 'pro' ? PRO_FEATURES : FREE_FEATURES
        }),

      setSubscription: (subscription) =>
        set({
          tier: subscription.tier,
          features: subscription.tier === 'pro' ? PRO_FEATURES : FREE_FEATURES,
          subscriptionId: subscription.subscriptionId,
          expiresAt: subscription.expiresAt,
          cancelAtPeriodEnd: subscription.cancelAtPeriodEnd
        }),

      cancelSubscription: () =>
        set({ cancelAtPeriodEnd: true }),

      canAccess: (feature) => {
        const state = get();
        return state.features[feature as keyof FeatureFlags] || false;
      }
    }),
    {
      name: 'subscription-store'
    }
  )
);
