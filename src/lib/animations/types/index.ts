/**
 * Animation System Type Definitions
 * 
 * TypeScript interfaces and types for the premium UI animations system.
 */

import { CSSProperties, ReactNode, RefObject } from 'react';
import { MotionProps, MotionStyle, MotionValue } from 'framer-motion';

// ============================================================================
// Configuration Types
// ============================================================================

export interface AnimationConfig {
  theme: ThemeConfig;
  timing: TimingConfig;
  performance: PerformanceConfig;
  accessibility: AccessibilityConfig;
}

export interface ThemeConfig {
  colors: {
    dark: {
      base: string;
      surface: string;
      elevated: string;
    };
    accent: {
      primary: string;
      secondary: string;
      glow: string;
    };
    gradients: {
      hero: GradientStop[];
      heading: GradientStop[];
      button: GradientStop[];
      background: GradientStop[];
    };
  };
  effects: {
    glassmorphism: {
      blur: number;
      opacity: number;
      border: string;
    };
    glow: {
      blur: number;
      spread: number;
      opacity: number;
    };
  };
  typography: {
    fontFamily: string;
    scale: {
      h1: string;
      h2: string;
      h3: string;
      body: string;
    };
  };
}

export interface TimingConfig {
  durations: {
    quick: number;
    medium: number;
    slow: number;
    gradient: number;
    floating: number;
    testimonial: number;
  };
  easing: {
    default: string;
    bounce: string;
    smooth: string;
    sharp: string;
  };
  stagger: {
    cards: number;
    icons: number;
    text: number;
  };
}

export interface PerformanceConfig {
  targetFPS: number;
  frameBudget: number;
  debounceScroll: number;
  lazyLoadThreshold: number;
  maxParticles: number;
  reduceOnMobile: boolean;
  gpuAcceleration: boolean;
}

export interface AccessibilityConfig {
  respectReducedMotion: boolean;
  maintainFocusIndicators: boolean;
  minContrastRatio: number;
  keyboardNavigable: boolean;
  essentialAnimationsOnly: boolean;
}

// ============================================================================
// Gradient Types
// ============================================================================

export interface GradientStop {
  color: string;
  position: number;
}

export interface GradientPreset {
  name: string;
  type: 'linear' | 'radial' | 'conic';
  stops: GradientStop[];
  angle?: number;
  position?: { x: number; y: number };
}

// ============================================================================
// Hook Types
// ============================================================================

export interface UseScrollAnimationOptions {
  threshold?: number;
  triggerOnce?: boolean;
  rootMargin?: string;
  disabled?: boolean;
}

export interface UseScrollAnimationReturn {
  ref: RefObject<HTMLElement>;
  isInView: boolean;
  controls: any; // AnimationControls from framer-motion
}

export interface UseCardHoverOptions {
  tiltIntensity?: number;
  liftDistance?: number;
  transitionDuration?: number;
  glowIntensity?: number;
}

export interface UseCardHoverReturn {
  ref: RefObject<HTMLDivElement>;
  style: MotionStyle;
  handlers: {
    onMouseMove: (e: React.MouseEvent) => void;
    onMouseLeave: () => void;
  };
}

export interface UseGradientAnimationOptions {
  stops: GradientStop[];
  duration?: number;
  direction?: 'linear' | 'radial';
  angle?: number;
}

export interface UseGradientAnimationReturn {
  gradientStyle: CSSProperties;
  progress: MotionValue<number>;
}

export interface UseFloatingAnimationOptions {
  distance?: number;
  duration?: number;
  delay?: number;
}

export interface UseRippleReturn {
  ripples: Ripple[];
  addRipple: (e: React.MouseEvent) => void;
}

export interface Ripple {
  id: string;
  x: number;
  y: number;
}

// ============================================================================
// Controller Types
// ============================================================================

export interface ScrollControllerConfig {
  smoothScrolling?: boolean;
  debounceMs?: number;
  enableParallax?: boolean;
}

