'use client';

import React from 'react';
import { 
  HeroSection, 
  FeaturesGrid, 
  TestimonialSlider, 
  FAQAccordion,
  AnimatedCard,
  GradientText,
  AnimatedButton,
  ScrollProgress,
  FloatingIcon
} from '@/lib/animations';

// Sample data
const sampleFeatures = [
  {
    icon: '🎯',
    title: 'Smart Targeting',
    description: 'AI-powered exercise recommendations tailored to your fitness goals and current ability level.',
  },
  {
    icon: '📊',
    title: 'Progress Analytics',
    description: 'Detailed insights and visualizations to track your fitness journey and celebrate milestones.',
  },
  {
    icon: '🤖',
    title: 'AI Coach',
    description: 'Personal AI trainer that adapts to your schedule, preferences, and progress patterns.',
  },
  {
    icon: '🏃‍♂️',
    title: 'Form Analysis',
    description: 'Real-time pose detection and form correction to maximize results and prevent injuries.',
  },
  {
    icon: '🍎',
    title: 'Nutrition Guide',
    description: 'Personalized meal plans and nutrition tracking integrated with your workout routine.',
  },
  {
    icon: '🏆',
    title: 'Achievements',
    description: 'Gamified experience with rewards, badges, and challenges to keep you motivated.',
  },
];

const sampleTestimonials = [
  {
    quote: "This app completely transformed my fitness routine. The AI coach feels like having a personal trainer 24/7.",
    author: "Sarah Johnson",
    role: "Fitness Enthusiast",
  },
  {
    quote: "The form analysis feature helped me perfect my technique and avoid injuries. Incredible technology!",
    author: "Mike Chen",
    role: "Professional Athlete",
  },
  {
    quote: "I love how the app adapts to my busy schedule. It's like having a gym that works around my life.",
    author: "Emily Rodriguez",
    role: "Working Mom",
  },
];

const sampleFAQs = [
  {
    question: "How does the AI coach personalize my workouts?",
    answer: "Our AI analyzes your fitness level, goals, available time, equipment, and progress patterns to create dynamic workout plans that evolve with you. It considers factors like recovery time, performance trends, and personal preferences to optimize every session.",
  },
  {
    question: "Can I use the app without any equipment?",
    answer: "Absolutely! The app includes hundreds of bodyweight exercises and can create complete workout routines using just your body weight. You can also specify what equipment you have available, and the AI will incorporate it into your personalized plans.",
  },
  {
    question: "How accurate is the form analysis feature?",
    answer: "Our pose detection technology uses advanced computer vision algorithms trained on thousands of exercise demonstrations. It can detect key body landmarks and movement patterns with high accuracy, providing real-time feedback to help you maintain proper form.",
  },
  {
    question: "Is my fitness data secure and private?",
    answer: "Yes, we take your privacy seriously. All data is encrypted and stored securely. We never share your personal information with third parties, and you have full control over your data with options to export or delete it at any time.",
  },
];

const floatingIcons = [
  <span key="dumbbell">🏋️‍♀️</span>,
  <span key="heart">❤️</span>,
  <span key="fire">🔥</span>,
  <span key="trophy">🏆</span>,
  <span key="target">🎯</span>,
];

export default function AnimationsDemoPage() {
  return (
    <div className="min-h-screen">
      {/* Scroll Progress */}
      <ScrollProgress position="top" />

      {/* Hero Section */}
      <HeroSection
        headline="Premium UI Animations"
        subheading="Experience the power of smooth, accessible, and performant animations designed for modern web applications."
        ctaText="Explore Features"
        onCtaClick={() => {
          document.getElementById('features')?.scrollIntoView({ behavior: 'smooth' });
        }}
        floatingIcons={floatingIcons}
      />

      {/* Animated Cards Demo */}
      <section className="py-16 px-4 bg-gray-50 dark:bg-gray-900">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-12">
            <GradientText variant="heading" className="text-3xl md:text-4xl mb-4">
              Interactive Components
            </GradientText>
            <p className="text-xl text-gray-600 dark:text-gray-300">
              Hover over the cards to see the tilt and glow effects in action
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <AnimatedCard variant="default" enableTilt enableGlow>
              <div className="text-center">
                <FloatingIcon icon="🎨" delay={0} />
                <h3 className="text-xl font-bold mt-4 mb-2">Glassmorphism</h3>
                <p className="text-gray-600 dark:text-gray-300">
                  Beautiful glass-like effects with backdrop blur and transparency
                </p>
              </div>
            </AnimatedCard>

            <AnimatedCard variant="feature" enableTilt enableGlow>
              <div className="text-center">
                <FloatingIcon icon="⚡" delay={200} />
                <h3 className="text-xl font-bold mt-4 mb-2">Performance</h3>
                <p className="text-gray-600 dark:text-gray-300">
                  60fps animations with GPU acceleration and smart optimization
                </p>
              </div>
            </AnimatedCard>

            <AnimatedCard variant="pricing" enableTilt enableGlow>
              <div className="text-center">
                <FloatingIcon icon="♿" delay={400} />
                <h3 className="text-xl font-bold mt-4 mb-2">Accessibility</h3>
                <p className="text-gray-600 dark:text-gray-300">
                  WCAG AA compliant with reduced motion support
                </p>
              </div>
            </AnimatedCard>
          </div>

          <div className="text-center mt-12">
            <AnimatedButton variant="primary" size="lg">
              Try Interactive Demo
            </AnimatedButton>
          </div>
        </div>
      </section>

      {/* Features Grid */}
      <section id="features" className="py-16">
        <div className="text-center mb-12">
          <GradientText variant="heading" className="text-3xl md:text-4xl mb-4">
            Amazing Features
          </GradientText>
          <p className="text-xl text-gray-600 dark:text-gray-300 max-w-2xl mx-auto">
            Discover the powerful features that make our animation system stand out
          </p>
        </div>
        <FeaturesGrid features={sampleFeatures} columns={3} />
      </section>

      {/* Testimonials */}
      <section className="py-16 bg-gray-50 dark:bg-gray-900">
        <div className="text-center mb-12">
          <GradientText variant="heading" className="text-3xl md:text-4xl mb-4">
            What Users Say
          </GradientText>
          <p className="text-xl text-gray-600 dark:text-gray-300">
            Real feedback from developers using our animation system
          </p>
        </div>
        <TestimonialSlider testimonials={sampleTestimonials} />
      </section>

      {/* FAQ Section */}
      <section className="py-16">
        <div className="text-center mb-12">
          <GradientText variant="heading" className="text-3xl md:text-4xl mb-4">
            Frequently Asked Questions
          </GradientText>
          <p className="text-xl text-gray-600 dark:text-gray-300">
            Everything you need to know about our animation system
          </p>
        </div>
        <FAQAccordion items={sampleFAQs} allowMultiple={false} />
      </section>

      {/* Footer */}
      <footer className="py-12 bg-gray-900 text-white text-center">
        <GradientText variant="accent" className="text-2xl mb-4">
          Premium UI Animations
        </GradientText>
        <p className="text-gray-400">
          Built with React, Framer Motion, and GSAP
        </p>
      </footer>
    </div>
  );
}