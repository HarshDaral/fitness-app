'use client';

import { useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X } from 'lucide-react';
import { useUIStore } from '@/stores/uiStore';

export default function ModalLayer() {
  const { modals, closeModal } = useUIStore();

  // Handle escape key
  useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && modals.length > 0) {
        closeModal(modals[modals.length - 1].id);
      }
    };

    window.addEventListener('keydown', handleEscape);
    return () => window.removeEventListener('keydown', handleEscape);
  }, [modals, closeModal]);

  // Prevent body scroll when modal is open
  useEffect(() => {
    if (modals.length > 0) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'unset';
    }

    return () => {
      document.body.style.overflow = 'unset';
    };
  }, [modals]);

  return (
    <AnimatePresence>
      {modals.map((modal, index) => (
        <motion.div
          key={modal.id}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          style={{ zIndex: 50 + index }}
        >
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => closeModal(modal.id)}
            className="absolute inset-0 bg-black/50 backdrop-blur-sm"
          />

          {/* Modal Content */}
          <motion.div
            initial={{ opacity: 0, scale: 0.9, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: 20 }}
            transition={{ type: 'spring', stiffness: 300, damping: 30 }}
            className="relative w-full max-w-2xl max-h-[90vh] overflow-y-auto bg-white dark:bg-gray-800 rounded-xl shadow-2xl"
          >
            {/* Close Button */}
            <button
              onClick={() => closeModal(modal.id)}
              className="absolute top-4 right-4 p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors z-10"
            >
              <X className="w-5 h-5 text-gray-500 dark:text-gray-400" />
            </button>

            {/* Modal Content Based on Type */}
            <div className="p-6">
              {modal.type === 'onboarding' && <OnboardingModal {...modal.props} />}
              {modal.type === 'levelUp' && <LevelUpModal {...modal.props} />}
              {modal.type === 'achievement' && <AchievementModal {...modal.props} />}
              {modal.type === 'upgrade' && <UpgradeModal {...modal.props} />}
              {modal.type === 'settings' && <SettingsModal {...modal.props} />}
              {modal.type === 'custom' && modal.props?.content}
            </div>
          </motion.div>
        </motion.div>
      ))}
    </AnimatePresence>
  );
}

// Modal Components
function OnboardingModal(props: any) {
  return (
    <div className="space-y-6">
      <div className="text-center">
        <h2 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">
          Welcome to FitAI! 🎉
        </h2>
        <p className="text-gray-600 dark:text-gray-400">
          Let's get you started on your fitness journey
        </p>
      </div>
      {/* Onboarding content */}
    </div>
  );
}

function LevelUpModal(props: any) {
  const { level, title } = props || {};
  
  return (
    <div className="text-center space-y-6">
      <motion.div
        initial={{ scale: 0 }}
        animate={{ scale: 1 }}
        transition={{ type: 'spring', stiffness: 200, damping: 15 }}
        className="inline-block"
      >
        <div className="w-32 h-32 rounded-full bg-gradient-to-br from-yellow-400 to-orange-500 flex items-center justify-center text-6xl">
          🏆
        </div>
      </motion.div>
      
      <div>
        <h2 className="text-4xl font-bold text-gray-900 dark:text-white mb-2">
          Level {level}!
        </h2>
        <p className="text-xl text-gray-600 dark:text-gray-400">
          {title}
        </p>
      </div>
      
      <p className="text-gray-600 dark:text-gray-400">
        You're making incredible progress! Keep up the great work.
      </p>
    </div>
  );
}

function AchievementModal(props: any) {
  const { achievement } = props || {};
  
  return (
    <div className="text-center space-y-6">
      <motion.div
        initial={{ scale: 0, rotate: -180 }}
        animate={{ scale: 1, rotate: 0 }}
        transition={{ type: 'spring', stiffness: 200, damping: 15 }}
        className="inline-block text-8xl"
      >
        {achievement?.icon || '🎖️'}
      </motion.div>
      
      <div>
        <h2 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">
          Achievement Unlocked!
        </h2>
        <p className="text-xl text-gray-600 dark:text-gray-400">
          {achievement?.name}
        </p>
      </div>
      
      <p className="text-gray-600 dark:text-gray-400">
        {achievement?.description}
      </p>
    </div>
  );
}

function UpgradeModal(props: any) {
  const { feature, benefits } = props || {};
  
  return (
    <div className="space-y-6">
      <div className="text-center">
        <h2 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">
          Upgrade to Pro
        </h2>
        <p className="text-gray-600 dark:text-gray-400">
          Unlock {feature} and more premium features
        </p>
      </div>
      
      <div className="space-y-3">
        {benefits?.map((benefit: string, index: number) => (
          <div key={index} className="flex items-center gap-3">
            <div className="w-6 h-6 rounded-full bg-green-100 dark:bg-green-900/20 flex items-center justify-center">
              <span className="text-green-600 dark:text-green-400">✓</span>
            </div>
            <span className="text-gray-700 dark:text-gray-300">{benefit}</span>
          </div>
        ))}
      </div>
      
      <button className="w-full py-3 bg-gradient-to-r from-blue-500 to-purple-500 text-white rounded-lg font-semibold hover:from-blue-600 hover:to-purple-600 transition-all">
        Upgrade Now - $9.99/month
      </button>
    </div>
  );
}

function SettingsModal(props: any) {
  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold text-gray-900 dark:text-white">
        Settings
      </h2>
      {/* Settings content */}
    </div>
  );
}
