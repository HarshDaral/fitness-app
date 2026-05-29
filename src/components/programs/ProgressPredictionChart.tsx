/**
 * Progress vs Prediction Chart Component
 * Displays actual progress compared to predicted progress
 * Task 12.6: Add progress vs prediction chart
 */

'use client';

import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { TrendingUp, Target } from 'lucide-react';
import type { ProgressPrediction } from '@/types/program';

interface ProgressPredictionChartProps {
  predictions: ProgressPrediction;
  actualProgress?: {
    week: number;
    muscleMass?: number;
    fatLoss?: number;
    strength?: {
      bench?: number;
      squat?: number;
      deadlift?: number;
    };
  }[];
}

export default function ProgressPredictionChart({
  predictions,
  actualProgress = [],
}: ProgressPredictionChartProps) {
  // Generate chart data combining predictions and actual progress
  const generateChartData = () => {
    const weeks = 8; // 8-week prediction
    const data = [];

    for (let week = 0; week <= weeks; week++) {
      const actual = actualProgress.find(p => p.week === week);
      
      data.push({
        week,
        predictedMuscle: week === 0 ? 0 : (predictions.muscleMassGain / weeks) * week,
        actualMuscle: actual?.muscleMass ?? null,
        predictedFat: week === 0 ? 0 : (predictions.fatLoss / weeks) * week,
        actualFat: actual?.fatLoss ?? null,
      });
    }

    return data;
  };

  const chartData = generateChartData();

  // Calculate accuracy if we have actual data
  const calculateAccuracy = () => {
    if (actualProgress.length === 0) return null;

    const latestActual = actualProgress[actualProgress.length - 1];
    const weeksPassed = latestActual.week;
    
    if (weeksPassed === 0) return null;

    const predictedMuscle = (predictions.muscleMassGain / 8) * weeksPassed;
    const predictedFat = (predictions.fatLoss / 8) * weeksPassed;

    const muscleAccuracy = latestActual.muscleMass
      ? 100 - Math.abs(((latestActual.muscleMass - predictedMuscle) / predictedMuscle) * 100)
      : null;

    const fatAccuracy = latestActual.fatLoss
      ? 100 - Math.abs(((latestActual.fatLoss - predictedFat) / predictedFat) * 100)
      : null;

    return {
      muscle: muscleAccuracy ? Math.max(0, Math.min(100, muscleAccuracy)) : null,
      fat: fatAccuracy ? Math.max(0, Math.min(100, fatAccuracy)) : null,
    };
  };

  const accuracy = calculateAccuracy();

  return (
    <div className="bg-white dark:bg-gray-800 rounded-lg p-6 shadow-sm border border-gray-200 dark:border-gray-700">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-2">
          <TrendingUp className="w-5 h-5 text-blue-600" />
          <h3 className="text-lg font-semibold">Progress vs Prediction</h3>
        </div>
        
        {accuracy && (
          <div className="flex items-center gap-4 text-sm">
            {accuracy.muscle !== null && (
              <div className="flex items-center gap-1">
                <Target className="w-4 h-4 text-green-600" />
                <span className="text-gray-600 dark:text-gray-400">
                  Muscle: {accuracy.muscle.toFixed(0)}% accurate
                </span>
              </div>
            )}
            {accuracy.fat !== null && (
              <div className="flex items-center gap-1">
                <Target className="w-4 h-4 text-orange-600" />
                <span className="text-gray-600 dark:text-gray-400">
                  Fat Loss: {accuracy.fat.toFixed(0)}% accurate
                </span>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Chart */}
      <ResponsiveContainer width="100%" height={300}>
        <LineChart data={chartData}>
          <CartesianGrid strokeDasharray="3 3" stroke="#374151" opacity={0.1} />
          <XAxis 
            dataKey="week" 
            label={{ value: 'Week', position: 'insideBottom', offset: -5 }}
            stroke="#6B7280"
          />
          <YAxis 
            label={{ value: 'Change (lbs/kg)', angle: -90, position: 'insideLeft' }}
            stroke="#6B7280"
          />
          <Tooltip
            contentStyle={{
              backgroundColor: 'rgba(17, 24, 39, 0.95)',
              border: '1px solid #374151',
              borderRadius: '8px',
              color: '#F9FAFB',
            }}
            formatter={(value: number) => [`${value.toFixed(2)} lbs`, '']}
          />
          <Legend />
          
          {/* Predicted lines */}
          <Line
            type="monotone"
            dataKey="predictedMuscle"
            stroke="#3B82F6"
            strokeWidth={2}
            strokeDasharray="5 5"
            name="Predicted Muscle Gain"
            dot={false}
          />
          <Line
            type="monotone"
            dataKey="predictedFat"
            stroke="#F59E0B"
            strokeWidth={2}
            strokeDasharray="5 5"
            name="Predicted Fat Loss"
            dot={false}
          />
          
          {/* Actual lines */}
          <Line
            type="monotone"
            dataKey="actualMuscle"
            stroke="#10B981"
            strokeWidth={3}
            name="Actual Muscle Gain"
            dot={{ fill: '#10B981', r: 4 }}
            connectNulls
          />
          <Line
            type="monotone"
            dataKey="actualFat"
            stroke="#EF4444"
            strokeWidth={3}
            name="Actual Fat Loss"
            dot={{ fill: '#EF4444', r: 4 }}
            connectNulls
          />
        </LineChart>
      </ResponsiveContainer>

      {/* Summary Stats */}
      <div className="mt-6 grid grid-cols-2 gap-4">
        <div className="p-4 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
          <p className="text-sm text-gray-600 dark:text-gray-400 mb-1">8-Week Muscle Gain</p>
          <p className="text-2xl font-bold text-blue-600">
            +{predictions.muscleMassGain.toFixed(1)} lbs
          </p>
          {actualProgress.length > 0 && actualProgress[actualProgress.length - 1].muscleMass && (
            <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
              Current: +{actualProgress[actualProgress.length - 1].muscleMass.toFixed(1)} lbs
            </p>
          )}
        </div>

        <div className="p-4 bg-orange-50 dark:bg-orange-900/20 rounded-lg">
          <p className="text-sm text-gray-600 dark:text-gray-400 mb-1">8-Week Fat Loss</p>
          <p className="text-2xl font-bold text-orange-600">
            -{predictions.fatLoss.toFixed(1)} lbs
          </p>
          {actualProgress.length > 0 && actualProgress[actualProgress.length - 1].fatLoss && (
            <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
              Current: -{actualProgress[actualProgress.length - 1].fatLoss.toFixed(1)} lbs
            </p>
          )}
        </div>
      </div>

      {/* Confidence indicator */}
      <div className="mt-4 p-3 bg-gray-50 dark:bg-gray-700/50 rounded-lg">
        <div className="flex items-center justify-between mb-2">
          <span className="text-sm text-gray-600 dark:text-gray-400">Prediction Confidence</span>
          <span className="text-sm font-medium">{Math.round(predictions.confidence * 100)}%</span>
        </div>
        <div className="w-full h-2 bg-gray-200 dark:bg-gray-600 rounded-full overflow-hidden">
          <div
            className={`h-full transition-all duration-500 ${
              predictions.confidence >= 0.8
                ? 'bg-green-500'
                : predictions.confidence >= 0.6
                ? 'bg-yellow-500'
                : 'bg-orange-500'
            }`}
            style={{ width: `${predictions.confidence * 100}%` }}
          />
        </div>
      </div>
    </div>
  );
}
