/**
 * Color Utilities
 * 
 * Provides color manipulation and validation functions for the animation system.
 * Includes WCAG contrast ratio calculations and accessibility validation.
 * 
 * Requirements: 1.5, 14.5
 */

/**
 * Parse hex color to RGB values
 * 
 * @param hex - Hex color string (e.g., '#10b981' or '10b981')
 * @returns RGB values as object with r, g, b properties (0-255)
 */
export function parseHexToRGB(hex: string): { r: number; g: number; b: number } {
  // Remove # if present
  const cleanHex = hex.replace('#', '');
  
  // Parse RGB values
  const r = Number.parseInt(cleanHex.substring(0, 2), 16);
  const g = Number.parseInt(cleanHex.substring(2, 4), 16);
  const b = Number.parseInt(cleanHex.substring(4, 6), 16);
  
  return { r, g, b };
}

/**
 * Calculate relative luminance of a color
 * Used for contrast ratio calculations per WCAG formula
 * 
 * Formula: L = 0.2126 * R + 0.7152 * G + 0.0722 * B
 * where R, G, B are gamma-corrected values
 * 
 * @param hex - Hex color string (e.g., '#10b981')
 * @returns Relative luminance value (0-1)
 */
export function getRelativeLuminance(hex: string): number {
  const { r, g, b } = parseHexToRGB(hex);
  
  // Normalize to 0-1 range
  const rNorm = r / 255;
  const gNorm = g / 255;
  const bNorm = b / 255;
  
  // Apply gamma correction (sRGB)
  const rLinear = rNorm <= 0.03928 ? rNorm / 12.92 : Math.pow((rNorm + 0.055) / 1.055, 2.4);
  const gLinear = gNorm <= 0.03928 ? gNorm / 12.92 : Math.pow((gNorm + 0.055) / 1.055, 2.4);
  const bLinear = bNorm <= 0.03928 ? bNorm / 12.92 : Math.pow((bNorm + 0.055) / 1.055, 2.4);
  
  // Calculate relative luminance using WCAG formula
  return 0.2126 * rLinear + 0.7152 * gLinear + 0.0722 * bLinear;
}

/**
 * Calculate contrast ratio between two colors
 * 
 * WCAG formula: (L1 + 0.05) / (L2 + 0.05)
 * where L1 is the lighter color's luminance and L2 is the darker color's luminance
 * 
 * @param color1 - First color (hex)
 * @param color2 - Second color (hex)
 * @returns Contrast ratio (1-21)
 */
export function calculateContrastRatio(color1: string, color2: string): number {
  const l1 = getRelativeLuminance(color1);
  const l2 = getRelativeLuminance(color2);
  
  const lighter = Math.max(l1, l2);
  const darker = Math.min(l1, l2);
  
  return (lighter + 0.05) / (darker + 0.05);
}

/**
 * Validate if a color combination meets WCAG AA standards
 * 
 * WCAG AA requirements:
 * - Normal text (< 18pt or < 14pt bold): 4.5:1 minimum contrast ratio
 * - Large text (≥ 18pt or ≥ 14pt bold): 3:1 minimum contrast ratio
 * 
 * @param foreground - Foreground color (hex)
 * @param background - Background color (hex)
 * @param isLargeText - Whether text is large (18pt+ or 14pt+ bold)
 * @returns Whether combination meets WCAG AA
 */
export function meetsWCAGAA(
  foreground: string,
  background: string,
  isLargeText: boolean = false
): boolean {
  const ratio = calculateContrastRatio(foreground, background);
  const requiredRatio = isLargeText ? 3 : 4.5;
  
  return ratio >= requiredRatio;
}

/**
 * Validate if a color combination meets WCAG AAA standards
 * 
 * WCAG AAA requirements (enhanced):
 * - Normal text (< 18pt or < 14pt bold): 7:1 minimum contrast ratio
 * - Large text (≥ 18pt or ≥ 14pt bold): 4.5:1 minimum contrast ratio
 * 
 * @param foreground - Foreground color (hex)
 * @param background - Background color (hex)
 * @param isLargeText - Whether text is large (18pt+ or 14pt+ bold)
 * @returns Whether combination meets WCAG AAA
 */
export function meetsWCAGAAA(
  foreground: string,
  background: string,
  isLargeText: boolean = false
): boolean {
  const ratio = calculateContrastRatio(foreground, background);
  const requiredRatio = isLargeText ? 4.5 : 7;
  
  return ratio >= requiredRatio;
}

/**
 * Get WCAG compliance level for a color combination
 * 
 * @param foreground - Foreground color (hex)
 * @param background - Background color (hex)
 * @param isLargeText - Whether text is large (18pt+ or 14pt+ bold)
 * @returns Compliance level: 'AAA', 'AA', 'Fail', or 'Invalid'
 */
export function getWCAGComplianceLevel(
  foreground: string,
  background: string,
  isLargeText: boolean = false
): 'AAA' | 'AA' | 'Fail' | 'Invalid' {
  try {
    if (meetsWCAGAAA(foreground, background, isLargeText)) {
      return 'AAA';
    }
    if (meetsWCAGAA(foreground, background, isLargeText)) {
      return 'AA';
    }
    return 'Fail';
  } catch {
    return 'Invalid';
  }
}

/**
 * Validate hex color format
 * 
 * @param hex - Hex color string to validate
 * @returns Whether the hex color is valid
 */
export function isValidHexColor(hex: string): boolean {
  const hexPattern = /^#?([A-Fa-f0-9]{6}|[A-Fa-f0-9]{3})$/;
  return hexPattern.test(hex);
}
