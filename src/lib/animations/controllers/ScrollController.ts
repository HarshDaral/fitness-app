/**
 * ScrollController
 * 
 * Manages scroll-based animations including parallax effects and GSAP scroll triggers.
 * Provides centralized scroll position management with debounced handling for performance.
 * 
 * Requirements: 2.4, 4.2, 4.5, 10.5, 13.5
 */

import { MotionValue, useMotionValue } from 'framer-motion';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ParallaxConfig, ScrollTriggerConfig } from '../types';
import { animationConfig } from '../config';

// Register GSAP ScrollTrigger plugin
if (typeof window !== 'undefined') {
  gsap.registerPlugin(ScrollTrigger);
}

// ============================================================================
// ScrollController Class
// ============================================================================

/**
 * ScrollController manages scroll-based animations and effects
 * 
 * Features:
 * - Centralized scroll position tracking with MotionValue
 * - Parallax layer registration and updates
 * - GSAP ScrollTrigger management
 * - Debounced scroll handling for performance
 * - Automatic cleanup on disposal
 * 
 * Usage:
 * ```typescript
 * const controller = new ScrollController();
 * 
 * // Register parallax layer
 * controller.registerParallaxLayer({
 *   element: document.querySelector('.bg-layer'),
 *   speed: 0.5
 * });
 * 
 * // Register GSAP scroll trigger
 * controller.registerScrollTrigger({
 *   trigger: '.section',
 *   start: 'top center',
 *   onEnter: () => console.log('Section entered')
 * });
 * 
 * // Cleanup when done
 * controller.dispose();
 * ```
 * 
 * Requirements:
 * - 2.4: Implement parallax effect for background layers
 * - 4.2: Define parallax effect variants
 * - 4.5: Track scroll position and calculate percentage
 * - 10.5: Apply dynamic gradient shift on scroll
 * - 13.5: Debounce scroll handlers to 16ms using requestAnimationFrame
 */
export class ScrollController {
  private scrollY: MotionValue<number>;
  private scrollProgress: MotionValue<number>;
  private parallaxLayers: Map<HTMLElement, ParallaxConfig>;
  private scrollTriggers: gsap.core.Tween[];
  private rafId: number | null;
  private ticking: boolean;
  private debounceMs: number;
  private isDisposed: boolean;

  constructor(debounceMs: number = animationConfig.performance.debounceScroll) {
    this.scrollY = useMotionValue(0);
    this.scrollProgress = useMotionValue(0);
    this.parallaxLayers = new Map();
    this.scrollTriggers = [];
    this.rafId = null;
    this.ticking = false;
    this.debounceMs = debounceMs;
    this.isDisposed = false;

    // Initialize scroll listener
    if (typeof window !== 'undefined') {
      this.initScrollListener();
    }
  }

  // ==========================================================================
  // Initialization
  // ==========================================================================

  /**
   * Initialize scroll event listener with debouncing
   * 
   * Uses requestAnimationFrame for optimal performance and prevents
   * multiple RAF calls with ticking flag.
   * 
   * Requirements:
   * - 13.5: Debounce scroll handlers to 16ms using requestAnimationFrame
   */
  private initScrollListener(): void {
    const handleScroll = () => {
      if (!this.ticking && !this.isDisposed) {
        this.rafId = requestAnimationFrame(() => {
          this.updateScrollPosition();
          this.updateParallaxLayers();
          this.ticking = false;
        });
        this.ticking = true;
      }
    };

    // Add passive event listener for better scroll performance
    window.addEventListener('scroll', handleScroll, { passive: true });

    // Store cleanup function
    this.cleanup = () => {
      window.removeEventListener('scroll', handleScroll);
      if (this.rafId !== null) {
        cancelAnimationFrame(this.rafId);
      }
    };
  }

  private cleanup: (() => void) | null = null;

  // ==========================================================================
  // Scroll Position Management
  // ==========================================================================

  /**
   * Update scroll position and progress values
   * 
   * Calculates scroll progress as percentage of total scrollable height.
   * Updates MotionValues for reactive animations.
   * 
   * Requirements:
   * - 4.5: Track scroll position and calculate percentage
   */
  private updateScrollPosition(): void {
    const scrollY = window.scrollY;
    const documentHeight = document.documentElement.scrollHeight;
    const windowHeight = window.innerHeight;
    const maxScroll = documentHeight - windowHeight;
    const progress = maxScroll > 0 ? scrollY / maxScroll : 0;

    this.scrollY.set(scrollY);
    this.scrollProgress.set(progress);
  }

  /**
   * Get current scroll Y position
   */
  public getScrollY(): MotionValue<number> {
    return this.scrollY;
  }

  /**
   * Get current scroll progress (0-1)
   */
  public getScrollProgress(): MotionValue<number> {
    return this.scrollProgress;
  }

  // ==========================================================================
  // Parallax Management
  // ==========================================================================

