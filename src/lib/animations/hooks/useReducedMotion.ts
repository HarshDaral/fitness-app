import { useEffect, useState } from 'react';

/**
 * Hook to detect user's motion preference
 * 
 * Detects the prefers-reduced-motion media query and listens for changes.
 * Returns true if the user prefers reduced motion, false otherwise.
 * 
 * On the server (SSR), this hook returns false as a safe default.
 * 
 * @returns {boolean} True if user prefers reduced motion, false otherwise
 * 
 * @example
 * ```tsx
 * function AnimatedComponent() {
 *   const reducedMotion = useReducedMotion();
 *   
 *   const variants = reducedMotion
 *     ? { hidden: { opacity: 0 }, visible: { opacity: 1 } }
 *     : { hidden: { opacity: 0, y: 20 }, visible: { opacity: 1, y: 0 } };
 *   
 *   return <motion.div variants={variants} />;
 * }
 * ```
 */
export function useReducedMotion(): boolean {
  // Default to false for SSR (server-side rendering)
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);

  useEffect(() => {
    // Check if window is available (client-side only)
    if (typeof window === 'undefined') {
      return;
    }

    // Create media query to detect prefers-reduced-motion
    const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    
    // Set initial value
    setPrefersReducedMotion(mediaQuery.matches);

    // Handler for media query changes
    const handleChange = (event: MediaQueryListEvent) => {
      setPrefersReducedMotion(event.matches);
    };

    // Listen for changes to the media query
    mediaQuery.addEventListener('change', handleChange);

    // Cleanup listener on unmount
    return () => {
      mediaQuery.removeEventListener('change', handleChange);
    };
  }, []);

  return prefersReducedMotion;
}
