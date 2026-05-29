'use client';

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useReducedMotion } from '../hooks/useReducedMotion';
import { FAQAccordionProps } from '../types';
import { animationConfig } from '../config';

/**
 * FAQAccordion Component
 * 
 * Accordion component with smooth height transitions and icon rotation.
 * Supports single or multiple open items with accessibility features.
 * 
 * Requirements: 12.1, 12.2, 12.3, 12.4, 12.5, 12.6
 */
export function FAQAccordion({
  items,
  allowMultiple = false,
}: FAQAccordionProps) {
  const prefersReducedMotion = useReducedMotion();
  const [openItems, setOpenItems] = useState<Set<number>>(new Set());

  const toggleItem = (index: number) => {
    setOpenItems((prev) => {
      const newSet = new Set(prev);
      
      if (newSet.has(index)) {
        // Close the item
        newSet.delete(index);
      } else {
        // Open the item
        if (!allowMultiple) {
          // Close all other items if multiple not allowed
          newSet.clear();
        }
        newSet.add(index);
      }
      
      return newSet;
    });
  };

  const isOpen = (index: number) => openItems.has(index);

  return (
    <section className="py-16 px-4">
      <div className="max-w-3xl mx-auto space-y-4">
        {items.map((item, index) => (
          <motion.div
            key={index}
            className="glass-card overflow-hidden"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{
              delay: index * 0.1,
              duration: animationConfig.timing.durations.medium / 1000,
            }}
          >
            {/* Question Button */}
            <motion.button
              onClick={() => toggleItem(index)}
              className="w-full px-6 py-4 text-left flex items-center justify-between focus-ring rounded-t-2xl hover:bg-primary/5 transition-colors duration-200"
              whileHover={
                prefersReducedMotion
                  ? undefined
                  : { backgroundColor: 'rgba(16, 185, 129, 0.05)' }
              }
              aria-expanded={isOpen(index)}
              aria-controls={`faq-answer-${index}`}
            >
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white pr-4">
                {item.question}
              </h3>
              
              {/* Expand Icon */}
              <motion.div
                animate={
                  prefersReducedMotion
                    ? {}
                    : { rotate: isOpen(index) ? 180 : 0 }
                }
                transition={{
                  duration: animationConfig.timing.durations.quick / 1000,
                  ease: animationConfig.timing.easing.default,
                }}
                className="flex-shrink-0 w-6 h-6 text-primary"
              >
                <svg
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                  className="w-full h-full"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M19 9l-7 7-7-7"
                  />
                </svg>
              </motion.div>
            </motion.button>

            {/* Answer Content */}
            <AnimatePresence initial={false}>
              {isOpen(index) && (
                <motion.div
                  id={`faq-answer-${index}`}
                  initial={
                    prefersReducedMotion
                      ? { opacity: 0 }
                      : { opacity: 0, height: 0 }
                  }
                  animate={
                    prefersReducedMotion
                      ? { opacity: 1 }
                      : { opacity: 1, height: 'auto' }
                  }
                  exit={
                    prefersReducedMotion
                      ? { opacity: 0 }
                      : { opacity: 0, height: 0 }
                  }
                  transition={{
                    duration: prefersReducedMotion 
                      ? 0.1 
                      : animationConfig.timing.durations.medium / 1000,
                    ease: animationConfig.timing.easing.smooth,
                  }}
                  className="overflow-hidden"
                >
                  <motion.div
                    className="px-6 pb-4"
                    initial={
                      prefersReducedMotion
                        ? { opacity: 1 }
                        : { opacity: 0, y: -10 }
                    }
                    animate={{ opacity: 1, y: 0 }}
                    exit={
                      prefersReducedMotion
                        ? { opacity: 0 }
                        : { opacity: 0, y: -10 }
                    }
                    transition={{
                      delay: prefersReducedMotion ? 0 : 0.1,
                      duration: prefersReducedMotion ? 0.1 : 0.3,
                    }}
                  >
                    <p className="text-gray-600 dark:text-gray-300 leading-relaxed">
                      {item.answer}
                    </p>
                  </motion.div>
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>
        ))}
      </div>
    </section>
  );
}