'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { useRipple } from '../hooks/useRipple';
import { useReducedMotion } from '../hooks/useReducedMotion';
import { AnimatedButtonProps } from '../types';
import { animationConfig } from '../config';

/**
 * AnimatedButton Component
 * 
 * Button with glow effects, ripple animations, and loading states.
 * Fully accessible with keyboard navigation and reduced motion support.
 * 
 * Requirements: 9.1, 9.2, 9.3, 9.4, 9.5, 9.6
 */
export function AnimatedButton({
  children,
  variant = 'primary',
  size = 'md',
  onClick,
  disabled = false,
  loading = false,
}: AnimatedButtonProps) {
  const prefersReducedMotion = useReducedMotion();
  const { ripples, addRipple } = useRipple();

  // Size classes
  const sizeClasses = {
    sm: 'px-4 py-2 text-sm',
    md: 'px-6 py-3 text-base',
    lg: 'px-8 py-4 text-lg',
  };

  // Variant classes
  const variantClasses = {
    primary: 'btn-primary',
    secondary: 'btn-secondary',
    ghost: 'bg-transparent text-primary hover:bg-primary/10 border-0',
  };

  const baseClasses = `
    ${sizeClasses[size]}
    ${variantClasses[variant]}
    relative
    overflow-hidden
    font-semibold
    rounded-xl
    transition-all
    duration-300
    focus-ring
    disabled:opacity-50
    disabled:cursor-not-allowed
    disabled:transform-none
  `;

  const handleClick = (e: React.MouseEvent) => {
    if (disabled || loading) return;
    
    if (!prefersReducedMotion) {
      addRipple(e);
    }
    
    onClick?.(e);
  };

  return (
    <motion.button
      className={baseClasses}
      onClick={handleClick}
      disabled={disabled || loading}
      whileHover={
        !disabled && !loading && !prefersReducedMotion
          ? {
              scale: 1.02,
              boxShadow: variant === 'primary' 
                ? '0 8px 25px rgba(16, 185, 129, 0.3)'
                : '0 8px 25px rgba(16, 185, 129, 0.2)',
            }
          : undefined
      }
      whileTap={
        !disabled && !loading && !prefersReducedMotion
          ? { scale: 0.98 }
          : undefined
      }
      transition={{
        duration: animationConfig.timing.durations.quick / 1000,
        ease: animationConfig.timing.easing.default,
      }}
    >
      {/* Loading spinner */}
      {loading && (
        <motion.div
          className="absolute inset-0 flex items-center justify-center"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.2 }}
        >
          <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
        </motion.div>
      )}

      {/* Button content */}
      <motion.span
        className={loading ? 'opacity-0' : 'opacity-100'}
        transition={{ duration: 0.2 }}
      >
        {children}
      </motion.span>

      {/* Ripple effects */}
      {!prefersReducedMotion && ripples.map((ripple) => (
        <motion.span
          key={ripple.id}
          className="absolute bg-white/30 rounded-full pointer-events-none"
          style={{
            left: ripple.x - 50,
            top: ripple.y - 50,
            width: 100,
            height: 100,
          }}
          initial={{ scale: 0, opacity: 1 }}
          animate={{ scale: 4, opacity: 0 }}
          transition={{ duration: 0.6, ease: 'easeOut' }}
        />
      ))}
    </motion.button>
  );
}