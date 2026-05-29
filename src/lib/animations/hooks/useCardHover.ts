import { useRef, useState } from 'react';
import { useMotionValue, useSpring, type MotionStyle } from 'framer-motion';
import type { UseCardHoverOptions, UseCardHoverReturn } from '../types';
import { useReducedMotion } from './useReducedMotion';

/**
 * Hook for creating 3D card hover effects with tilt, lift, and glow
 * 
 * Provides interactive card animations that respond to mouse position:
 * - 3D tilt effect based on cursor position (rotateX, rotateY)
 * - Lift effect (translateY on hover)
 * - Glow effect (box-shadow intensity)
 * 
 * Respects user's reduced motion preferences by disabling effects when needed.
 * 
 * @param options - Configuration options for the hover effect
 * @param options.tiltIntensity - Maximum tilt angle in degrees (default: 10)
 * @param options.liftDistance - Distance to lift card in pixels (default: 8)
 * @param options.transitionDuration - Transition duration in milliseconds (default: 300)
 * @param options.glowIntensity - Glow effect opacity (default: 0.3)
 * 
 * @returns Object containing ref, style, and event handlers
 * 
 * @example
 * ```tsx
 * function Card() {
 *   const { ref, style, handlers } = useCardHover({
 *     tiltIntensity: 10,
 *     liftDistance: 8
 *   });
 *   
 *   return (
 *     <motion.div
 *       ref={ref}
 *       style={style}
 *       {...handlers}
 *     >
 *       Card content
 *     </motion.div>
 *   );
 * }
 * ```
 */
export function useCardHover(
  options: UseCardHoverOptions = {}
): UseCardHoverReturn {
  const {
    tiltIntensity = 10,
    liftDistance = 8,
    transitionDuration = 300,
    glowIntensity = 0.3,
  } = options;

  const ref = useRef<HTMLDivElement>(null);
  const [isHovered, setIsHovered] = useState(false);
  const reducedMotion = useReducedMotion();

  // Motion values for smooth animations
  const rotateX = useMotionValue(0);
  const rotateY = useMotionValue(0);
  const translateY = useMotionValue(0);
  const glowOpacity = useMotionValue(0);

  // Apply spring physics for smooth, natural motion
  const springConfig = { stiffness: 300, damping: 30 };
  const rotateXSpring = useSpring(rotateX, springConfig);
  const rotateYSpring = useSpring(rotateY, springConfig);
  const translateYSpring = useSpring(translateY, springConfig);
  const glowOpacitySpring = useSpring(glowOpacity, springConfig);

  /**
   * Handle mouse move to calculate tilt based on cursor position
   */
  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!ref.current || reducedMotion) return;

    const rect = ref.current.getBoundingClientRect();
    const centerX = rect.left + rect.width / 2;
    const centerY = rect.top + rect.height / 2;

    // Calculate mouse position relative to card center (-1 to 1)
    const mouseX = (e.clientX - centerX) / (rect.width / 2);
    const mouseY = (e.clientY - centerY) / (rect.height / 2);

    // Apply tilt based on mouse position
    // Invert Y axis for natural tilt direction
    rotateY.set(mouseX * tiltIntensity);
    rotateX.set(-mouseY * tiltIntensity);

    // Apply lift effect
    translateY.set(-liftDistance);

    // Apply glow effect
    glowOpacity.set(glowIntensity);

    setIsHovered(true);
  };

  /**
   * Handle mouse leave to reset card to original position
   */
  const handleMouseLeave = () => {
    rotateX.set(0);
    rotateY.set(0);
    translateY.set(0);
    glowOpacity.set(0);
    setIsHovered(false);
  };

  // Build motion style object
  const style: MotionStyle = reducedMotion
    ? {
        // Minimal effects for reduced motion
        translateY: translateYSpring,
        transition: `transform ${transitionDuration}ms ease-out`,
      }
    : {
        rotateX: rotateXSpring,
        rotateY: rotateYSpring,
        translateY: translateYSpring,
        transformStyle: 'preserve-3d',
        transition: `transform ${transitionDuration}ms ease-out, box-shadow ${transitionDuration}ms ease-out`,
        boxShadow: isHovered
          ? `0 20px 40px rgba(16, 185, 129, ${glowOpacitySpring.get()}), 0 10px 20px rgba(0, 0, 0, 0.3)`
          : '0 4px 6px rgba(0, 0, 0, 0.1)',
      };

  return {
    ref,
    style,
    handlers: {
      onMouseMove: handleMouseMove,
      onMouseLeave: handleMouseLeave,
    },
  };
}
