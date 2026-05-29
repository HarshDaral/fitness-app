/**
 * Unit tests for useScrollAnimation hook
 */

import { renderHook } from '@testing-library/react';
import { useScrollAnimation } from '../useScrollAnimation';
import { useReducedMotion } from '../useReducedMotion';

// Mock useReducedMotion
jest.mock('../useReducedMotion');

// Mock Framer Motion's useAnimation
jest.mock('framer-motion', () => ({
  useAnimation: jest.fn(() => ({
    start: jest.fn(),
    stop: jest.fn(),
    set: jest.fn(),
  })),
}));

describe('useScrollAnimation', () => {
  beforeEach(() => {
    (useReducedMotion as jest.Mock).mockReturnValue(false);
    
    // Mock IntersectionObserver
    global.IntersectionObserver = jest.fn().mockImplementation(() => ({
      observe: jest.fn(),
      disconnect: jest.fn(),
      unobserve: jest.fn(),
      takeRecords: jest.fn(),
      root: null,
      rootMargin: '',
      thresholds: [],
    })) as unknown as typeof IntersectionObserver;
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  test('should return ref, isInView, and controls', () => {
    const { result } = renderHook(() => useScrollAnimation());

    expect(result.current).toHaveProperty('ref');
    expect(result.current).toHaveProperty('isInView');
    expect(result.current).toHaveProperty('controls');
    expect(result.current.ref.current).toBeNull();
    expect(result.current.isInView).toBe(false);
  });

  test('should not set up observer when disabled', () => {
    const { result, rerender } = renderHook(() => useScrollAnimation({ disabled: true }));

    // Create a mock element and attach it
    const mockElement = document.createElement('div');
    Object.defineProperty(result.current.ref, 'current', {
      writable: true,
      value: mockElement,
    });

    // Re-render to trigger effect
    rerender();

    // Observer should not be created when disabled
    expect(global.IntersectionObserver).not.toHaveBeenCalled();
  });

  test('should handle missing IntersectionObserver gracefully', () => {
    // Remove IntersectionObserver
    const originalIO = global.IntersectionObserver;
    // @ts-expect-error - Testing fallback
    delete global.IntersectionObserver;

    // The hook should still work without throwing errors
    const { result } = renderHook(() => useScrollAnimation());

    // Should return valid hook result
    expect(result.current).toHaveProperty('ref');
    expect(result.current).toHaveProperty('isInView');
    expect(result.current).toHaveProperty('controls');

    // Restore
    global.IntersectionObserver = originalIO;
  });

  test('should respect reduced motion preference', () => {
    (useReducedMotion as jest.Mock).mockReturnValue(true);

    const { result } = renderHook(() => useScrollAnimation());

    // When reduced motion is preferred, isInView should be true immediately
    expect(result.current.isInView).toBe(true);
  });

  test('should accept custom options', () => {
    const options = {
      threshold: 0.5,
      triggerOnce: true,
      rootMargin: '100px',
      disabled: false,
    };

    const { result } = renderHook(() => useScrollAnimation(options));

    // Should return valid hook result
    expect(result.current).toHaveProperty('ref');
    expect(result.current).toHaveProperty('isInView');
    expect(result.current).toHaveProperty('controls');
  });

  test('should use default options when none provided', () => {
    const { result } = renderHook(() => useScrollAnimation());

    // Should return valid hook result with defaults
    expect(result.current).toHaveProperty('ref');
    expect(result.current.isInView).toBe(false);
  });

  test('should create animation controls', () => {
    const { result } = renderHook(() => useScrollAnimation());

    // Controls should have animation methods
    expect(result.current.controls).toHaveProperty('start');
    expect(result.current.controls).toHaveProperty('stop');
    expect(result.current.controls).toHaveProperty('set');
  });
});

