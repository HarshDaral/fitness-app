/**
 * Weekly Score Calculator
 * Calculates weekly performance scores
 * Task 13.7: Add weekly score update
 */

import type { Exercise } from '@/types/workout';
import type { ComplianceMetrics } from './complianceTracker';

export interface WeeklyScore {
  week: number;
  score: number; // 0-100
  grade: 'A+' | 'A' | 'B' | 'C' | 'D' | 'F';
  breakdown: {
    compliance: number; // 0-40 points
    volume: number; // 0-25 points
    intensity: number; // 0-20 points
    consistency: number; // 0-15 points
  };
  highlights: string[];
  improvements: string[];
  timestamp: Date;
}

export class WeeklyScoreCalculator {
  private static readonly STORAGE_KEY = 'weeklyScores';

  /**
   * Calculate weekly score
   */
  static calculateWeeklyScore(
    programId: string,
    week: number,
    workouts: {
      date: Date;
      exercises: Exercise[];
      duration: number; // minutes
    }[],
    compliance: ComplianceMetrics,
    expectedWorkouts: number
  ): WeeklyScore {
    // Calculate compliance score (0-40 points)
    const complianceScore = this.calculateComplianceScore(
      workouts.length,
      expectedWorkouts
    );

    // Calculate volume score (0-25 points)
    const volumeScore = this.calculateVolumeScore(workouts);

    // Calculate intensity score (0-20 points)
    const intensityScore = this.calculateIntensityScore(workouts);

    // Calculate consistency score (0-15 points)
    const consistencyScore = this.calculateConsistencyScore(workouts);

    // Total score
    const totalScore = complianceScore + volumeScore + intensityScore + consistencyScore;

    // Determine grade
    const grade = this.determineGrade(totalScore);

    // Generate highlights and improvements
    const highlights = this.generateHighlights(
      complianceScore,
      volumeScore,
      intensityScore,
      consistencyScore,
      workouts.length,
      expectedWorkouts
    );

    const improvements = this.generateImprovements(
      complianceScore,
      volumeScore,
      intensityScore,
      consistencyScore,
      workouts.length,
      expectedWorkouts
    );

    const weeklyScore: WeeklyScore = {
      week,
      score: Math.round(totalScore),
      grade,
      breakdown: {
        compliance: Math.round(complianceScore),
        volume: Math.round(volumeScore),
        intensity: Math.round(intensityScore),
        consistency: Math.round(consistencyScore),
      },
      highlights,
      improvements,
      timestamp: new Date(),
    };

    // Save score
    this.saveWeeklyScore(programId, weeklyScore);

    return weeklyScore;
  }

  /**
   * Calculate compliance score (0-40 points)
   */
  private static calculateComplianceScore(
    completedWorkouts: number,
    expectedWorkouts: number
  ): number {
    if (expectedWorkouts === 0) return 0;
    
    const complianceRate = completedWorkouts / expectedWorkouts;
    return Math.min(40, complianceRate * 40);
  }

  /**
   * Calculate volume score (0-25 points)
   */
  private static calculateVolumeScore(
    workouts: { exercises: Exercise[] }[]
  ): number {
    if (workouts.length === 0) return 0;

    // Calculate total volume (sets * reps * weight)
    let totalVolume = 0;
    let totalSets = 0;

    workouts.forEach(workout => {
      workout.exercises.forEach(exercise => {
        const volume = exercise.sets * exercise.reps * (exercise.weight || 0);
        totalVolume += volume;
        totalSets += exercise.sets;
      });
    });

    // Score based on total sets (aim for 12-20 sets per workout)
    const avgSetsPerWorkout = totalSets / workouts.length;
    
    if (avgSetsPerWorkout >= 12 && avgSetsPerWorkout <= 20) {
      return 25; // Optimal range
    } else if (avgSetsPerWorkout >= 8 && avgSetsPerWorkout < 12) {
      return 20; // Slightly low
    } else if (avgSetsPerWorkout > 20 && avgSetsPerWorkout <= 25) {
      return 20; // Slightly high
    } else if (avgSetsPerWorkout < 8) {
      return 10; // Too low
    } else {
      return 10; // Too high (overtraining risk)
    }
  }

  /**
   * Calculate intensity score (0-20 points)
   */
  private static calculateIntensityScore(
    workouts: { exercises: Exercise[] }[]
  ): number {
    if (workouts.length === 0) return 0;

    let totalExercises = 0;
    let exercisesWithWeight = 0;
    let progressiveOverload = 0;

    workouts.forEach((workout, index) => {
      workout.exercises.forEach(exercise => {
        totalExercises++;
        
        if (exercise.weight && exercise.weight > 0) {
          exercisesWithWeight++;
          
          // Check for progressive overload (compare to previous week if available)
          if (index > 0 && workouts[index - 1]) {
            const prevExercise = workouts[index - 1].exercises.find(
              e => e.name === exercise.name
            );
            if (prevExercise && prevExercise.weight && exercise.weight > prevExercise.weight) {
              progressiveOverload++;
            }
          }
        }
      });
    });

    // Score based on weight tracking and progressive overload
    const weightTrackingRate = totalExercises > 0 ? exercisesWithWeight / totalExercises : 0;
    const overloadRate = exercisesWithWeight > 0 ? progressiveOverload / exercisesWithWeight : 0;

    const weightScore = weightTrackingRate * 12; // 0-12 points
    const overloadScore = overloadRate * 8; // 0-8 points

    return weightScore + overloadScore;
  }

