'use client';

import { motion } from 'framer-motion';
import { TrendingUp, TrendingDown, Flame, Dumbbell, Apple, Zap } from 'lucide-react';
import { useWorkoutStore } from '@/stores/workoutStore';
import { useNutritionStore } from '@/stores/nutritionStore';
import { useProgressStore } from '@/stores/progressStore';
import { useGamificationStore } from '@/stores/gamificationStore';

export default function OverviewPanel() {
  const { history } = useWorkoutStore();
  const { todayConsumed, targets, calculateCompliance } = useNutritionStore();
  const { dataPoints } = useProgressStore();
  const { streaks } = useGamificationStore();

  const todayWorkouts = history.filter(w => {
    const today = new Date().toDateString();
    return new Date(w.date).toDateString() === today;
  }).length;

  const nutritionCompliance = calculateCompliance();
  const currentStreak = streaks.overall.current;
  const latestWeight = dataPoints[dataPoints.length - 1]?.weight;

  const kpis = [
    {
      label: 'Calories',
      value: todayConsumed.calories,
      target: targets.calories,
      unit: 'kcal',
      icon: Flame,
      color: 'orange'
    },
    {
      label: 'Protein',
      value: todayConsumed.protein,
      target: targets.protein,
      unit: 'g',
      icon: Apple,
      color: 'green'
    },
    {
      label: 'Workouts',
      value: todayWorkouts,
      target: 1,
      unit: 'today',
      icon: Dumbbell,
      color: 'blue'
    },
    {
      label: 'Streak',
      value: currentStreak,
      target: 7,
      unit: 'days',
      icon: Zap,
      color: 'yellow'
    }
  ];

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">
          Dashboard Overview
        </h2>
        <p className="text-gray-600 dark:text-gray-400">
          Your daily progress at a glance
        </p>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {kpis.map((kpi, index) => (
          <motion.div
            key={kpi.label}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.1 }}
            className="bg-white dark:bg-gray-800 rounded-lg p-6 border border-gray-200 dark:border-gray-700"
          >
            <div className="flex items-center justify-between mb-4">
              <span className="text-sm font-medium text-gray-600 dark:text-gray-400">
                {kpi.label}
              </span>
              <kpi.icon className={`w-5 h-5 text-${kpi.color}-500`} />
            </div>
            
            <div className="space-y-2">
              <div className="flex items-baseline gap-2">
                <span className="text-3xl font-bold text-gray-900 dark:text-white">
                  {kpi.value}
                </span>
                <span className="text-sm text-gray-500 dark:text-gray-400">
                  / {kpi.target} {kpi.unit}
                </span>
              </div>
              
              <div className="w-full h-2 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden">
                <motion.div
                  className={`h-full bg-${kpi.color}-500`}
                  initial={{ width: 0 }}
                  animate={{ width: `${Math.min((kpi.value / kpi.target) * 100, 100)}%` }}
                  transition={{ duration: 0.5, delay: index * 0.1 }}
                />
              </div>
              
              <div className="flex items-center gap-1 text-sm">
                {kpi.value >= kpi.target ? (
                  <>
                    <TrendingUp className="w-4 h-4 text-green-500" />
                    <span className="text-green-600 dark:text-green-400">On track</span>
                  </>
                ) : (
                  <>
                    <TrendingDown className="w-4 h-4 text-gray-400" />
                    <span className="text-gray-500 dark:text-gray-400">
                      {kpi.target - kpi.value} to go
                    </span>
                  </>
                )}
              </div>
            </div>
          </motion.div>
        ))}
      </div>

      {/* Daily Progress Circle */}
      <div className="bg-white dark:bg-gray-800 rounded-lg p-6 border border-gray-200 dark:border-gray-700">
        <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
          Daily Progress
        </h3>
        <div className="flex items-center justify-center">
          <div className="relative w-48 h-48">
            <svg className="w-full h-full transform -rotate-90">
              <circle
                cx="96"
                cy="96"
                r="88"
                stroke="currentColor"
                strokeWidth="12"
                fill="none"
                className="text-gray-200 dark:text-gray-700"
              />
              <motion.circle
                cx="96"
                cy="96"
                r="88"
                stroke="currentColor"
                strokeWidth="12"
                fill="none"
                strokeLinecap="round"
                className="text-blue-500"
                initial={{ strokeDasharray: '0 552' }}
                animate={{ strokeDasharray: `${(nutritionCompliance / 100) * 552} 552` }}
                transition={{ duration: 1 }}
              />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <span className="text-4xl font-bold text-gray-900 dark:text-white">
                {Math.round(nutritionCompliance)}%
              </span>
              <span className="text-sm text-gray-600 dark:text-gray-400">
                Complete
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Recovery Indicator */}
      <div className="bg-white dark:bg-gray-800 rounded-lg p-6 border border-gray-200 dark:border-gray-700">
        <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
          Recovery Status
        </h3>
        <div className="flex items-center gap-4">
          <div className="flex-1">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm text-gray-600 dark:text-gray-400">Recovery Score</span>
              <span className="text-sm font-semibold text-gray-900 dark:text-white">85/100</span>
            </div>
            <div className="w-full h-3 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden">
              <div className="h-full bg-gradient-to-r from-green-500 to-blue-500" style={{ width: '85%' }} />
            </div>
          </div>
          <div className="text-4xl">💪</div>
        </div>
        <p className="text-sm text-gray-600 dark:text-gray-400 mt-3">
          You're well-recovered and ready for your next workout!
        </p>
      </div>
    </div>
  );
}
