// Calendar Auto-Scheduler Service
// Intelligent workout scheduling with muscle group spacing and recovery optimization

import { Program, WorkoutDay } from '@/types/program';

export interface ScheduledWorkout {
  id: string;
  programId: string;
  workoutDay: WorkoutDay;
  scheduledDate: Date;
  completed: boolean;
  skipped: boolean;
}

export interface ScheduleConflict {
  date: Date;
  reason: string;
  severity: 'low' | 'medium' | 'high';
  suggestion: string;
}

export interface SchedulePreferences {
  preferredDays: number[]; // 0-6 (Sunday-Saturday)
  preferredTimes: { start: string; end: string }[];
  avoidDays: number[];
  minRestDays: number;
}

export class CalendarScheduler {
  /**
   * Generate optimal workout schedule for a program
   */
  generateSchedule(
    program: Program,
    startDate: Date,
    preferences: SchedulePreferences
  ): ScheduledWorkout[] {
    const schedule: ScheduledWorkout[] = [];
    const currentDate = new Date(startDate);
    const workoutsPerWeek = program.workoutSplit.daysPerWeek;
    
    // Generate schedule for program duration
    for (let week = 0; week < program.durationWeeks; week++) {
      const weekWorkouts = this.scheduleWeek(
        program,
        week,
        currentDate,
        preferences,
        schedule
      );
      schedule.push(...weekWorkouts);
      
      // Move to next week
      currentDate.setDate(currentDate.getDate() + 7);
    }
    
    return schedule;
  }

  /**
   * Schedule workouts for a single week
   */
  private scheduleWeek(
    program: Program,
    weekNumber: number,
    weekStart: Date,
    preferences: SchedulePreferences,
    existingSchedule: ScheduledWorkout[]
  ): ScheduledWorkout[] {
    const weekWorkouts: ScheduledWorkout[] = [];
    const workoutDays = program.workoutSplit.workoutDays;
    const daysPerWeek = program.workoutSplit.daysPerWeek;
    
    // Get available days in the week
    const availableDays = this.getAvailableDays(weekStart, preferences);
    
    // Distribute workouts across available days
    const selectedDays = this.selectOptimalDays(
      availableDays,
      daysPerWeek,
      workoutDays,
      preferences
    );
    
    // Create scheduled workouts
    selectedDays.forEach((dayOffset, index) => {
      const workoutDate = new Date(weekStart);
      workoutDate.setDate(workoutDate.getDate() + dayOffset);
      
      const workoutDay = workoutDays[index % workoutDays.length];
      
      weekWorkouts.push({
        id: `${program.id}-w${weekNumber}-d${index}`,
        programId: program.id,
        workoutDay,
        scheduledDate: workoutDate,
        completed: false,
        skipped: false
      });
    });
    
    return weekWorkouts;
  }

  /**
   * Get available days in a week based on preferences
   */
  private getAvailableDays(
    weekStart: Date,
    preferences: SchedulePreferences
  ): number[] {
    const available: number[] = [];
    
    for (let i = 0; i < 7; i++) {
      const date = new Date(weekStart);
      date.setDate(date.getDate() + i);
      const dayOfWeek = date.getDay();
      
      // Check if day is preferred and not avoided
      if (
        preferences.preferredDays.includes(dayOfWeek) &&
        !preferences.avoidDays.includes(dayOfWeek)
      ) {
        available.push(i);
      }
    }
    
    return available;
  }

  /**
   * Select optimal days for workouts with muscle group spacing
   */
  private selectOptimalDays(
    availableDays: number[],
    workoutsNeeded: number,
    workoutDays: WorkoutDay[],
    preferences: SchedulePreferences
  ): number[] {
    if (availableDays.length < workoutsNeeded) {
      // Not enough preferred days, use all available
      return availableDays.slice(0, workoutsNeeded);
    }
    
    const selected: number[] = [];
    const minRestDays = preferences.minRestDays;
    
    // Distribute workouts evenly with rest days
    const spacing = Math.floor(7 / workoutsNeeded);
    
    for (let i = 0; i < workoutsNeeded; i++) {
      const idealDay = i * spacing;
      
      // Find closest available day
      const closestDay = this.findClosestAvailableDay(
        idealDay,
        availableDays,
        selected,
        minRestDays
      );
      
      if (closestDay !== -1) {
        selected.push(closestDay);
      }
    }
    
    return selected.sort((a, b) => a - b);
  }

  /**
   * Find closest available day to ideal day
   */
  private findClosestAvailableDay(
    idealDay: number,
    availableDays: number[],
    selectedDays: number[],
    minRestDays: number
  ): number {
    let closest = -1;
    let minDistance = Infinity;
    
    for (const day of availableDays) {
      // Check if day respects rest day requirements
      const hasEnoughRest = selectedDays.every(
        selected => Math.abs(day - selected) >= minRestDays
      );
      
      if (!hasEnoughRest) continue;
      
      const distance = Math.abs(day - idealDay);
      if (distance < minDistance) {
        minDistance = distance;
        closest = day;
      }
    }
    
    return closest;
  }

