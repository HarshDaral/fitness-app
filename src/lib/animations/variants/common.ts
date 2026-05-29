/**
 * Common Framer Motion Variants
 * 
 * Reusable animation variants for consistent motion patterns across the application.
 * These variants define common entrance, exit, and transition animations.
 * 
 * Requirements: 2.5, 2.7, 4.1, 4.3, 7.2, 15.1, 17.5, 20.2
 */

import { Variants } from 'framer-motion';
import { timingConfig } from '../config/timing';

/**
 * Fade In Variant
 * 
 * Simple opacity transition from 0 to 1.
 * Used for basic entrance animations.
 * 
 * Duration: 300ms (quick)
 * Easing: default (easeInOut)
 */
export const fadeIn: Variants = {
  hidden: { 
    opacity: 0 
  },
  visible: { 
    opacity: 1,
    transition: { 
      duration: timingConfig.durations.quick / 1000,
      ease: timingConfig.easing.default
    }
  }
};

/**
 * Fade In Up Variant
 * 
 * Combines opacity transition with upward motion.
 * Element starts 20px below and fades in while moving up.
 * 
 * Duration: 400ms (medium)
 * Easing: default (easeInOut)
 * 
 * Used for: Hero subheading, section content, text reveals
 */
export const fadeInUp: Variants = {
  hidden: { 
    opacity: 0, 
    y: 20 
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
 * Scale In Variant
 * 
 * Combines opacity with scale transformation.
 * Element starts at 80% scale and grows to 100% while fading in.
 * 
 * Duration: 300ms (quick)
 * Easing: default (easeInOut)
 * 
 * Used for: Icons, buttons, modal entrances
 */
export const scaleIn: Variants = {
  hidden: { 
    opacity: 0, 
    scale: 0.8 
  },
  visible: { 
    opacity: 1, 
    scale: 1,
    transition: { 
      duration: timingConfig.durations.quick / 1000,
      ease: timingConfig.easing.default
    }
  }
};

/**
 * Slide In From Right Variant
 * 
 * Element slides in from the right side while fading in.
 * Starts 50px to the right of final position.
 * 
 * Duration: 400ms (medium)
 * Easing: default (easeInOut)
 * 
 * Used for: Side panels, notifications, drawer menus
 */
export const slideInFromRight: Variants = {
  hidden: { 
    opacity: 0, 
    x: 50 
  },
  visible: { 
    opacity: 1, 
    x: 0,
    transition: { 
      duration: timingConfig.durations.medium / 1000,
      ease: timingConfig.easing.default
    }
  }
};

/**
 * Stagger Container Variant
 * 
 * Container variant for orchestrating staggered children animations.
 * Children animate sequentially with configurable delay.
 * 
 * Stagger delay: 100ms (cards)
 * Initial delay: 200ms
 * 
 * Used for: Feature grids, card lists, menu items
 * 
 * Usage:
 * ```tsx
 * <motion.div variants={staggerContainer} initial="hidden" animate="visible">
 *   <motion.div variants={fadeInUp}>Child 1</motion.div>
 *   <motion.div variants={fadeInUp}>Child 2</motion.div>
 * </motion.div>
 * ```
 */
export const staggerContainer: Variants = {
  hidden: { 
    opacity: 0 
  },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: timingConfig.stagger.cards / 1000,
      delayChildren: 0.2
    }
  }
};

/**
 * Export all variants as a collection for convenience
 */
export const commonVariants = {
  fadeIn,
  fadeInUp,
  scaleIn,
  slideInFromRight,
  staggerContainer
};
