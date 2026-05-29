/**
 * Gradient Utilities Tests
 * 
 * Unit tests for gradient generation, animation, and manipulation functions.
 */

import {
  generateGradientString,
  generateAnimatedGradient,
  calculateGradientProgress,
  interpolateColor,
  interpolateGradientStop,
  interpolateGradients,
  gradientPresets,
  getGradientPreset,
  presetToGradientString,
  adjustGradientLightness,
  reverseGradient,
  addGradientStop,
  validateGradientStops,
} from '../gradientUtils';
import { GradientStop } from '../../types';

describe('gradientUtils', () => {
  describe('generateGradientString', () => {
    it('should generate linear gradient string', () => {
      const stops: GradientStop[] = [
        { color: '#10b981', position: 0 },
        { color: '#84cc16', position: 100 },
      ];
      
      const result = generateGradientString(stops, 'linear', 90);
      
      expect(result).toBe('linear-gradient(90deg, #10b981 0%, #84cc16 100%)');
    });

    it('should generate radial gradient string', () => {
      const stops: GradientStop[] = [
        { color: '#10b981', position: 0 },
        { color: '#84cc16', position: 100 },
      ];
      
      const result = generateGradientString(stops, 'radial', 90, { x: 50, y: 50 });
      
      expect(result).toBe('radial-gradient(circle at 50% 50%, #10b981 0%, #84cc16 100%)');
    });

    it('should generate conic gradient string', () => {
      const stops: GradientStop[] = [
        { color: '#10b981', position: 0 },
        { color: '#84cc16', position: 100 },
      ];
      
      const result = generateGradientString(stops, 'conic', 45, { x: 50, y: 50 });
      
      expect(result).toBe('conic-gradient(from 45deg at 50% 50%, #10b981 0%, #84cc16 100%)');
    });

    it('should sort stops by position', () => {
      const stops: GradientStop[] = [
        { color: '#84cc16', position: 100 },
        { color: '#10b981', position: 0 },
        { color: '#059669', position: 50 },
      ];
      
      const result = generateGradientString(stops, 'linear', 90);
      
      expect(result).toBe('linear-gradient(90deg, #10b981 0%, #059669 50%, #84cc16 100%)');
    });

    it('should throw error for empty stops array', () => {
      expect(() => generateGradientString([], 'linear', 90)).toThrow('Gradient must have at least one stop');
    });
  });

  describe('generateAnimatedGradient', () => {
    it('should animate linear gradient angle', () => {
      const stops: GradientStop[] = [
        { color: '#10b981', position: 0 },
        { color: '#84cc16', position: 100 },
      ];
      
      const result = generateAnimatedGradient(stops, 'linear', 90, 0.5);
      
      // At 0.5 progress, angle should be 90 + 180 = 270
      expect(result).toBe('linear-gradient(270deg, #10b981 0%, #84cc16 100%)');
    });

    it('should clamp progress to 0-1 range', () => {
      const stops: GradientStop[] = [
        { color: '#10b981', position: 0 },
        { color: '#84cc16', position: 100 },
      ];
      
      const result1 = generateAnimatedGradient(stops, 'linear', 90, -0.5);
      const result2 = generateAnimatedGradient(stops, 'linear', 90, 1.5);
      
      expect(result1).toBe('linear-gradient(90deg, #10b981 0%, #84cc16 100%)');
      expect(result2).toBe('linear-gradient(450deg, #10b981 0%, #84cc16 100%)');
    });
  });

  describe('calculateGradientProgress', () => {
    it('should calculate progress correctly', () => {
      expect(calculateGradientProgress(0, 1000)).toBe(0);
      expect(calculateGradientProgress(500, 1000)).toBe(0.5);
      expect(calculateGradientProgress(1000, 1000)).toBe(0);
      expect(calculateGradientProgress(1500, 1000)).toBe(0.5);
    });

    it('should return 0 for zero or negative duration', () => {
      expect(calculateGradientProgress(500, 0)).toBe(0);
      expect(calculateGradientProgress(500, -100)).toBe(0);
    });
  });

  describe('interpolateColor', () => {
    it('should interpolate between two colors', () => {
      const color1 = '#000000';
      const color2 = '#ffffff';
      
      const result = interpolateColor(color1, color2, 0.5);
      
      expect(result).toBe('#808080');
    });

    it('should return first color at progress 0', () => {
      const result = interpolateColor('#10b981', '#84cc16', 0);
      expect(result).toBe('#10b981');
    });

    it('should return second color at progress 1', () => {
      const result = interpolateColor('#10b981', '#84cc16', 1);
      expect(result).toBe('#84cc16');
    });

    it('should handle 3-digit hex colors', () => {
      const result = interpolateColor('#000', '#fff', 0.5);
      expect(result).toBe('#808080');
    });
  });

  describe('interpolateGradientStop', () => {
    it('should interpolate gradient stop', () => {
      const stop1: GradientStop = { color: '#000000', position: 0 };
      const stop2: GradientStop = { color: '#ffffff', position: 100 };
      
      const result = interpolateGradientStop(stop1, stop2, 0.5);
      
      expect(result.position).toBe(50);
      expect(result.color).toBe('#808080');
    });
  });

  describe('interpolateGradients', () => {
    it('should interpolate between two gradients', () => {
      const gradient1: GradientStop[] = [
        { color: '#000000', position: 0 },
        { color: '#ffffff', position: 100 },
      ];
      
      const gradient2: GradientStop[] = [
        { color: '#ff0000', position: 0 },
        { color: '#00ff00', position: 100 },
      ];
      
      const result = interpolateGradients(gradient1, gradient2, 0.5);
      
      expect(result).toHaveLength(2);
      expect(result[0].position).toBe(0);
      expect(result[1].position).toBe(100);
    });
  });

  describe('gradientPresets', () => {
    it('should have hero preset', () => {
      expect(gradientPresets.hero).toBeDefined();
      expect(gradientPresets.hero.type).toBe('radial');
      expect(gradientPresets.hero.stops).toHaveLength(3);
    });

    it('should have heading preset', () => {
      expect(gradientPresets.heading).toBeDefined();
      expect(gradientPresets.heading.type).toBe('linear');
      expect(gradientPresets.heading.angle).toBe(90);
    });

    it('should have button preset', () => {
      expect(gradientPresets.button).toBeDefined();
      expect(gradientPresets.button.type).toBe('linear');
      expect(gradientPresets.button.angle).toBe(135);
    });

    it('should have background preset', () => {
      expect(gradientPresets.background).toBeDefined();
      expect(gradientPresets.background.type).toBe('linear');
    });
  });

  describe('getGradientPreset', () => {
    it('should return preset by name', () => {
      const preset = getGradientPreset('hero');
      expect(preset).toBe(gradientPresets.hero);
    });

    it('should throw error for unknown preset', () => {
      expect(() => getGradientPreset('unknown')).toThrow('Gradient preset "unknown" not found');
    });
  });

  describe('presetToGradientString', () => {
    it('should convert preset to gradient string', () => {
      const preset = gradientPresets.heading;
      const result = presetToGradientString(preset);
      
      expect(result).toContain('linear-gradient');
      expect(result).toContain('#10b981');
      expect(result).toContain('#84cc16');
    });
  });

  describe('adjustGradientLightness', () => {
    it('should adjust gradient lightness', () => {
      const stops: GradientStop[] = [
        { color: '#10b981', position: 0 },
        { color: '#84cc16', position: 100 },
      ];
      
      const result = adjustGradientLightness(stops, 0.1);
      
      expect(result).toHaveLength(2);
      expect(result[0].position).toBe(0);
      expect(result[1].position).toBe(100);
      // Colors should be different (lighter)
      expect(result[0].color).not.toBe(stops[0].color);
    });
  });

  describe('reverseGradient', () => {
    it('should reverse gradient direction', () => {
      const stops: GradientStop[] = [
        { color: '#10b981', position: 0 },
        { color: '#84cc16', position: 50 },
        { color: '#059669', position: 100 },
      ];
      
      const result = reverseGradient(stops);
      
      expect(result).toHaveLength(3);
      expect(result[0].color).toBe('#059669');
      expect(result[0].position).toBe(0);
      expect(result[1].color).toBe('#84cc16');
      expect(result[1].position).toBe(50);
      expect(result[2].color).toBe('#10b981');
      expect(result[2].position).toBe(100);
    });
  });

  describe('addGradientStop', () => {
    it('should add interpolated stop at position', () => {
      const stops: GradientStop[] = [
        { color: '#000000', position: 0 },
        { color: '#ffffff', position: 100 },
      ];
      
      const result = addGradientStop(stops, 50);
      
      expect(result).toHaveLength(3);
      expect(result[1].position).toBe(50);
      expect(result[1].color).toBe('#808080');
    });

    it('should maintain sorted order', () => {
      const stops: GradientStop[] = [
        { color: '#000000', position: 0 },
        { color: '#ffffff', position: 100 },
      ];
      
      const result = addGradientStop(stops, 25);
      
      expect(result[0].position).toBe(0);
      expect(result[1].position).toBe(25);
      expect(result[2].position).toBe(100);
    });
  });

  describe('validateGradientStops', () => {
    it('should validate correct gradient stops', () => {
      const stops: GradientStop[] = [
        { color: '#10b981', position: 0 },
        { color: '#84cc16', position: 100 },
      ];
      
      const result = validateGradientStops(stops);
      
      expect(result.valid).toBe(true);
      expect(result.errors).toHaveLength(0);
    });

    it('should detect empty stops array', () => {
      const result = validateGradientStops([]);
      
      expect(result.valid).toBe(false);
      expect(result.errors).toContain('Gradient must have at least one stop');
    });

    it('should detect invalid position values', () => {
      const stops: GradientStop[] = [
        { color: '#10b981', position: -10 },
        { color: '#84cc16', position: 150 },
      ];
      
      const result = validateGradientStops(stops);
      
      expect(result.valid).toBe(false);
      expect(result.errors.length).toBeGreaterThan(0);
    });

    it('should detect invalid color values', () => {
      const stops: GradientStop[] = [
        { color: '', position: 0 },
        { color: '#84cc16', position: 100 },
      ];
      
      const result = validateGradientStops(stops);
      
      expect(result.valid).toBe(false);
    });
  });
});
