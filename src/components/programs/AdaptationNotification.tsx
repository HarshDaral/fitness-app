/**
 * Adaptation Notification Component
 * Displays program adaptation alerts and recommendations
 * Task 12.5: Add adaptation notifications
 */

'use client';

import { motion, AnimatePresence } from 'framer-motion';
import { AlertCircle, TrendingUp, TrendingDown, Activity, X } from 'lucide-react';
import { useState } from 'react';
import type { Adaptation } from '@/types/program';

interface AdaptationNotificationProps {
  adaptation: Adaptation;
  onDismiss?: () => void;
  onApply?: (adaptation: Adaptation) => void;
}

export default function AdaptationNotification({
  adaptation,
  onDismiss,
  onApply,
}: AdaptationNotificationProps) {
  const [isVisible, setIsVisible] = useState(true);

  const handleDismiss = () => {
    setIsVisible(false);
    setTimeout(() => onDismiss?.(), 300);
  };

  const handleApply = () => {
    onApply?.(adaptation);
    handleDismiss();
  };

  const getAdaptationIcon = () => {
    switch (adaptation.type) {
      case 'volume_reduction':
        return <TrendingDown className="w-5 h-5" />;
      case 'volume_increase':
        return <TrendingUp className="w-5 h-5" />;
      case 'deload':
        return <Activity className="w-5 h-5" />;
      case 'intensity_reduction':
        return <AlertCircle className="w-5 h-5" />;
      default:
        return <AlertCircle className="w-5 h-5" />;
    }
  };

  const getAdaptationColor = () => {
    switch (adaptation.type) {
      case 'volume_reduction':
      case 'intensity_reduction':
        return 'border-yellow-500 bg-yellow-500/10';
      case 'deload':
        return 'border-orange-500 bg-orange-500/10';
      case 'volume_increase':
        return 'border-green-500 bg-green-500/10';
      default:
        return 'border-blue-500 bg-blue-500/10';
    }
  };

  const getAdaptationTitle = () => {
    switch (adaptation.type) {
      case 'volume_reduction':
        return 'Volume Reduction Recommended';
      case 'volume_increase':
        return 'Ready for Volume Increase';
      case 'deload':
        return 'Deload Week Recommended';
      case 'intensity_reduction':
        return 'Intensity Adjustment Needed';
      default:
        return 'Program Adaptation Available';
    }
  };

  return (
    <AnimatePresence>
      {isVisible && (
        <motion.div
          initial={{ opacity: 0, y: -20, scale: 0.95 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: -20, scale: 0.95 }}
          transition={{ duration: 0.3 }}
          className={`relative border-2 rounded-lg p-4 ${getAdaptationColor()} dark:bg-opacity-20`}
        >
          {/* Close button */}
          <button
            onClick={handleDismiss}
            className="absolute top-2 right-2 p-1 rounded-full hover:bg-black/10 dark:hover:bg-white/10 transition-colors"
            aria-label="Dismiss notification"
          >
            <X className="w-4 h-4" />
          </button>

          <div className="flex items-start gap-3">
            {/* Icon */}
            <div className="flex-shrink-0 mt-0.5">
              {getAdaptationIcon()}
            </div>

            {/* Content */}
            <div className="flex-1 min-w-0">
              <h3 className="font-semibold text-sm mb-1">
                {getAdaptationTitle()}
              </h3>
              
              <p className="text-sm text-gray-700 dark:text-gray-300 mb-2">
                {adaptation.reason}
              </p>

              {/* Recommendations */}
              {adaptation.recommendations && adaptation.recommendations.length > 0 && (
                <div className="mb-3">
                  <p className="text-xs font-medium mb-1">Recommendations:</p>
                  <ul className="text-xs space-y-1">
                    {adaptation.recommendations.map((rec, index) => (
                      <li key={index} className="flex items-start gap-1">
                        <span className="text-gray-500 dark:text-gray-400">•</span>
                        <span className="text-gray-700 dark:text-gray-300">{rec}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Confidence */}
              <div className="flex items-center gap-2 mb-3">
                <span className="text-xs text-gray-600 dark:text-gray-400">
                  Confidence:
                </span>
                <div className="flex-1 max-w-[120px] h-1.5 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${adaptation.confidence * 100}%` }}
                    transition={{ duration: 0.5, delay: 0.2 }}
                    className={`h-full ${
                      adaptation.confidence >= 0.8
                        ? 'bg-green-500'
                        : adaptation.confidence >= 0.6
                        ? 'bg-yellow-500'
                        : 'bg-orange-500'
                    }`}
                  />
                </div>
                <span className="text-xs font-medium">
                  {Math.round(adaptation.confidence * 100)}%
                </span>
              </div>

              {/* Actions */}
              <div className="flex items-center gap-2">
                <button
                  onClick={handleApply}
                  className="px-3 py-1.5 text-xs font-medium bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors"
                >
                  Apply Changes
                </button>
                <button
                  onClick={handleDismiss}
                  className="px-3 py-1.5 text-xs font-medium text-gray-700 dark:text-gray-300 hover:bg-black/5 dark:hover:bg-white/5 rounded-md transition-colors"
                >
                  Dismiss
                </button>
              </div>
            </div>
          </div>

          {/* Timestamp */}
          <div className="mt-2 pt-2 border-t border-gray-200 dark:border-gray-700">
            <p className="text-xs text-gray-500 dark:text-gray-400">
              Generated on {new Date(adaptation.timestamp).toLocaleDateString()} at{' '}
              {new Date(adaptation.timestamp).toLocaleTimeString()}
            </p>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
