/**
 * Theme Configuration
 * 
 * Centralized theme configuration for the premium UI animations system.
 * Defines color palette, visual effects, and typography settings.
 * 
 * Requirements: 1.1, 1.2, 1.3, 1.4, 1.5, 1.6, 22.1, 22.2, 22.3, 22.4, 22.5
 */

import { ThemeConfig } from '../types';
import { calculateContrastRatio } from '../utils/colorUtils';

/**
 * Primary theme configuration
 * 
 * Color palette follows WCAG AA contrast requirements:
 * - Normal text: 4.5:1 minimum contrast ratio
 * - Large text (18pt+): 3:1 minimum contrast ratio
 * 
 * Dark theme with neon green accents provides:
 * - Modern, energetic aesthetic
 * - Reduced eye strain in low-light environments
 * - High contrast for readability
 */
export const themeConfig: ThemeConfig = {
  colors: {
    // Dark theme base colors
    dark: {
      base: '#0a0a0a',      // Deep black for primary background
      surface: '#1a1a1a',   // Slightly elevated surfaces
      elevated: '#2a2a2a',  // Cards and elevated components
    },
    
    // Neon green accent colors
    accent: {
      primary: '#10b981',   // Emerald green (primary accent)
      secondary: '#84cc16', // Lime green (secondary accent)
      glow: 'rgba(16, 185, 129, 0.6)', // Green glow effect
    },
    
    // Gradient definitions for various UI contexts
    gradients: {
      // Hero section radial gradient
      hero: [
        { color: '#10b981', position: 0 },   // Emerald green center
        { color: '#84cc16', position: 50 },  // Lime green mid
        { color: '#10b981', position: 100 }, // Emerald green edge
      ],
      
      // Heading text gradient (linear)
      heading: [
        { color: '#10b981', position: 0 },   // Emerald green start
        { color: '#84cc16', position: 100 }, // Lime green end
      ],
      
      // Button gradient (linear)
      button: [
        { color: '#10b981', position: 0 },   // Emerald green start
        { color: '#059669', position: 100 }, // Darker emerald end
      ],
      
      // Background ambient gradient
      background: [
        { color: '#0a0a0a', position: 0 },   // Deep black
        { color: '#1a1a1a', position: 50 },  // Mid grey
        { color: '#0a0a0a', position: 100 }, // Deep black
      ],
    },
  },
  
  // Visual effects configuration
  effects: {
    // Glassmorphism effect parameters
    glassmorphism: {
      blur: 12,                              // Backdrop blur in pixels
      opacity: 0.1,                          // Background opacity
      border: '1px solid rgba(255, 255, 255, 0.2)', // Subtle border
    },
    
    // Glow effect parameters
    glow: {
      blur: 8,      // Blur radius in pixels
      spread: 0,    // Spread radius in pixels
      opacity: 0.6, // Glow opacity
    },
  },
  
  // Typography configuration
  typography: {
    fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif',
    
    // Typography scale
    scale: {
      h1: '3.5rem',   // 56px - Hero headlines
      h2: '2.5rem',   // 40px - Section headings
      h3: '1.875rem', // 30px - Subsection headings
      body: '1rem',   // 16px - Body text
    },
  },
};

/**
 * Utility function to generate CSS gradient string from gradient stops
 * 
 * @param stops - Array of gradient stops with color and position
 * @param type - Gradient type (linear or radial)
 * @param angle - Angle for linear gradients (in degrees)
 * @returns CSS gradient string
 */
export function generateGradient(
  stops: Array<{ color: string; position: number }>,
  type: 'linear' | 'radial' = 'linear',
  angle: number = 90
): string {
  const stopsString = stops
    .map(stop => `${stop.color} ${stop.position}%`)
    .join(', ');
  
  if (type === 'radial') {
    return `radial-gradient(circle, ${stopsString})`;
  }
  
  return `linear-gradient(${angle}deg, ${stopsString})`;
}

/**
 * Utility function to generate gradient variations
 * Useful for creating hover states or alternative color schemes
 * 
 * @param stops - Base gradient stops
 * @param adjustment - Lightness adjustment (-1 to 1)
 * @returns Adjusted gradient stops
 */
export function adjustGradientLightness(
  stops: Array<{ color: string; position: number }>,
  adjustment: number
): Array<{ color: string; position: number }> {
  // This is a simplified implementation
  // In production, you'd use a color manipulation library like chroma.js
  return stops.map(stop => ({
    ...stop,
    // Placeholder - actual implementation would adjust HSL lightness
    color: stop.color,
  }));
}

/**
 * Preset gradient configurations for common use cases
 */
export const gradientPresets = {
  hero: {
    name: 'hero',
    type: 'radial' as const,
    stops: themeConfig.colors.gradients.hero,
    position: { x: 50, y: 50 },
  },
  heading: {
    name: 'heading',
    type: 'linear' as const,
    stops: themeConfig.colors.gradients.heading,
    angle: 90,
  },
  button: {
    name: 'button',
    type: 'linear' as const,
    stops: themeConfig.colors.gradients.button,
    angle: 135,
  },
  background: {
    name: 'background',
    type: 'linear' as const,
    stops: themeConfig.colors.gradients.background,
    angle: 180,
  },
};

/**
 * Validate theme configuration
 * Ensures all colors meet accessibility requirements
 * 
 * @param config - Theme configuration to validate
 * @returns Validation result with any errors
 */
export function validateThemeConfig(config: ThemeConfig): {
  valid: boolean;
  errors: string[];
} {
  const errors: string[] = [];
  
  // Validate accent colors against dark backgrounds
  const accentOnBase = calculateContrastRatio(
    config.colors.accent.primary,
    config.colors.dark.base
  );
  
  if (accentOnBase < 4.5) {
    errors.push(
      `Primary accent color contrast ratio (${accentOnBase.toFixed(2)}:1) ` +
      `does not meet WCAG AA standard (4.5:1) against base background`
    );
  }
  
  // Validate glassmorphism opacity is reasonable
  if (config.effects.glassmorphism.opacity < 0 || config.effects.glassmorphism.opacity > 1) {
    errors.push('Glassmorphism opacity must be between 0 and 1');
  }
  
  // Validate blur values are positive
  if (config.effects.glassmorphism.blur < 0) {
    errors.push('Glassmorphism blur must be positive');
  }
  
  if (config.effects.glow.blur < 0) {
    errors.push('Glow blur must be positive');
  }
  
  return {
    valid: errors.length === 0,
    errors,
  };
}

// Validate configuration on module load
const validation = validateThemeConfig(themeConfig);
if (!validation.valid) {
  console.warn('Theme configuration validation warnings:', validation.errors);
}

export default themeConfig;