  /**
   * Register a parallax layer
   * 
   * Adds an element to be animated with parallax effect based on scroll position.
   * Speed values < 1 create slower movement (background effect).
   * Speed values > 1 create faster movement (foreground effect).
   * 
   * @param config - Parallax configuration with element and speed
   * 
   * Requirements:
   * - 2.4: Implement parallax effect for background layers
   * - 4.2: Define parallax effect variants
   */
  public registerParallaxLayer(config: ParallaxConfig): void {
    if (this.isDisposed) {
      console.warn('ScrollController: Cannot register parallax layer after disposal');
      return;
    }

    this.parallaxLayers.set(config.element, config);
  }

  /**
   * Unregister a parallax layer
   * 
   * @param element - Element to remove from parallax tracking
   */
  public unregisterParallaxLayer(element: HTMLElement): void {
    this.parallaxLayers.delete(element);
  }

  /**
   * Update all parallax layers based on current scroll position
   * 
   * Applies transform: translateY to create parallax effect.
   * Uses GPU-accelerated transform for 60fps performance.
   * 
   * Requirements:
   * - 2.4: Implement parallax effect for background layers
   */
  private updateParallaxLayers(): void {
    const scrollY = this.scrollY.get();

    this.parallaxLayers.forEach((config, element) => {
      const offset = scrollY * (1 - config.speed);
      element.style.transform = `translateY(${offset}px)`;
      element.style.willChange = 'transform';
    });
  }

  // ==========================================================================
  // GSAP ScrollTrigger Management
  // ==========================================================================

  /**
   * Register a GSAP ScrollTrigger
   * 
   * Creates and manages GSAP scroll-triggered animations.
   * Automatically tracks triggers for cleanup.
   * 
   * @param config - ScrollTrigger configuration
   * @returns GSAP ScrollTrigger instance
   * 
   * Requirements:
   * - 4.2: Define scroll-triggered animation variants
   */
  public registerScrollTrigger(config: ScrollTriggerConfig): gsap.core.Tween | null {
    if (this.isDisposed) {
      console.warn('ScrollController: Cannot register scroll trigger after disposal');
      return null;
    }

    if (typeof window === 'undefined') {
      return null;
    }

    try {
      const trigger = gsap.to(config.trigger, {
        scrollTrigger: {
          trigger: config.trigger,
          start: config.start,
          end: config.end,
          scrub: config.scrub,
          pin: config.pin,
          markers: config.markers,
          onEnter: config.onEnter,
          onLeave: config.onLeave,
          onEnterBack: config.onEnterBack,
          onLeaveBack: config.onLeaveBack,
        },
      });

      this.scrollTriggers.push(trigger);
      return trigger;
    } catch (error) {
      console.error('ScrollController: Failed to register scroll trigger', error);
      return null;
    }
  }

  /**
   * Refresh all GSAP ScrollTriggers
   * 
   * Call this after DOM changes that affect scroll trigger positions.
   */
  public refreshScrollTriggers(): void {
    if (typeof window !== 'undefined') {
      ScrollTrigger.refresh();
    }
  }

  // ==========================================================================
  // Cleanup
  // ==========================================================================

  /**
   * Dispose of the ScrollController
   * 
   * Cleans up all event listeners, parallax layers, and scroll triggers.
   * Call this when the controller is no longer needed to prevent memory leaks.
   */
  public dispose(): void {
    if (this.isDisposed) {
      return;
    }

    this.isDisposed = true;

    // Cancel any pending RAF
    if (this.rafId !== null) {
      cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }

    // Remove scroll listener
    if (this.cleanup) {
      this.cleanup();
      this.cleanup = null;
    }

    // Clear parallax layers
    this.parallaxLayers.clear();

    // Kill all GSAP scroll triggers
    this.scrollTriggers.forEach(trigger => {
      if (trigger && trigger.scrollTrigger) {
        trigger.scrollTrigger.kill();
      }
      trigger.kill();
    });
    this.scrollTriggers = [];

    // Kill all ScrollTrigger instances
    if (typeof window !== 'undefined') {
      ScrollTrigger.getAll().forEach(st => st.kill());
    }
  }
}

// ============================================================================
// Singleton Instance Helper
// ============================================================================

let scrollControllerInstance: ScrollController | null = null;

/**
 * Get or create a singleton ScrollController instance
 * 
 * Useful for sharing a single controller across multiple components.
 * 
 * @returns Singleton ScrollController instance
 */
export function getScrollController(): ScrollController {
  if (!scrollControllerInstance) {
    scrollControllerInstance = new ScrollController();
  }
  return scrollControllerInstance;
}

/**
 * Dispose of the singleton ScrollController instance
 * 
 * Call this when you want to reset the singleton (e.g., on route changes).
 */
export function disposeScrollController(): void {
  if (scrollControllerInstance) {
    scrollControllerInstance.dispose();
    scrollControllerInstance = null;
  }
}

// ============================================================================
// Export
// ============================================================================

export default ScrollController;
