import { useEffect, useRef, useState } from 'react';
import { useAnimation } from 'framer-motion';
import type { UseScrollAnimationOptions, UseScrollAnimationReturn } from '../types';
import { useReducedMotion } from './useReducedMotion';

/**
 * Hook for scroll-triggered animations using IntersectionObserver
 * 
 * Detects when an element enters the viewport and provides animation controls.
 * Integrates with Framer Motion's animation controls and respects user's
 * reduced motion preferences.
 * 
 * @param options - Configuration options for scroll animation
 * @param options.threshold - Percentage of element visibility to trigger (0-1). Default: 0.2 (20%)
 * @param options.triggerOnce - Whether to trigger animation only once. Default: false
 * @param options.rootMargin - Margin around the root element. Default: '0px'
 * @param options.disabled - Whether to disable the animation. Default: false
 * 
 * @returns Object containing ref to attach to element, isInView state, and animation controls
 * 
 * @example
 * ```tsx
 * function ScrollReveal({ children }) {
 *   const { ref, isInView, controls } = useScrollAnimation({ threshold: 0.2 });
 *   
 *   useEffect(() => {
 *     if (isInView) {
 *       controls.start({ opacity: 1, y: 0 });
 *     }
 *   }, [isInView, controls]);
 *   
 *   return (
 *     <motion.div
 *       ref={ref}
 *       initial={{ opacity: 0, y: 20 }}
 *       animate={controls}
 *     >
 *       {children}
 *     </motion.div>
 *   );
 * }
 * ```
 */
export function useScrollAnimation(
  options: UseScrollAnimationOptions = {}
): UseScrollAnimationReturn {
  const {
    threshold = 0.2,
    triggerOnce = false,
    rootMargin = '0px',
    disabled = false
  } = options;

  const ref = useRef<HTMLElement>(null);
  const [isInView, setIsInView] = useState(false);
  const controls = useAnimation();
  const prefersReducedMotion = useReducedMotion();
  const hasTriggered = useRef(false);

  useEffect(() => {
    // Don't set up observer if disabled or if already triggered (when triggerOnce is true)
    if (disabled || (triggerOnce && hasTriggered.current)) {
      return;
    }

    const element = ref.current;
    if (!element) {
      return;
    }

    // Check if IntersectionObserver is supported
    if (globalThis.window === undefined || !('IntersectionObserver' in globalThis)) {
      // Fallback: assume element is in view
      setIsInView(true);
      hasTriggered.current = true;
      return;
    }

    // Create IntersectionObserver
    const observer = new IntersectionObserver(
      ([entry]) => {
        const inView = entry.isIntersecting;
        
        setIsInView(inView);

        // Mark as triggered if entering view
        if (inView && !hasTriggered.current) {
          hasTriggered.current = true;
        }

        // If triggerOnce is true and we've triggered, disconnect observer
        if (triggerOnce && inView) {
          observer.disconnect();
        }
      },
      {
        threshold,
        rootMargin,
      }
    );

    // Start observing
    observer.observe(element);

    // Cleanup
    return () => {
      observer.disconnect();
    };
  }, [threshold, triggerOnce, rootMargin, disabled, ref]);

  // If reduced motion is preferred, immediately set to in view
  // This ensures content is visible but without animations
  useEffect(() => {
    if (prefersReducedMotion && !disabled) {
      setIsInView(true);
    }
  }, [prefersReducedMotion, disabled]);

  return {
    ref,
    isInView,
    controls,
  };
}
