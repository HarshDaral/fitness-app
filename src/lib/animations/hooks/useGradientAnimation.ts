/**
 * useGradientAnimation Hook
 * 
 * Animates gradient positions and colors using Framer Motion.
 * Supports linear and radial gradients with continuous cycling animation.
 * 
 * Requirements: 1.4, 2.6, 10.3, 24.1, 24.2, 24.3
 */

import { useEffect, useState } from 'react';
import { useMotionValue, animate } from 'framer-motion';
import type { CSSProperties } from 'react';
import type { MotionValue } from 'framer-motion';
import { UseGradientAnimationOptions, UseGradientAnimationReturn } from '../types';
import { generateAnimatedGradient } from '../utils/gradientUtils';
import { timingConfig } from '../config/timing';

/**
 * Hook for animating gradients with continuous cycling
 * 
 * @param options - Configuration options for gradient animation
 * @returns Gradient style and progress value
 * 
 * @example
 * ```typescript
 * const { gradientStyle, progress } = useGradientAnimation({
 *   stops: [
 *     { color: '#10b981', position: 0 },
 *     { color: '#84cc16', position: 100 }
 *   ],
 *   duration: 10000,
 *   direction: 'linear',
 *   angle: 90
 * });
 * 
 * return <div style={gradientStyle}>Animated gradient background</div>;
 * ```
 */
export function useGradientAnimation(
  options: UseGradientAnimationOptions
): UseGradientAnimationReturn {
  const {
    stops,
    duration = timingConfig.durations.gradient, // Default: 10000ms
    direction = 'linear',
    angle = 90,
  } = options;

  // Create motion value for animation progress (0-1)
  const progress = useMotionValue(0);

  // State to hold current gradient string for reactive updates
  const [currentGradient, setCurrentGradient] = useState(() => 
    generateAnimatedGradient(stops, direction, angle, 0)
  );

  // Start continuous animation loop
  useEffect(() => {
    // Animate progress from 0 to 1 continuously
    const controls = animate(progress, 1, {
      duration: duration / 1000, // Convert ms to seconds for Framer Motion
      repeat: Infinity,
      ease: 'linear',
    });

    // Cleanup animation on unmount
    return () => controls.stop();
  }, [progress, duration]);

  // Subscribe to progress changes and update gradient
  useEffect(() => {
    const unsubscribe = progress.on('change', (value) => {
      const newGradient = generateAnimatedGradient(stops, direction, angle, value);
      setCurrentGradient(newGradient);
    });

    return unsubscribe;
  }, [progress, stops, direction, angle]);

  // Create gradient style object
  const gradientStyle: CSSProperties = {
    background: currentGradient,
    backgroundImage: currentGradient,
  };

  return {
    gradientStyle,
    progress,
  };
}
