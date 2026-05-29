/**
 * Compliance Tracker
 * Tracks workout completion vs program schedule
 * Task 13.3: Add compliance tracking on workout save
 */

import type { Program } from '@/types/program';
import type { Exercise } from '@/types/workout';

export interface ComplianceMetrics {
  weeklyCompliance: number; // 0-100%
  overallCompliance: number; // 0-100%
  missedWorkouts: number;
  completedWorkouts: number;
  expectedWorkouts: number;
  streak: number; // consecutive weeks with 100% compliance
  lastWorkoutDate: Date | null;
  complianceHistory: WeeklyCompliance[];
}

export interface WeeklyCompliance {
  week: number;
  completed: number;
  expected: number;
  percentage: number;
  workouts: WorkoutCompliance[];
}

export interface WorkoutCompliance {
  day: number;
  dayName: string;
  scheduled: boolean;
  completed: boolean;
  completedDate?: Date;
  matchPercentage?: number; // How well it matched the template
}

export class ComplianceTracker {
  private static readonly STORAGE_KEY = 'programCompliance';

  /**
   * Track workout completion
   */
  static trackWorkoutCompletion(
    programId: string,
    week: number,
    day: number,
    exercises: Exercise[],
    templateExercises: Exercise[]
  ): ComplianceMetrics {
    const compliance = this.getCompliance(programId);
    
    // Find or create week entry
    let weekCompliance = compliance.complianceHistory.find(w => w.week === week);
    if (!weekCompliance) {
      weekCompliance = {
        week,
        completed: 0,
        expected: 0,
        percentage: 0,
        workouts: [],
      };
      compliance.complianceHistory.push(weekCompliance);
    }

    // Calculate match percentage
    const matchPercentage = this.calculateMatchPercentage(exercises, templateExercises);

    // Find or create workout entry
    let workoutCompliance = weekCompliance.workouts.find(w => w.day === day);
    if (!workoutCompliance) {
      workoutCompliance = {
        day,
        dayName: `Day ${day}`,
        scheduled: true,
        completed: false,
      };
      weekCompliance.workouts.push(workoutCompliance);
      weekCompliance.expected++;
    }

    // Mark as completed
    if (!workoutCompliance.completed) {
      workoutCompliance.completed = true;
      workoutCompliance.completedDate = new Date();
      workoutCompliance.matchPercentage = matchPercentage;
      weekCompliance.completed++;
      compliance.completedWorkouts++;
    }

    // Update week percentage
    weekCompliance.percentage = (weekCompliance.completed / weekCompliance.expected) * 100;

    // Update overall metrics
    compliance.lastWorkoutDate = new Date();
    compliance.overallCompliance = this.calculateOverallCompliance(compliance.complianceHistory);
    compliance.weeklyCompliance = weekCompliance.percentage;
    compliance.streak = this.calculateStreak(compliance.complianceHistory);

    // Save to storage
    this.saveCompliance(programId, compliance);

    return compliance;
  }

  /**
   * Initialize compliance tracking for a program
   */
  static initializeCompliance(program: Program): ComplianceMetrics {
    const compliance: ComplianceMetrics = {
      weeklyCompliance: 0,
      overallCompliance: 0,
      missedWorkouts: 0,
      completedWorkouts: 0,
      expectedWorkouts: program.durationWeeks * program.daysPerWeek,
      streak: 0,
      lastWorkoutDate: null,
      complianceHistory: [],
    };

    this.saveCompliance(program.id, compliance);
    return compliance;
  }

  /**
   * Get compliance metrics for a program
   */
  static getCompliance(programId: string): ComplianceMetrics {
    const stored = localStorage.getItem(`${this.STORAGE_KEY}_${programId}`);
    
    if (!stored) {
      return {
        weeklyCompliance: 0,
        overallCompliance: 0,
        missedWorkouts: 0,
        completedWorkouts: 0,
        expectedWorkouts: 0,
        streak: 0,
        lastWorkoutDate: null,
        complianceHistory: [],
      };
    }

    try {
      const compliance = JSON.parse(stored);
      // Convert date strings back to Date objects
      if (compliance.lastWorkoutDate) {
        compliance.lastWorkoutDate = new Date(compliance.lastWorkoutDate);
      }
      compliance.complianceHistory.forEach((week: WeeklyCompliance) => {
        week.workouts.forEach((workout: WorkoutCompliance) => {
          if (workout.completedDate) {
            workout.completedDate = new Date(workout.completedDate);
          }
        });
      });
      return compliance;
    } catch (error) {
      console.error('Failed to parse compliance data:', error);
      return {
        weeklyCompliance: 0,
        overallCompliance: 0,
        missedWorkouts: 0,
        completedWorkouts: 0,
        expectedWorkouts: 0,
        streak: 0,
        lastWorkoutDate: null,
        complianceHistory: [],
      };
    }
  }

