/**
 * Gradient Utilities
 * 
 * Utility functions for generating, animating, and manipulating CSS gradients.
 * Supports linear, radial, and conic gradients with animation capabilities.
 * 
 * Requirements: 1.4, 10.3, 24.1, 24.2, 24.3, 24.4, 24.5
 */

import { GradientStop, GradientPreset } from '../types';

// ============================================================================
// Gradient Generation Functions
// ============================================================================

/**
 * Generate CSS gradient string from gradient stops
 * 
 * @param stops - Array of gradient stops with color and position
 * @param type - Gradient type (linear, radial, or conic)
 * @param angle - Angle for linear gradients (in degrees, default: 90)
 * @param position - Center position for radial gradients (default: { x: 50, y: 50 })
 * @returns CSS gradient string
 * 
 * @example
 * ```typescript
 * const gradient = generateGradientString(
 *   [
 *     { color: '#10b981', position: 0 },
 *     { color: '#84cc16', position: 100 }
 *   ],
 *   'linear',
 *   90
 * );
 * // Returns: 'linear-gradient(90deg, #10b981 0%, #84cc16 100%)'
 * ```
 */
export function generateGradientString(
  stops: GradientStop[],
  type: 'linear' | 'radial' | 'conic' = 'linear',
  angle: number = 90,
  position?: { x: number; y: number }
): string {
  const pos = position ?? { x: 50, y: 50 };
  // Validate stops
  if (!stops || stops.length === 0) {
    throw new Error('Gradient must have at least one stop');
  }

  // Sort stops by position to ensure correct rendering
  const sortedStops = [...stops].sort((a, b) => a.position - b.position);

  // Generate stops string
  const stopsString = sortedStops
    .map(stop => `${stop.color} ${stop.position}%`)
    .join(', ');

  // Generate gradient based on type
  switch (type) {
    case 'radial':
      return `radial-gradient(circle at ${pos.x}% ${pos.y}%, ${stopsString})`;
    
    case 'conic':
      return `conic-gradient(from ${angle}deg at ${pos.x}% ${pos.y}%, ${stopsString})`;
    
    case 'linear':
    default:
      return `linear-gradient(${angle}deg, ${stopsString})`;
  }
}

/**
 * Generate animated gradient with position offset
 * Used for creating moving gradient effects
 * 
 * @param stops - Array of gradient stops
 * @param type - Gradient type
 * @param angle - Angle for linear gradients
 * @param progress - Animation progress (0-1)
 * @returns CSS gradient string with animated position
 * 
 * @example
 * ```typescript
 * const animatedGradient = generateAnimatedGradient(
 *   [
 *     { color: '#10b981', position: 0 },
 *     { color: '#84cc16', position: 100 }
 *   ],
 *   'linear',
 *   90,
 *   0.5
 * );
 * ```
 */
export function generateAnimatedGradient(
  stops: GradientStop[],
  type: 'linear' | 'radial' | 'conic' = 'linear',
  angle: number = 90,
  progress: number = 0
): string {
  // Clamp progress to 0-1
  const clampedProgress = Math.max(0, Math.min(1, progress));

  // For linear gradients, animate the angle
  if (type === 'linear') {
    const animatedAngle = angle + (clampedProgress * 360);
    return generateGradientString(stops, type, animatedAngle);
  }

  // For radial/conic gradients, animate the position
  const animatedPosition = {
    x: 50 + Math.sin(clampedProgress * Math.PI * 2) * 20,
    y: 50 + Math.cos(clampedProgress * Math.PI * 2) * 20,
  };

  return generateGradientString(stops, type, angle, animatedPosition);
}

// ============================================================================
// Gradient Animation Helpers
// ============================================================================

/**
 * Calculate gradient position for animation frame
 * 
 * @param time - Current time in milliseconds
 * @param duration - Animation duration in milliseconds
 * @returns Progress value (0-1)
 */
export function calculateGradientProgress(time: number, duration: number): number {
  if (duration <= 0) return 0;
  return (time % duration) / duration;
}

/**
 * Interpolate between two gradient stops
 * 
 * @param stop1 - First gradient stop
 * @param stop2 - Second gradient stop
 * @param progress - Interpolation progress (0-1)
 * @returns Interpolated gradient stop
 */
