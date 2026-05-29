/**
 * Animation Timing Configuration
 * 
 * Centralized timing settings for consistent animation behavior across the application.
 * Defines standard durations, easing functions, and stagger delays.
 * 
 * Requirements: 23.1, 23.2, 23.3, 23.4
 */

import { TimingConfig } from '../types';

/**
 * Standard animation timing configuration
 * 
 * Durations:
 * - quick: 200ms - Fast micro-interactions (hover, focus)
 * - medium: 400ms - Standard transitions (expand, collapse)
 * - slow: 600ms - Complex animations (ripple, shake)
 * - gradient: 10000ms - Background gradient cycles
 * - floating: 3000ms - Continuous floating motion
 * - testimonial: 5000ms - Auto-advance interval for testimonials
 * 
 * Easing:
 * - default: Standard ease-in-out for most animations
 * - bounce: Spring-like effect for playful interactions
 * - smooth: Smooth cubic-bezier for elegant transitions
 * - sharp: Quick acceleration for snappy interactions
 * 
 * Stagger:
 * - cards: 100ms - Delay between card animations in grids
 * - icons: 50ms - Delay between icon animations
 * - text: 30ms - Delay between text element animations
 */
export const timingConfig: TimingConfig = {
  durations: {
    quick: 200,
    medium: 400,
    slow: 600,
    gradient: 10000,
    floating: 3000,
    testimonial: 5000,
  },
  easing: {
    default: 'cubic-bezier(0.4, 0, 0.2, 1)', // easeInOut
    bounce: 'cubic-bezier(0.68, -0.55, 0.265, 1.55)', // Back easing with overshoot
    smooth: 'cubic-bezier(0.4, 0, 0.2, 1)', // Material Design standard
    sharp: 'cubic-bezier(0.4, 0, 0.6, 1)', // Sharp acceleration
  },
  stagger: {
    cards: 100,
    icons: 50,
    text: 30,
  },
};

/**
 * Helper function to get duration by name
 */
export const getDuration = (name: keyof TimingConfig['durations']): number => {
  return timingConfig.durations[name];
};

/**
 * Helper function to get easing by name
 */
export const getEasing = (name: keyof TimingConfig['easing']): string => {
  return timingConfig.easing[name];
};

/**
 * Helper function to get stagger delay by name
 */
export const getStagger = (name: keyof TimingConfig['stagger']): number => {
  return timingConfig.stagger[name];
};

/**
 * Convert milliseconds to seconds for CSS/Framer Motion
 */
export const msToSeconds = (ms: number): number => {
  return ms / 1000;
};

/**
 * Create a staggered delay for an item at a given index
 */
export const getStaggeredDelay = (
  index: number,
  staggerType: keyof TimingConfig['stagger']
): number => {
  return index * timingConfig.stagger[staggerType];
};
