/**
 * Program Template Loader
 * Loads program workout templates into WorkoutLogger
 * Task 13.2: Add program workout template loading
 */

import type { Program, WorkoutDay } from '@/types/program';
import type { Exercise } from '@/types/workout';

export interface ProgramWorkoutTemplate {
  programId: string;
  programName: string;
  week: number;
  day: number;
  dayName: string;
  exercises: Exercise[];
  notes?: string;
  estimatedDuration: number; // minutes
}

export class ProgramTemplateLoader {
  /**
   * Load workout template for a specific day
   */
  static loadWorkoutTemplate(
    program: Program,
    week: number,
    day: number
  ): ProgramWorkoutTemplate | null {
    // Validate inputs
    if (week < 1 || week > program.durationWeeks) {
      console.error(`Invalid week: ${week}. Program has ${program.durationWeeks} weeks.`);
      return null;
    }

    if (day < 1 || day > program.daysPerWeek) {
      console.error(`Invalid day: ${day}. Program has ${program.daysPerWeek} days per week.`);
      return null;
    }

    // Get the workout day from the program
    const workoutDay = program.workoutSplit[day - 1];
    if (!workoutDay) {
      console.error(`No workout found for day ${day}`);
      return null;
    }

    // Convert program exercises to workout logger format
    const exercises: Exercise[] = workoutDay.exercises.map((programExercise, index) => ({
      id: `${program.id}-w${week}-d${day}-e${index}`,
      name: programExercise.name,
      sets: programExercise.sets,
      reps: programExercise.reps,
      weight: 0, // User will fill this in
      restTime: programExercise.restSeconds || 90,
      notes: programExercise.notes || '',
      muscleGroup: workoutDay.focus,
      completed: false,
      order: index,
    }));

    // Calculate estimated duration
    const estimatedDuration = this.calculateEstimatedDuration(exercises);

    return {
      programId: program.id,
      programName: program.name,
      week,
      day,
      dayName: workoutDay.name,
      exercises,
      notes: workoutDay.notes,
      estimatedDuration,
    };
  }

  /**
   * Load current week's workout template
   */
  static loadCurrentWeekTemplate(
    program: Program,
    currentWeek: number
  ): ProgramWorkoutTemplate[] {
    const templates: ProgramWorkoutTemplate[] = [];

    for (let day = 1; day <= program.daysPerWeek; day++) {
      const template = this.loadWorkoutTemplate(program, currentWeek, day);
      if (template) {
        templates.push(template);
      }
    }

    return templates;
  }

  /**
   * Get today's workout template
   */
  static getTodaysWorkout(
    program: Program,
    currentWeek: number,
    currentDayOfWeek: number // 0 = Sunday, 1 = Monday, etc.
  ): ProgramWorkoutTemplate | null {
    // Map day of week to program day (this is simplified - real implementation would use user's schedule)
    const programDay = this.mapDayOfWeekToProgramDay(currentDayOfWeek, program.daysPerWeek);
    
    if (programDay === null) {
      return null; // Rest day
    }

    return this.loadWorkoutTemplate(program, currentWeek, programDay);
  }

  /**
   * Map calendar day to program day
   */
  private static mapDayOfWeekToProgramDay(
    dayOfWeek: number,
    daysPerWeek: number
  ): number | null {
    // Simple mapping - Monday through Friday for 5-day programs, etc.
    // Real implementation would use user's custom schedule
    
    if (daysPerWeek === 3) {
      // Mon, Wed, Fri
      if (dayOfWeek === 1) return 1; // Monday
      if (dayOfWeek === 3) return 2; // Wednesday
      if (dayOfWeek === 5) return 3; // Friday
      return null;
    }

    if (daysPerWeek === 4) {
      // Mon, Tue, Thu, Fri
      if (dayOfWeek === 1) return 1;
      if (dayOfWeek === 2) return 2;
      if (dayOfWeek === 4) return 3;
      if (dayOfWeek === 5) return 4;
      return null;
    }

    if (daysPerWeek === 5) {
      // Mon-Fri
      if (dayOfWeek >= 1 && dayOfWeek <= 5) {
        return dayOfWeek;
      }
      return null;
    }

    if (daysPerWeek === 6) {
      // Mon-Sat
      if (dayOfWeek >= 1 && dayOfWeek <= 6) {
        return dayOfWeek;
      }
      return null;
    }

    // Default: map directly
    return dayOfWeek <= daysPerWeek ? dayOfWeek : null;
  }

