// User Evolution Service
// Track user progression and suggest program upgrades

import { Program } from '@/types/program';
import { ProgressDataPoint } from './plateauDetectionService';

export interface EvolutionMetrics {
  programsCompleted: number;
  totalWeeksTrained: number;
  strengthGains: Record<string, number>; // exercise -> % improvement
  volumeProgression: number; // % increase
  consistencyScore: number; // 0-100
  experienceLevel: 'beginner' | 'intermediate' | 'advanced';
}

export interface UpgradeTrigger {
  type: 'completion' | 'rapid-progress' | 'plateau' | 'goal-change';
  triggered: boolean;
  reason: string;
  confidence: number;
}

export interface ProgramUpgradeSuggestion {
  recommendedProgram: Program;
  reason: string;
  readinessScore: number; // 0-100
  expectedBenefits: string[];
  transitionPlan: string[];
}

export interface ProgramHistory {
  programId: string;
  programName: string;
  startDate: Date;
  endDate?: Date;
  completed: boolean;
  weeksTrained: number;
  complianceRate: number;
  strengthGains: Record<string, number>;
}

export class UserEvolutionService {
  /**
   * Calculate user evolution metrics
   */
  calculateEvolutionMetrics(
    programHistory: ProgramHistory[],
    progressData: ProgressDataPoint[]
  ): EvolutionMetrics {
    const programsCompleted = programHistory.filter(p => p.completed).length;
    const totalWeeksTrained = programHistory.reduce((sum, p) => sum + p.weeksTrained, 0);
    
    const strengthGains = this.calculateOverallStrengthGains(programHistory);
    const volumeProgression = this.calculateVolumeProgression(progressData);
    const consistencyScore = this.calculateConsistencyScore(programHistory);
    const experienceLevel = this.determineExperienceLevel(
      totalWeeksTrained,
      programsCompleted,
      strengthGains
    );

    return {
      programsCompleted,
      totalWeeksTrained,
      strengthGains,
      volumeProgression,
      consistencyScore,
      experienceLevel
    };
  }

  /**
   * Calculate overall strength gains across all programs
   */
  private calculateOverallStrengthGains(
    history: ProgramHistory[]
  ): Record<string, number> {
    const gains: Record<string, number> = {};

    history.forEach(program => {
      Object.entries(program.strengthGains).forEach(([exercise, gain]) => {
        if (!gains[exercise]) {
          gains[exercise] = gain;
        } else {
          // Compound gains
          gains[exercise] = ((1 + gains[exercise]) * (1 + gain)) - 1;
        }
      });
    });

    return gains;
  }

  /**
   * Calculate volume progression over time
   */
  private calculateVolumeProgression(data: ProgressDataPoint[]): number {
    if (data.length < 4) return 0;

    const firstQuarter = data.slice(0, Math.floor(data.length / 4));
    const lastQuarter = data.slice(-Math.floor(data.length / 4));

    const firstAvg = firstQuarter.reduce((sum, p) => sum + p.volume, 0) / firstQuarter.length;
    const lastAvg = lastQuarter.reduce((sum, p) => sum + p.volume, 0) / lastQuarter.length;

    return ((lastAvg - firstAvg) / firstAvg) * 100;
  }

  /**
   * Calculate consistency score
   */
  private calculateConsistencyScore(history: ProgramHistory[]): number {
    if (history.length === 0) return 0;

    const avgCompliance = history.reduce((sum, p) => sum + p.complianceRate, 0) / history.length;
    const completionRate = history.filter(p => p.completed).length / history.length;

    return (avgCompliance * 0.7 + completionRate * 100 * 0.3);
  }

  /**
   * Determine experience level
   */
  private determineExperienceLevel(
    weeksTrained: number,
    programsCompleted: number,
    strengthGains: Record<string, number>
  ): 'beginner' | 'intermediate' | 'advanced' {
    const avgGain = Object.values(strengthGains).reduce((sum, g) => sum + g, 0) / 
                    Math.max(Object.values(strengthGains).length, 1);

    // Beginner: < 12 weeks or < 2 programs
    if (weeksTrained < 12 || programsCompleted < 2) {
      return 'beginner';
    }

    // Advanced: > 52 weeks and > 4 programs and significant gains
    if (weeksTrained > 52 && programsCompleted > 4 && avgGain > 0.5) {
      return 'advanced';
    }

    return 'intermediate';
  }

