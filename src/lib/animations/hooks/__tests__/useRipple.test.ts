/**
 * Unit Tests for useRipple Hook
 * 
 * Tests the ripple effect hook functionality including:
 * - Ripple creation on click
 * - Automatic cleanup after 600ms
 * - Correct position calculation
 */

import { renderHook, act, waitFor } from '@testing-library/react';
import { useRipple } from '../useRipple';

describe('useRipple', () => {
  beforeEach(() => {
    jest.useFakeTimers();
  });

  afterEach(() => {
    jest.runOnlyPendingTimers();
    jest.useRealTimers();
  });

  it('should initialize with empty ripples array', () => {
    const { result } = renderHook(() => useRipple());
    
    expect(result.current.ripples).toEqual([]);
    expect(typeof result.current.addRipple).toBe('function');
  });

  it('should add a ripple at the correct position on click', () => {
    const { result } = renderHook(() => useRipple());
    
    const mockEvent = {
      clientX: 150,
      clientY: 200,
      currentTarget: {
        getBoundingClientRect: () => ({
          left: 50,
          top: 100,
          right: 250,
          bottom: 300,
          width: 200,
          height: 200,
          x: 50,
          y: 100,
          toJSON: () => {}
        })
      }
    } as React.MouseEvent<HTMLElement>;

    act(() => {
      result.current.addRipple(mockEvent);
    });

    expect(result.current.ripples).toHaveLength(1);
    expect(result.current.ripples[0].x).toBe(100); // 150 - 50
    expect(result.current.ripples[0].y).toBe(100); // 200 - 100
    expect(result.current.ripples[0].id).toMatch(/^ripple-/);
  });

  it('should support multiple ripples simultaneously', () => {
    const { result } = renderHook(() => useRipple());
    
    const createMockEvent = (clientX: number, clientY: number) => ({
      clientX,
      clientY,
      currentTarget: {
        getBoundingClientRect: () => ({
          left: 0,
          top: 0,
          right: 200,
          bottom: 200,
          width: 200,
          height: 200,
          x: 0,
          y: 0,
          toJSON: () => {}
        })
      }
    } as React.MouseEvent<HTMLElement>);

    act(() => {
      result.current.addRipple(createMockEvent(50, 50));
      result.current.addRipple(createMockEvent(100, 100));
      result.current.addRipple(createMockEvent(150, 150));
    });

    expect(result.current.ripples).toHaveLength(3);
    expect(result.current.ripples[0].x).toBe(50);
    expect(result.current.ripples[1].x).toBe(100);
    expect(result.current.ripples[2].x).toBe(150);
  });

  it('should automatically remove ripple after 600ms', async () => {
    const { result } = renderHook(() => useRipple());
    
    const mockEvent = {
      clientX: 100,
      clientY: 100,
      currentTarget: {
        getBoundingClientRect: () => ({
          left: 0,
          top: 0,
          right: 200,
          bottom: 200,
          width: 200,
          height: 200,
          x: 0,
          y: 0,
          toJSON: () => {}
        })
      }
    } as React.MouseEvent<HTMLElement>;

    act(() => {
      result.current.addRipple(mockEvent);
    });

    expect(result.current.ripples).toHaveLength(1);

    // Fast-forward time by 600ms and wait for state update
    await act(async () => {
      jest.advanceTimersByTime(600);
      await Promise.resolve();
    });

    expect(result.current.ripples).toHaveLength(0);
  });

  it('should remove only the specific ripple after timeout', async () => {
    const { result } = renderHook(() => useRipple());
    
    const createMockEvent = (clientX: number, clientY: number) => ({
      clientX,
      clientY,
      currentTarget: {
        getBoundingClientRect: () => ({
          left: 0,
          top: 0,
          right: 200,
          bottom: 200,
          width: 200,
          height: 200,
          x: 0,
          y: 0,
          toJSON: () => {}
        })
      }
    } as React.MouseEvent<HTMLElement>);

    // Add first ripple
    act(() => {
      result.current.addRipple(createMockEvent(50, 50));
    });

    // Wait 300ms and add second ripple
    await act(async () => {
      jest.advanceTimersByTime(300);
      await Promise.resolve();
    });

    act(() => {
      result.current.addRipple(createMockEvent(100, 100));
    });

    expect(result.current.ripples).toHaveLength(2);

    // Advance another 300ms (first ripple should be removed at 600ms total)
    await act(async () => {
      jest.advanceTimersByTime(300);
      await Promise.resolve();
    });

    expect(result.current.ripples).toHaveLength(1);
    expect(result.current.ripples[0].x).toBe(100);

    // Advance final 300ms (second ripple should be removed)
    await act(async () => {
      jest.advanceTimersByTime(300);
      await Promise.resolve();
    });

    expect(result.current.ripples).toHaveLength(0);
  });

  it('should generate unique IDs for each ripple', () => {
    const { result } = renderHook(() => useRipple());
    
    const mockEvent = {
      clientX: 100,
      clientY: 100,
      currentTarget: {
        getBoundingClientRect: () => ({
          left: 0,
          top: 0,
          right: 200,
          bottom: 200,
          width: 200,
          height: 200,
          x: 0,
          y: 0,
          toJSON: () => {}
        })
      }
    } as React.MouseEvent<HTMLElement>;

    act(() => {
      result.current.addRipple(mockEvent);
      result.current.addRipple(mockEvent);
      result.current.addRipple(mockEvent);
    });

    const ids = result.current.ripples.map(r => r.id);
    const uniqueIds = new Set(ids);
    
    expect(uniqueIds.size).toBe(3);
  });

  it('should calculate position relative to element bounds', () => {
    const { result } = renderHook(() => useRipple());
    
    const mockEvent = {
      clientX: 250,
      clientY: 350,
      currentTarget: {
        getBoundingClientRect: () => ({
          left: 100,
          top: 200,
          right: 300,
          bottom: 400,
          width: 200,
          height: 200,
          x: 100,
          y: 200,
          toJSON: () => {}
        })
      }
    } as React.MouseEvent<HTMLElement>;

    act(() => {
      result.current.addRipple(mockEvent);
    });

    expect(result.current.ripples[0].x).toBe(150); // 250 - 100
    expect(result.current.ripples[0].y).toBe(150); // 350 - 200
  });
});
