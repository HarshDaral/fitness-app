/**
 * Premium UI Animations System
 * 
 * Complete animation framework for the AI fitness web application.
 * Provides 60fps performance with full accessibility compliance.
 * 
 * Features:
 * - Scroll-based animations with IntersectionObserver
 * - Micro-interactions and hover effects
 * - Glassmorphism effects with browser fallbacks
 * - Responsive motion design with device detection
 * - WCAG AA accessibility compliance
 * - Reduced motion support
 * - GPU acceleration optimization
 * 
 * Requirements: All premium UI animation requirements (1.1-25.5)
 */

// ============================================================================
// Configuration & Types
// ============================================================================

export * from './types';
export * from './config';

// ============================================================================
// Utilities
// ============================================================================

export * from './utils/deviceCapabilities';
export * from './utils/performanceMonitor';
export * from './utils/gradientUtils';
export * from './utils/colorUtils';

// ============================================================================
// Animation Variants
// ============================================================================

export * from './variants/commonVariants';
export * from './variants/scrollVariants';

// ============================================================================
// Hooks
// ============================================================================

export * from './hooks';

// ============================================================================
// Controllers
// ============================================================================

export * from './controllers';

// ============================================================================
// Components
// ============================================================================

export * from './components';

// ============================================================================
// Default Configuration Export
// ============================================================================

export { default as animationConfig } from './config';

// ============================================================================
// Version Information
// ============================================================================

export const ANIMATION_SYSTEM_VERSION = '1.0.0';
export const SUPPORTED_FRAMEWORKS = ['React', 'Next.js'] as const;
export const ANIMATION_LIBRARIES = ['Framer Motion', 'GSAP'] as const;

// ============================================================================
// System Status
// ============================================================================

/**
 * Check if the animation system is properly initialized
 */
export function isAnimationSystemReady(): boolean {
  try {
    // Check if required dependencies are available
    const hasFramerMotion = typeof globalThis.window !== 'undefined' && 
      'motion' in (globalThis as any);
    
    const hasGSAP = typeof globalThis.window !== 'undefined' && 
      'gsap' in (globalThis as any);
    
    // Check if browser supports required features
    const hasIntersectionObserver = typeof globalThis.window !== 'undefined' && 
      'IntersectionObserver' in globalThis;
    
    const hasRequestAnimationFrame = typeof globalThis.window !== 'undefined' && 
      'requestAnimationFrame' in globalThis;
    
    return hasFramerMotion && hasGSAP && hasIntersectionObserver && hasRequestAnimationFrame;
  } catch {
    return false;
  }
}

/**
 * Get animation system capabilities
 */
export function getAnimationCapabilities() {
  if (typeof window === 'undefined') {
    return {
      framerMotion: false,
      gsap: false,
      intersectionObserver: false,
      requestAnimationFrame: false,
      backdropFilter: false,
      transform3d: false,
    };
  }

  return {
    framerMotion: 'motion' in (globalThis as any),
    gsap: 'gsap' in (globalThis as any),
    intersectionObserver: 'IntersectionObserver' in window,
    requestAnimationFrame: 'requestAnimationFrame' in window,
    backdropFilter: CSS.supports('backdrop-filter', 'blur(10px)'),
    transform3d: CSS.supports('transform', 'translate3d(0,0,0)'),
  };
}