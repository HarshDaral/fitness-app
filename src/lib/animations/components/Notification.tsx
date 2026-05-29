/**
 * Notification Component
 * 
 * Animated notification system with slide-in, bounce, and stack management.
 * Supports multiple notification types with auto-dismiss and manual close.
 * 
 * Requirements: 18.1, 18.2, 18.3, 18.4, 18.5
 */

'use client';

import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { animationConfig } from '../config';

// ============================================================================
// Types
// ============================================================================

export type NotificationType = 'success' | 'error' | 'warning' | 'info';

export interface NotificationData {
  id: string;
  type: NotificationType;
  title: string;
  message?: string;
  duration?: number; // Auto-dismiss duration in ms (0 = no auto-dismiss)
}

export interface NotificationProps {
  notification: NotificationData;
  onClose: (id: string) => void;
  index: number;
}

export interface NotificationContainerProps {
  notifications: NotificationData[];
  onClose: (id: string) => void;
  position?: 'top-right' | 'top-left' | 'bottom-right' | 'bottom-left' | 'top-center';
}

// ============================================================================
// Notification Icons
// ============================================================================

const NotificationIcon: React.FC<{ type: NotificationType }> = ({ type }) => {
  const iconClasses = "w-5 h-5";
  
  switch (type) {
    case 'success':
      return (
        <svg className={iconClasses} fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
        </svg>
      );
    case 'error':
      return (
        <svg className={iconClasses} fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
        </svg>
      );
    case 'warning':
      return (
        <svg className={iconClasses} fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
        </svg>
      );
    case 'info':
      return (
        <svg className={iconClasses} fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
      );
  }
};

// ============================================================================
// Notification Component
// ============================================================================

/**
 * Individual Notification Component
 * 
 * Features:
 * - Slide-in from top-right with bounce effect (400ms)
 * - Fade-out and slide-up on dismiss
 * - Auto-dismiss with configurable duration
 * - Manual close button
 * - Type-specific styling and icons
 * 
 * Requirements:
 * - 18.1: Implement slide-in from top-right (400ms)
 * - 18.2: Apply subtle bounce effect at end of entrance
 * - 18.3: Implement fade-out and slide-up on dismiss
 */
export const Notification: React.FC<NotificationProps> = ({
  notification,
  onClose,
  index,
}) => {
  const { id, type, title, message, duration = 5000 } = notification;

  useEffect(() => {
    if (duration > 0) {
      const timer = setTimeout(() => {
        onClose(id);
      }, duration);

      return () => clearTimeout(timer);
    }
  }, [id, duration, onClose]);

  // Type-specific colors
  const typeColors = {
    success: 'bg-green-500/20 border-green-500/50 text-green-100',
    error: 'bg-red-500/20 border-red-500/50 text-red-100',
    warning: 'bg-yellow-500/20 border-yellow-500/50 text-yellow-100',
    info: 'bg-blue-500/20 border-blue-500/50 text-blue-100',
  };

  const iconColors = {
    success: 'text-green-400',
    error: 'text-red-400',
    warning: 'text-yellow-400',
    info: 'text-blue-400',
  };

  return (
    <motion.div
      layout
      initial={{ opacity: 0, x: 100, y: 0 }}
      animate={{ 
        opacity: 1, 
        x: 0, 
        y: 0,
        transition: {
          duration: 0.4,
          ease: [0.34, 1.56, 0.64, 1], // Bounce easing
        }
      }}
      exit={{ 
        opacity: 0, 
        y: -20,
        transition: {
          duration: 0.3,
          ease: 'easeOut',
        }
      }}
      className={`
        relative w-80 p-4 rounded-lg border backdrop-blur-md
        ${typeColors[type]}
        shadow-lg
      `}
      style={{
        marginBottom: index > 0 ? '8px' : '0',
      }}
    >
      <div className="flex items-start gap-3">
        {/* Icon */}
        <div className={`flex-shrink-0 ${iconColors[type]}`}>
          <NotificationIcon type={type} />
        </div>

        {/* Content */}
        <div className="flex-1 min-w-0">
          <h4 className="font-semibold text-sm mb-1">{title}</h4>
          {message && (
            <p className="text-xs opacity-90 leading-relaxed">{message}</p>
          )}
        </div>

        {/* Close Button */}
        <button
          onClick={() => onClose(id)}
          className="flex-shrink-0 text-white/60 hover:text-white transition-colors duration-200"
          aria-label="Close notification"
        >
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>
      </div>

      {/* Progress bar for auto-dismiss */}
      {duration > 0 && (
        <motion.div
          className="absolute bottom-0 left-0 h-1 bg-current opacity-30 rounded-b-lg"
          initial={{ width: '100%' }}
          animate={{ width: '0%' }}
          transition={{ duration: duration / 1000, ease: 'linear' }}
        />
      )}
    </motion.div>
  );
};

