'use client';

import { ReactNode, CSSProperties } from 'react';
import { motion } from 'framer-motion';
import { useCardHover } from '../hooks/useCardHover';
import { detectDeviceCapabilities } from '../utils/deviceCapabilities';
import { themeConfig } from '../config/theme';

export interface AnimatedCardProps {
  /** Card content */
  children: ReactNode;
  /** Visual variant of the card */
  variant?: 'default' | 'feature' | 'pricing';
  /** Enable 3D tilt effect on hover */
  enableTilt?: boolean;
  /** Enable glow effect on hover */
  enableGlow?: boolean;
  /** Additional CSS classes */
  className?: string;
  /** Click handler */
  onClick?: () => void;
}

/**
 * AnimatedCard Component
 * 
 * Reusable card component with glassmorphism styling and interactive hover effects.
 * Features 3D tilt, lift animations, and glow effects on hover.
 * 
 * Validates Requirements: 5.1, 5.2, 5.3, 5.4, 5.5, 5.6, 7.4, 15.2, 15.4, 17.3
 * 
 * @example
 * ```tsx
 * <AnimatedCard variant="feature" enableTilt enableGlow>
 *   <h3>Feature Title</h3>
 *   <p>Feature description</p>
 * </AnimatedCard>
 * ```
 */
export function AnimatedCard({
  children,
  variant = 'default',
  enableTilt = true,
  enableGlow = true,
  className = '',
  onClick,
}: Readonly<AnimatedCardProps>) {
  // Get hover effects from hook
  const { ref, style, handlers } = useCardHover({
    tiltIntensity: enableTilt ? 10 : 0,
    liftDistance: 8,
    transitionDuration: 300,
    glowIntensity: enableGlow ? 0.3 : 0,
  });

  // Detect device capabilities for fallbacks
  const capabilities = globalThis.window === undefined
    ? { supportsBackdropFilter: false }
    : detectDeviceCapabilities();

  // Build glassmorphism styles with fallback
  const glassmorphismStyle: CSSProperties = capabilities.supportsBackdropFilter
    ? {
        backdropFilter: `blur(${themeConfig.effects.glassmorphism.blur}px)`,
        WebkitBackdropFilter: `blur(${themeConfig.effects.glassmorphism.blur}px)`,
        backgroundColor: `rgba(255, 255, 255, ${themeConfig.effects.glassmorphism.opacity})`,
      }
    : {
        // Fallback for browsers without backdrop-filter support
        backgroundColor: 'rgba(30, 30, 30, 0.9)',
      };

  // Variant-specific styles
  const variantClasses: Record<typeof variant, string> = {
    default: 'p-6',
    feature: 'p-8',
    pricing: 'p-10',
  };

  // Combine all classes
  const cardClassName = [
    // Base styles
    'relative rounded-2xl',
    'border border-white/20',
    'shadow-xl',
    'transition-all duration-300',
    // Variant styles
    variantClasses[variant],
    // Cursor style
    onClick && 'cursor-pointer',
    // Custom classes
    className,
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <motion.div
      ref={ref}
      style={{
        ...glassmorphismStyle,
        ...style,
      }}
      className={cardClassName}
      onClick={onClick}
      {...handlers}
    >
      {children}
    </motion.div>
  );
}