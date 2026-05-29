'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { useGradientAnimation } from '../hooks/useGradientAnimation';
import { useReducedMotion } from '../hooks/useReducedMotion';
import { GradientTextProps } from '../types';
import { animationConfig } from '../config';

/**
 * GradientText Component
 * 
 * Text component with animated gradient effects.
 * Supports different variants and respects reduced motion preferences.
 * 
 * Requirements: 2.6, 3.2, 3.3
 */
export function GradientText({
  children,
  variant = 'heading',
  animate = true,
  className = '',
}: Readonly<GradientTextProps>) {
  const prefersReducedMotion = useReducedMotion();
  
  // Get gradient stops based on variant
  let gradientKey: keyof typeof animationConfig.theme.colors.gradients;
  if (variant === 'heading') {
    gradientKey = 'heading';
  } else if (variant === 'subheading') {
    gradientKey = 'hero';
  } else {
    gradientKey = 'button';
  }
  
  const gradientStops = animationConfig.theme.colors.gradients[gradientKey];

  const { gradientStyle } = useGradientAnimation({
    stops: gradientStops,
    duration: animate && !prefersReducedMotion ? animationConfig.timing.durations.gradient : 0,
    direction: 'linear',
    angle: 45,
  });

  // Variant-specific classes
  const variantClasses = {
    heading: 'text-4xl md:text-6xl font-bold',
    subheading: 'text-xl md:text-2xl font-semibold',
    accent: 'text-lg font-medium',
  };

  const baseClasses = `
    ${variantClasses[variant]}
    bg-clip-text text-transparent
    ${className}
  `;

  return (
    <motion.span
      className={baseClasses}
      style={animate && !prefersReducedMotion ? gradientStyle : {
        background: `linear-gradient(45deg, ${gradientStops[0].color}, ${gradientStops[1].color})`,
        WebkitBackgroundClip: 'text',
        WebkitTextFillColor: 'transparent',
        backgroundClip: 'text',
      }}
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{
        duration: animationConfig.timing.durations.medium / 1000,
        ease: animationConfig.timing.easing.smooth,
      }}
    >
      {children}
    </motion.span>
  );
}