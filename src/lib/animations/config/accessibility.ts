/**
 * Accessibility Configuration
 * 
 * Defines accessibility settings for the animation system to ensure
 * WCAG AA compliance and support for users with motion sensitivity.
 * 
 * Requirements: 14.1, 14.2, 14.3, 14.4, 14.5, 14.6
 */

import { AccessibilityConfig } from '../types';

/**
 * Accessibility configuration for the animation system
 * 
 * - respectReducedMotion: Respects user's prefers-reduced-motion preference
 * - maintainFocusIndicators: Ensures focus indicators remain visible during animations
 * - minContrastRatio: WCAG AA minimum contrast ratio (4.5:1 for normal text, 3:1 for large text)
 * - keyboardNavigable: Ensures all interactive elements are keyboard accessible
 * - essentialAnimationsOnly: When true (or when reduced motion is preferred), only essential animations are shown
 */
export const accessibilityConfig: AccessibilityConfig = {
  /**
   * Respect user's prefers-reduced-motion preference
   * When enabled, decorative animations are disabled while essential transitions remain
   * Requirement 14.1, 14.2, 14.6
   */
  respectReducedMotion: true,

  /**
   * Maintain focus indicators during all animation states
   * Ensures keyboard navigation remains visible and functional
   * Requirement 14.4
   */
  maintainFocusIndicators: true,

  /**
   * Minimum contrast ratio for WCAG AA compliance
   * 4.5:1 for normal text (< 18pt or < 14pt bold)
   * 3:1 for large text (≥ 18pt or ≥ 14pt bold)
   * Requirement 14.5
   */
  minContrastRatio: 4.5,

  /**
   * Ensure all interactive elements are keyboard navigable
   * All animations must preserve keyboard accessibility
   * Requirement 14.3
   */
  keyboardNavigable: true,

  /**
   * When true, only essential animations are shown
   * This is dynamically set to true when user prefers reduced motion
   * Essential animations include state transitions needed for usability
   * Decorative animations like floating icons are disabled
   * Requirement 14.1, 14.2
   */
  essentialAnimationsOnly: false,
};

/**
 * Helper function to determine if animations should be reduced
 * Checks both the configuration and the user's system preference
 */
export function shouldReduceMotion(): boolean {
  if (!accessibilityConfig.respectReducedMotion) {
    return false;
  }

  // Check for prefers-reduced-motion media query
  if (globalThis.window?.matchMedia) {
    return globalThis.window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  }

  return false;
}

/**
 * Helper function to get animation duration based on motion preference
 * Returns reduced duration for essential animations when motion is reduced
 */
export function getAnimationDuration(
  normalDuration: number,
  essentialOnly: boolean = false
): number {
  if (shouldReduceMotion()) {
    // Essential animations get minimal duration
    if (essentialOnly) {
      return Math.min(normalDuration * 0.3, 100);
    }
    // Non-essential animations are disabled (0 duration)
    return 0;
  }
  return normalDuration;
}

/**
 * Helper function to validate contrast ratio
 * Ensures text meets WCAG AA standards
 */
export function meetsContrastRequirement(
  contrastRatio: number,
  isLargeText: boolean = false
): boolean {
  const requiredRatio = isLargeText ? 3 : accessibilityConfig.minContrastRatio;
  return contrastRatio >= requiredRatio;
}

export default accessibilityConfig;
