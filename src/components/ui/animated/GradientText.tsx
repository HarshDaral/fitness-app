'use client';

import { CSSProperties } from 'react';
import { useGradientAnimation } from '@/lib/animations/hooks/useGradientAnimation';
import { useReducedMotion } from '@/lib/animations/hooks/useReducedMotion';
import { themeConfig } from '@/lib/animations/config/theme';

export interface GradientTextProps {
  /** Text content to display with gradient */
  children: string;
  /** Visual variant determining gradient style */
  variant?: 'heading' | 'subheading' | 'accent';
  /** Enable gradient animation */
  animate?: boolean;
  /** Additional CSS classes */
  className?: string;
}

/**
 * GradientText Component
 * 
 * Text component with animated gradient effects.
 * Applies smooth gradient transitions to text for eye-catching typography.
 * Respects user's reduced motion preferences.
 * 
 * Validates Requirements: 2.6, 3.2, 3.3
 * 
 * @example
 * ```tsx
 * <GradientText variant="heading" animate>
 *   Transform Your Fitness Journey
 * </GradientText>
 * 
 * <GradientText variant="accent">
 *   Premium Features
 * </GradientText>
 * ```
 */
export function GradientText({
  children,
  variant = 'heading',
  animate = true,
  className = '',
}: Readonly<GradientTextProps>) {
  const prefersReducedMotion = useReducedMotion();

  // Determine gradient configuration based on variant
  const gradientConfig = {
    heading: {
      stops: themeConfig.colors.gradients.heading,
      angle: 90,
    },
    subheading: {
      stops: themeConfig.colors.gradients.heading,
      angle: 45,
    },
    accent: {
      stops: themeConfig.colors.gradients.button,
      angle: 135,
    },
  }[variant];

  // Use gradient animation hook (respects reduced motion)
  const shouldAnimate = animate && !prefersReducedMotion;
  const { gradientStyle } = useGradientAnimation({
    stops: gradientConfig.stops,
    duration: shouldAnimate ? 10000 : 0,
    direction: 'linear',
    angle: gradientConfig.angle,
  });

  // Variant-specific typography classes
  const variantClasses: Record<typeof variant, string> = {
    heading: 'text-5xl md:text-6xl font-bold',
    subheading: 'text-3xl md:text-4xl font-semibold',
    accent: 'text-xl md:text-2xl font-medium',
  };

  // Build gradient text styles
  const textStyle: CSSProperties = {
    ...gradientStyle,
    backgroundClip: 'text',
    WebkitBackgroundClip: 'text',
    WebkitTextFillColor: 'transparent',
    backgroundSize: shouldAnimate ? '200% 200%' : '100% 100%',
  };

  // Combine all classes
  const textClassName = [
    // Base styles
    'inline-block',
    // Variant styles
    variantClasses[variant],
    // Custom classes
    className,
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <span
      style={textStyle}
      className={textClassName}
    >
      {children}
    </span>
  );
}