  /**
   * Calculate estimated workout duration
   */
  private static calculateEstimatedDuration(exercises: Exercise[]): number {
    let totalMinutes = 0;

    exercises.forEach((exercise) => {
      // Time per set: ~30-45 seconds
      const setTime = 0.75; // minutes
      // Rest time between sets
      const restTime = (exercise.restTime || 90) / 60; // convert to minutes
      
      // Total time = (sets * set time) + ((sets - 1) * rest time)
      const exerciseTime = (exercise.sets * setTime) + ((exercise.sets - 1) * restTime);
      totalMinutes += exerciseTime;
    });

    // Add 5 minutes for warmup and 5 minutes for cooldown
    totalMinutes += 10;

    return Math.round(totalMinutes);
  }

  /**
   * Check if workout matches program template
   */
  static validateWorkoutAgainstTemplate(
    completedExercises: Exercise[],
    template: ProgramWorkoutTemplate
  ): {
    isValid: boolean;
    matchPercentage: number;
    missingExercises: string[];
    extraExercises: string[];
  } {
    const templateExerciseNames = new Set(template.exercises.map(e => e.name.toLowerCase()));
    const completedExerciseNames = new Set(completedExercises.map(e => e.name.toLowerCase()));

    // Find missing exercises
    const missingExercises = template.exercises
      .filter(e => !completedExerciseNames.has(e.name.toLowerCase()))
      .map(e => e.name);

    // Find extra exercises
    const extraExercises = completedExercises
      .filter(e => !templateExerciseNames.has(e.name.toLowerCase()))
      .map(e => e.name);

    // Calculate match percentage
    const totalExpected = template.exercises.length;
    const matched = totalExpected - missingExercises.length;
    const matchPercentage = totalExpected > 0 ? (matched / totalExpected) * 100 : 0;

    // Consider valid if at least 80% of exercises are completed
    const isValid = matchPercentage >= 80;

    return {
      isValid,
      matchPercentage,
      missingExercises,
      extraExercises,
    };
  }

  /**
   * Get next scheduled workout
   */
  static getNextWorkout(
    program: Program,
    currentWeek: number,
    lastCompletedDay: number
  ): ProgramWorkoutTemplate | null {
    // Get next day in sequence
    let nextDay = lastCompletedDay + 1;
    let nextWeek = currentWeek;

    // If we've completed all days this week, move to next week
    if (nextDay > program.daysPerWeek) {
      nextDay = 1;
      nextWeek = currentWeek + 1;
    }

    // If we've completed the program, return null
    if (nextWeek > program.durationWeeks) {
      return null;
    }

    return this.loadWorkoutTemplate(program, nextWeek, nextDay);
  }

  /**
   * Get workout history for a program
   */
  static getWorkoutHistory(
    programId: string,
    completedWorkouts: {
      week: number;
      day: number;
      date: Date;
      exercises: Exercise[];
    }[]
  ): {
    totalWorkouts: number;
    currentWeek: number;
    lastCompletedDay: number;
    completionRate: number;
  } {
    const programWorkouts = completedWorkouts.filter(w => 
      w.exercises.some(e => e.id?.startsWith(programId))
    );

    if (programWorkouts.length === 0) {
      return {
        totalWorkouts: 0,
        currentWeek: 1,
        lastCompletedDay: 0,
        completionRate: 0,
      };
    }

    // Sort by date
    programWorkouts.sort((a, b) => a.date.getTime() - b.date.getTime());

    const lastWorkout = programWorkouts[programWorkouts.length - 1];
    
    return {
      totalWorkouts: programWorkouts.length,
      currentWeek: lastWorkout.week,
      lastCompletedDay: lastWorkout.day,
      completionRate: 100, // Simplified - real calculation would compare to expected workouts
    };
  }
}

// Export singleton instance
export const programTemplateLoader = ProgramTemplateLoader;
