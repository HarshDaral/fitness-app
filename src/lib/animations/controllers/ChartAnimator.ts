/**
 * ChartAnimator Class
 * 
 * Provides animation methods for different chart types using GSAP.
 * Handles line charts, donut charts, bar charts, and data point highlighting
 * with configurable durations and neon green accent colors.
 * 
 * Requirements: 8.1, 8.2, 8.3, 8.4, 8.5, 8.6
 */

import { gsap } from 'gsap';
import type { ChartData, DonutSegment, BarData } from '../types';
import { themeConfig } from '../config/theme';
import { timingConfig } from '../config/timing';

/**
 * ChartAnimator class for animating various chart types
 * 
 * Provides methods to animate:
 * - Line charts with left-to-right reveal (1500ms)
 * - Donut charts with staggered segment animation
 * - Bar charts with height animation (800ms)
 * - Data point highlighting with neon green accent
 * 
 * @example
 * ```typescript
 * const animator = new ChartAnimator();
 * 
 * // Animate line chart
 * animator.animateLineChart('.line-chart path', chartData);
 * 
 * // Animate donut chart segments
 * animator.animateDonutChart('.donut-segment', segments);
 * 
 * // Highlight data point on hover
 * animator.highlightDataPoint('.data-point', true);
 * ```
 */
export class ChartAnimator {
  private readonly accentColor = themeConfig.colors.accent.primary;
  private readonly glowColor = themeConfig.colors.accent.glow;

  /**
   * Animate line chart with left-to-right reveal
   * 
   * @param selector - CSS selector for line chart path elements
   * @param data - Chart data for animation timing
   * @param duration - Animation duration in milliseconds (default: 1500ms)
   * 
   * @example
   * ```typescript
   * animator.animateLineChart('.chart-line', {
   *   points: [{ x: 0, y: 10 }, { x: 1, y: 20 }],
   *   color: '#10b981'
   * });
   * ```
   */
  public animateLineChart(
    selector: string, 
    data: ChartData, 
    duration: number = 1500
  ): gsap.core.Timeline {
    const timeline = gsap.timeline();
    
    // Set initial state - line is hidden by stroke-dasharray
    timeline.set(selector, {
      strokeDasharray: function(this: SVGPathElement) {
        const length = this.getTotalLength();
        return `${length} ${length}`;
      },
      strokeDashoffset: function(this: SVGPathElement) {
        return this.getTotalLength();
      },
      stroke: data.color || this.accentColor,
    });

    // Animate line reveal from left to right
    timeline.to(selector, {
      strokeDashoffset: 0,
      duration: duration / 1000,
      ease: 'power2.out',
    });

    // Animate data points after line is drawn
    timeline.fromTo(`${selector}-points circle`, {
      scale: 0,
      opacity: 0,
    }, {
      scale: 1,
      opacity: 1,
      duration: 0.3,
      stagger: 0.1,
      ease: 'back.out(1.7)',
    }, '-=0.5');

    return timeline;
  }

  /**
   * Animate donut chart with staggered segments
   * 
   * @param selector - CSS selector for donut chart segments
   * @param segments - Array of donut segments with values and colors
   * @param duration - Base duration for each segment (default: 800ms)
   * 
   * @example
   * ```typescript
   * animator.animateDonutChart('.donut-segment', [
   *   { value: 30, color: '#10b981', label: 'Cardio' },
   *   { value: 45, color: '#84cc16', label: 'Strength' },
   *   { value: 25, color: '#059669', label: 'Flexibility' }
   * ]);
   * ```
   */
  public animateDonutChart(
    selector: string, 
    segments: DonutSegment[], 
    duration: number = 800
  ): gsap.core.Timeline {
    const timeline = gsap.timeline();

    // Set initial state - segments are not visible
    timeline.set(selector, {
      strokeDasharray: function(this: SVGPathElement, index: number) {
        const circumference = 2 * Math.PI * 45; // Assuming radius of 45
        const segmentLength = (segments[index].value / 100) * circumference;
        return `${segmentLength} ${circumference}`;
      },
      strokeDashoffset: function(this: SVGPathElement, index: number) {
        const circumference = 2 * Math.PI * 45;
        return (segments[index].value / 100) * circumference;
      },
      stroke: function(this: SVGPathElement, index: number) {
        return segments[index].color;
      },
    });

    // Animate each segment with stagger
    timeline.to(selector, {
      strokeDashoffset: 0,
      duration: duration / 1000,
      stagger: 0.2,
      ease: 'power2.out',
    });

    // Add subtle scale animation for emphasis
    timeline.fromTo(selector, {
      transformOrigin: 'center',
      scale: 0.95,
    }, {
      scale: 1,
      duration: 0.3,
      stagger: 0.1,
      ease: 'back.out(1.7)',
    }, '-=0.5');

    return timeline;
  }

