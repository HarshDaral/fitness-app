'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { useFloatingAnimation } from '../hooks/useFloatingAnimation';
import { useReducedMotion } from '../hooks/useReducedMotion';
import { FloatingIconProps } from '../types';

/**
 * FloatingIcon Component
 * 
 * Icon with continuous floating animation.
 * Supports customizable delay, distance, and duration.
 * 
 * Requirements: 2.3, 6.1, 6.2, 6.3, 6.4, 6.5
 */
export function FloatingIcon({
  icon,
  delay = 0,
  distance = 20,
  duration = 6000,
}: FloatingIconProps) {
  const prefersReducedMotion = useReducedMotion();
  
  const floatingProps = useFloatingAnimation({
    distance: prefersReducedMotion ? 0 : distance,
    duration: prefersReducedMotion ? 0 : duration,
    delay,
  });

  return (
    <motion.div
      className="inline-block"
      {...(prefersReducedMotion ? {} : floatingProps)}
      initial={{ opacity: 0, scale: 0.8 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{
        duration: 0.6,
        delay: delay / 1000,
        ease: 'easeOut',
      }}
    >
      {icon}
    </motion.div>
  );
}