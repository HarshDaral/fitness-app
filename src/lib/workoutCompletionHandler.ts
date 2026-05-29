/**
 * Workout Completion Handler
 * Integrates all systems when a workout is completed
 * Tasks 13.8 & 13.9: Add prediction update and adaptation check triggers
 */

import type { Exercise } from '@/types/workout';
import type { Program, UserProgramProfile } from '@/types/program';
import { ProgressPredictionService } from './progressPredictionService';
import { AdaptiveProgramEngine } from './adaptiveProgramEngine';
import { ComplianceTracker } from './complianceTracker';
import { WeeklyScoreCalculator } from './weeklyScoreCalculator';
import { workoutGamificationService } from './workoutGamificationService';

export interface WorkoutCompletionData {
  programId: string;
  week: number;
  day: number;
  exercises: Exercise[];
  duration: number; // minutes
  date: Date;
  bodyWeight?: number;
  notes?: string;
}

export interface CompletionResult {
  xpEarned: number;
  levelUp: boolean;
  newLevel?: number;
  achievements: string[];
  weeklyScore?: {
    score: number;
    grade: string;
  };
  compliance: {
    weeklyCompliance: number;
    overallCompliance: number;
    streak: number;
  };
  predictionUpdate?: {
    updated: boolean;
    newPrediction?: any;
  };
  adaptationCheck?: {
    adaptationNeeded: boolean;
    adaptation?: any;
  };
}

export class WorkoutCompletionHandler {
  /**
   * Handle complete workout completion flow
   */
  static async handleWorkoutCompletion(
    workoutData: WorkoutCompletionData,
    program: Program,
    userProfile: UserProgramProfile,
    templateExercises: Exercise[]
  ): Promise<CompletionResult> {
    const result: CompletionResult = {
      xpEarned: 0,
      levelUp: false,
      achievements: [],
      compliance: {
        weeklyCompliance: 0,
        overallCompliance: 0,
        streak: 0,
      },
    };

    try {
      // 1. Track compliance (Task 13.3)
      const compliance = ComplianceTracker.trackWorkoutCompletion(
        workoutData.programId,
        workoutData.week,
        workoutData.day,
        workoutData.exercises,
        templateExercises
      );

      result.compliance = {
        weeklyCompliance: compliance.weeklyCompliance,
        overallCompliance: compliance.overallCompliance,
        streak: compliance.streak,
      };

      // 2. Calculate XP and check achievements (Already implemented in 13.4-13.6)
      const xpResult = workoutGamificationService.awardWorkoutXP(
        workoutData.programId,
        workoutData.exercises,
        workoutData.duration,
        compliance.streak
      );

      result.xpEarned = xpResult.xpEarned;
      result.levelUp = xpResult.levelUp;
      result.newLevel = xpResult.newLevel;
      result.achievements = xpResult.achievements;

      // 3. Calculate weekly score (Task 13.7)
      if (this.isEndOfWeek(workoutData.week, workoutData.day, program.daysPerWeek)) {
        const weekWorkouts = this.getWeekWorkouts(workoutData.programId, workoutData.week);
        const weeklyScore = WeeklyScoreCalculator.calculateWeeklyScore(
          workoutData.programId,
          workoutData.week,
          weekWorkouts,
          compliance,
          program.daysPerWeek
        );

        result.weeklyScore = {
          score: weeklyScore.score,
          grade: weeklyScore.grade,
        };
      }

      // 4. Update predictions (Task 13.8)
      if (this.shouldUpdatePredictions(workoutData.week)) {
        const predictionUpdate = await this.updatePredictions(
          workoutData.programId,
          program,
          userProfile,
          workoutData.week
        );

        result.predictionUpdate = predictionUpdate;
      }

      // 5. Check for adaptations (Task 13.9)
      if (this.shouldCheckAdaptations(workoutData.week, workoutData.day, program.daysPerWeek)) {
        const adaptationCheck = await this.checkAdaptations(
          workoutData.programId,
          program,
          userProfile,
          compliance,
          workoutData.week
        );

        result.adaptationCheck = adaptationCheck;
      }

      return result;
    } catch (error) {
      console.error('Error handling workout completion:', error);
      return result;
    }
  }

  /**
   * Check if it's the end of the week
   */
  private static isEndOfWeek(week: number, day: number, daysPerWeek: number): boolean {
    return day === daysPerWeek;
  }

  /**
   * Check if predictions should be updated (every 2 weeks)
   */
  private static shouldUpdatePredictions(week: number): boolean {
    return week % 2 === 0; // Update every 2 weeks
  }

  /**
   * Check if adaptations should be checked (end of each week)
   */
  private static shouldCheckAdaptations(week: number, day: number, daysPerWeek: number): boolean {
    return this.isEndOfWeek(week, day, daysPerWeek);
  }

  /**
   * Get all workouts for a specific week
   */
  private static getWeekWorkouts(
    programId: string,
    week: number
  ): { date: Date; exercises: Exercise[]; duration: number }[] {
    // Get from localStorage or state management
    const stored = localStorage.getItem(`workouts_${programId}_week_${week}`);
    
    if (!stored) return [];

    try {
      const workouts = JSON.parse(stored);
      return workouts.map((w: any) => ({
        ...w,
        date: new Date(w.date),
      }));
    } catch (error) {
      console.error('Failed to parse week workouts:', error);
      return [];
    }
  }

