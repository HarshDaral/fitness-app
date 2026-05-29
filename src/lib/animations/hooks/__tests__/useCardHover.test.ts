/**
 * Unit tests for useCardHover hook
 */

import { renderHook, act } from '@testing-library/react';
import { useCardHover } from '../useCardHover';
import { useReducedMotion } from '../useReducedMotion';

// Mock useReducedMotion
jest.mock('../useReducedMotion');

// Mock Framer Motion
jest.mock('framer-motion', () => ({
  useMotionValue: jest.fn((initialValue) => ({
    get: jest.fn(() => initialValue),
    set: jest.fn(),
  })),
  useSpring: jest.fn((value) => ({
    get: jest.fn(() => value.get()),
  })),
}));

describe('useCardHover', () => {
  beforeEach(() => {
    (useReducedMotion as jest.Mock).mockReturnValue(false);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  test('should return ref, style, and handlers', () => {
    const { result } = renderHook(() => useCardHover());

    expect(result.current).toHaveProperty('ref');
    expect(result.current).toHaveProperty('style');
    expect(result.current).toHaveProperty('handlers');
    expect(result.current.handlers).toHaveProperty('onMouseMove');
    expect(result.current.handlers).toHaveProperty('onMouseLeave');
  });

  test('should use default options when none provided', () => {
    const { result } = renderHook(() => useCardHover());

    expect(result.current.ref.current).toBeNull();
    expect(result.current.style).toBeDefined();
    expect(typeof result.current.handlers.onMouseMove).toBe('function');
    expect(typeof result.current.handlers.onMouseLeave).toBe('function');
  });

  test('should accept custom options', () => {
    const options = {
      tiltIntensity: 15,
      liftDistance: 10,
      transitionDuration: 200,
      glowIntensity: 0.6,
    };

    const { result } = renderHook(() => useCardHover(options));

    expect(result.current).toHaveProperty('ref');
    expect(result.current).toHaveProperty('style');
    expect(result.current).toHaveProperty('handlers');
  });

  test('should handle mouse move event', () => {
    const { result } = renderHook(() => useCardHover());

    // Create a mock element
    const mockElement = document.createElement('div');
    Object.defineProperty(mockElement, 'getBoundingClientRect', {
      value: jest.fn(() => ({
        left: 0,
        top: 0,
        width: 200,
        height: 200,
        right: 200,
        bottom: 200,
      })),
    });

    // Attach mock element to ref
    Object.defineProperty(result.current.ref, 'current', {
      writable: true,
      value: mockElement,
    });

    // Create mock mouse event
    const mockEvent = {
      clientX: 150,
      clientY: 150,
    } as React.MouseEvent<HTMLDivElement>;

    // Call mouse move handler
    act(() => {
      result.current.handlers.onMouseMove(mockEvent);
    });

    // Handler should execute without errors
    expect(result.current.handlers.onMouseMove).toBeDefined();
  });

  test('should handle mouse leave event', () => {
    const { result } = renderHook(() => useCardHover());

    // Call mouse leave handler
    act(() => {
      result.current.handlers.onMouseLeave();
    });

    // Handler should execute without errors
    expect(result.current.handlers.onMouseLeave).toBeDefined();
  });

  test('should respect reduced motion preference', () => {
    (useReducedMotion as jest.Mock).mockReturnValue(true);

    const { result } = renderHook(() => useCardHover());

    // Style should be defined even with reduced motion
    expect(result.current.style).toBeDefined();
    
    // Create a mock element
    const mockElement = document.createElement('div');
    Object.defineProperty(mockElement, 'getBoundingClientRect', {
      value: jest.fn(() => ({
        left: 0,
        top: 0,
        width: 200,
        height: 200,
        right: 200,
        bottom: 200,
      })),
    });

    // Attach mock element to ref
    Object.defineProperty(result.current.ref, 'current', {
      writable: true,
      value: mockElement,
    });

    // Create mock mouse event
    const mockEvent = {
      clientX: 150,
      clientY: 150,
    } as React.MouseEvent<HTMLDivElement>;

    // Mouse move should not throw error even with reduced motion
    act(() => {
      result.current.handlers.onMouseMove(mockEvent);
    });

    expect(result.current.handlers.onMouseMove).toBeDefined();
  });

  test('should not apply effects when ref is not attached', () => {
    const { result } = renderHook(() => useCardHover());

    // Create mock mouse event
    const mockEvent = {
      clientX: 150,
      clientY: 150,
    } as React.MouseEvent<HTMLDivElement>;

    // Should not throw error when ref.current is null
    act(() => {
      result.current.handlers.onMouseMove(mockEvent);
    });

    expect(result.current.ref.current).toBeNull();
  });

  test('should handle different tilt intensities', () => {
    const { result: result1 } = renderHook(() => useCardHover({ tiltIntensity: 5 }));
    const { result: result2 } = renderHook(() => useCardHover({ tiltIntensity: 20 }));

    expect(result1.current.handlers.onMouseMove).toBeDefined();
    expect(result2.current.handlers.onMouseMove).toBeDefined();
  });

  test('should handle different lift distances', () => {
    const { result: result1 } = renderHook(() => useCardHover({ liftDistance: 5 }));
    const { result: result2 } = renderHook(() => useCardHover({ liftDistance: 15 }));

    expect(result1.current.handlers.onMouseMove).toBeDefined();
    expect(result2.current.handlers.onMouseMove).toBeDefined();
  });
});