  /**
   * Animate bar chart with height animation
   * 
   * @param selector - CSS selector for bar chart elements
   * @param data - Array of bar data with values and colors
   * @param duration - Animation duration in milliseconds (default: 800ms)
   * 
   * @example
   * ```typescript
   * animator.animateBarChart('.chart-bar', [
   *   { value: 75, label: 'Week 1', color: '#10b981' },
   *   { value: 85, label: 'Week 2', color: '#84cc16' },
   *   { value: 92, label: 'Week 3', color: '#059669' }
   * ]);
   * ```
   */
  public animateBarChart(
    selector: string, 
    data: BarData[], 
    duration: number = 800
  ): gsap.core.Timeline {
    const timeline = gsap.timeline();

    // Set initial state - bars have no height
    timeline.set(selector, {
      scaleY: 0,
      transformOrigin: 'bottom',
      backgroundColor: function(this: HTMLElement, index: number) {
        return data[index]?.color || this.accentColor;
      },
    });

    // Animate bars growing from bottom to top
    timeline.to(selector, {
      scaleY: 1,
      duration: duration / 1000,
      stagger: 0.1,
      ease: 'power2.out',
    });

    // Add subtle bounce effect
    timeline.to(selector, {
      scaleY: 1.05,
      duration: 0.1,
      stagger: 0.05,
      ease: 'power2.out',
    }, '-=0.2');

    timeline.to(selector, {
      scaleY: 1,
      duration: 0.1,
      stagger: 0.05,
      ease: 'power2.out',
    });

    return timeline;
  }

  /**
   * Highlight data point with neon green accent and glow effect
   * 
   * @param selector - CSS selector for data point element
   * @param highlight - Whether to highlight (true) or remove highlight (false)
   * @param duration - Animation duration in milliseconds (default: 200ms)
   * 
   * @example
   * ```typescript
   * // Highlight on hover
   * element.addEventListener('mouseenter', () => {
   *   animator.highlightDataPoint('.data-point-1', true);
   * });
   * 
   * // Remove highlight on leave
   * element.addEventListener('mouseleave', () => {
   *   animator.highlightDataPoint('.data-point-1', false);
   * });
   * ```
   */
  public highlightDataPoint(
    selector: string, 
    highlight: boolean, 
    duration: number = timingConfig.durations.quick
  ): gsap.core.Tween {
    if (highlight) {
      return gsap.to(selector, {
        scale: 1.2,
        backgroundColor: this.accentColor,
        boxShadow: `0 0 20px ${this.glowColor}`,
        duration: duration / 1000,
        ease: 'power2.out',
      });
    } else {
      return gsap.to(selector, {
        scale: 1,
        backgroundColor: '',
        boxShadow: 'none',
        duration: duration / 1000,
        ease: 'power2.out',
      });
    }
  }

  /**
   * Animate chart container entrance
   * 
   * @param selector - CSS selector for chart container
   * @param duration - Animation duration in milliseconds (default: 600ms)
   */
  public animateChartEntrance(
    selector: string, 
    duration: number = timingConfig.durations.slow
  ): gsap.core.Timeline {
    const timeline = gsap.timeline();

    // Set initial state
    timeline.set(selector, {
      opacity: 0,
      y: 30,
      scale: 0.95,
    });

    // Animate entrance
    timeline.to(selector, {
      opacity: 1,
      y: 0,
      scale: 1,
      duration: duration / 1000,
      ease: 'power2.out',
    });

    return timeline;
  }

  /**
   * Create loading animation for charts
   * 
   * @param selector - CSS selector for loading element
   */
  public animateChartLoading(selector: string): gsap.core.Timeline {
    const timeline = gsap.timeline({ repeat: -1 });

    timeline.to(selector, {
      opacity: 0.3,
      duration: 0.8,
      ease: 'power2.inOut',
    });

    timeline.to(selector, {
      opacity: 1,
      duration: 0.8,
      ease: 'power2.inOut',
    });

    return timeline;
  }

  /**
   * Stop all animations for a given selector
   * 
   * @param selector - CSS selector to stop animations for
   */
  public stopAnimations(selector: string): void {
    gsap.killTweensOf(selector);
  }

  /**
   * Reset chart to initial state
   * 
   * @param selector - CSS selector for chart elements
   */
  public resetChart(selector: string): void {
    gsap.set(selector, {
      clearProps: 'all',
    });
  }
}