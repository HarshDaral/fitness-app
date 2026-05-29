/**
 * Performance Monitor
 * 
 * Tracks animation performance metrics including FPS, frame time, dropped frames,
 * and active animation count. Uses requestAnimationFrame for accurate measurements.
 * 
 * Requirements: 13.1, 13.7
 */

import { PerformanceMetrics } from '../types';

export class PerformanceMonitor {
  private metrics: PerformanceMetrics = {
    fps: 60,
    frameTime: 0,
    droppedFrames: 0,
    animationCount: 0,
    memoryUsage: undefined
  };

  private rafId: number | null = null;
  private lastFrameTime: number = 0;
  private frameCount: number = 0;
  private readonly fpsUpdateInterval: number = 1000; // Update FPS every second
  private lastFpsUpdate: number = 0;
  private frameTimes: number[] = [];
  private readonly frameDropCallbacks: Array<(metrics: PerformanceMetrics) => void> = [];
  private readonly targetFrameTime = 16.67; // 60fps = 16.67ms per frame
  private isRunning: boolean = false;

  /**
   * Start monitoring performance
   */
  start(): void {
    if (this.isRunning) {
      return;
    }

    this.isRunning = true;
    this.lastFrameTime = performance.now();
    this.lastFpsUpdate = performance.now();
    this.frameCount = 0;
    this.frameTimes = [];
    
    this.tick();
  }

  /**
   * Stop monitoring performance
   */
  stop(): void {
    if (!this.isRunning) {
      return;
    }

    this.isRunning = false;
    
    if (this.rafId !== null) {
      cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
  }

  /**
   * Get current performance metrics
   */
  getMetrics(): PerformanceMetrics {
    return { ...this.metrics };
  }

  /**
   * Register a callback to be called when frames are dropped
   */
  onFrameDrop(callback: (metrics: PerformanceMetrics) => void): void {
    this.frameDropCallbacks.push(callback);
  }

  /**
   * Remove a frame drop callback
   */
  offFrameDrop(callback: (metrics: PerformanceMetrics) => void): void {
    const index = this.frameDropCallbacks.indexOf(callback);
    if (index > -1) {
      this.frameDropCallbacks.splice(index, 1);
    }
  }

  /**
   * Increment the active animation count
   */
  incrementAnimationCount(): void {
    this.metrics.animationCount++;
  }

  /**
   * Decrement the active animation count
   */
  decrementAnimationCount(): void {
    this.metrics.animationCount = Math.max(0, this.metrics.animationCount - 1);
  }

  /**
   * Set the active animation count directly
   */
  setAnimationCount(count: number): void {
    this.metrics.animationCount = Math.max(0, count);
  }

  /**
   * Main animation loop for tracking performance
   */
  private readonly tick = (): void => {
    if (!this.isRunning) {
      return;
    }

    const currentTime = performance.now();
    const frameTime = currentTime - this.lastFrameTime;
    
    // Track frame time
    this.metrics.frameTime = frameTime;
    this.frameTimes.push(frameTime);
    
    // Keep only last 60 frame times for rolling average
    if (this.frameTimes.length > 60) {
      this.frameTimes.shift();
    }

    // Check for dropped frames (frames that exceed the 16.67ms budget)
    if (frameTime > this.targetFrameTime) {
      this.metrics.droppedFrames++;
      
      // Notify callbacks about frame drop
      this.notifyFrameDrop();
    }

    // Update FPS calculation every second
    this.frameCount++;
    const timeSinceLastFpsUpdate = currentTime - this.lastFpsUpdate;
    
    if (timeSinceLastFpsUpdate >= this.fpsUpdateInterval) {
      // Calculate FPS based on frame count over the interval
      this.metrics.fps = Math.round((this.frameCount * 1000) / timeSinceLastFpsUpdate);
      
      // Reset for next interval
      this.frameCount = 0;
      this.lastFpsUpdate = currentTime;
    }

    // Update memory usage if available
    if (performance.memory) {
      this.metrics.memoryUsage = Math.round(
        (performance.memory as any).usedJSHeapSize / (1024 * 1024)
      );
    }

    this.lastFrameTime = currentTime;
    this.rafId = requestAnimationFrame(this.tick);
  };

  /**
   * Notify all registered callbacks about a frame drop
   */
  private notifyFrameDrop(): void {
    const metrics = this.getMetrics();
    this.frameDropCallbacks.forEach(callback => {
      try {
        callback(metrics);
      } catch (error) {
        console.error('Error in frame drop callback:', error);
      }
    });
  }

  /**
   * Get average frame time over the last 60 frames
   */
  getAverageFrameTime(): number {
    if (this.frameTimes.length === 0) {
      return 0;
    }
    
    const sum = this.frameTimes.reduce((acc, time) => acc + time, 0);
    return sum / this.frameTimes.length;
  }

  /**
   * Reset all metrics to initial values
   */
  reset(): void {
    this.metrics = {
      fps: 60,
      frameTime: 0,
      droppedFrames: 0,
      animationCount: this.metrics.animationCount, // Keep animation count
      memoryUsage: undefined
    };
    this.frameCount = 0;
    this.frameTimes = [];
    this.lastFpsUpdate = performance.now();
  }

  /**
   * Check if performance is acceptable (FPS above threshold)
   */
  isPerformanceAcceptable(minFps: number = 30): boolean {
    return this.metrics.fps >= minFps;
  }
}

// Export a singleton instance for global use
export const globalPerformanceMonitor = new PerformanceMonitor();