  /**
   * Calculate consistency score (0-15 points)
   */
  private static calculateConsistencyScore(
    workouts: { date: Date; duration: number }[]
  ): number {
    if (workouts.length < 2) return workouts.length > 0 ? 10 : 0;

    // Sort workouts by date
    const sorted = [...workouts].sort((a, b) => a.date.getTime() - b.date.getTime());

    // Calculate gaps between workouts
    const gaps: number[] = [];
    for (let i = 1; i < sorted.length; i++) {
      const gap = (sorted[i].date.getTime() - sorted[i - 1].date.getTime()) / (1000 * 60 * 60 * 24);
      gaps.push(gap);
    }

    // Ideal gap is 1-2 days
    const idealGaps = gaps.filter(gap => gap >= 1 && gap <= 2).length;
    const gapScore = (idealGaps / gaps.length) * 10;

    // Check workout duration consistency
    const avgDuration = workouts.reduce((sum, w) => sum + w.duration, 0) / workouts.length;
    const durationVariance = workouts.reduce(
      (sum, w) => sum + Math.abs(w.duration - avgDuration),
      0
    ) / workouts.length;

    // Lower variance is better (more consistent)
    const durationScore = Math.max(0, 5 - (durationVariance / 10));

    return gapScore + durationScore;
  }

  /**
   * Determine grade from score
   */
  private static determineGrade(score: number): 'A+' | 'A' | 'B' | 'C' | 'D' | 'F' {
    if (score >= 95) return 'A+';
    if (score >= 90) return 'A';
    if (score >= 80) return 'B';
    if (score >= 70) return 'C';
    if (score >= 60) return 'D';
    return 'F';
  }

  /**
   * Generate highlights
   */
  private static generateHighlights(
    compliance: number,
    volume: number,
    intensity: number,
    consistency: number,
    completed: number,
    expected: number
  ): string[] {
    const highlights: string[] = [];

    if (compliance >= 35) {
      highlights.push(`Perfect attendance! Completed ${completed}/${expected} workouts`);
    } else if (compliance >= 30) {
      highlights.push(`Great consistency with ${completed}/${expected} workouts completed`);
    }

    if (volume >= 22) {
      highlights.push('Optimal training volume maintained');
    }

    if (intensity >= 16) {
      highlights.push('Excellent progressive overload and weight tracking');
    }

    if (consistency >= 12) {
      highlights.push('Consistent workout spacing and duration');
    }

    if (highlights.length === 0) {
      highlights.push('Keep pushing forward!');
    }

    return highlights;
  }

  /**
   * Generate improvements
   */
  private static generateImprovements(
    compliance: number,
    volume: number,
    intensity: number,
    consistency: number,
    completed: number,
    expected: number
  ): string[] {
    const improvements: string[] = [];

    if (compliance < 30) {
      improvements.push(`Try to complete all ${expected} scheduled workouts`);
    }

    if (volume < 15) {
      improvements.push('Consider increasing training volume (sets per workout)');
    }

    if (intensity < 12) {
      improvements.push('Track weights and aim for progressive overload');
    }

    if (consistency < 10) {
      improvements.push('Maintain more consistent workout spacing');
    }

    return improvements;
  }

  /**
   * Save weekly score
   */
  private static saveWeeklyScore(programId: string, score: WeeklyScore): void {
    const scores = this.getWeeklyScores(programId);
    
    // Remove existing score for this week if any
    const filtered = scores.filter(s => s.week !== score.week);
    filtered.push(score);
    
    // Sort by week
    filtered.sort((a, b) => a.week - b.week);
    
    localStorage.setItem(`${this.STORAGE_KEY}_${programId}`, JSON.stringify(filtered));
  }

  /**
   * Get all weekly scores for a program
   */
  static getWeeklyScores(programId: string): WeeklyScore[] {
    const stored = localStorage.getItem(`${this.STORAGE_KEY}_${programId}`);
    
    if (!stored) return [];

    try {
      const scores = JSON.parse(stored);
      // Convert date strings back to Date objects
      return scores.map((score: WeeklyScore) => ({
        ...score,
        timestamp: new Date(score.timestamp),
      }));
    } catch (error) {
      console.error('Failed to parse weekly scores:', error);
      return [];
    }
  }

  /**
   * Get score for specific week
   */
  static getWeekScore(programId: string, week: number): WeeklyScore | null {
    const scores = this.getWeeklyScores(programId);
    return scores.find(s => s.week === week) || null;
  }

  /**
   * Get average score across all weeks
   */
  static getAverageScore(programId: string): number {
    const scores = this.getWeeklyScores(programId);
    
    if (scores.length === 0) return 0;

    const total = scores.reduce((sum, score) => sum + score.score, 0);
    return total / scores.length;
  }

  /**
   * Get score trend (improving, stable, declining)
   */
  static getScoreTrend(programId: string): 'improving' | 'stable' | 'declining' {
    const scores = this.getWeeklyScores(programId);
    
    if (scores.length < 2) return 'stable';

    // Compare last 2 weeks
    const recent = scores.slice(-2);
    const diff = recent[1].score - recent[0].score;

    if (diff > 5) return 'improving';
    if (diff < -5) return 'declining';
    return 'stable';
  }
}

// Export singleton instance
export const weeklyScoreCalculator = WeeklyScoreCalculator;
