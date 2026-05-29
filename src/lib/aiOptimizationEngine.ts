// AI Optimization Engine - Daily analysis and insight generation
import { AIInsight } from '@/stores/aiInsightStore';
import { useWorkoutStore } from '@/stores/workoutStore';
import { useNutritionStore } from '@/stores/nutritionStore';
import { useProgressStore } from '@/stores/progressStore';

export class AIOptimizationEngine {
  constructor(
    private userId: string,
    private tier: 'free' | 'pro'
  ) {}

  /**
   * Run daily analysis and generate insights
   */
  async runDailyAnalysis(): Promise<AIInsight[]> {
    const insights: Omit<AIInsight, 'id' | 'userId' | 'dismissed'>[] = [];

    // Fetch data from stores
    const workoutData = useWorkoutStore.getState();
    const nutritionData = useNutritionStore.getState();
    const progressData = useProgressStore.getState();

    // Run analysis modules
    insights.push(...this.analyzeNutrition(nutritionData));
    insights.push(...this.analyzeWorkoutCompliance(workoutData));
    insights.push(...this.analyzeRecovery(workoutData, progressData));
    insights.push(...this.detectPlateau(progressData));

    // Prioritize and filter
    return this.prioritizeInsights(insights);
  }

  /**
   * Analyze nutrition compliance
   */
  private analyzeNutrition(nutritionData: any): Omit<AIInsight, 'id' | 'userId' | 'dismissed'>[] {
    const insights: Omit<AIInsight, 'id' | 'userId' | 'dismissed'>[] = [];
    const { targets, todayConsumed } = nutritionData;

    // Check calorie deficit/surplus
    const calorieDiff = todayConsumed.calories - targets.calories;
    if (Math.abs(calorieDiff) > targets.calories * 0.2) {
      insights.push({
        type: 'critical',
        priority: 90,
        title: calorieDiff > 0 ? 'Calorie Surplus Detected' : 'Calorie Deficit Too Large',
        description: `You're ${Math.abs(calorieDiff).toFixed(0)} calories ${calorieDiff > 0 ? 'over' : 'under'} your target. This may impact your goals.`,
        actionable: true,
        actions: [
          calorieDiff > 0 ? 'Reduce portion sizes' : 'Add a healthy snack',
          'Review your meal plan',
          'Adjust tomorrow\'s intake'
        ],
        timestamp: new Date(),
        category: 'nutrition'
      });
    }

    // Check protein intake
    const proteinRatio = todayConsumed.protein / targets.protein;
    if (proteinRatio < 0.7) {
      insights.push({
        type: 'improvement',
        priority: 75,
        title: 'Low Protein Intake',
        description: `You've only consumed ${todayConsumed.protein}g of your ${targets.protein}g protein target.`,
        actionable: true,
        actions: [
          'Add a protein shake',
          'Include lean meat in your next meal',
          'Consider Greek yogurt as a snack'
        ],
        timestamp: new Date(),
        category: 'nutrition'
      });
    }

    // Check macro balance
    const macroBalance = this.checkMacroBalance(todayConsumed, targets);
    if (!macroBalance.balanced) {
      insights.push({
        type: 'improvement',
        priority: 60,
        title: 'Macro Balance Off',
        description: macroBalance.message,
        actionable: true,
        actions: macroBalance.actions,
        timestamp: new Date(),
        category: 'nutrition'
      });
    }

    return insights;
  }

  /**
   * Check macro balance
   */
  private checkMacroBalance(consumed: any, targets: any) {
    const proteinRatio = consumed.protein / targets.protein;
    const carbRatio = consumed.carbs / targets.carbs;
    const fatRatio = consumed.fats / targets.fats;

    const ratios = [proteinRatio, carbRatio, fatRatio];
    const variance = Math.max(...ratios) - Math.min(...ratios);

    if (variance > 0.3) {
      let message = 'Your macros are imbalanced. ';
      const actions: string[] = [];

      if (proteinRatio < 0.8) {
        message += 'Protein is low. ';
        actions.push('Increase protein intake');
      }
      if (carbRatio < 0.8) {
        message += 'Carbs are low. ';
        actions.push('Add complex carbohydrates');
      }
      if (fatRatio < 0.8) {
        message += 'Fats are low. ';
        actions.push('Include healthy fats');
      }

      return { balanced: false, message, actions };
    }

    return { balanced: true, message: '', actions: [] };
  }