  /**
   * Save compliance metrics
   */
  private static saveCompliance(programId: string, compliance: ComplianceMetrics): void {
    localStorage.setItem(`${this.STORAGE_KEY}_${programId}`, JSON.stringify(compliance));
  }

  /**
   * Calculate match percentage between completed and template exercises
   */
  private static calculateMatchPercentage(
    completed: Exercise[],
    template: Exercise[]
  ): number {
    if (template.length === 0) return 100;

    const templateNames = new Set(template.map(e => e.name.toLowerCase()));
    const completedNames = new Set(completed.map(e => e.name.toLowerCase()));

    let matches = 0;
    templateNames.forEach(name => {
      if (completedNames.has(name)) matches++;
    });

    return (matches / template.length) * 100;
  }

  /**
   * Calculate overall compliance percentage
   */
  private static calculateOverallCompliance(history: WeeklyCompliance[]): number {
    if (history.length === 0) return 0;

    const totalCompleted = history.reduce((sum, week) => sum + week.completed, 0);
    const totalExpected = history.reduce((sum, week) => sum + week.expected, 0);

    return totalExpected > 0 ? (totalCompleted / totalExpected) * 100 : 0;
  }

  /**
   * Calculate compliance streak (consecutive weeks with 100% compliance)
   */
  private static calculateStreak(history: WeeklyCompliance[]): number {
    if (history.length === 0) return 0;

    // Sort by week descending
    const sorted = [...history].sort((a, b) => b.week - a.week);

    let streak = 0;
    for (const week of sorted) {
      if (week.percentage === 100) {
        streak++;
      } else {
        break;
      }
    }

    return streak;
  }

  /**
   * Check if user is on track with the program
   */
  static isOnTrack(
    programId: string,
    currentWeek: number,
    daysPerWeek: number
  ): {
    onTrack: boolean;
    message: string;
    recommendation?: string;
  } {
    const compliance = this.getCompliance(programId);
    
    // Calculate expected workouts up to current week
    const expectedWorkouts = currentWeek * daysPerWeek;
    const completedWorkouts = compliance.completedWorkouts;
    const complianceRate = expectedWorkouts > 0 ? (completedWorkouts / expectedWorkouts) * 100 : 0;

    if (complianceRate >= 90) {
      return {
        onTrack: true,
        message: 'Excellent! You\'re staying consistent with your program.',
      };
    }

    if (complianceRate >= 75) {
      return {
        onTrack: true,
        message: 'Good progress! Keep up the consistency.',
        recommendation: 'Try to hit all scheduled workouts this week.',
      };
    }

    if (complianceRate >= 60) {
      return {
        onTrack: false,
        message: 'You\'re falling behind on your program.',
        recommendation: 'Consider adjusting your schedule or reducing workout frequency.',
      };
    }

    return {
      onTrack: false,
      message: 'Significant missed workouts detected.',
      recommendation: 'Let\'s reassess your program and find a more sustainable schedule.',
    };
  }

  /**
   * Get missed workouts for current week
   */
  static getMissedWorkouts(
    programId: string,
    currentWeek: number
  ): WorkoutCompliance[] {
    const compliance = this.getCompliance(programId);
    const weekCompliance = compliance.complianceHistory.find(w => w.week === currentWeek);

    if (!weekCompliance) return [];

    return weekCompliance.workouts.filter(w => w.scheduled && !w.completed);
  }

  /**
   * Get compliance summary for display
   */
  static getComplianceSummary(programId: string): {
    overall: number;
    thisWeek: number;
    streak: number;
    missedThisWeek: number;
    status: 'excellent' | 'good' | 'fair' | 'poor';
  } {
    const compliance = this.getCompliance(programId);
    
    let status: 'excellent' | 'good' | 'fair' | 'poor';
    if (compliance.overallCompliance >= 90) status = 'excellent';
    else if (compliance.overallCompliance >= 75) status = 'good';
    else if (compliance.overallCompliance >= 60) status = 'fair';
    else status = 'poor';

    const currentWeek = compliance.complianceHistory[compliance.complianceHistory.length - 1];
    const missedThisWeek = currentWeek 
      ? currentWeek.expected - currentWeek.completed 
      : 0;

    return {
      overall: compliance.overallCompliance,
      thisWeek: compliance.weeklyCompliance,
      streak: compliance.streak,
      missedThisWeek,
      status,
    };
  }

  /**
   * Reset compliance tracking
   */
  static resetCompliance(programId: string): void {
    localStorage.removeItem(`${this.STORAGE_KEY}_${programId}`);
  }
}

// Export singleton instance
export const complianceTracker = ComplianceTracker;
