import { useMemo } from 'react';
import type { MotionProps } from 'framer-motion';
import type { UseFloatingAnimationOptions } from '../types';
import { useReducedMotion } from './useReducedMotion';
import { timingConfig } from '../config/timing';

/**
 * Hook for continuous floating animation
 * 
 * Creates a smooth up-and-down floating motion for decorative elements.
 * The animation uses Framer Motion's animate prop with infinite repeat.
 * Respects user's reduced motion preferences by disabling the animation.
 * 
 * @param options - Configuration options for floating animation
 * @param options.distance - Vertical distance to float in pixels. Default: 20
 * @param options.duration - Duration of one complete cycle in milliseconds. Default: 3000
 * @param options.delay - Delay before animation starts in milliseconds. Default: 0
 * 
 * @returns MotionProps object that can be spread onto motion components
 * 
 * @example
 * ```tsx
 * function FloatingIcon({ icon }) {
 *   const floatingProps = useFloatingAnimation({ 
 *     distance: 15, 
 *     duration: 2500,
 *     delay: 200 
 *   });
 *   
 *   return (
 *     <motion.div {...floatingProps}>
 *       {icon}
 *     </motion.div>
 *   );
 * }
 * ```
 * 
 * Requirements: 6.2, 6.3, 6.4, 6.5
 */
export function useFloatingAnimation(
  options: UseFloatingAnimationOptions = {}
): MotionProps {
  const {
    distance = 20,
    duration = timingConfig.durations.floating,
    delay = 0,
  } = options;

  const prefersReducedMotion = useReducedMotion();

  // Memoize the animation props to avoid recreating on every render
  const motionProps = useMemo<MotionProps>(() => {
    // If user prefers reduced motion, return static props
    if (prefersReducedMotion) {
      return {
        initial: { y: 0 },
        animate: { y: 0 },
      };
    }

    // Return floating animation props
    return {
      initial: { y: 0 },
      animate: {
        y: [-distance / 2, distance / 2, -distance / 2],
      },
      transition: {
        duration: duration / 1000, // Convert ms to seconds for Framer Motion
        repeat: Infinity,
        ease: 'easeInOut',
        delay: delay / 1000, // Convert ms to seconds
      },
    };
  }, [distance, duration, delay, prefersReducedMotion]);

  return motionProps;
}