export function interpolateGradientStop(
  stop1: GradientStop,
  stop2: GradientStop,
  progress: number
): GradientStop {
  // Clamp progress
  const t = Math.max(0, Math.min(1, progress));

  // Interpolate position
  const position = stop1.position + (stop2.position - stop1.position) * t;

  // Interpolate color (simplified - assumes hex colors)
  const color = interpolateColor(stop1.color, stop2.color, t);

  return { color, position };
}

/**
 * Interpolate between two colors
 * 
 * @param color1 - First color (hex format)
 * @param color2 - Second color (hex format)
 * @param progress - Interpolation progress (0-1)
 * @returns Interpolated color (hex format)
 */
export function interpolateColor(
  color1: string,
  color2: string,
  progress: number
): string {
  // Parse hex colors
  const c1 = parseHexColor(color1);
  const c2 = parseHexColor(color2);

  // Interpolate RGB values
  const r = Math.round(c1.r + (c2.r - c1.r) * progress);
  const g = Math.round(c1.g + (c2.g - c1.g) * progress);
  const b = Math.round(c1.b + (c2.b - c1.b) * progress);

  // Convert back to hex
  return rgbToHex(r, g, b);
}

/**
 * Interpolate between two gradient configurations
 * 
 * @param gradient1 - First gradient stops
 * @param gradient2 - Second gradient stops
 * @param progress - Interpolation progress (0-1)
 * @returns Interpolated gradient stops
 */
export function interpolateGradients(
  gradient1: GradientStop[],
  gradient2: GradientStop[],
  progress: number
): GradientStop[] {
  // Ensure both gradients have the same number of stops
  const maxStops = Math.max(gradient1.length, gradient2.length);
  const g1 = normalizeGradientStops(gradient1, maxStops);
  const g2 = normalizeGradientStops(gradient2, maxStops);

  // Interpolate each stop
  return g1.map((stop, index) => 
    interpolateGradientStop(stop, g2[index], progress)
  );
}

// ============================================================================
// Gradient Preset Definitions
// ============================================================================

/**
 * Predefined gradient presets for common UI contexts
 * 
 * Requirements: 24.5 - Provide at least 3 gradient preset configurations
 */
export const gradientPresets: Record<string, GradientPreset> = {
  /**
   * Hero section gradient - Radial gradient with vibrant green tones
   * Used for hero backgrounds and large visual elements
   */
  hero: {
    name: 'hero',
    type: 'radial',
    stops: [
      { color: '#10b981', position: 0 },   // Emerald green center
      { color: '#84cc16', position: 50 },  // Lime green mid
      { color: '#10b981', position: 100 }, // Emerald green edge
    ],
    position: { x: 50, y: 50 },
  },

  /**
   * Heading text gradient - Linear gradient from emerald to lime
   * Used for headline text and prominent typography
   */
  heading: {
    name: 'heading',
    type: 'linear',
    stops: [
      { color: '#10b981', position: 0 },   // Emerald green start
      { color: '#84cc16', position: 100 }, // Lime green end
    ],
    angle: 90,
  },

  /**
   * Button gradient - Linear gradient with darker emerald tones
   * Used for CTA buttons and interactive elements
   */
  button: {
    name: 'button',
    type: 'linear',
    stops: [
      { color: '#10b981', position: 0 },   // Emerald green start
      { color: '#059669', position: 100 }, // Darker emerald end
    ],
    angle: 135,
  },

  /**
   * Background ambient gradient - Subtle dark gradient
   * Used for page backgrounds and ambient effects
   */
  background: {
    name: 'background',
    type: 'linear',
    stops: [
      { color: '#0a0a0a', position: 0 },   // Deep black
      { color: '#1a1a1a', position: 50 },  // Mid grey
      { color: '#0a0a0a', position: 100 }, // Deep black
    ],
    angle: 180,
  },
};

/**
 * Get gradient preset by name
 * 
 * @param name - Preset name (hero, heading, button, background)
 * @returns Gradient preset configuration
 * @throws Error if preset not found
 */
export function getGradientPreset(name: string): GradientPreset {
  const preset = gradientPresets[name];
  if (!preset) {
    throw new Error(`Gradient preset "${name}" not found`);
  }
  return preset;
}

/**
 * Generate CSS string from gradient preset
 * 
 * @param preset - Gradient preset configuration
 * @returns CSS gradient string
 */
