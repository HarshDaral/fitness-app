/**
 * Animation System Configuration
 * 
 * Centralized configuration for the premium UI animations system.
 * Exports unified configuration object combining theme, timing, performance, and accessibility settings.
 * 
 * Requirements: 22.5, 23.5
 */

import { AnimationConfig } from '../types';
import { themeConfig } from './theme';
import { timingConfig } from './timing';
import { performanceConfig } from './performance';
import { accessibilityConfig } from './accessibility';

// ============================================================================
// Unified Configuration Export
// ============================================================================

/**
 * Centralized animation configuration object
 * 
 * Combines all configuration modules into a single unified object for easy access.
 * This provides a single source of truth for all animation settings across the application.
 * 
 * Usage:
 * ```typescript
 * import { animationConfig } from '@/lib/animations/config';
 * 
 * // Access theme colors
 * const accentColor = animationConfig.theme.colors.accent.primary;
 * 
 * // Access timing values
 * const quickDuration = animationConfig.timing.durations.quick;
 * 
 * // Access performance settings
 * const targetFPS = animationConfig.performance.targetFPS;
 * 
 * // Access accessibility settings
 * const respectReducedMotion = animationConfig.accessibility.respectReducedMotion;
 * ```
 * 
 * Requirements:
 * - 22.5: Maintain color consistency across all animated elements
 * - 23.5: Allow override of timing values for specific component needs
 */
export const animationConfig: AnimationConfig = {
  theme: themeConfig,
  timing: timingConfig,
  performance: performanceConfig,
  accessibility: accessibilityConfig,
};

// ============================================================================
// Individual Configuration Exports
// ============================================================================

/**
 * Export individual configuration modules for direct access
 * Allows importing specific configs when only one module is needed
 */
export { themeConfig, timingConfig, performanceConfig, accessibilityConfig };

// ============================================================================
// Re-export All Utilities
// ============================================================================

/**
 * Re-export all utility functions from configuration modules
 * Provides convenient access to helper functions without deep imports
 */

// Theme utilities
export {
  generateGradient,
  adjustGradientLightness,
  gradientPresets,
  validateThemeConfig,
} from './theme';

// Color utilities (from utils/colorUtils)
export {
  parseHexToRGB,
  getRelativeLuminance,
  calculateContrastRatio,
  meetsWCAGAA,
  meetsWCAGAAA,
  getWCAGComplianceLevel,
  isValidHexColor,
} from '../utils/colorUtils';

// Timing utilities
export {
  getDuration,
  getEasing,
  getStagger,
  msToSeconds,
  getStaggeredDelay,
} from './timing';

// Performance utilities
export {
  performanceThresholds,
  devicePerformanceProfiles,
  getPerformanceProfile,
  type DevicePerformanceProfile,
} from './performance';

// Accessibility utilities
export {
  shouldReduceMotion,
  getAnimationDuration,
  meetsContrastRequirement,
} from './accessibility';

// ============================================================================
// Default Export
// ============================================================================

/**
 * Default export of the unified configuration
 * Allows both named and default imports
 */
export default animationConfig;