export interface ParallaxConfig {
  element: HTMLElement;
  speed: number;
}

export interface ScrollTriggerConfig {
  trigger: string | HTMLElement;
  start: string;
  end?: string;
  scrub?: boolean | number;
  pin?: boolean;
  markers?: boolean;
  onEnter?: () => void;
  onLeave?: () => void;
  onEnterBack?: () => void;
  onLeaveBack?: () => void;
}

export interface ChartData {
  points: Array<{ x: number; y: number }>;
  color: string;
}

export interface DonutSegment {
  value: number;
  color: string;
  label: string;
}

export interface BarData {
  value: number;
  label: string;
  color: string;
}

// ============================================================================
// State Management Types
// ============================================================================

export type AnimationState = 
  | 'idle'
  | 'loading'
  | 'success'
  | 'error'
  | 'disabled';

export type ComponentState = 
  | { type: 'idle' }
  | { type: 'loading'; progress?: number }
  | { type: 'success'; message?: string }
  | { type: 'error'; error: string }
  | { type: 'disabled'; reason?: string };

export interface StateTransition {
  duration: number;
  easing: string;
  animation: MotionProps;
  onStart?: () => void;
  onComplete?: () => void;
}

export interface TransitionConfig {
  duration?: number;
  easing?: string;
  onStart?: () => void;
  onComplete?: () => void;
}

export interface StateTransitionMap {
  idle: AnimationState[];
  loading: AnimationState[];
  success: AnimationState[];
  error: AnimationState[];
  disabled: AnimationState[];
}

// ============================================================================
// Device & Performance Types
// ============================================================================

export interface DeviceCapabilities {
  hasGPU: boolean;
  supportsBackdropFilter: boolean;
  isMobile: boolean;
  isLowEndDevice: boolean;
  prefersReducedMotion: boolean;
  screenWidth: number;
  screenHeight: number;
  pixelRatio: number;
}

export interface PerformanceMetrics {
  fps: number;
  frameTime: number;
  droppedFrames: number;
  animationCount: number;
  memoryUsage?: number;
}

export type AnimationComplexity = 'high' | 'medium' | 'low';

// ============================================================================
// Component Props Types
// ============================================================================

export interface AnimatedCardProps {
  children: ReactNode;
  variant?: 'default' | 'feature' | 'pricing';
  enableTilt?: boolean;
  enableGlow?: boolean;
  className?: string;
  onClick?: () => void;
}

export interface GradientTextProps {
  children: string;
  variant?: 'heading' | 'subheading' | 'accent';
  animate?: boolean;
  className?: string;
}

export interface AnimatedButtonProps {
  children: ReactNode;
  variant?: 'primary' | 'secondary' | 'ghost';
  size?: 'sm' | 'md' | 'lg';
  onClick?: () => void;
  disabled?: boolean;
  loading?: boolean;
}

export interface ScrollProgressProps {
  position?: 'top' | 'bottom';
  color?: string;
  height?: number;
}

export interface FloatingIconProps {
  icon: ReactNode;
  delay?: number;
  distance?: number;
  duration?: number;
}

export interface HeroSectionProps {
  headline: string;
  subheading: string;
  ctaText: string;
  onCtaClick: () => void;
  floatingIcons?: ReactNode[];
}

export interface Feature {
  icon: ReactNode;
  title: string;
  description: string;
}

export interface FeaturesGridProps {
  features: Feature[];
  columns?: 2 | 3 | 4;
}

export interface Testimonial {
  quote: string;
  author: string;
  role: string;
  avatar?: string;
}

export interface TestimonialSliderProps {
  testimonials: Testimonial[];
  autoAdvanceDelay?: number;
  pauseOnHover?: boolean;
}

export interface FAQItem {
  question: string;
  answer: string;
}

export interface FAQAccordionProps {
  items: FAQItem[];
  allowMultiple?: boolean;
}

// ============================================================================
// Export all types
// ============================================================================

export type { Variants, MotionProps, MotionStyle, MotionValue } from 'framer-motion';
