// Program Comparison Service
// Side-by-side comparison of workout programs with detailed analysis

import { Program } from '@/types/program';

export interface ComparisonMetrics {
  volumeComparison: {
    program1: number;
    program2: number;
    difference: number;
    percentDifference: number;
  };
  intensityComparison: {
    program1: number;
    program2: number;
    difference: number;
  };
  timeDemand: {
    program1: number; // minutes per week
    program2: number;
    difference: number;
  };
  recoveryDemand: {
    program1: number; // 0-100 score
    program2: number;
    difference: number;
  };
  muscleGroupFocus: {
    program1: Record<string, number>;
    program2: Record<string, number>;
  };
  equipmentRequirements: {
    program1: string[];
    program2: string[];
    common: string[];
    unique1: string[];
    unique2: string[];
  };
}

export interface ComparisonRecommendation {
  winner: 'program1' | 'program2' | 'tie';
  reason: string;
  confidence: number;
  factors: string[];
}

export class ProgramComparisonService {
  /**
   * Compare two programs across all metrics
   */
  comparePrograms(program1: Program, program2: Program): ComparisonMetrics {
    return {
      volumeComparison: this.compareVolume(program1, program2),
      intensityComparison: this.compareIntensity(program1, program2),
      timeDemand: this.compareTimeDemand(program1, program2),
      recoveryDemand: this.compareRecoveryDemand(program1, program2),
      muscleGroupFocus: this.compareMuscleGroupFocus(program1, program2),
      equipmentRequirements: this.compareEquipment(program1, program2)
    };
  }

  /**
   * Compare total weekly volume
   */
  private compareVolume(program1: Program, program2: Program) {
    const volume1 = this.calculateTotalVolume(program1);
    const volume2 = this.calculateTotalVolume(program2);
    const difference = volume2 - volume1;
    const percentDifference = ((difference / volume1) * 100);

    return {
      program1: volume1,
      program2: volume2,
      difference,
      percentDifference
    };
  }

  /**
   * Calculate total weekly volume (sets × reps)
   */
  private calculateTotalVolume(program: Program): number {
    let totalVolume = 0;

    program.workoutSplit.workoutDays.forEach(day => {
      day.exercises.forEach(exercise => {
        totalVolume += exercise.sets * exercise.reps;
      });
    });

    return totalVolume;
  }

  /**
   * Compare average intensity
   */
  private compareIntensity(program1: Program, program2: Program) {
    const intensity1 = this.calculateAverageIntensity(program1);
    const intensity2 = this.calculateAverageIntensity(program2);

    return {
      program1: intensity1,
      program2: intensity2,
      difference: intensity2 - intensity1
    };
  }

  /**
   * Calculate average intensity (RPE or % of 1RM)
   */
  private calculateAverageIntensity(program: Program): number {
    let totalIntensity = 0;
    let exerciseCount = 0;

    program.workoutSplit.workoutDays.forEach(day => {
      day.exercises.forEach(exercise => {
        // Use RPE if available, otherwise estimate from rep range
        const intensity = exercise.rpe || this.estimateIntensityFromReps(exercise.reps);
        totalIntensity += intensity;
        exerciseCount++;
      });
    });

    return exerciseCount > 0 ? totalIntensity / exerciseCount : 0;
  }

  /**
   * Estimate intensity from rep range
   */
  private estimateIntensityFromReps(reps: number): number {
    // Lower reps = higher intensity
    if (reps <= 5) return 9; // ~90% 1RM
    if (reps <= 8) return 8; // ~80% 1RM
    if (reps <= 12) return 7; // ~70% 1RM
    return 6; // ~60% 1RM
  }

  /**
   * Compare time demand per week
   */
  private compareTimeDemand(program1: Program, program2: Program) {
    const time1 = this.calculateWeeklyTime(program1);
    const time2 = this.calculateWeeklyTime(program2);

    return {
      program1: time1,
      program2: time2,
      difference: time2 - time1
    };
  }

  /**
   * Calculate weekly time commitment in minutes
   */
  private calculateWeeklyTime(program: Program): number {
    let totalMinutes = 0;

    program.workoutSplit.workoutDays.forEach(day => {
      // Estimate: 3 minutes per set + 2 minutes rest
      const setsPerWorkout = day.exercises.reduce(
        (sum, ex) => sum + ex.sets,
        0
      );
      totalMinutes += setsPerWorkout * 5; // 5 minutes per set (work + rest)
    });

    return totalMinutes;
  }

  /**
   * Compare recovery demand
   */
  private compareRecoveryDemand(program1: Program, program2: Program) {
    const recovery1 = this.calculateRecoveryDemand(program1);
    const recovery2 = this.calculateRecoveryDemand(program2);

    return {
      program1: recovery1,
      program2: recovery2,
      difference: recovery2 - recovery1
    };
  }