  /**
   * Save workout to week history
   */
  static saveWorkoutToHistory(workoutData: WorkoutCompletionData): void {
    const key = `workouts_${workoutData.programId}_week_${workoutData.week}`;
    const stored = localStorage.getItem(key);
    
    let workouts = [];
    if (stored) {
      try {
        workouts = JSON.parse(stored);
      } catch (error) {
        console.error('Failed to parse stored workouts:', error);
      }
    }

    workouts.push({
      date: workoutData.date,
      exercises: workoutData.exercises,
      duration: workoutData.duration,
      day: workoutData.day,
    });

    localStorage.setItem(key, JSON.stringify(workouts));
  }

  /**
   * Update predictions based on actual progress (Task 13.8)
   */
  private static async updatePredictions(
    programId: string,
    program: Program,
    userProfile: UserProgramProfile,
    currentWeek: number
  ): Promise<{ updated: boolean; newPrediction?: any }> {
    try {
      // Get original prediction
      const originalPrediction = this.getStoredPrediction(programId);
      if (!originalPrediction) {
        return { updated: false };
      }

      // Get actual progress data
      const actualProgress = this.calculateActualProgress(programId, currentWeek);
      if (!actualProgress) {
        return { updated: false };
      }

      // Update prediction
      const newPrediction = ProgressPredictionService.updatePrediction(
        originalPrediction,
        actualProgress
      );

      // Save updated prediction
      this.savePrediction(programId, newPrediction);

      return {
        updated: true,
        newPrediction,
      };
    } catch (error) {
      console.error('Error updating predictions:', error);
      return { updated: false };
    }
  }

  /**
   * Check for program adaptations (Task 13.9)
   */
  private static async checkAdaptations(
    programId: string,
    program: Program,
    userProfile: UserProgramProfile,
    compliance: any,
    currentWeek: number
  ): Promise<{ adaptationNeeded: boolean; adaptation?: any }> {
    try {
      // Get workout history for analysis
      const workoutHistory = this.getWorkoutHistory(programId, currentWeek);
      
      // Check if adaptation is needed
      const adaptation = AdaptiveProgramEngine.analyzeAndAdapt(
        program,
        userProfile,
        workoutHistory,
        compliance,
        currentWeek
      );

      if (adaptation) {
        // Save adaptation for user review
        this.saveAdaptation(programId, adaptation);

        return {
          adaptationNeeded: true,
          adaptation,
        };
      }

      return { adaptationNeeded: false };
    } catch (error) {
      console.error('Error checking adaptations:', error);
      return { adaptationNeeded: false };
    }
  }

  /**
   * Get stored prediction
   */
  private static getStoredPrediction(programId: string): any {
    const stored = localStorage.getItem(`prediction_${programId}`);
    if (!stored) return null;

    try {
      return JSON.parse(stored);
    } catch (error) {
      console.error('Failed to parse prediction:', error);
      return null;
    }
  }

  /**
   * Save prediction
   */
  private static savePrediction(programId: string, prediction: any): void {
    localStorage.setItem(`prediction_${programId}`, JSON.stringify(prediction));
  }

  /**
   * Calculate actual progress
   */
  private static calculateActualProgress(
    programId: string,
    currentWeek: number
  ): {
    muscleMassGained: number;
    fatLost: number;
    strengthGains: { bench: number; squat: number; deadlift: number };
    weeksCompleted: number;
  } | null {
    // Get progress data from localStorage or state
    const stored = localStorage.getItem(`progress_${programId}`);
    if (!stored) return null;

    try {
      const progress = JSON.parse(stored);
      return {
        muscleMassGained: progress.muscleMassGained || 0,
        fatLost: progress.fatLost || 0,
        strengthGains: progress.strengthGains || { bench: 0, squat: 0, deadlift: 0 },
        weeksCompleted: currentWeek,
      };
    } catch (error) {
      console.error('Failed to parse progress:', error);
      return null;
    }
  }

  /**
   * Get workout history
   */
  private static getWorkoutHistory(programId: string, currentWeek: number): any[] {
    const history = [];
    
    for (let week = 1; week <= currentWeek; week++) {
      const weekWorkouts = this.getWeekWorkouts(programId, week);
      history.push(...weekWorkouts);
    }

    return history;
  }

  /**
   * Save adaptation
   */
  private static saveAdaptation(programId: string, adaptation: any): void {
    const key = `adaptations_${programId}`;
    const stored = localStorage.getItem(key);
    
    let adaptations = [];
    if (stored) {
      try {
        adaptations = JSON.parse(stored);
      } catch (error) {
        console.error('Failed to parse adaptations:', error);
      }
    }

    adaptations.push({
      ...adaptation,
      timestamp: new Date(),
      reviewed: false,
    });

    localStorage.setItem(key, JSON.stringify(adaptations));
  }

  /**
   * Get pending adaptations
   */
  static getPendingAdaptations(programId: string): any[] {
    const stored = localStorage.getItem(`adaptations_${programId}`);
    if (!stored) return [];

    try {
      const adaptations = JSON.parse(stored);
      return adaptations.filter((a: any) => !a.reviewed);
    } catch (error) {
      console.error('Failed to parse adaptations:', error);
      return [];
    }
  }

  /**
   * Mark adaptation as reviewed
   */
  static markAdaptationReviewed(programId: string, adaptationTimestamp: Date): void {
    const stored = localStorage.getItem(`adaptations_${programId}`);
    if (!stored) return;

    try {
      const adaptations = JSON.parse(stored);
      const updated = adaptations.map((a: any) => {
        if (new Date(a.timestamp).getTime() === adaptationTimestamp.getTime()) {
          return { ...a, reviewed: true };
        }
        return a;
      });

      localStorage.setItem(`adaptations_${programId}`, JSON.stringify(updated));
    } catch (error) {
      console.error('Failed to update adaptation:', error);
    }
  }
}

// Export singleton instance
export const workoutCompletionHandler = WorkoutCompletionHandler;
