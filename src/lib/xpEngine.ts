// XP Engine - Gamification system for awarding XP and managing levels
import { useGamificationStore } from '@/stores/gamificationStore';

export type XPAction =
  | 'WORKOUT_COMPLETE'
  | 'MEAL_LOGGED'
  | 'MACRO_TARGET_HIT'
  | 'PROGRESS_PHOTO'
  | 'STREAK_MILESTONE'
  | 'ACHIEVEMENT_UNLOCK'
  | 'PROGRAM_COMPLETE'
  | 'PERFECT_WEEK';

export class XPEngine {
  private readonly BASE_XP: Record<XPAction, number> = {
    WORKOUT_COMPLETE: 50,
    MEAL_LOGGED: 10,
    MACRO_TARGET_HIT: 25,
    PROGRESS_PHOTO: 15,
    STREAK_MILESTONE: 100,
    ACHIEVEMENT_UNLOCK: 200,
    PROGRAM_COMPLETE: 500,
    PERFECT_WEEK: 300
  };

  /**
   * Award XP for an action
   */
  awardXP(userId: string, action: XPAction, multiplier: number = 1): number {
    const baseXP = this.BASE_XP[action];
    const finalXP = Math.floor(baseXP * multiplier);

    // Update store
    useGamificationStore.getState().addXP(finalXP, action);

    return finalXP;
  }

  /**
   * Calculate XP for workout completion
   */
  calculateWorkoutXP(
    duration: number,
    exerciseCount: number,
    intensity: number
  ): number {
    let xp = this.BASE_XP.WORKOUT_COMPLETE;

    // Duration bonus (up to 50% more)
    if (duration >= 60) xp *= 1.5;
    else if (duration >= 45) xp *= 1.3;
    else if (duration >= 30) xp *= 1.1;

    // Exercise variety bonus
    if (exerciseCount >= 8) xp *= 1.2;
    else if (exerciseCount >= 6) xp *= 1.1;

    // Intensity bonus
    if (intensity >= 9) xp *= 1.3;
    else if (intensity >= 8) xp *= 1.15;

    return Math.floor(xp);
  }

  /**
   * Calculate streak bonus
   */
  calculateStreakBonus(streakDays: number): number {
    if (streakDays >= 90) return 500;
    if (streakDays >= 30) return 200;
    if (streakDays >= 14) return 100;
    if (streakDays >= 7) return 50;
    return 0;
  }

  /**
   * Calculate perfect week bonus
   */
  calculatePerfectWeekBonus(
    workoutsCompleted: number,
    workoutsPlanned: number,
    nutritionCompliance: number
  ): number {
    if (workoutsCompleted === workoutsPlanned && nutritionCompliance >= 90) {
      return this.BASE_XP.PERFECT_WEEK;
    }
    return 0;
  }

  /**
   * Calculate milestone XP
   */
  calculateMilestoneXP(milestoneType: string, value: number): number {
    const milestones: Record<string, number[]> = {
      workouts: [10, 25, 50, 100, 250, 500],
      weight_lost: [5, 10, 20, 30, 50],
      weight_gained: [5, 10, 15, 20, 30],
      streak: [7, 14, 30, 60, 90, 180, 365],
      programs: [1, 3, 5, 10, 20]
    };

    const thresholds = milestones[milestoneType] || [];
    const achievedMilestone = thresholds.find(t => value >= t);

    if (achievedMilestone) {
      return achievedMilestone * 10; // 10 XP per milestone unit
    }

    return 0;
  }

  /**
   * Calculate level from XP
   */
  calculateLevel(xp: number): number {
    let level = 1;
    let totalXP = 0;

    while (totalXP + this.getXPForLevel(level) <= xp) {
      totalXP += this.getXPForLevel(level);
      level++;
    }

    return level;
  }

  /**
   * Get XP required for a specific level
   */
  getXPForLevel(level: number): number {
    return Math.floor(100 * Math.pow(1.5, level - 1));
  }

  /**
   * Get XP for next level
   */
  getXPForNextLevel(currentLevel: number): number {
    return this.getXPForLevel(currentLevel + 1);
  }

  /**
   * Get level title
   */
  getLevelTitle(level: number): string {
    if (level >= 50) return 'Legendary Athlete';
    if (level >= 40) return 'Elite Performer';
    if (level >= 30) return 'Advanced Athlete';
    if (level >= 20) return 'Seasoned Veteran';
    if (level >= 15) return 'Dedicated Trainer';
    if (level >= 10) return 'Committed Enthusiast';
    if (level >= 5) return 'Rising Star';
    return 'Beginner';
  }

  /**
   * Check if level up occurred
   */
  checkLevelUp(oldXP: number, newXP: number): {
    leveledUp: boolean;
    oldLevel: number;
    newLevel: number;
  } {
    const oldLevel = this.calculateLevel(oldXP);
    const newLevel = this.calculateLevel(newXP);

    return {
      leveledUp: newLevel > oldLevel,
      oldLevel,
      newLevel
    };
  }
}
