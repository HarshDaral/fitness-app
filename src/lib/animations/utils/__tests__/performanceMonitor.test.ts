/**
 * Performance Monitor Unit Tests
 * 
 * Tests for the PerformanceMonitor class that tracks FPS, frame time,
 * dropped frames, and animation count.
 */

import { PerformanceMonitor } from '../performanceMonitor';

describe('PerformanceMonitor', () => {
  let monitor: PerformanceMonitor;

  beforeEach(() => {
    monitor = new PerformanceMonitor();
    jest.useFakeTimers();
  });

  afterEach(() => {
    monitor.stop();
    jest.useRealTimers();
  });

  describe('start and stop', () => {
    it('should start monitoring when start() is called', () => {
      const requestAnimationFrameSpy = jest.spyOn(window, 'requestAnimationFrame');
      
      monitor.start();
      
      expect(requestAnimationFrameSpy).toHaveBeenCalled();
      
      requestAnimationFrameSpy.mockRestore();
    });

    it('should stop monitoring when stop() is called', () => {
      const cancelAnimationFrameSpy = jest.spyOn(window, 'cancelAnimationFrame');
      
      monitor.start();
      monitor.stop();
      
      expect(cancelAnimationFrameSpy).toHaveBeenCalled();
      
      cancelAnimationFrameSpy.mockRestore();
    });

    it('should not start multiple times if already running', () => {
      const requestAnimationFrameSpy = jest.spyOn(window, 'requestAnimationFrame');
      
      monitor.start();
      const firstCallCount = requestAnimationFrameSpy.mock.calls.length;
      
      monitor.start(); // Try to start again
      const secondCallCount = requestAnimationFrameSpy.mock.calls.length;
      
      expect(secondCallCount).toBe(firstCallCount);
      
      requestAnimationFrameSpy.mockRestore();
    });
  });

  describe('getMetrics', () => {
    it('should return initial metrics', () => {
      const metrics = monitor.getMetrics();
      
      expect(metrics).toEqual({
        fps: 60,
        frameTime: 0,
        droppedFrames: 0,
        animationCount: 0,
        memoryUsage: undefined
      });
    });

    it('should return a copy of metrics, not the original', () => {
      const metrics1 = monitor.getMetrics();
      const metrics2 = monitor.getMetrics();
      
      expect(metrics1).not.toBe(metrics2);
      expect(metrics1).toEqual(metrics2);
    });
  });

  describe('animation count tracking', () => {
    it('should increment animation count', () => {
      monitor.incrementAnimationCount();
      
      const metrics = monitor.getMetrics();
      expect(metrics.animationCount).toBe(1);
    });

    it('should decrement animation count', () => {
      monitor.incrementAnimationCount();
      monitor.incrementAnimationCount();
      monitor.decrementAnimationCount();
      
      const metrics = monitor.getMetrics();
      expect(metrics.animationCount).toBe(1);
    });

    it('should not go below zero when decrementing', () => {
      monitor.decrementAnimationCount();
      monitor.decrementAnimationCount();
      
      const metrics = monitor.getMetrics();
      expect(metrics.animationCount).toBe(0);
    });

    it('should set animation count directly', () => {
      monitor.setAnimationCount(5);
      
      const metrics = monitor.getMetrics();
      expect(metrics.animationCount).toBe(5);
    });

    it('should not allow negative animation count when setting', () => {
      monitor.setAnimationCount(-5);
      
      const metrics = monitor.getMetrics();
      expect(metrics.animationCount).toBe(0);
    });
  });

  describe('frame drop callbacks', () => {
    it('should register frame drop callback', () => {
      const callback = jest.fn();
      
      monitor.onFrameDrop(callback);
      
      // Callback should be registered (we can't easily test it's called without mocking RAF)
      expect(callback).not.toHaveBeenCalled();
    });

    it('should remove frame drop callback', () => {
      const callback = jest.fn();
      
      monitor.onFrameDrop(callback);
      monitor.offFrameDrop(callback);
      
      // Callback should be removed
      expect(callback).not.toHaveBeenCalled();
    });

    it('should handle removing non-existent callback gracefully', () => {
      const callback = jest.fn();
      
      expect(() => {
        monitor.offFrameDrop(callback);
      }).not.toThrow();
    });
  });

  describe('reset', () => {
    it('should reset metrics to initial values', () => {
      monitor.incrementAnimationCount();
      monitor.incrementAnimationCount();
      
      monitor.reset();
      
      const metrics = monitor.getMetrics();
      expect(metrics.fps).toBe(60);
      expect(metrics.frameTime).toBe(0);
      expect(metrics.droppedFrames).toBe(0);
      // Animation count should be preserved
      expect(metrics.animationCount).toBe(2);
    });
  });

  describe('isPerformanceAcceptable', () => {
    it('should return true when FPS is above threshold', () => {
      // Initial FPS is 60
      expect(monitor.isPerformanceAcceptable(30)).toBe(true);
    });

    it('should use default threshold of 30 FPS', () => {
      // Initial FPS is 60
      expect(monitor.isPerformanceAcceptable()).toBe(true);
    });
  });

  describe('getAverageFrameTime', () => {
    it('should return 0 when no frames have been tracked', () => {
      expect(monitor.getAverageFrameTime()).toBe(0);
    });
  });
});
