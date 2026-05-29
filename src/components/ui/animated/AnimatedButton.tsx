'use client';

import { motion } from 'framer-motion';
import { useRipple } from '@/lib/animations/hooks/useRipple';
import { useReducedMotion } from '@/lib/animations/hooks/useReducedMotion';
import { themeConfig } from '@/lib/animations/config/theme';
import { timingConfig } from '@/lib/animations/config/timing';
import { AnimatedButtonProps } from '@/lib/animations/types';

/**
 * AnimatedButton Component
 * 
 * Interactive button with glow, ripple, and scale effects.
 * Provides immediate visual feedback on hover and click.
 * Respects user's reduced motion preferences.
 * 
 * Features:
 * - Glow effect on hover with 8px blur radius
 * - Ripple effect on click expanding from click position
 * - Scale animation on hover (102%)
 * - Support for primary, secondary, and ghost variants
 * - Loading and disabled states
 * 
 * Validates Requirements: 9.1, 9.2, 9.3, 9.4, 9.5, 9.6
 * 
 * @example
 * ```tsx
 * <AnimatedButton variant="primary" onClick={handleClick}>
 *   Get Started
 * </AnimatedButton>
 * 
 * <AnimatedButton variant="secondary" loading>
 *   Processing...
 * </AnimatedButton>
 * 
 * <AnimatedButton variant="ghost" disabled>
 *   Unavailable
 * </AnimatedButton>
 * ```
 */
export function AnimatedButton({
  children,
  variant = 'primary',
  size = 'md',
  onClick,
  disabled = false,
  loading = false,
}: Readonly<AnimatedButtonProps>) {
  const { ripples, addRipple } = useRipple();
  const prefersReducedMotion = useReducedMotion();

  // Handle click with ripple effect
  const handleClick = (e: React.MouseEvent<HTMLButtonElement>) => {
    if (disabled || loading) return;
    
    addRipple(e);
    onClick?.();
  };

  // Variant-specific styles
  const variantStyles = {
    primary: {
      background: `linear-gradient(135deg, ${themeConfig.colors.accent.primary} 0%, ${themeConfig.colors.gradients.button[1].color} 100%)`,
      color: '#ffffff',
      border: 'none',
    },
    secondary: {
      background: 'transparent',
      color: themeConfig.colors.accent.primary,
      border: `2px solid ${themeConfig.colors.accent.primary}`,
    },
    ghost: {
      background: 'transparent',
      color: themeConfig.colors.accent.primary,
      border: 'none',
    },
  };

  // Size-specific styles
  const sizeStyles = {
    sm: 'px-4 py-2 text-sm',
    md: 'px-6 py-3 text-base',
    lg: 'px-8 py-4 text-lg',
  };

  // Hover animation variants
  const buttonVariants = {
    initial: {
      scale: 1,
      boxShadow: '0 0 0px rgba(16, 185, 129, 0)',
    },
    hover: prefersReducedMotion
      ? {
          scale: 1,
          boxShadow: '0 0 0px rgba(16, 185, 129, 0)',
        }
      : {
          scale: 1.02,
          boxShadow: `0 0 ${themeConfig.effects.glow.blur}px ${themeConfig.colors.accent.glow}`,
          transition: {
            duration: timingConfig.durations.quick / 1000,
            ease: timingConfig.easing.smooth,
          },
        },
    tap: prefersReducedMotion
      ? { scale: 1 }
      : {
          scale: 0.98,
          transition: {
            duration: 0.1,
          },
        },
    disabled: {
      scale: 1,
      opacity: 0.5,
      boxShadow: '0 0 0px rgba(16, 185, 129, 0)',
    },
  };

  // Determine current state
  const isInteractive = !disabled && !loading;
  const currentVariant = disabled || loading ? 'disabled' : 'initial';

  return (
    <motion.button
      onClick={handleClick}
      disabled={disabled || loading}
      className={`
        relative
        overflow-hidden
        rounded-lg
        font-semibold
        transition-colors
        ${sizeStyles[size]}
        ${isInteractive ? 'cursor-pointer' : 'cursor-not-allowed'}
      `}
      style={variantStyles[variant]}
      variants={buttonVariants}
      initial="initial"
      animate={currentVariant}
      whileHover={isInteractive ? 'hover' : undefined}
      whileTap={isInteractive ? 'tap' : undefined}
    >
      {/* Button content */}
      <span className="relative z-10 flex items-center justify-center gap-2">
        {loading && (
          <motion.span
            className="inline-block w-4 h-4 border-2 border-current border-t-transparent rounded-full"
            animate={{ rotate: 360 }}
            transition={{
              duration: 1,
              repeat: Infinity,
              ease: 'linear',
            }}
          />
        )}
        {children}
      </span>

      {/* Ripple effects */}
      {ripples.map((ripple) => (
        <motion.span
          key={ripple.id}
          className="absolute rounded-full bg-white/30 pointer-events-none"
          style={{
            left: ripple.x,
            top: ripple.y,
            width: 20,
            height: 20,
            marginLeft: -10,
            marginTop: -10,
          }}
          initial={{ scale: 0, opacity: 1 }}
          animate={{ scale: 4, opacity: 0 }}
          transition={{
            duration: timingConfig.durations.slow / 1000,
            ease: 'easeOut',
          }}
        />
      ))}
    </motion.button>
  );
}