  /**
   * Calculate recovery demand score (0-100)
   */
  private calculateRecoveryDemand(program: Program): number {
    const volume = this.calculateTotalVolume(program);
    const intensity = this.calculateAverageIntensity(program);
    const frequency = program.workoutSplit.daysPerWeek;

    // Higher volume, intensity, and frequency = higher recovery demand
    const volumeScore = Math.min((volume / 200) * 30, 30);
    const intensityScore = (intensity / 10) * 40;
    const frequencyScore = (frequency / 7) * 30;

    return Math.min(volumeScore + intensityScore + frequencyScore, 100);
  }

  /**
   * Compare muscle group focus
   */
  private compareMuscleGroupFocus(program1: Program, program2: Program) {
    const focus1 = this.calculateMuscleGroupFocus(program1);
    const focus2 = this.calculateMuscleGroupFocus(program2);

    return {
      program1: focus1,
      program2: focus2
    };
  }

  /**
   * Calculate muscle group focus distribution
   */
  private calculateMuscleGroupFocus(program: Program): Record<string, number> {
    const focus: Record<string, number> = {};

    program.workoutSplit.workoutDays.forEach(day => {
      day.muscleGroups.forEach(muscle => {
        focus[muscle] = (focus[muscle] || 0) + 1;
      });
    });

    // Normalize to percentages
    const total = Object.values(focus).reduce((sum, count) => sum + count, 0);
    Object.keys(focus).forEach(muscle => {
      focus[muscle] = (focus[muscle] / total) * 100;
    });

    return focus;
  }

  /**
   * Compare equipment requirements
   */
  private compareEquipment(program1: Program, program2: Program) {
    const eq1 = new Set(program1.equipment);
    const eq2 = new Set(program2.equipment);

    const common = Array.from(eq1).filter(e => eq2.has(e));
    const unique1 = Array.from(eq1).filter(e => !eq2.has(e));
    const unique2 = Array.from(eq2).filter(e => !eq1.has(e));

    return {
      program1: Array.from(eq1),
      program2: Array.from(eq2),
      common,
      unique1,
      unique2
    };
  }

  /**
   * Generate recommendation based on user profile
   */
  generateRecommendation(
    program1: Program,
    program2: Program,
    userGoal: string,
    userExperience: string,
    availableTime: number // minutes per week
  ): ComparisonRecommendation {
    const metrics = this.comparePrograms(program1, program2);
    const factors: string[] = [];
    let score1 = 0;
    let score2 = 0;

    // Goal alignment
    if (userGoal === 'muscle-gain') {
      if (metrics.volumeComparison.program1 > metrics.volumeComparison.program2) {
        score1 += 3;
        factors.push(`${program1.name} has ${metrics.volumeComparison.percentDifference.toFixed(0)}% more volume for muscle growth`);
      } else {
        score2 += 3;
        factors.push(`${program2.name} has ${Math.abs(metrics.volumeComparison.percentDifference).toFixed(0)}% more volume for muscle growth`);
      }
    }

    if (userGoal === 'strength') {
      if (metrics.intensityComparison.program1 > metrics.intensityComparison.program2) {
        score1 += 3;
        factors.push(`${program1.name} has higher intensity for strength gains`);
      } else {
        score2 += 3;
        factors.push(`${program2.name} has higher intensity for strength gains`);
      }
    }

    // Experience match
    if (userExperience === 'beginner') {
      if (metrics.recoveryDemand.program1 < metrics.recoveryDemand.program2) {
        score1 += 2;
        factors.push(`${program1.name} has lower recovery demand, better for beginners`);
      } else {
        score2 += 2;
        factors.push(`${program2.name} has lower recovery demand, better for beginners`);
      }
    }

    // Time availability
    if (metrics.timeDemand.program1 <= availableTime && metrics.timeDemand.program2 > availableTime) {
      score1 += 2;
      factors.push(`${program1.name} fits your available time (${metrics.timeDemand.program1} min/week)`);
    } else if (metrics.timeDemand.program2 <= availableTime && metrics.timeDemand.program1 > availableTime) {
      score2 += 2;
      factors.push(`${program2.name} fits your available time (${metrics.timeDemand.program2} min/week)`);
    }

    // Equipment availability
    if (metrics.equipmentRequirements.unique1.length < metrics.equipmentRequirements.unique2.length) {
      score1 += 1;
      factors.push(`${program1.name} requires less specialized equipment`);
    } else if (metrics.equipmentRequirements.unique2.length < metrics.equipmentRequirements.unique1.length) {
      score2 += 1;
      factors.push(`${program2.name} requires less specialized equipment`);
    }

    // Determine winner
    let winner: 'program1' | 'program2' | 'tie';
    let reason: string;
    let confidence: number;

    if (Math.abs(score1 - score2) <= 1) {
      winner = 'tie';
      reason = 'Both programs are equally suitable for your goals';
      confidence = 50;
    } else if (score1 > score2) {
      winner = 'program1';
      reason = `${program1.name} is better suited for your goals and constraints`;
      confidence = Math.min(50 + (score1 - score2) * 10, 95);
    } else {
      winner = 'program2';
      reason = `${program2.name} is better suited for your goals and constraints`;
      confidence = Math.min(50 + (score2 - score1) * 10, 95);
    }

    return {
      winner,
      reason,
      confidence,
      factors
    };
  }
}
