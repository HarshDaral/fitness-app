'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useReducedMotion } from '../hooks/useReducedMotion';
import { TestimonialSliderProps } from '../types';
import { animationConfig } from '../config';

/**
 * TestimonialSlider Component
 * 
 * Auto-advancing testimonial slider with smooth transitions.
 * Supports pause on hover and manual navigation.
 * 
 * Requirements: 11.1, 11.2, 11.3, 11.4, 11.5, 11.6
 */
export function TestimonialSlider({
  testimonials,
  autoAdvanceDelay = 5000,
  pauseOnHover = true,
}: TestimonialSliderProps) {
  const prefersReducedMotion = useReducedMotion();
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);

  // Auto-advance functionality
  const nextTestimonial = useCallback(() => {
    setCurrentIndex((prev) => (prev + 1) % testimonials.length);
  }, [testimonials.length]);

  useEffect(() => {
    if (isPaused || prefersReducedMotion) return;

    const interval = setInterval(nextTestimonial, autoAdvanceDelay);
    return () => clearInterval(interval);
  }, [nextTestimonial, autoAdvanceDelay, isPaused, prefersReducedMotion]);

  // Navigation handlers
  const goToTestimonial = (index: number) => {
    setCurrentIndex(index);
  };

  const handleMouseEnter = () => {
    if (pauseOnHover) setIsPaused(true);
  };

  const handleMouseLeave = () => {
    if (pauseOnHover) setIsPaused(false);
  };

  // Animation variants
  const slideVariants = {
    enter: (direction: number) => ({
      x: direction > 0 ? 300 : -300,
      opacity: 0,
    }),
    center: {
      zIndex: 1,
      x: 0,
      opacity: 1,
    },
    exit: (direction: number) => ({
      zIndex: 0,
      x: direction < 0 ? 300 : -300,
      opacity: 0,
    }),
  };

  const transition = {
    duration: prefersReducedMotion ? 0.1 : animationConfig.timing.durations.testimonial / 1000,
    ease: animationConfig.timing.easing.smooth,
  };

  return (
    <section className="py-16 px-4">
      <div className="max-w-4xl mx-auto">
        {/* Testimonial Content */}
        <div
          className="relative h-64 flex items-center justify-center overflow-hidden"
          onMouseEnter={handleMouseEnter}
          onMouseLeave={handleMouseLeave}
        >
          <AnimatePresence mode="wait" custom={1}>
            <motion.div
              key={currentIndex}
              custom={1}
              variants={slideVariants}
              initial="enter"
              animate="center"
              exit="exit"
              transition={transition}
              className="absolute inset-0 flex flex-col items-center justify-center text-center px-8"
            >
              {/* Quote */}
              <motion.blockquote
                className="text-xl md:text-2xl font-medium text-gray-800 dark:text-gray-200 mb-6 leading-relaxed"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2, duration: 0.6 }}
              >
                "{testimonials[currentIndex].quote}"
              </motion.blockquote>

              {/* Author Info */}
              <motion.div
                className="flex flex-col items-center space-y-2"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.4, duration: 0.6 }}
              >
                {/* Avatar */}
                {testimonials[currentIndex].avatar && (
                  <div className="w-16 h-16 rounded-full overflow-hidden mb-2">
                    <img
                      src={testimonials[currentIndex].avatar}
                      alt={testimonials[currentIndex].author}
                      className="w-full h-full object-cover"
                    />
                  </div>
                )}

                {/* Author Name */}
                <h4 className="text-lg font-semibold text-gray-900 dark:text-white">
                  {testimonials[currentIndex].author}
                </h4>

                {/* Author Role */}
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  {testimonials[currentIndex].role}
                </p>
              </motion.div>
            </motion.div>
          </AnimatePresence>
        </div>

        {/* Navigation Dots */}
        <div className="flex justify-center space-x-3 mt-8">
          {testimonials.map((_, index) => (
            <motion.button
              key={index}
              onClick={() => goToTestimonial(index)}
              className={`w-3 h-3 rounded-full transition-all duration-300 focus-ring ${
                index === currentIndex
                  ? 'bg-primary scale-125'
                  : 'bg-gray-300 dark:bg-gray-600 hover:bg-primary/50'
              }`}
              whileHover={
                prefersReducedMotion
                  ? undefined
                  : { scale: index === currentIndex ? 1.25 : 1.1 }
              }
              whileTap={
                prefersReducedMotion
                  ? undefined
                  : { scale: 0.9 }
              }
              aria-label={`Go to testimonial ${index + 1}`}
            />
          ))}
        </div>

        {/* Progress Indicator */}
        {!isPaused && !prefersReducedMotion && (
          <div className="flex justify-center mt-4">
            <div className="w-32 h-1 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden">
              <motion.div
                className="h-full bg-primary rounded-full"
                initial={{ width: '0%' }}
                animate={{ width: '100%' }}
                transition={{
                  duration: autoAdvanceDelay / 1000,
                  ease: 'linear',
                  repeat: Infinity,
                }}
                key={currentIndex}
              />
            </div>
          </div>
        )}
      </div>
    </section>
  );
}