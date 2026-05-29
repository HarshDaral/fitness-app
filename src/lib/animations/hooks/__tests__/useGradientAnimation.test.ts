/**
 * Unit Tests for useGradientAnimation Hook
 * 
 * Tests the gradient animation hook functionality including:
 * - Gradient style generation
 * - Progress animation
 * - Configuration options
 */

import { renderHook, waitFor } from '@testing-library/react';
import { useGradientAnimation } from '../useGradientAnimation';
import type { GradientStop } from '../../types';

describe('useGradientAnimation', () => {
  const mockStops: GradientStop[] = [
    { color: '#10b981', position: 0 },
    { color: '#84cc16', position: 100 },
  ];

  it('should return gradient style and progress', () => {
    const { result } = renderHook(() =>
      useGradientAnimation({
        stops: mockStops,
        duration: 1000,
        direction: 'linear',
        angle: 90,
      })
    );

    expect(result.current.gradientStyle).toBeDefined();
    expect(result.current.gradientStyle.background).toBeDefined();
    expect(result.current.progress).toBeDefined();
  });

  it('should use default duration from config', () => {
    const { result } = renderHook(() =>
      useGradientAnimation({
        stops: mockStops,
      })
    );

    expect(result.current.gradientStyle).toBeDefined();
    expect(result.current.progress).toBeDefined();
  });

  it('should generate linear gradient by default', () => {
    const { result } = renderHook(() =>
      useGradientAnimation({
        stops: mockStops,
      })
    );

    const gradient = result.current.gradientStyle.background as string;
    expect(gradient).toContain('linear-gradient');
  });

  it('should generate radial gradient when specified', () => {
    const { result } = renderHook(() =>
      useGradientAnimation({
        stops: mockStops,
        direction: 'radial',
      })
    );

    const gradient = result.current.gradientStyle.background as string;
    expect(gradient).toContain('radial-gradient');
  });

  it('should update gradient style as progress changes', async () => {
    const { result } = renderHook(() =>
      useGradientAnimation({
        stops: mockStops,
        duration: 100, // Short duration for testing
      })
    );

    const initialGradient = result.current.gradientStyle.background;

    // Wait for animation to progress
    await waitFor(
      () => {
        const currentGradient = result.current.gradientStyle.background;
        expect(currentGradient).not.toBe(initialGradient);
      },
      { timeout: 200 }
    );
  });

  it('should handle custom angle for linear gradients', () => {
    const { result } = renderHook(() =>
      useGradientAnimation({
        stops: mockStops,
        direction: 'linear',
        angle: 45,
      })
    );

    expect(result.current.gradientStyle.background).toBeDefined();
  });

  it('should include all gradient stops', () => {
    const multiStops: GradientStop[] = [
      { color: '#10b981', position: 0 },
      { color: '#84cc16', position: 50 },
      { color: '#059669', position: 100 },
    ];

    const { result } = renderHook(() =>
      useGradientAnimation({
        stops: multiStops,
      })
    );

    const gradient = result.current.gradientStyle.background as string;
    expect(gradient).toContain('#10b981');
    expect(gradient).toContain('#84cc16');
    expect(gradient).toContain('#059669');
  });
});
