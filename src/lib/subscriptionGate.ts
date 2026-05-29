// Subscription Gate - Feature access control and upgrade prompts
import { SubscriptionTier } from '@/stores/subscriptionStore';

export class SubscriptionGate {
  constructor(private tier: SubscriptionTier) {}

  /**
   * Check if user can access a feature
   */
  canAccess(feature: string): boolean {
    if (this.tier === 'pro') return true;

    const freeFeatures = [
      'basicWorkouts',
      'basicNutrition',
      'progressTracking',
      'aiInsights' // Limited
    ];

    return freeFeatures.includes(feature);
  }

  /**
   * Get daily insight limit
   */
  getDailyInsightLimit(): number {
    return this.tier === 'free' ? 3 : Infinity;
  }

  /**
   * Get historical data limit (days)
   */
  getHistoricalDataLimit(): number {
    return this.tier === 'free' ? 30 : Infinity;
  }

  /**
   * Check if should show upgrade prompt
   */
  shouldShowUpgradePrompt(feature: string): boolean {
    const proFeatures = [
      'projections',
      'unlimitedInsights',
      'customWorkoutPlans',
      'carbCycling',
      'mealPrepStrategy',
      'groceryOptimization',
      'advancedAnalytics',
      'exportData'
    ];

    return this.tier === 'free' && proFeatures.includes(feature);
  }

  /**
   * Get upgrade prompt message
   */
  getUpgradePrompt(feature: string): {
    title: string;
    message: string;
    benefits: string[];
  } {
    const prompts: Record<string, any> = {
      projections: {
        title: 'Unlock Progress Projections',
        message: 'See where you\'ll be in 8 weeks with AI-powered predictions',
        benefits: [
          '8-week weight projections',
          'Muscle gain estimates',
          'Fat loss forecasts',
          'Confidence intervals'
        ]
      },
      unlimitedInsights: {
        title: 'Get Unlimited AI Insights',
        message: 'Free tier is limited to 3 insights per day',
        benefits: [
          'Unlimited daily insights',
          'Priority analysis',
          'Advanced recommendations',
          'Personalized coaching'
        ]
      },
      customWorkoutPlans: {
        title: 'Create Custom Workout Plans',
        message: 'Design programs tailored to your exact needs',
        benefits: [
          'Fully customizable programs',
          'Exercise library access',
          'Progressive overload tracking',
          'Program templates'
        ]
      },
      carbCycling: {
        title: 'Advanced Nutrition Strategies',
        message: 'Optimize your diet with carb cycling and meal timing',
        benefits: [
          'Carb cycling protocols',
          'Meal timing optimization',
          'Macro periodization',
          'Performance nutrition'
        ]
      },
      mealPrepStrategy: {
        title: 'Meal Prep Made Easy',
        message: 'Save time with intelligent meal prep planning',
        benefits: [
          'Weekly meal prep plans',
          'Batch cooking guides',
          'Storage instructions',
          'Time optimization'
        ]
      },
      groceryOptimization: {
        title: 'Smart Grocery Shopping',
        message: 'Optimize your grocery list and save money',
        benefits: [
          'Consolidated shopping lists',
          'Cost optimization',
          'Seasonal substitutions',
          'Bulk buying recommendations'
        ]
      },
      advancedAnalytics: {
        title: 'Advanced Analytics Dashboard',
        message: 'Deep dive into your fitness data',
        benefits: [
          'Detailed progress charts',
          'Trend analysis',
          'Performance metrics',
          'Comparative analytics'
        ]
      },
      exportData: {
        title: 'Export Your Data',
        message: 'Download and own your fitness data',
        benefits: [
          'CSV/JSON export',
          'Full data ownership',
          'Backup your progress',
          'Share with coaches'
        ]
      }
    };

    return prompts[feature] || {
      title: 'Upgrade to Pro',
      message: 'Unlock this feature and more',
      benefits: ['All Pro features', 'Priority support', 'Early access']
    };
  }

  /**
   * Filter data based on tier limits
   */
  filterHistoricalData<T extends { date: Date }>(data: T[]): T[] {
    if (this.tier === 'pro') return data;

    const limit = this.getHistoricalDataLimit();
    const cutoffDate = new Date();
    cutoffDate.setDate(cutoffDate.getDate() - limit);

    return data.filter(item => new Date(item.date) >= cutoffDate);
  }

  /**
   * Get feature comparison for upgrade page
   */
  getFeatureComparison(): {
    feature: string;
    free: boolean | string;
    pro: boolean | string;
  }[] {
    return [
      {
        feature: 'Workout Tracking',
        free: true,
        pro: true
      },
      {
        feature: 'Nutrition Tracking',
        free: true,
        pro: true
      },
      {
        feature: 'Progress Photos',
        free: true,
        pro: true
      },
      {
        feature: 'AI Insights',
        free: '3 per day',
        pro: 'Unlimited'
      },
      {
        feature: 'Historical Data',
        free: '30 days',
        pro: 'Unlimited'
      },
      {
        feature: 'Progress Projections',
        free: false,
        pro: true
      },
      {
        feature: 'Custom Workout Plans',
        free: false,
        pro: true
      },
      {
        feature: 'Meal Prep Strategy',
        free: false,
        pro: true
      },
      {
        feature: 'Grocery Optimization',
        free: false,
        pro: true
      },
      {
        feature: 'Carb Cycling',
        free: false,
        pro: true
      },
      {
        feature: 'Advanced Analytics',
        free: false,
        pro: true
      },
      {
        feature: 'Data Export',
        free: false,
        pro: true
      },
      {
        feature: 'Priority Support',
        free: false,
        pro: true
      }
    ];
  }
}