  /**
   * Check upgrade triggers
   */
  checkUpgradeTriggers(
    currentProgram: Program,
    metrics: EvolutionMetrics,
    progressData: ProgressDataPoint[],
    plateauScore: number
  ): UpgradeTrigger[] {
    const triggers: UpgradeTrigger[] = [];

    // Completion trigger
    triggers.push(this.checkCompletionTrigger(currentProgram, metrics));

    // Rapid progress trigger
    triggers.push(this.checkRapidProgressTrigger(metrics, progressData));

    // Plateau trigger
    triggers.push(this.checkPlateauTrigger(plateauScore));

    return triggers;
  }

  /**
   * Check if program completion triggers upgrade
   */
  private checkCompletionTrigger(
    currentProgram: Program,
    metrics: EvolutionMetrics
  ): UpgradeTrigger {
    const triggered = metrics.consistencyScore > 70;

    return {
      type: 'completion',
      triggered,
      reason: triggered
        ? 'You\'ve completed your program with excellent consistency'
        : 'Complete your current program first',
      confidence: triggered ? 90 : 0
    };
  }

  /**
   * Check if rapid progress triggers upgrade
   */
  private checkRapidProgressTrigger(
    metrics: EvolutionMetrics,
    progressData: ProgressDataPoint[]
  ): UpgradeTrigger {
    const avgStrengthGain = Object.values(metrics.strengthGains)
      .reduce((sum, g) => sum + g, 0) / Math.max(Object.values(metrics.strengthGains).length, 1);

    // Rapid progress = > 30% strength gains or > 50% volume progression
    const triggered = avgStrengthGain > 0.3 || metrics.volumeProgression > 50;

    return {
      type: 'rapid-progress',
      triggered,
      reason: triggered
        ? 'Your rapid progress indicates readiness for more advanced training'
        : 'Continue building your foundation',
      confidence: triggered ? 85 : 0
    };
  }

  /**
   * Check if plateau triggers upgrade
   */
  private checkPlateauTrigger(plateauScore: number): UpgradeTrigger {
    const triggered = plateauScore >= 60;

    return {
      type: 'plateau',
      triggered,
      reason: triggered
        ? 'A new program with different stimulus may help break through your plateau'
        : 'You\'re still making progress',
      confidence: triggered ? 80 : 0
    };
  }

  /**
   * Generate program upgrade suggestions
   */
  generateUpgradeSuggestions(
    currentProgram: Program,
    availablePrograms: Program[],
    metrics: EvolutionMetrics,
    triggers: UpgradeTrigger[]
  ): ProgramUpgradeSuggestion[] {
    const suggestions: ProgramUpgradeSuggestion[] = [];

    // Filter programs that are upgrades
    const upgrades = availablePrograms.filter(p => 
      this.isUpgrade(currentProgram, p, metrics.experienceLevel)
    );

    // Generate suggestions for each upgrade
    upgrades.forEach(program => {
      const readinessScore = this.calculateReadinessScore(
        currentProgram,
        program,
        metrics,
        triggers
      );

      if (readinessScore >= 60) {
        suggestions.push({
          recommendedProgram: program,
          reason: this.generateUpgradeReason(currentProgram, program, triggers),
          readinessScore,
          expectedBenefits: this.generateExpectedBenefits(currentProgram, program),
          transitionPlan: this.generateTransitionPlan(currentProgram, program)
        });
      }
    });

    // Sort by readiness score
    return suggestions.sort((a, b) => b.readinessScore - a.readinessScore);
  }

  /**
   * Check if program is an upgrade
   */
  private isUpgrade(
    current: Program,
    candidate: Program,
    experienceLevel: string
  ): boolean {
    // Don't suggest same program
    if (current.id === candidate.id) return false;

    // Check if candidate matches experience level
    if (experienceLevel === 'beginner' && candidate.difficulty === 'advanced') {
      return false;
    }

    // Check if candidate is more advanced
    const difficultyOrder = { beginner: 1, intermediate: 2, advanced: 3 };
    return difficultyOrder[candidate.difficulty] >= difficultyOrder[current.difficulty];
  }

