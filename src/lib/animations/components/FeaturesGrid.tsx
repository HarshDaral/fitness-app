'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { AnimatedCard } from './AnimatedCard';
import { useScrollAnimation } from '../hooks/useScrollAnimation';
import { useReducedMotion } from '../hooks/useReducedMotion';
import { FeaturesGridProps } from '../types';
import { animationConfig } from '../config';

/**
 * FeaturesGrid Component
 * 
 * Responsive grid of feature cards with staggered animations.
 * Uses scroll triggers and hover effects for enhanced interactivity.
 * 
 * Requirements: 6.1, 7.1, 7.2, 7.3, 7.4, 7.5
 */
export function FeaturesGrid({
  features,
  columns = 3,
}: Readonly<FeaturesGridProps>) {
  const prefersReducedMotion = useReducedMotion();
  const { ref, isInView } = useScrollAnimation({
    threshold: 0.1,
    triggerOnce: true,
  });

  // Grid column classes
  const gridClasses = {
    2: 'grid-cols-1 md:grid-cols-2',
    3: 'grid-cols-1 md:grid-cols-2 lg:grid-cols-3',
    4: 'grid-cols-1 md:grid-cols-2 lg:grid-cols-4',
  };

  // Stagger animation variants
  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: prefersReducedMotion ? 0 : animationConfig.timing.stagger.cards / 1000,
        delayChildren: 0.2,
      },
    },
  };

  const itemVariants = {
    hidden: { 
      opacity: 0, 
      y: prefersReducedMotion ? 0 : 30,
      scale: prefersReducedMotion ? 1 : 0.95,
    },
    visible: {
      opacity: 1,
      y: 0,
      scale: 1,
      transition: {
        duration: animationConfig.timing.durations.medium / 1000,
        ease: animationConfig.timing.easing.smooth,
      },
    },
  };

  return (
    <section ref={ref} className="py-16 px-4">
      <motion.div
        className={`grid ${gridClasses[columns]} gap-6 max-w-7xl mx-auto`}
        variants={containerVariants}
        initial="hidden"
        animate={isInView ? 'visible' : 'hidden'}
      >
        {features.map((feature, index) => (
          <motion.div
            key={index}
            variants={itemVariants}
            whileHover={
              prefersReducedMotion
                ? undefined
                : {
                    y: -8,
                    transition: { duration: 0.3, ease: 'easeOut' },
                  }
            }
          >
            <AnimatedCard
              variant="feature"
              enableTilt={!prefersReducedMotion}
              enableGlow={!prefersReducedMotion}
              className="h-full"
            >
              {/* Feature Icon */}
              <motion.div
                className="mb-4 flex justify-center"
                whileHover={
                  prefersReducedMotion
                    ? undefined
                    : {
                        scale: 1.1,
                        rotate: 5,
                        transition: { duration: 0.3 },
                      }
                }
              >
                <div className="w-16 h-16 flex items-center justify-center rounded-2xl bg-gradient-to-br from-primary/20 to-secondary/20 text-primary text-2xl">
                  {feature.icon}
                </div>
              </motion.div>

              {/* Feature Title */}
              <h3 className="text-xl font-bold text-center mb-3 text-gray-900 dark:text-white">
                {feature.title}
              </h3>

              {/* Feature Description */}
              <p className="text-gray-600 dark:text-gray-300 text-center leading-relaxed">
                {feature.description}
              </p>

              {/* Hover glow effect */}
              {!prefersReducedMotion && (
                <motion.div
                  className="absolute inset-0 rounded-2xl bg-gradient-to-r from-primary/5 to-secondary/5 opacity-0 pointer-events-none"
                  whileHover={{ opacity: 1 }}
                  transition={{ duration: 0.3 }}
                />
              )}
            </AnimatedCard>
          </motion.div>
        ))}
      </motion.div>
    </section>
  );
}