'use client';

import React, { useEffect, useState } from 'react';
import { motion, useScroll, useSpring } from 'framer-motion';
import { useReducedMotion } from '../hooks/useReducedMotion';
import { ScrollProgressProps } from '../types';
import { animationConfig } from '../config';

/**
 * ScrollProgress Component
 * 
 * Displays scroll progress with smooth animations.
 * Tracks page scroll and shows progress bar at top or bottom.
 * 
 * Requirements: 4.5, 16.2
 */
export function ScrollProgress({
  position = 'top',
  color = 'var(--primary)',
  height = 4,
}: ScrollProgressProps) {
  const prefersReducedMotion = useReducedMotion();
  const { scrollYProgress } = useScroll();
  
  // Smooth spring animation for progress
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 100,
    damping: 30,
    restDelta: 0.001,
  });

  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    const unsubscribe = scrollYProgress.on('change', (latest) => {
      setIsVisible(latest > 0.01);
    });

    return unsubscribe;
  }, [scrollYProgress]);

  const positionClasses = {
    top: 'fixed top-0 left-0 right-0 z-50',
    bottom: 'fixed bottom-0 left-0 right-0 z-50',
  };

  return (
    <motion.div
      className={positionClasses[position]}
      initial={{ opacity: 0 }}
      animate={{ opacity: isVisible ? 1 : 0 }}
      transition={{
        duration: prefersReducedMotion ? 0 : animationConfig.timing.durations.quick / 1000,
        ease: animationConfig.timing.easing.smooth,
      }}
    >
      <motion.div
        className="h-full origin-left"
        style={{
          scaleX: prefersReducedMotion ? scrollYProgress : scaleX,
          backgroundColor: color,
          height: `${height}px`,
        }}
      />
    </motion.div>
  );
}