'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import { TrendingUp, Clock, Zap, Heart, Dumbbell, CheckCircle2 } from 'lucide-react';
import { ProgramComparisonService, ComparisonMetrics } from '@/lib/programComparison';
import { Program } from '@/types/program';
import { RadarChart, Radar, PolarGrid, PolarAngleAxis, PolarRadiusAxis, ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, Legend } from 'recharts';

interface ProgramComparisonProps {
  program1: Program;
  program2: Program;
  userGoal?: string;
  userExperience?: string;
  availableTime?: number;
}

export default function ProgramComparison({
  program1,
  program2,
  userGoal = 'muscle-gain',
  userExperience = 'intermediate',
  availableTime = 300
}: ProgramComparisonProps) {
  const service = new ProgramComparisonService();
  const metrics = service.comparePrograms(program1, program2);
  const recommendation = service.generateRecommendation(
    program1,
    program2,
    userGoal,
    userExperience,
    availableTime
  );

  // Prepare radar chart data
  const radarData = [
    {
      metric: 'Volume',
      [program1.name]: (metrics.volumeComparison.program1 / Math.max(metrics.volumeComparison.program1, metrics.volumeComparison.program2)) * 100,
      [program2.name]: (metrics.volumeComparison.program2 / Math.max(metrics.volumeComparison.program1, metrics.volumeComparison.program2)) * 100
    },
    {
      metric: 'Intensity',
      [program1.name]: (metrics.intensityComparison.program1 / 10) * 100,
      [program2.name]: (metrics.intensityComparison.program2 / 10) * 100
    },
    {
      metric: 'Time',
      [program1.name]: 100 - (metrics.timeDemand.program1 / Math.max(metrics.timeDemand.program1, metrics.timeDemand.program2)) * 100,
      [program2.name]: 100 - (metrics.timeDemand.program2 / Math.max(metrics.timeDemand.program1, metrics.timeDemand.program2)) * 100
    },
    {
      metric: 'Recovery',
      [program1.name]: 100 - metrics.recoveryDemand.program1,
      [program2.name]: 100 - metrics.recoveryDemand.program2
    }
  ];

  // Prepare muscle group comparison data
  const allMuscles = new Set([
    ...Object.keys(metrics.muscleGroupFocus.program1),
    ...Object.keys(metrics.muscleGroupFocus.program2)
  ]);

  const muscleData = Array.from(allMuscles).map(muscle => ({
    muscle,
    [program1.name]: metrics.muscleGroupFocus.program1[muscle] || 0,
    [program2.name]: metrics.muscleGroupFocus.program2[muscle] || 0
  }));

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="text-center">
        <h2 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">
          Program Comparison
        </h2>
        <p className="text-gray-600 dark:text-gray-400">
          Side-by-side analysis to help you choose the best program
        </p>
      </div>

      {/* Recommendation Banner */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className={`rounded-lg p-6 ${
          recommendation.winner === 'tie'
            ? 'bg-blue-50 dark:bg-blue-900/20 border-2 border-blue-200 dark:border-blue-800'
            : 'bg-green-50 dark:bg-green-900/20 border-2 border-green-200 dark:border-green-800'
        }`}
      >
        <div className="flex items-start gap-4">
          <CheckCircle2 className={`w-6 h-6 flex-shrink-0 mt-1 ${
            recommendation.winner === 'tie'
              ? 'text-blue-600 dark:text-blue-400'
              : 'text-green-600 dark:text-green-400'
          }`} />
          <div className="flex-1">
            <h3 className={`text-lg font-semibold mb-2 ${
              recommendation.winner === 'tie'
                ? 'text-blue-900 dark:text-blue-200'
                : 'text-green-900 dark:text-green-200'
            }`}>
              {recommendation.reason}
            </h3>
            <div className="flex items-center gap-2 mb-3">
              <span className={`text-sm font-medium ${
                recommendation.winner === 'tie'
                  ? 'text-blue-700 dark:text-blue-300'
                  : 'text-green-700 dark:text-green-300'
              }`}>
                Confidence: {recommendation.confidence}%
              </span>
              <div className="flex-1 bg-gray-200 dark:bg-gray-700 rounded-full h-2">
                <div
                  className={`h-2 rounded-full ${
                    recommendation.winner === 'tie'
                      ? 'bg-blue-500'
                      : 'bg-green-500'
                  }`}
                  style={{ width: `${recommendation.confidence}%` }}
                />
              </div>
            </div>
            <ul className={`space-y-1 text-sm ${
              recommendation.winner === 'tie'
                ? 'text-blue-800 dark:text-blue-300'
                : 'text-green-800 dark:text-green-300'
            }`}>
              {recommendation.factors.map((factor, index) => (
                <li key={index}>• {factor}</li>
              ))}
            </ul>
          </div>
        </div>
      </motion.div>

      {/* Quick Stats Comparison */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <ComparisonCard
          icon={<TrendingUp className="w-5 h-5" />}
          label="Volume"
          value1={metrics.volumeComparison.program1}
          value2={metrics.volumeComparison.program2}
          unit="sets"
          winner={metrics.volumeComparison.program1 > metrics.volumeComparison.program2 ? 1 : 2}
        />
        <ComparisonCard
          icon={<Zap className="w-5 h-5" />}
          label="Intensity"
          value1={metrics.intensityComparison.program1.toFixed(1)}
          value2={metrics.intensityComparison.program2.toFixed(1)}
          unit="RPE"
          winner={metrics.intensityComparison.program1 > metrics.intensityComparison.program2 ? 1 : 2}
        />
        <ComparisonCard
          icon={<Clock className="w-5 h-5" />}
          label="Time/Week"
          value1={Math.round(metrics.timeDemand.program1)}
          value2={Math.round(metrics.timeDemand.program2)}
          unit="min"
          winner={metrics.timeDemand.program1 < metrics.timeDemand.program2 ? 1 : 2}
        />
        <ComparisonCard
          icon={<Heart className="w-5 h-5" />}
          label="Recovery"
          value1={Math.round(metrics.recoveryDemand.program1)}
          value2={Math.round(metrics.recoveryDemand.program2)}
          unit="demand"
          winner={metrics.recoveryDemand.program1 < metrics.recoveryDemand.program2 ? 1 : 2}
        />
      </div>

      {/* Radar Chart */}
      <div className="bg-white dark:bg-gray-800 rounded-lg p-6 border border-gray-200 dark:border-gray-700">
        <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
          Overall Profile Comparison
        </h3>
        <ResponsiveContainer width="100%" height={300}>
          <RadarChart data={radarData}>
            <PolarGrid stroke="#374151" />
            <PolarAngleAxis dataKey="metric" tick={{ fill: '#9CA3AF' }} />
            <PolarRadiusAxis angle={90} domain={[0, 100]} tick={{ fill: '#9CA3AF' }} />
            <Radar
              name={program1.name}
              dataKey={program1.name}
              stroke="#3B82F6"
              fill="#3B82F6"
              fillOpacity={0.3}
            />
            <Radar
              name={program2.name}
              dataKey={program2.name}
              stroke="#10B981"
              fill="#10B981"
              fillOpacity={0.3}
            />
            <Legend />
          </RadarChart>
        </ResponsiveContainer>
      </div>

      {/* Muscle Group Focus */}
      <div className="bg-white dark:bg-gray-800 rounded-lg p-6 border border-gray-200 dark:border-gray-700">
        <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
          Muscle Group Focus
        </h3>
        <ResponsiveContainer width="100%" height={300}>
          <BarChart data={muscleData}>
            <XAxis dataKey="muscle" tick={{ fill: '#9CA3AF' }} />
            <YAxis tick={{ fill: '#9CA3AF' }} />
            <Tooltip
              contentStyle={{
                backgroundColor: '#1F2937',
                border: 'none',
                borderRadius: '8px',
                color: '#F3F4F6'
              }}
            />
            <Legend />
            <Bar dataKey={program1.name} fill="#3B82F6" />
            <Bar dataKey={program2.name} fill="#10B981" />
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* Equipment Comparison */}
      <div className="bg-white dark:bg-gray-800 rounded-lg p-6 border border-gray-200 dark:border-gray-700">
        <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
          Equipment Requirements
        </h3>
        <div className="grid md:grid-cols-3 gap-6">
          <div>
            <h4 className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Common Equipment
            </h4>
            <div className="flex flex-wrap gap-2">
              {metrics.equipmentRequirements.common.map(eq => (
                <span
                  key={eq}
                  className="px-3 py-1 bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 rounded-full text-sm"
                >
                  {eq}
                </span>
              ))}
            </div>
          </div>
          <div>
            <h4 className="text-sm font-medium text-blue-700 dark:text-blue-300 mb-2">
              {program1.name} Only
            </h4>
            <div className="flex flex-wrap gap-2">
              {metrics.equipmentRequirements.unique1.map(eq => (
                <span
                  key={eq}
                  className="px-3 py-1 bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300 rounded-full text-sm"
                >
                  {eq}
                </span>
              ))}
            </div>
          </div>
          <div>
            <h4 className="text-sm font-medium text-green-700 dark:text-green-300 mb-2">
              {program2.name} Only
            </h4>
            <div className="flex flex-wrap gap-2">
              {metrics.equipmentRequirements.unique2.map(eq => (
                <span
                  key={eq}
                  className="px-3 py-1 bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-300 rounded-full text-sm"
                >
                  {eq}
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

interface ComparisonCardProps {
  icon: React.ReactNode;
  label: string;
  value1: number | string;
  value2: number | string;
  unit: string;
  winner: 1 | 2;
}

function ComparisonCard({ icon, label, value1, value2, unit, winner }: ComparisonCardProps) {
  return (
    <div className="bg-white dark:bg-gray-800 rounded-lg p-4 border border-gray-200 dark:border-gray-700">
      <div className="flex items-center gap-2 text-gray-600 dark:text-gray-400 mb-3">
        {icon}
        <span className="text-sm font-medium">{label}</span>
      </div>
      <div className="space-y-2">
        <div className={`flex items-center justify-between ${winner === 1 ? 'text-blue-600 dark:text-blue-400 font-semibold' : 'text-gray-700 dark:text-gray-300'}`}>
          <span className="text-sm">Program 1</span>
          <span className="text-lg">{value1} {unit}</span>
        </div>
        <div className={`flex items-center justify-between ${winner === 2 ? 'text-green-600 dark:text-green-400 font-semibold' : 'text-gray-700 dark:text-gray-300'}`}>
          <span className="text-sm">Program 2</span>
          <span className="text-lg">{value2} {unit}</span>
        </div>
      </div>
    </div>
  );
}
