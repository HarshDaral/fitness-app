/**
 * useRipple Hook
 * 
 * Manages ripple effects for button clicks with automatic cleanup.
 * 
 * Features:
 * - Tracks array of active ripples with unique IDs, x, and y positions
 * - Provides addRipple function that accepts MouseEvent and calculates click position
 * - Automatically removes ripples after animation completes (600ms)
 * - Returns ripples array and addRipple function
 * 
 * Requirements: 9.2, 9.3
 */

import { useState, useCallback } from 'react';
import { Ripple, UseRippleReturn } from '../types';

/**
 * Hook for managing ripple effects on interactive elements
 * 
 * @returns Object containing ripples array and addRipple function
 * 
 * @example
 * ```tsx
 * function RippleButton() {
 *   const { ripples, addRipple } = useRipple();
 *   
 *   return (
 *     <button onClick={addRipple}>
 *       Click me
 *       {ripples.map(ripple => (
 *         <span key={ripple.id} style={{ left: ripple.x, top: ripple.y }} />
 *       ))}
 *     </button>
 *   );
 * }
 * ```
 */
export function useRipple(): UseRippleReturn {
  const [ripples, setRipples] = useState<Ripple[]>([]);

  /**
   * Adds a ripple effect at the click position
   * Automatically removes the ripple after 600ms
   * 
   * @param e - React MouseEvent from the click
   */
  const addRipple = useCallback((e: React.MouseEvent<HTMLElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const id = `ripple-${Date.now()}-${Math.random()}`;

    const newRipple: Ripple = { id, x, y };

    setRipples((prev) => [...prev, newRipple]);

    // Remove ripple after animation completes (600ms)
    setTimeout(() => {
      setRipples((prev) => prev.filter((ripple) => ripple.id !== id));
    }, 600);
  }, []);

  return { ripples, addRipple };
}
