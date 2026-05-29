/**
 * Scroll-Based Animation Variants
 * 
 * Framer Motion variants for scroll-triggered animations and parallax effects.
 * These variants are designed to work with scroll triggers and parallax controllers.
 * 
 * Requirements: 2.4, 4.2
 */

import { Variants } from 'framer-motion';
import { timingConfig } from '../config/timing';

/**
 * Scroll Fade In Variant
 * 
 * Fades in element when scrolling into view.
 * Simple opacity transition without movement.
 * 
 * Duration: 400ms (medium)
 * Easing: default (easeInOut)
 * 
 * Used for: Content sections, images, text blocks that should appear smoothly
 * 
 * Usage with useScrollAnimation:
 * ```tsx
 * const { ref, isInView } = useScrollAnimation();
 * <motion.div ref={ref} variants={scrollFadeIn} initial="hidden" animate={isInView ? "visible" : "hidden"}>
 *   Content
 * </motion.div>
 * ```
 */
export const scrollFadeIn: Variants = {
  hidden: { 
    opacity: 0 
  },
  visible: { 
    opacity: 1,
    transition: { 
      duration: timingConfig.durations.medium / 1000,
      ease: timingConfig.easing.default
    }
  }
};

/**
 * Scroll Slide Up Variant
 * 
 * Slides up and fades in when scrolling into view.
 * Element starts 30px below final position.
 * 
 * Duration: 400ms (medium)
 * Easing: default (easeInOut)
 * 
 * Used for: Section headings, feature cards, content blocks
 * 
 * Usage with useScrollAnimation:
 * ```tsx
 * const { ref, isInView } = useScrollAnimation();
 * <motion.div ref={ref} variants={scrollSlideUp} initial="hidden" animate={isInView ? "visible" : "hidden"}>
 *   Content
 * </motion.div>
 * ```
 */
export const scrollSlideUp: Variants = {
  hidden: { 
    opacity: 0, 
    y: 30 
  },
  visible: { 
    opacity: 1, 
    y: 0,
    transition: { 
      duration: timingConfig.durations.medium / 1000,
      ease: timingConfig.easing.default
    }
  }
};

/**
 * Parallax Slow Variant
 * 
 * Slow parallax effect (0.5x speed).
 * Background elements move at half the speed of scroll.
 * 
 * Used for: Far background layers, decorative elements
 * 
 * Note: This variant defines the motion style but requires integration
 * with ScrollController for actual parallax calculation based on scroll position.
 * 
 * Usage with ScrollController:
 * ```tsx
 * const scrollY = useScroll().scrollY;
 * const y = useTransform(scrollY, [0, 1000], [0, -500]); // 0.5x speed
 * <motion.div style={{ y }} variants={parallaxSlow}>
 *   Background content
 * </motion.div>
 * ```
 */
export const parallaxSlow: Variants = {
  initial: {
    y: 0
  },
  // Parallax motion is controlled by scroll position transform
  // Speed multiplier: 0.5x (moves slower than scroll)
};

/**
 * Parallax Medium Variant
 * 
 * Medium parallax effect (0.3x speed).
 * Background elements move at 30% the speed of scroll.
 * 
 * Used for: Mid-ground background layers, subtle depth effects
 * 
 * Note: This variant defines the motion style but requires integration
 * with ScrollController for actual parallax calculation based on scroll position.
 * 
 * Usage with ScrollController:
 * ```tsx
 * const scrollY = useScroll().scrollY;
 * const y = useTransform(scrollY, [0, 1000], [0, -300]); // 0.3x speed
 * <motion.div style={{ y }} variants={parallaxMedium}>
 *   Background content
 * </motion.div>
 * ```
 */
export const parallaxMedium: Variants = {
  initial: {
    y: 0
  },
  // Parallax motion is controlled by scroll position transform
  // Speed multiplier: 0.3x (moves much slower than scroll)
};

/**
 * Parallax Fast Variant
 * 
 * Fast parallax effect (0.7x speed).
 * Background elements move at 70% the speed of scroll.
 * 
 * Used for: Near background layers, subtle parallax on foreground elements
 * 
 * Note: This variant defines the motion style but requires integration
 * with ScrollController for actual parallax calculation based on scroll position.
 * 
 * Usage with ScrollController:
 * ```tsx
 * const scrollY = useScroll().scrollY;
 * const y = useTransform(scrollY, [0, 1000], [0, -700]); // 0.7x speed
 * <motion.div style={{ y }} variants={parallaxFast}>
 *   Background content
 * </motion.div>
 * ```
 */
export const parallaxFast: Variants = {
  initial: {
    y: 0
  },
  // Parallax motion is controlled by scroll position transform
  // Speed multiplier: 0.7x (moves slightly slower than scroll)
};

/**
 * Export all scroll-based variants as a collection for convenience
 */
export const scrollVariants = {
  scrollFadeIn,
  scrollSlideUp,
  parallaxSlow,
  parallaxMedium,
  parallaxFast
};

/**
 * Parallax Speed Constants
 * 
 * Speed multipliers for parallax effects.
 * Use these with ScrollController to calculate parallax motion.
 */
export const PARALLAX_SPEEDS = {
  slow: 0.5,
  medium: 0.3,
  fast: 0.7
} as const;

