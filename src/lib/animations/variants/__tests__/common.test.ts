/**
 * Tests for Common Animation Variants
 * 
 * Validates that common Framer Motion variants are properly configured
 * with correct timing, easing, and transformation values.
 */

import { 
  fadeIn, 
  fadeInUp, 
  scaleIn, 
  slideInFromRight, 
  staggerContainer 
} from '../common';
import { timingConfig } from '../../config/timing';

describe('Common Animation Variants', () => {
  describe('fadeIn', () => {
    it('should have hidden state with opacity 0', () => {
      expect(fadeIn.hidden).toEqual({ opacity: 0 });
    });

    it('should have visible state with opacity 1', () => {
      expect(fadeIn.visible).toMatchObject({ opacity: 1 });
    });

    it('should use quick duration', () => {
      const visible = fadeIn.visible as any;
      expect(visible.transition.duration).toBe(timingConfig.durations.quick / 1000);
    });

    it('should use default easing', () => {
      const visible = fadeIn.visible as any;
      expect(visible.transition.ease).toBe(timingConfig.easing.default);
    });
  });

  describe('fadeInUp', () => {
    it('should have hidden state with opacity 0 and y offset', () => {
      expect(fadeInUp.hidden).toEqual({ opacity: 0, y: 20 });
    });

    it('should have visible state with opacity 1 and y at 0', () => {
      expect(fadeInUp.visible).toMatchObject({ opacity: 1, y: 0 });
    });

    it('should use medium duration', () => {
      const visible = fadeInUp.visible as any;
      expect(visible.transition.duration).toBe(timingConfig.durations.medium / 1000);
    });

    it('should use default easing', () => {
      const visible = fadeInUp.visible as any;
      expect(visible.transition.ease).toBe(timingConfig.easing.default);
    });
  });

  describe('scaleIn', () => {
    it('should have hidden state with opacity 0 and scale 0.8', () => {
      expect(scaleIn.hidden).toEqual({ opacity: 0, scale: 0.8 });
    });

    it('should have visible state with opacity 1 and scale 1', () => {
      expect(scaleIn.visible).toMatchObject({ opacity: 1, scale: 1 });
    });

    it('should use quick duration', () => {
      const visible = scaleIn.visible as any;
      expect(visible.transition.duration).toBe(timingConfig.durations.quick / 1000);
    });

    it('should use default easing', () => {
      const visible = scaleIn.visible as any;
      expect(visible.transition.ease).toBe(timingConfig.easing.default);
    });
  });

  describe('slideInFromRight', () => {
    it('should have hidden state with opacity 0 and x offset', () => {
      expect(slideInFromRight.hidden).toEqual({ opacity: 0, x: 50 });
    });

    it('should have visible state with opacity 1 and x at 0', () => {
      expect(slideInFromRight.visible).toMatchObject({ opacity: 1, x: 0 });
    });

    it('should use medium duration', () => {
      const visible = slideInFromRight.visible as any;
      expect(visible.transition.duration).toBe(timingConfig.durations.medium / 1000);
    });

    it('should use default easing', () => {
      const visible = slideInFromRight.visible as any;
      expect(visible.transition.ease).toBe(timingConfig.easing.default);
    });
  });

  describe('staggerContainer', () => {
    it('should have hidden state with opacity 0', () => {
      expect(staggerContainer.hidden).toEqual({ opacity: 0 });
    });

    it('should have visible state with opacity 1', () => {
      expect(staggerContainer.visible).toMatchObject({ opacity: 1 });
    });

    it('should use cards stagger delay', () => {
      const visible = staggerContainer.visible as any;
      expect(visible.transition.staggerChildren).toBe(timingConfig.stagger.cards / 1000);
    });

    it('should have initial delay of 0.2s', () => {
      const visible = staggerContainer.visible as any;
      expect(visible.transition.delayChildren).toBe(0.2);
    });
  });

  describe('Variant Integration', () => {
    it('should export all variants', () => {
      expect(fadeIn).toBeDefined();
      expect(fadeInUp).toBeDefined();
      expect(scaleIn).toBeDefined();
      expect(slideInFromRight).toBeDefined();
      expect(staggerContainer).toBeDefined();
    });

    it('should have consistent structure across variants', () => {
      const variants = [fadeIn, fadeInUp, scaleIn, slideInFromRight, staggerContainer];
      
      variants.forEach(variant => {
        expect(variant).toHaveProperty('hidden');
        expect(variant).toHaveProperty('visible');
      });
    });
  });
});
