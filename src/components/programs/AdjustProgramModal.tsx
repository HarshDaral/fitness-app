/**
 * Adjust Program Modal Component
 * Pro feature for manual program adjustments
 * Task 12.10: Add "Adjust Program" button (Pro)
 */

'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Sliders, TrendingUp, TrendingDown, Activity, Lock } from 'lucide-react';
import type { Program } from '@/types/program';

interface AdjustProgramModalProps {
  isOpen: boolean;
  onClose: () => void;
  program: Program;
  onAdjust?: (adjustments: ProgramAdjustments) => void;
  isPro?: boolean;
}

interface ProgramAdjustments {
  volumeChange: number; // -50 to +50 percentage
  intensityChange: number; // -20 to +20 percentage
  frequencyChange: number; // -2 to +2 days
  deloadWeek?: boolean;
}

export default function AdjustProgramModal({
  isOpen,
  onClose,
  program,
  onAdjust,
  isPro = false,
}: AdjustProgramModalProps) {
  const [adjustments, setAdjustments] = useState<ProgramAdjustments>({
    volumeChange: 0,
    intensityChange: 0,
    frequencyChange: 0,
    deloadWeek: false,
  });

  const handleApply = () => {
    if (!isPro) return;
    onAdjust?.(adjustments);
    onClose();
  };

  const handleReset = () => {
    setAdjustments({
      volumeChange: 0,
      intensityChange: 0,
      frequencyChange: 0,
      deloadWeek: false,
    });
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50"
          />

          {/* Modal */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 20 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4"
          >
            <div className="bg-white dark:bg-gray-800 rounded-xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
              {/* Header */}
              <div className="sticky top-0 bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 p-6 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <Sliders className="w-6 h-6 text-blue-600" />
                  <div>
                    <h2 className="text-xl font-bold">Adjust Program</h2>
                    <p className="text-sm text-gray-600 dark:text-gray-400">{program.name}</p>
                  </div>
                </div>
                <button
                  onClick={onClose}
                  className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Content */}
              <div className="p-6 space-y-6">
                {!isPro && (
                  <div className="p-4 bg-gradient-to-r from-purple-500/10 to-blue-500/10 border border-purple-500/20 rounded-lg">
                    <div className="flex items-start gap-3">
                      <Lock className="w-5 h-5 text-purple-600 flex-shrink-0 mt-0.5" />
                      <div>
                        <h3 className="font-semibold text-purple-600 mb-1">Pro Feature</h3>
                        <p className="text-sm text-gray-600 dark:text-gray-400 mb-3">
                          Manual program adjustments are available with Pro subscription. Upgrade to customize your program based on your progress and preferences.
                        </p>
                        <button className="px-4 py-2 bg-gradient-to-r from-purple-600 to-blue-600 text-white rounded-lg text-sm font-medium hover:from-purple-700 hover:to-blue-700 transition-all">
                          Upgrade to Pro
                        </button>
                      </div>
                    </div>
                  </div>
                )}

                {/* Volume Adjustment */}
                <div className={isPro ? '' : 'opacity-50 pointer-events-none'}>
                  <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center gap-2">
                      <TrendingUp className="w-5 h-5 text-blue-600" />
                      <label className="font-medium">Training Volume</label>
                    </div>
                    <span className="text-sm font-medium text-blue-600">
                      {adjustments.volumeChange > 0 ? '+' : ''}
                      {adjustments.volumeChange}%
                    </span>
                  </div>
                  <input
                    type="range"
                    min="-50"
                    max="50"
                    step="5"
                    value={adjustments.volumeChange}
                    onChange={(e) =>
                      setAdjustments({ ...adjustments, volumeChange: parseInt(e.target.value) })
                    }
                    disabled={!isPro}
                    className="w-full h-2 bg-gray-200 dark:bg-gray-700 rounded-lg appearance-none cursor-pointer accent-blue-600"
                  />
                  <div className="flex justify-between text-xs text-gray-500 dark:text-gray-400 mt-1">
                    <span>-50% (Deload)</span>
                    <span>0% (Current)</span>
                    <span>+50% (Overload)</span>
                  </div>
                  <p className="text-sm text-gray-600 dark:text-gray-400 mt-2">
                    Adjust total sets and reps per workout
                  </p>
                </div>

                {/* Intensity Adjustment */}
                <div className={isPro ? '' : 'opacity-50 pointer-events-none'}>
                  <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center gap-2">
                      <Activity className="w-5 h-5 text-orange-600" />
                      <label className="font-medium">Training Intensity</label>
                    </div>
                    <span className="text-sm font-medium text-orange-600">
                      {adjustments.intensityChange > 0 ? '+' : ''}
                      {adjustments.intensityChange}%
                    </span>
                  </div>
                  <input
                    type="range"
                    min="-20"
                    max="20"
                    step="5"
                    value={adjustments.intensityChange}
                    onChange={(e) =>
                      setAdjustments({ ...adjustments, intensityChange: parseInt(e.target.value) })
                    }
                    disabled={!isPro}
                    className="w-full h-2 bg-gray-200 dark:bg-gray-700 rounded-lg appearance-none cursor-pointer accent-orange-600"
                  />
                  <div className="flex justify-between text-xs text-gray-500 dark:text-gray-400 mt-1">
                    <span>-20% (Lighter)</span>
                    <span>0% (Current)</span>
                    <span>+20% (Heavier)</span>
                  </div>
                  <p className="text-sm text-gray-600 dark:text-gray-400 mt-2">
                    Adjust weight percentages (% of 1RM)
                  </p>
                </div>

                {/* Frequency Adjustment */}
                <div className={isPro ? '' : 'opacity-50 pointer-events-none'}>
                  <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center gap-2">
                      <TrendingDown className="w-5 h-5 text-green-600" />
                      <label className="font-medium">Weekly Frequency</label>
                    </div>
                    <span className="text-sm font-medium text-green-600">
                      {program.daysPerWeek + adjustments.frequencyChange} days/week
                    </span>
                  </div>
                  <input
                    type="range"
                    min="-2"
                    max="2"
                    step="1"
                    value={adjustments.frequencyChange}
                    onChange={(e) =>
                      setAdjustments({ ...adjustments, frequencyChange: parseInt(e.target.value) })
                    }
                    disabled={!isPro}
                    className="w-full h-2 bg-gray-200 dark:bg-gray-700 rounded-lg appearance-none cursor-pointer accent-green-600"
                  />
                  <div className="flex justify-between text-xs text-gray-500 dark:text-gray-400 mt-1">
                    <span>{Math.max(1, program.daysPerWeek - 2)} days</span>
                    <span>{program.daysPerWeek} days (Current)</span>
                    <span>{Math.min(7, program.daysPerWeek + 2)} days</span>
                  </div>
                  <p className="text-sm text-gray-600 dark:text-gray-400 mt-2">
                    Adjust training days per week
                  </p>
                </div>

                {/* Deload Week Toggle */}
                <div className={isPro ? '' : 'opacity-50 pointer-events-none'}>
                  <label className="flex items-center justify-between p-4 bg-gray-50 dark:bg-gray-700/50 rounded-lg cursor-pointer">
                    <div className="flex items-center gap-3">
                      <Activity className="w-5 h-5 text-purple-600" />
                      <div>
                        <p className="font-medium">Schedule Deload Week</p>
                        <p className="text-sm text-gray-600 dark:text-gray-400">
                          Reduce volume by 40-50% for recovery
                        </p>
                      </div>
                    </div>
                    <input
                      type="checkbox"
                      checked={adjustments.deloadWeek}
                      onChange={(e) =>
                        setAdjustments({ ...adjustments, deloadWeek: e.target.checked })
                      }
                      disabled={!isPro}
                      className="w-5 h-5 text-purple-600 rounded focus:ring-2 focus:ring-purple-500"
                    />
                  </label>
                </div>

                {/* Preview */}
                {isPro && (
                  <div className="p-4 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
                    <h3 className="font-semibold mb-2">Adjustment Preview</h3>
                    <div className="space-y-1 text-sm">
                      {adjustments.volumeChange !== 0 && (
                        <p className="text-gray-700 dark:text-gray-300">
                          • Volume: {adjustments.volumeChange > 0 ? 'Increase' : 'Decrease'} by{' '}
                          {Math.abs(adjustments.volumeChange)}%
                        </p>
                      )}
                      {adjustments.intensityChange !== 0 && (
                        <p className="text-gray-700 dark:text-gray-300">
                          • Intensity: {adjustments.intensityChange > 0 ? 'Increase' : 'Decrease'} by{' '}
                          {Math.abs(adjustments.intensityChange)}%
                        </p>
                      )}
                      {adjustments.frequencyChange !== 0 && (
                        <p className="text-gray-700 dark:text-gray-300">
                          • Frequency: {adjustments.frequencyChange > 0 ? 'Add' : 'Remove'}{' '}
                          {Math.abs(adjustments.frequencyChange)} day(s) per week
                        </p>
                      )}
                      {adjustments.deloadWeek && (
                        <p className="text-gray-700 dark:text-gray-300">
                          • Deload week scheduled for next week
                        </p>
                      )}
                      {adjustments.volumeChange === 0 &&
                        adjustments.intensityChange === 0 &&
                        adjustments.frequencyChange === 0 &&
                        !adjustments.deloadWeek && (
                          <p className="text-gray-500 dark:text-gray-400 italic">
                            No adjustments selected
                          </p>
                        )}
                    </div>
                  </div>
                )}
              </div>

              {/* Footer */}
              <div className="sticky bottom-0 bg-white dark:bg-gray-800 border-t border-gray-200 dark:border-gray-700 p-6 flex items-center justify-between">
                <button
                  onClick={handleReset}
                  disabled={!isPro}
                  className="px-4 py-2 text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Reset
                </button>
                <div className="flex items-center gap-3">
                  <button
                    onClick={onClose}
                    className="px-4 py-2 text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={handleApply}
                    disabled={!isPro}
                    className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed font-medium"
                  >
                    Apply Adjustments
                  </button>
                </div>
              </div>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