export function presetToGradientString(preset: GradientPreset): string {
  return generateGradientString(
    preset.stops,
    preset.type,
    preset.angle,
    preset.position
  );
}

// ============================================================================
// Gradient Manipulation Utilities
// ============================================================================

/**
 * Adjust gradient lightness
 * 
 * @param stops - Original gradient stops
 * @param adjustment - Lightness adjustment factor (-1 to 1)
 * @returns Adjusted gradient stops
 */
export function adjustGradientLightness(
  stops: GradientStop[],
  adjustment: number
): GradientStop[] {
  return stops.map(stop => ({
    ...stop,
    color: adjustColorLightness(stop.color, adjustment),
  }));
}

/**
 * Adjust color lightness
 * 
 * @param hex - Hex color string
 * @param adjustment - Lightness adjustment (-1 to 1)
 * @returns Adjusted hex color
 */
export function adjustColorLightness(hex: string, adjustment: number): string {
  const { r, g, b } = parseHexColor(hex);
  
  // Convert to HSL
  const hsl = rgbToHsl(r, g, b);
  
  // Adjust lightness
  hsl.l = Math.max(0, Math.min(1, hsl.l + adjustment));
  
  // Convert back to RGB
  const rgb = hslToRgb(hsl.h, hsl.s, hsl.l);
  
  return rgbToHex(rgb.r, rgb.g, rgb.b);
}

/**
 * Reverse gradient direction
 * 
 * @param stops - Original gradient stops
 * @returns Reversed gradient stops
 */
export function reverseGradient(stops: GradientStop[]): GradientStop[] {
  return stops
    .map(stop => ({
      color: stop.color,
      position: 100 - stop.position,
    }))
    .reverse();
}

/**
 * Add gradient stop at position
 * 
 * @param stops - Original gradient stops
 * @param position - Position for new stop (0-100)
 * @returns Gradient stops with interpolated stop added
 */
export function addGradientStop(
  stops: GradientStop[],
  position: number
): GradientStop[] {
  // Find surrounding stops
  const sortedStops = [...stops].sort((a, b) => a.position - b.position);
  
  let beforeStop = sortedStops[0];
  let afterStop = sortedStops.at(-1)!;
  
  for (let i = 0; i < sortedStops.length - 1; i++) {
    if (sortedStops[i].position <= position && sortedStops[i + 1].position >= position) {
      beforeStop = sortedStops[i];
      afterStop = sortedStops[i + 1];
      break;
    }
  }
  
  // Interpolate color
  const range = afterStop.position - beforeStop.position;
  const progress = range > 0 ? (position - beforeStop.position) / range : 0;
  const color = interpolateColor(beforeStop.color, afterStop.color, progress);
  
  // Add new stop
  return [...stops, { color, position }].sort((a, b) => a.position - b.position);
}

// ============================================================================
// Helper Functions
// ============================================================================

/**
 * Parse hex color to RGB
 * 
 * @param hex - Hex color string (with or without #)
 * @returns RGB color object
 */
function parseHexColor(hex: string): { r: number; g: number; b: number } {
  const cleanHex = hex.replace('#', '');
  
  // Handle 3-digit hex
  if (cleanHex.length === 3) {
    return {
      r: Number.parseInt(cleanHex[0] + cleanHex[0], 16),
      g: Number.parseInt(cleanHex[1] + cleanHex[1], 16),
      b: Number.parseInt(cleanHex[2] + cleanHex[2], 16),
    };
  }
  
  // Handle 6-digit hex
  return {
    r: Number.parseInt(cleanHex.substring(0, 2), 16),
    g: Number.parseInt(cleanHex.substring(2, 4), 16),
    b: Number.parseInt(cleanHex.substring(4, 6), 16),
  };
}

/**
 * Convert RGB to hex
 * 
 * @param r - Red (0-255)
 * @param g - Green (0-255)
 * @param b - Blue (0-255)
 * @returns Hex color string
 */
function rgbToHex(r: number, g: number, b: number): string {
  const toHex = (n: number) => {
    const hex = Math.round(Math.max(0, Math.min(255, n))).toString(16);
    return hex.length === 1 ? '0' + hex : hex;
  };
  
  return `#${toHex(r)}${toHex(g)}${toHex(b)}`;
}

/**
 * Convert RGB to HSL
 * 
 * @param r - Red (0-255)
 * @param g - Green (0-255)
 * @param b - Blue (0-255)
 * @returns HSL color object
 */