// ============================================================================
// Notification Container
// ============================================================================

/**
 * Notification Container Component
 * 
 * Manages multiple notifications with stacking and positioning.
 * 
 * Features:
 * - Stack multiple notifications with 8px spacing
 * - Configurable position (top-right, top-left, etc.)
 * - AnimatePresence for smooth enter/exit
 * - Automatic layout animations
 * 
 * Requirements:
 * - 18.4: Stack multiple notifications with 8px spacing
 * - 18.5: Position notifications in top-right corner
 * 
 * Usage:
 * ```tsx
 * const [notifications, setNotifications] = useState<NotificationData[]>([]);
 * 
 * const addNotification = (notification: Omit<NotificationData, 'id'>) => {
 *   setNotifications(prev => [...prev, { ...notification, id: Date.now().toString() }]);
 * };
 * 
 * const removeNotification = (id: string) => {
 *   setNotifications(prev => prev.filter(n => n.id !== id));
 * };
 * 
 * <NotificationContainer 
 *   notifications={notifications} 
 *   onClose={removeNotification}
 * />
 * ```
 */
export const NotificationContainer: React.FC<NotificationContainerProps> = ({
  notifications,
  onClose,
  position = 'top-right',
}) => {
  // Position classes
  const positionClasses = {
    'top-right': 'top-4 right-4',
    'top-left': 'top-4 left-4',
    'bottom-right': 'bottom-4 right-4',
    'bottom-left': 'bottom-4 left-4',
    'top-center': 'top-4 left-1/2 -translate-x-1/2',
  };

  return (
    <div
      className={`fixed ${positionClasses[position]} z-50 pointer-events-none`}
      style={{ maxWidth: '90vw' }}
    >
      <div className="pointer-events-auto">
        <AnimatePresence mode="popLayout">
          {notifications.map((notification, index) => (
            <Notification
              key={notification.id}
              notification={notification}
              onClose={onClose}
              index={index}
            />
          ))}
        </AnimatePresence>
      </div>
    </div>
  );
};

// ============================================================================
// Notification Hook
// ============================================================================

/**
 * useNotifications Hook
 * 
 * Provides notification management functionality.
 * 
 * @returns Notification state and control functions
 * 
 * Usage:
 * ```tsx
 * const { notifications, addNotification, removeNotification, clearAll } = useNotifications();
 * 
 * // Add notification
 * addNotification({
 *   type: 'success',
 *   title: 'Success!',
 *   message: 'Your changes have been saved.',
 *   duration: 5000,
 * });
 * 
 * // Render container
 * <NotificationContainer notifications={notifications} onClose={removeNotification} />
 * ```
 */
export function useNotifications() {
  const [notifications, setNotifications] = useState<NotificationData[]>([]);

  const addNotification = (notification: Omit<NotificationData, 'id'>) => {
    const id = `notification-${Date.now()}-${Math.random()}`;
    setNotifications(prev => [...prev, { ...notification, id }]);
    return id;
  };

  const removeNotification = (id: string) => {
    setNotifications(prev => prev.filter(n => n.id !== id));
  };

  const clearAll = () => {
    setNotifications([]);
  };

  return {
    notifications,
    addNotification,
    removeNotification,
    clearAll,
  };
}

// ============================================================================
// Exports
// ============================================================================

export default NotificationContainer;
