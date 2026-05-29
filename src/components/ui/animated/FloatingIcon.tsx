'use client';

import { ReactNode } from 'react';
import { motion } from 'framer-motion';
import { useFloatingAnimation } from '@/lib/animations/hooks/useFloatingAnimation';

export interface FloatingIconProps {
  /** Icon or element to animate with floating motion */
  icon: ReactNode;
  /** Delay before animation starts in milliseconds */
  delay?: number;
  /** Vertical distance to float in pixels */
  distance?: number;
  /** Duration of one complete cycle in milliseconds */
  duration?: number;
}

/**
 * FloatingIcon Component
 * 
 * Creates decorative floating elements with continuous up-and-down motion.
 * Used in hero sections and other areas to add visual interest and movement.
 * Respects user's reduced motion preferences by disabling the animation.
 * 
 * Validates Requirements: 2.3, 6.1, 6.2, 6.3, 6.4, 6.5
 * 
 * @example
 * ```tsx
 * <FloatingIcon 
 *   icon={<Dumbbell className="w-8 h-8 text-green-500" />}
 *   delay={0}
 *   distance={15}
 *   duration={3000}
 * />
 * 
 * <FloatingIcon 
 *   icon={<Lightning className="w-6 h-6 text-lime-400" />}
 *   delay={500}
 * />
 * ```
 */
export function FloatingIcon({
  icon,
  delay = 0,
  distance = 20,
  duration = 3000,
}: Readonly<FloatingIconProps>) {
  // Get floating animation props from hook
  const floatingProps = useFloatingAnimation({
    distance,
    duration,
    delay,
  });

  return (
    <motion.div
      {...floatingProps}
      className="inline-block"
    >
      {icon}
    </motion.div>
  );
}
