/**
 * Animation Utilities
 * 
 * Utility functions for device detection, performance monitoring, and gradient generation.
 * Provides helper functions used throughout the animation system.
 */

export { detectDeviceCapabilities, getAnimationComplexity } from './deviceCapabilities';
export { PerformanceMonitor, globalPerformanceMonitor } from './performanceMonitor';
export {
  generateGradientString,
  generateAnimatedGradient,
  calculateGradientProgress,
  interpolateGradientStop,
  interpolateColor,
  interpolateGradients,
  gradientPresets,
  getGradientPreset,
  presetToGradientString,
  adjustGradientLightness,
  adjustColorLightness,
  reverseGradient,
  addGradientStop,
  validateGradientStops,
} from './gradientUtils';
export {
  parseHexToRGB,
  getRelativeLuminance,
  calculateContrastRatio,
  meetsWCAGAA,
  meetsWCAGAAA,
  getWCAGComplianceLevel,
  isValidHexColor,
} from './colorUtils';
