/**
 * Device Capability Detection Utility
 * 
 * Detects device capabilities to optimize animation performance and quality.
 * Validates Requirements 21.5, 21.6
 */

import { DeviceCapabilities } from '../types';

/**
 * Detects GPU support by checking for WebGL availability
 */
function detectGPUSupport(): boolean {
  try {
    const canvas = document.createElement('canvas');
    const gl = canvas.getContext('webgl') || canvas.getContext('experimental-webgl');
    return !!gl;
  } catch {
    // WebGL not supported
    return false;
  }
}

/**
 * Detects backdrop-filter CSS support
 */
function detectBackdropFilterSupport(): boolean {
  if (globalThis.window === undefined) return false;
  
  // Check if CSS.supports is available
  if (typeof CSS !== 'undefined' && CSS.supports) {
    return CSS.supports('backdrop-filter', 'blur(1px)') || 
           CSS.supports('-webkit-backdrop-filter', 'blur(1px)');
  }
  
  // Fallback: create a test element
  const testElement = document.createElement('div');
  testElement.style.cssText = 'backdrop-filter: blur(1px); -webkit-backdrop-filter: blur(1px);';
  return testElement.style.backdropFilter !== '' || 
         (testElement.style as any).webkitBackdropFilter !== '';
}

/**
 * Detects if the device is mobile based on screen width
 * Mobile is defined as screen width < 768px
 */
function detectMobileDevice(): boolean {
  if (globalThis.window === undefined) return false;
  return globalThis.window.innerWidth < 768;
}

/**
 * Detects if the device is low-end based on hardware capabilities
 * Considers hardware concurrency, device memory, and connection type
 */
function detectLowEndDevice(): boolean {
  if (typeof navigator === 'undefined') return false;
  
  // Check hardware concurrency (CPU cores)
  const hardwareConcurrency = navigator.hardwareConcurrency || 0;
  if (hardwareConcurrency > 0 && hardwareConcurrency < 4) {
    return true;
  }
  
  // Check device memory (if available)
  const deviceMemory = (navigator as any).deviceMemory;
  if (deviceMemory !== undefined && deviceMemory < 4) {
    return true;
  }
  
  // Check connection type (if available)
  const connection = (navigator as any).connection || (navigator as any).mozConnection || (navigator as any).webkitConnection;
  if (connection) {
    const effectiveType = connection.effectiveType;
    if (effectiveType === 'slow-2g' || effectiveType === '2g') {
      return true;
    }
  }
  
  return false;
}

/**
 * Detects prefers-reduced-motion media query preference
 */
function detectPrefersReducedMotion(): boolean {
  if (globalThis.window === undefined) return false;
  
  const mediaQuery = globalThis.window.matchMedia('(prefers-reduced-motion: reduce)');
  return mediaQuery.matches;
}

/**
 * Main function to detect all device capabilities
 * Returns a DeviceCapabilities object with all detection results
 */
export function detectDeviceCapabilities(): DeviceCapabilities {
  // Handle server-side rendering
  if (globalThis.window === undefined) {
    return {
      hasGPU: false,
      supportsBackdropFilter: false,
      isMobile: false,
      isLowEndDevice: false,
      prefersReducedMotion: false,
      screenWidth: 1920,
      screenHeight: 1080,
      pixelRatio: 1
    };
  }
  
  return {
    hasGPU: detectGPUSupport(),
    supportsBackdropFilter: detectBackdropFilterSupport(),
    isMobile: detectMobileDevice(),
    isLowEndDevice: detectLowEndDevice(),
    prefersReducedMotion: detectPrefersReducedMotion(),
    screenWidth: globalThis.window.innerWidth,
    screenHeight: globalThis.window.innerHeight,
    pixelRatio: globalThis.window.devicePixelRatio || 1
  };
}

/**
 * Determines animation complexity level based on device capabilities
 * Returns 'high', 'medium', or 'low' complexity
 */
export function getAnimationComplexity(capabilities: DeviceCapabilities): 'high' | 'medium' | 'low' {
  if (capabilities.isLowEndDevice || capabilities.prefersReducedMotion) {
    return 'low';
  }
  if (capabilities.isMobile) {
    return 'medium';
  }
  return 'high';
}