  /**
   * Analyze workout compliance
   */
  private analyzeWorkoutCompliance(workoutData: any): Omit<AIInsight, 'id' | 'userId' | 'dismissed'>[] {
    const insights: Omit<AIInsight, 'id' | 'userId' | 'dismissed'>[] = [];
    const { history } = workoutData;

    // Check recent workout frequency
    const last7Days = history.filter((w: any) => {
      const daysDiff = (Date.now() - new Date(w.date).getTime()) / (1000 * 60 * 60 * 24);
      return daysDiff <= 7;
    });

    if (last7Days.length < 3) {
      insights.push({
        type: 'critical',
        priority: 85,
        title: 'Low Workout Frequency',
        description: `You've only completed ${last7Days.length} workout${last7Days.length !== 1 ? 's' : ''} this week. Consistency is key!`,
        actionable: true,
        actions: [
          'Schedule your next workout',
          'Set workout reminders',
          'Start with a quick 20-minute session'
        ],
        timestamp: new Date(),
        category: 'workout'
      });
    }

    // Check workout completion rate
    const last30Days = history.filter((w: any) => {
      const daysDiff = (Date.now() - new Date(w.date).getTime()) / (1000 * 60 * 60 * 24);
      return daysDiff <= 30;
    });

    const completionRate = last30Days.filter((w: any) => w.completed).length / Math.max(last30Days.length, 1);
    if (completionRate < 0.7 && last30Days.length > 0) {
      insights.push({
        type: 'improvement',
        priority: 70,
        title: 'Workout Completion Rate Low',
        description: `You're completing ${(completionRate * 100).toFixed(0)}% of your workouts. Let's improve that!`,
        actionable: true,
        actions: [
          'Reduce workout duration',
          'Choose exercises you enjoy',
          'Find a workout buddy'
        ],
        timestamp: new Date(),
        category: 'workout'
      });
    }

    return insights;
  }

  /**
   * Analyze recovery needs
   */
  private analyzeRecovery(workoutData: any, progressData: any): Omit<AIInsight, 'id' | 'userId' | 'dismissed'>[] {
    const insights: Omit<AIInsight, 'id' | 'userId' | 'dismissed'>[] = [];
    const { history } = workoutData;

    // Calculate recent training intensity
    const last7Days = history.filter((w: any) => {
      const daysDiff = (Date.now() - new Date(w.date).getTime()) / (1000 * 60 * 60 * 24);
      return daysDiff <= 7;
    });

    const avgIntensity = last7Days.reduce((sum: number, w: any) => {
      const exerciseIntensity = w.exercises.reduce((s: number, e: any) => s + (e.rpe || 7), 0) / Math.max(w.exercises.length, 1);
      return sum + exerciseIntensity;
    }, 0) / Math.max(last7Days.length, 1);

    // Check for overtraining
    if (avgIntensity > 8.5 && last7Days.length >= 5) {
      insights.push({
        type: 'critical',
        priority: 95,
        title: 'High Training Intensity Detected',
        description: `Your average RPE is ${avgIntensity.toFixed(1)} with ${last7Days.length} workouts this week. Consider a rest day.`,
        actionable: true,
        actions: [
          'Take a rest day tomorrow',
          'Reduce workout intensity',
          'Focus on mobility and stretching',
          'Ensure 8+ hours of sleep'
        ],
        timestamp: new Date(),
        category: 'recovery'
      });
    }

    // Check rest days
    const daysSinceLastWorkout = history.length > 0
      ? (Date.now() - new Date(history[0].date).getTime()) / (1000 * 60 * 60 * 24)
      : 999;

    if (daysSinceLastWorkout > 3) {
      insights.push({
        type: 'motivation',
        priority: 50,
        title: 'Time to Get Back to Training',
        description: `It's been ${Math.floor(daysSinceLastWorkout)} days since your last workout. Let's get moving!`,
        actionable: true,
        actions: [
          'Start with a light workout',
          'Do a quick 15-minute session',
          'Try a new exercise routine'
        ],
        timestamp: new Date(),
        category: 'workout'
      });
    }

    return insights;
  }

  /**
   * Detect progress plateau
   */
  private detectPlateau(progressData: any): Omit<AIInsight, 'id' | 'userId' | 'dismissed'>[] {
    const insights: Omit<AIInsight, 'id' | 'userId' | 'dismissed'>[] = [];
    const { dataPoints } = progressData;

    if (dataPoints.length < 4) return insights;

    // Check weight progress
    const recentWeights = dataPoints.slice(-4).map((dp: any) => dp.weight).filter(Boolean);
    if (recentWeights.length >= 4) {
      const weightChange = recentWeights[recentWeights.length - 1] - recentWeights[0];
      const avgChange = weightChange / recentWeights.length;

      if (Math.abs(avgChange) < 0.1) {
        insights.push({
          type: 'improvement',
          priority: 65,
          title: 'Weight Plateau Detected',
          description: 'Your weight hasn\'t changed significantly in the last 4 weeks.',
          actionable: true,
          actions: [
            'Review your calorie intake',
            'Increase training intensity',
            'Try a new workout program',
            'Consider a diet break'
          ],
          timestamp: new Date(),
          category: 'progress'
        });
      }
    }

    return insights;
  }

  /**
   * Prioritize insights based on tier and importance
   */
  private prioritizeInsights(insights: Omit<AIInsight, 'id' | 'userId' | 'dismissed'>[]): Omit<AIInsight, 'id' | 'userId' | 'dismissed'>[] {
    // Sort by priority
    const sorted = insights.sort((a, b) => b.priority - a.priority);

    // Apply tier limits
    const limit = this.tier === 'free' ? 3 : 5;
    const limited = sorted.slice(0, limit);

    // Add upgrade prompt for free tier
    if (this.tier === 'free' && sorted.length > 3) {
      limited.push({
        type: 'upgrade',
        priority: 0,
        title: 'Unlock More Insights',
        description: `You have ${sorted.length - 3} more insights available. Upgrade to Pro to see them all.`,
        actionable: true,
        actions: ['Upgrade to Pro'],
        timestamp: new Date(),
        category: 'general'
      });
    }

    return limited;
  }
}
