/**
 * Unit tests for useFloatingAnimation hook
 * 
 * Tests the floating animation hook's behavior with different options
 * and reduced motion preferences.
 */

import { renderHook } from '@testing-library/react';
import { useFloatingAnimation } from '../useFloatingAnimation';
import { useReducedMotion } from '../useReducedMotion';

// Mock the useReducedMotion hook
jest.mock('../useReducedMotion');

const mockUseReducedMotion = useReducedMotion as jest.MockedFunction<typeof useReducedMotion>;

describe('useFloatingAnimation', () => {
  beforeEach(() => {
    // Default to no reduced motion
    mockUseReducedMotion.mockReturnValue(false);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('should return MotionProps with default values', () => {
    const { result } = renderHook(() => useFloatingAnimation());

    expect(result.current).toHaveProperty('initial');
    expect(result.current).toHaveProperty('animate');
    expect(result.current).toHaveProperty('transition');
    expect(result.current.initial).toEqual({ y: 0 });
  });

  it('should use default distance of 20px', () => {
    const { result } = renderHook(() => useFloatingAnimation());

    expect(result.current.animate).toEqual({
      y: [-10, 10, -10], // distance / 2 = 20 / 2 = 10
    });
  });

  it('should use custom distance', () => {
    const { result } = renderHook(() => useFloatingAnimation({ distance: 30 }));

    expect(result.current.animate).toEqual({
      y: [-15, 15, -15], // distance / 2 = 30 / 2 = 15
    });
  });

  it('should use default duration of 3000ms (3 seconds)', () => {
    const { result } = renderHook(() => useFloatingAnimation());

    expect(result.current.transition).toMatchObject({
      duration: 3, // 3000ms converted to seconds
      repeat: Infinity,
      ease: 'easeInOut',
    });
  });

  it('should use custom duration', () => {
    const { result } = renderHook(() => useFloatingAnimation({ duration: 2000 }));

    expect(result.current.transition).toMatchObject({
      duration: 2, // 2000ms converted to seconds
    });
  });

  it('should apply delay when specified', () => {
    const { result } = renderHook(() => useFloatingAnimation({ delay: 500 }));

    expect(result.current.transition).toMatchObject({
      delay: 0.5, // 500ms converted to seconds
    });
  });

  it('should have no delay by default', () => {
    const { result } = renderHook(() => useFloatingAnimation());

    expect(result.current.transition).toMatchObject({
      delay: 0,
    });
  });

  it('should disable animation when reduced motion is preferred', () => {
    mockUseReducedMotion.mockReturnValue(true);

    const { result } = renderHook(() => useFloatingAnimation());

    expect(result.current.initial).toEqual({ y: 0 });
    expect(result.current.animate).toEqual({ y: 0 });
  });

  it('should use infinite repeat for continuous animation', () => {
    const { result } = renderHook(() => useFloatingAnimation());

    expect(result.current.transition).toMatchObject({
      repeat: Infinity,
    });
  });

  it('should use easeInOut easing for smooth motion', () => {
    const { result } = renderHook(() => useFloatingAnimation());

    expect(result.current.transition).toMatchObject({
      ease: 'easeInOut',
    });
  });

  it('should support staggered animations with different delays', () => {
    const { result: result1 } = renderHook(() => useFloatingAnimation({ delay: 0 }));
    const { result: result2 } = renderHook(() => useFloatingAnimation({ delay: 100 }));
    const { result: result3 } = renderHook(() => useFloatingAnimation({ delay: 200 }));

    expect(result1.current.transition?.delay).toBe(0);
    expect(result2.current.transition?.delay).toBe(0.1);
    expect(result3.current.transition?.delay).toBe(0.2);
  });

  it('should memoize the result to avoid unnecessary re-renders', () => {
    const { result, rerender } = renderHook(() => useFloatingAnimation({ distance: 20 }));

    const firstResult = result.current;
    rerender();
    const secondResult = result.current;

    // Should return the same object reference
    expect(firstResult).toBe(secondResult);
  });

  it('should update when options change', () => {
    const { result, rerender } = renderHook(
      ({ distance }) => useFloatingAnimation({ distance }),
      { initialProps: { distance: 20 } }
    );

    const firstResult = result.current;

    rerender({ distance: 30 });
    const secondResult = result.current;

    // Should return a different object when options change
    expect(firstResult).not.toBe(secondResult);
    expect(secondResult.animate).toEqual({
      y: [-15, 15, -15],
    });
  });
});
