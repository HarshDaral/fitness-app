'use client';

import React, { useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import { gsap } from 'gsap';
import { GradientText } from './GradientText';
import { AnimatedButton } from './AnimatedButton';
import { FloatingIcon } from './FloatingIcon';
import { useReducedMotion } from '../hooks/useReducedMotion';
import { HeroSectionProps } from '../types';
import { animationConfig } from '../config';

/**
 * HeroSection Component
 * 
 * Full-screen hero section with animated gradient background, floating icons,
 * and GSAP timeline animations. Includes parallax effects and smooth scroll indicator.
 * 
 * Requirements: 2.1, 2.2, 2.3, 2.4, 2.5, 2.6, 2.7, 2.8, 2.9
 */
export function HeroSection({
  headline,
  subheading,
  ctaText,
  onCtaClick,
  floatingIcons = [],
}: HeroSectionProps) {
  const prefersReducedMotion = useReducedMotion();
  const containerRef = useRef<HTMLDivElement>(null);
  const headlineRef = useRef<HTMLHeadingElement>(null);
  const subheadingRef = useRef<HTMLParagraphElement>(null);
  const ctaRef = useRef<HTMLDivElement>(null);
  const scrollIndicatorRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (prefersReducedMotion || !containerRef.current) return;

    // GSAP timeline for entrance animations
    const tl = gsap.timeline({ delay: 0.5 });

    // Headline zoom-in animation
    if (headlineRef.current) {
      gsap.set(headlineRef.current, { scale: 0.8, opacity: 0 });
      tl.to(headlineRef.current, {
        scale: 1,
        opacity: 1,
        duration: 1.2,
        ease: 'back.out(1.7)',
      });
    }

    // Subheading fade-in and upward motion
    if (subheadingRef.current) {
      gsap.set(subheadingRef.current, { y: 30, opacity: 0 });
      tl.to(subheadingRef.current, {
        y: 0,
        opacity: 1,
        duration: 0.8,
        ease: 'power2.out',
      }, '-=0.6');
    }

    // CTA button animation
    if (ctaRef.current) {
      gsap.set(ctaRef.current, { y: 20, opacity: 0 });
      tl.to(ctaRef.current, {
        y: 0,
        opacity: 1,
        duration: 0.6,
        ease: 'power2.out',
      }, '-=0.4');
    }

    // Scroll indicator animation
    if (scrollIndicatorRef.current) {
      gsap.set(scrollIndicatorRef.current, { opacity: 0 });
      tl.to(scrollIndicatorRef.current, {
        opacity: 1,
        duration: 0.5,
      }, '-=0.2');

      // Continuous bounce animation for scroll indicator
      gsap.to(scrollIndicatorRef.current, {
        y: 10,
        duration: 1.5,
        ease: 'power2.inOut',
        yoyo: true,
        repeat: -1,
      });
    }

    return () => {
      tl.kill();
    };
  }, [prefersReducedMotion]);

  // Parallax effect on scroll
  useEffect(() => {
    if (prefersReducedMotion || !containerRef.current) return;

    const handleScroll = () => {
      const scrolled = window.pageYOffset;
      const parallax = scrolled * 0.5;
      
      if (containerRef.current) {
        gsap.set(containerRef.current, {
          transform: `translateY(${parallax}px)`,
        });
      }
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, [prefersReducedMotion]);

  return (
    <section className="relative min-h-screen flex items-center justify-center overflow-hidden">
      {/* Animated gradient background */}
      <div 
        ref={containerRef}
        className="absolute inset-0 animated-gradient opacity-90"
      />
      
      {/* Background overlay for better text readability */}
      <div className="absolute inset-0 bg-black/20" />

      {/* Floating icons */}
      {floatingIcons.length > 0 && (
        <div className="absolute inset-0 pointer-events-none">
          {floatingIcons.map((icon, index) => (
            <div
              key={index}
              className="absolute"
              style={{
                left: `${20 + (index * 15) % 60}%`,
                top: `${30 + (index * 20) % 40}%`,
              }}
            >
              <FloatingIcon
                icon={icon}
                delay={index * 200}
                distance={15 + (index % 3) * 5}
                duration={4000 + (index % 3) * 1000}
              />
            </div>
          ))}
        </div>
      )}

      {/* Main content */}
      <div className="relative z-10 text-center px-4 max-w-4xl mx-auto">
        {/* Headline with gradient animation */}
        <motion.h1
          ref={headlineRef}
          className="mb-6 text-shadow-lg"
          initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0 }}
          animate={prefersReducedMotion ? {} : { opacity: 1 }}
        >
          <GradientText variant="heading" animate={!prefersReducedMotion}>
            {headline}
          </GradientText>
        </motion.h1>

        {/* Subheading */}
        <motion.p
          ref={subheadingRef}
          className="text-xl md:text-2xl text-white/90 mb-8 leading-relaxed text-shadow"
          initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0 }}
          animate={prefersReducedMotion ? {} : { opacity: 1 }}
        >
          {subheading}
        </motion.p>

        {/* CTA Button */}
        <motion.div
          ref={ctaRef}
          initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0 }}
          animate={prefersReducedMotion ? {} : { opacity: 1 }}
        >
          <AnimatedButton
            variant="primary"
            size="lg"
            onClick={onCtaClick}
          >
            {ctaText}
          </AnimatedButton>
        </motion.div>
      </div>

      {/* Smooth scroll indicator */}
      <motion.div
        ref={scrollIndicatorRef}
        className="absolute bottom-8 left-1/2 transform -translate-x-1/2 text-white/70 cursor-pointer"
        onClick={() => {
          window.scrollTo({
            top: window.innerHeight,
            behavior: 'smooth',
          });
        }}
        initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0 }}
        animate={prefersReducedMotion ? {} : { opacity: 1 }}
      >
        <div className="flex flex-col items-center space-y-2">
          <span className="text-sm font-medium">Scroll to explore</span>
          <motion.div
            animate={prefersReducedMotion ? {} : { y: [0, 5, 0] }}
            transition={{
              duration: 1.5,
              repeat: Infinity,
              ease: 'easeInOut',
            }}
          >
            <svg
              className="w-6 h-6"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M19 14l-7 7m0 0l-7-7m7 7V3"
              />
            </svg>
          </motion.div>
        </div>
      </motion.div>
    </section>
  );
}