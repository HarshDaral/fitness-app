/**
 * Performance Configuration
 * 
 * Defines performance thresholds, optimization settings, and device-specific
 * adjustments to maintain 60fps across all animations.
 * 
 * Requirements:
 * - 13.1: Maintain 60 frames per second during all animation sequences
 * - 13.5: Debounce scroll event handlers to execute at most once per 16ms
 * - 13.8: Keep bundle size for animation libraries under 100KB combined
 * - 21.5: Detect device capabilities and adjust animation quality accordingly
 */

import { PerformanceConfig } from '../types';

/**
 * Performance configuration for the animation system
 * 
 * @property targetFPS - Target frame rate (60fps for smooth animations)
 * @property frameBudget - Maximum time per frame in milliseconds (16.67ms = 1000ms / 60fps)
 * @property debounceScroll - Debounce interval for scroll handlers (16ms = one frame)
 * @property lazyLoadThreshold - IntersectionObserver threshold for lazy loading (0.2 = 20% visibility)
 * @property maxParticles - Maximum number of particle effects to render simultaneously
 * @property reduceOnMobile - Whether to reduce animation complexity on mobile devices
 * @property gpuAcceleration - Whether to enforce GPU-accelerated properties (transform, opacity)
 */
export const performanceConfig: PerformanceConfig = {
  // Target 60 frames per second for smooth animations (Requirement 13.1)
  targetFPS: 60,
  
  // Frame budget: 16.67ms per frame (1000ms / 60fps)
  // Animations must complete within this time to maintain 60fps
  frameBudget: 16.67,
  
  // Debounce scroll handlers to execute at most once per frame (Requirement 13.5)
  // 16ms ensures scroll handlers run at most 60 times per second
  debounceScroll: 16,
  
  // Lazy load threshold: trigger animations when element is 20% visible (Requirement 13.4)
  // Lower values = earlier trigger, higher values = later trigger
  lazyLoadThreshold: 0.2,
  
  // Maximum number of particle effects to render simultaneously (Requirement 10.4, 10.6)
  // Limits complexity to maintain frame budget
  maxParticles: 50,
  
  // Reduce animation complexity on mobile devices (Requirement 21.1, 21.2, 21.5)
  // Disables parallax, reduces particles, simplifies transitions
  reduceOnMobile: true,
  
  // Enforce GPU acceleration for all animations (Requirement 13.2, 13.3)
  // Only use transform and opacity properties for hardware acceleration
  gpuAcceleration: true,
};

/**
 * Performance thresholds for monitoring and degradation
 */
export const performanceThresholds = {
  // Minimum acceptable FPS before triggering performance degradation
  minAcceptableFPS: 30,
  
  // Maximum number of dropped frames before reducing complexity
  maxDroppedFrames: 10,
  
  // Maximum animation count before warning
  maxConcurrentAnimations: 20,
  
  // Memory usage warning threshold (MB)
  memoryWarningThreshold: 100,
} as const;

/**
 * Device-specific performance adjustments
 */
export const devicePerformanceProfiles = {
  // High-end devices: full animation complexity
  high: {
    enableParallax: true,
    enableParticles: true,
    maxParticles: 50,
    enableGlassmorphism: true,
    enableComplexGradients: true,
  },
  
  // Medium devices (mobile): reduced complexity
  medium: {
    enableParallax: false,
    enableParticles: true,
    maxParticles: 25,
    enableGlassmorphism: true,
    enableComplexGradients: false,
  },
  
  // Low-end devices: minimal animations
  low: {
    enableParallax: false,
    enableParticles: false,
    maxParticles: 0,
    enableGlassmorphism: false,
    enableComplexGradients: false,
  },
} as const;

export type DevicePerformanceProfile = keyof typeof devicePerformanceProfiles;

/**
 * Get performance profile based on device capabilities
 */
export function getPerformanceProfile(
  isMobile: boolean,
  isLowEndDevice: boolean,
  prefersReducedMotion: boolean
): DevicePerformanceProfile {
  if (prefersReducedMotion || isLowEndDevice) {
    return 'low';
  }
  if (isMobile) {
    return 'medium';
  }
  return 'high';
}