function rgbToHsl(r: number, g: number, b: number): { h: number; s: number; l: number } {
  r /= 255;
  g /= 255;
  b /= 255;
  
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const l = (max + min) / 2;
  
  if (max === min) {
    return { h: 0, s: 0, l };
  }
  
  const d = max - min;
  const s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
  
  let h = 0;
  if (max === r) {
    h = ((g - b) / d + (g < b ? 6 : 0)) / 6;
  } else if (max === g) {
    h = ((b - r) / d + 2) / 6;
  } else {
    h = ((r - g) / d + 4) / 6;
  }
  
  return { h, s, l };
}

/**
 * Convert HSL to RGB
 * 
 * @param h - Hue (0-1)
 * @param s - Saturation (0-1)
 * @param l - Lightness (0-1)
 * @returns RGB color object
 */
function hslToRgb(h: number, s: number, l: number): { r: number; g: number; b: number } {
  if (s === 0) {
    const gray = Math.round(l * 255);
    return { r: gray, g: gray, b: gray };
  }
  
  const hue2rgb = (p: number, q: number, t: number) => {
    if (t < 0) t += 1;
    if (t > 1) t -= 1;
    if (t < 1/6) return p + (q - p) * 6 * t;
    if (t < 1/2) return q;
    if (t < 2/3) return p + (q - p) * (2/3 - t) * 6;
    return p;
  };
  
  const q = l < 0.5 ? l * (1 + s) : l + s - l * s;
  const p = 2 * l - q;
  
  return {
    r: Math.round(hue2rgb(p, q, h + 1/3) * 255),
    g: Math.round(hue2rgb(p, q, h) * 255),
    b: Math.round(hue2rgb(p, q, h - 1/3) * 255),
  };
}

/**
 * Normalize gradient stops to have a specific number of stops
 * 
 * @param stops - Original gradient stops
 * @param targetCount - Target number of stops
 * @returns Normalized gradient stops
 */
function normalizeGradientStops(stops: GradientStop[], targetCount: number): GradientStop[] {
  if (stops.length === targetCount) {
    return stops;
  }
  
  if (stops.length > targetCount) {
    // Remove excess stops (keep first, last, and evenly distributed middle stops)
    const result: GradientStop[] = [stops[0]];
    const step = (stops.length - 1) / (targetCount - 1);
    
    for (let i = 1; i < targetCount - 1; i++) {
      const index = Math.round(i * step);
      result.push(stops[index]);
    }
    
    result.push(stops.at(-1)!);
    return result;
  }
  
  // Add interpolated stops
  const result = [...stops];
  const sortedStops = [...stops].sort((a, b) => a.position - b.position);
  
  while (result.length < targetCount) {
    // Find largest gap
    let maxGap = 0;
    let gapIndex = 0;
    
    for (let i = 0; i < sortedStops.length - 1; i++) {
      const gap = sortedStops[i + 1].position - sortedStops[i].position;
      if (gap > maxGap) {
        maxGap = gap;
        gapIndex = i;
      }
    }
    
    // Add stop in the middle of the gap
    const position = (sortedStops[gapIndex].position + sortedStops[gapIndex + 1].position) / 2;
    const newStop = interpolateGradientStop(
      sortedStops[gapIndex],
      sortedStops[gapIndex + 1],
      0.5
    );
    newStop.position = position;
    
    result.push(newStop);
    sortedStops.splice(gapIndex + 1, 0, newStop);
  }
  
  return result.sort((a, b) => a.position - b.position);
}

/**
 * Validate gradient stops
 * 
 * @param stops - Gradient stops to validate
 * @returns Validation result
 */
export function validateGradientStops(stops: GradientStop[]): {
  valid: boolean;
  errors: string[];
} {
  const errors: string[] = [];
  
  if (!stops || stops.length === 0) {
    errors.push('Gradient must have at least one stop');
  }
  
  stops.forEach((stop, index) => {
    if (stop.position < 0 || stop.position > 100) {
      errors.push(`Stop ${index}: position must be between 0 and 100`);
    }
    
    if (!stop.color || typeof stop.color !== 'string') {
      errors.push(`Stop ${index}: color must be a string`);
    }
  });
  
  return {
    valid: errors.length === 0,
    errors,
  };
}