  /**
   * Calculate readiness score for upgrade
   */
  private calculateReadinessScore(
    current: Program,
    upgrade: Program,
    metrics: EvolutionMetrics,
    triggers: UpgradeTrigger[]
  ): number {
    let score = 0;

    // Base score from experience level
    if (metrics.experienceLevel === 'beginner') score += 20;
    if (metrics.experienceLevel === 'intermediate') score += 40;
    if (metrics.experienceLevel === 'advanced') score += 60;

    // Consistency bonus
    score += metrics.consistencyScore * 0.2;

    // Trigger bonuses
    triggers.forEach(trigger => {
      if (trigger.triggered) {
        score += trigger.confidence * 0.2;
      }
    });

    // Programs completed bonus
    score += Math.min(metrics.programsCompleted * 5, 20);

    return Math.min(score, 100);
  }

  /**
   * Generate upgrade reason
   */
  private generateUpgradeReason(
    current: Program,
    upgrade: Program,
    triggers: UpgradeTrigger[]
  ): string {
    const activeTriggers = triggers.filter(t => t.triggered);

    if (activeTriggers.length === 0) {
      return `${upgrade.name} offers a natural progression from ${current.name}`;
    }

    const primaryTrigger = activeTriggers[0];
    
    switch (primaryTrigger.type) {
      case 'completion':
        return `You've mastered ${current.name}. ${upgrade.name} will challenge you with new stimuli`;
      case 'rapid-progress':
        return `Your rapid progress shows you're ready for the increased demands of ${upgrade.name}`;
      case 'plateau':
        return `${upgrade.name} provides the new stimulus needed to break through your plateau`;
      case 'goal-change':
        return `${upgrade.name} is better aligned with your updated goals`;
      default:
        return `${upgrade.name} is the next step in your training journey`;
    }
  }

  /**
   * Generate expected benefits
   */
  private generateExpectedBenefits(current: Program, upgrade: Program): string[] {
    const benefits: string[] = [];

    // Volume comparison
    const currentVolume = this.estimateVolume(current);
    const upgradeVolume = this.estimateVolume(upgrade);

    if (upgradeVolume > currentVolume) {
      benefits.push(`${Math.round(((upgradeVolume - currentVolume) / currentVolume) * 100)}% increase in training volume for enhanced muscle growth`);
    }

    // Frequency comparison
    if (upgrade.workoutSplit.daysPerWeek > current.workoutSplit.daysPerWeek) {
      benefits.push(`Increased training frequency for faster progress`);
    }

    // Difficulty progression
    if (upgrade.difficulty !== current.difficulty) {
      benefits.push(`Advanced training techniques and exercise variations`);
    }

    // Goal-specific benefits
    if (upgrade.goal === 'muscle-gain') {
      benefits.push(`Optimized for maximum muscle hypertrophy`);
    } else if (upgrade.goal === 'strength') {
      benefits.push(`Focused on building maximum strength`);
    }

    benefits.push(`New exercises and training stimulus to reignite progress`);
    benefits.push(`Continued adaptation and skill development`);

    return benefits;
  }

  /**
   * Estimate program volume
   */
  private estimateVolume(program: Program): number {
    let volume = 0;
    program.workoutSplit.workoutDays.forEach(day => {
      day.exercises.forEach(ex => {
        volume += ex.sets * ex.reps;
      });
    });
    return volume;
  }

  /**
   * Generate transition plan
   */
  private generateTransitionPlan(current: Program, upgrade: Program): string[] {
    const plan: string[] = [];

    plan.push(`Complete your current week of ${current.name}`);
    plan.push(`Take a deload week with 50% volume to recover`);
    plan.push(`Review ${upgrade.name} exercises and practice form`);
    plan.push(`Start ${upgrade.name} at 80% of recommended weights`);
    plan.push(`Gradually increase intensity over the first 2 weeks`);
    plan.push(`Monitor recovery and adjust as needed`);

    return plan;
  }
}