  /**
   * Detect scheduling conflicts
   */
  detectConflicts(
    schedule: ScheduledWorkout[],
    preferences: SchedulePreferences
  ): ScheduleConflict[] {
    const conflicts: ScheduleConflict[] = [];
    
    // Check for muscle group overlap
    for (let i = 0; i < schedule.length - 1; i++) {
      const current = schedule[i];
      const next = schedule[i + 1];
      
      const daysBetween = Math.floor(
        (next.scheduledDate.getTime() - current.scheduledDate.getTime()) /
        (1000 * 60 * 60 * 24)
      );
      
      // Check if same muscle groups are trained too close together
      const muscleOverlap = this.checkMuscleGroupOverlap(
        current.workoutDay,
        next.workoutDay
      );
      
      if (muscleOverlap && daysBetween < 2) {
        conflicts.push({
          date: next.scheduledDate,
          reason: `Same muscle groups trained within ${daysBetween} day(s)`,
          severity: 'high',
          suggestion: 'Add at least 48 hours between similar muscle groups'
        });
      }
    }
    
    // Check for insufficient rest days
    const workoutDates = schedule.map(w => w.scheduledDate.getTime());
    for (let i = 0; i < workoutDates.length - 1; i++) {
      const daysBetween = Math.floor(
        (workoutDates[i + 1] - workoutDates[i]) / (1000 * 60 * 60 * 24)
      );
      
      if (daysBetween < preferences.minRestDays) {
        conflicts.push({
          date: new Date(workoutDates[i + 1]),
          reason: `Only ${daysBetween} rest day(s) between workouts`,
          severity: 'medium',
          suggestion: `Increase rest to ${preferences.minRestDays} days`
        });
      }
    }
    
    return conflicts;
  }

  /**
   * Check if two workout days have overlapping muscle groups
   */
  private checkMuscleGroupOverlap(
    day1: WorkoutDay,
    day2: WorkoutDay
  ): boolean {
    const muscles1 = new Set(day1.muscleGroups);
    const muscles2 = new Set(day2.muscleGroups);
    
    // Check for any overlap
    for (const muscle of muscles1) {
      if (muscles2.has(muscle)) {
        return true;
      }
    }
    
    return false;
  }

  /**
   * Suggest rescheduling for conflicts
   */
  suggestReschedule(
    workout: ScheduledWorkout,
    schedule: ScheduledWorkout[],
    preferences: SchedulePreferences
  ): Date[] {
    const suggestions: Date[] = [];
    const currentDate = workout.scheduledDate;
    
    // Try days before and after
    for (let offset = -3; offset <= 3; offset++) {
      if (offset === 0) continue;
      
      const newDate = new Date(currentDate);
      newDate.setDate(newDate.getDate() + offset);
      
      // Check if new date is available
      const dayOfWeek = newDate.getDay();
      if (
        preferences.preferredDays.includes(dayOfWeek) &&
        !preferences.avoidDays.includes(dayOfWeek)
      ) {
        // Check if it doesn't conflict with other workouts
        const hasConflict = schedule.some(w => {
          if (w.id === workout.id) return false;
          
          const daysDiff = Math.abs(
            (newDate.getTime() - w.scheduledDate.getTime()) /
            (1000 * 60 * 60 * 24)
          );
          
          return daysDiff < preferences.minRestDays;
        });
        
        if (!hasConflict) {
          suggestions.push(newDate);
        }
      }
    }
    
    return suggestions.slice(0, 3); // Return top 3 suggestions
  }

  /**
   * Export schedule to iCal format
   */
  exportToICal(schedule: ScheduledWorkout[], program: Program): string {
    const lines: string[] = [
      'BEGIN:VCALENDAR',
      'VERSION:2.0',
      'PRODID:-//Fitness App//Workout Schedule//EN',
      'CALSCALE:GREGORIAN'
    ];
    
    schedule.forEach(workout => {
      const start = workout.scheduledDate;
      const end = new Date(start.getTime() + 60 * 60 * 1000); // 1 hour duration
      
      lines.push(
        'BEGIN:VEVENT',
        `UID:${workout.id}@fitnessapp.com`,
        `DTSTAMP:${this.formatICalDate(new Date())}`,
        `DTSTART:${this.formatICalDate(start)}`,
        `DTEND:${this.formatICalDate(end)}`,
        `SUMMARY:${program.name} - ${workout.workoutDay.name}`,
        `DESCRIPTION:${workout.workoutDay.exercises.map(e => e.name).join(', ')}`,
        'STATUS:CONFIRMED',
        'END:VEVENT'
      );
    });
    
    lines.push('END:VCALENDAR');
    
    return lines.join('\r\n');
  }

  /**
   * Format date for iCal
   */
  private formatICalDate(date: Date): string {
    return date.toISOString().replace(/[-:]/g, '').split('.')[0] + 'Z';
  }
}
