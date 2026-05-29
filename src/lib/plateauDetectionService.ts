// Plateau Detection Service
// Automatically detect training plateaus and provide intervention recommendations

export interface PlateauIndicators {
  strengthStagnation: boolean;
  volumeStagnation: boolean;
  motivationDrop: boolean;
  fatigueAccumulation: boolean;
}

export interface PlateauAnalysis {
  isPlateaued: boolean;
  plateauScore: number; // 0-100
  indicators: PlateauIndicators;
  duration: number; // weeks
  severity: 'none' | 'mild' | 'moderate' | 'severe';
  recommendations: string[];
  interventions: Intervention[];
}

export interface Intervention {
  type: 'deload' | 'program-change' | 'volume-adjustment' | 'intensity-adjustment' | 'rest';
  priority: number;
  description: string;
  expectedOutcome: string;
}

export interface ProgressDataPoint {
  date: Date;
  weight?: number;
  bodyFat?: number;
  strength: Record<string, number>; // exercise -> weight
  volume: number;
  motivation: number; // 1-10
  fatigue: number; // 1-10
}

export class PlateauDetectionService {
  private readonly STAGNATION_WEEKS = 3;
  private readonly STRENGTH_THRESHOLD = 0.02; // 2% improvement expected
  private readonly VOLUME_THRESHOLD = 0.05; // 5% improvement expected

  /**
   * Analyze progress data for plateau indicators
   */
  analyzeForPlateau(progressData: ProgressDataPoint[]): PlateauAnalysis {
    if (progressData.length < this.STAGNATION_WEEKS * 2) {
      return this.createNoPlateau();
    }

    const indicators = this.detectIndicators(progressData);
    const plateauScore = this.calculatePlateauScore(indicators, progressData);
    const duration = this.calculatePlateauDuration(progressData);
    const severity = this.determineSeverity(plateauScore);
    const isPlateaued = plateauScore >= 40;

    const recommendations = isPlateaued
      ? this.generateRecommendations(indicators, severity)
      : [];

    const interventions = isPlateaued
      ? this.generateInterventions(indicators, severity, duration)
      : [];

    return {
      isPlateaued,
      plateauScore,
      indicators,
      duration,
      severity,
      recommendations,
      interventions
    };
  }

  /**
   * Detect individual plateau indicators
   */
  private detectIndicators(data: ProgressDataPoint[]): PlateauIndicators {
    return {
      strengthStagnation: this.detectStrengthStagnation(data),
      volumeStagnation: this.detectVolumeStagnation(data),
      motivationDrop: this.detectMotivationDrop(data),
      fatigueAccumulation: this.detectFatigueAccumulation(data)
    };
  }

  /**
   * Detect strength stagnation
   */
  private detectStrengthStagnation(data: ProgressDataPoint[]): boolean {
    const recentWeeks = data.slice(-this.STAGNATION_WEEKS);
    const previousWeeks = data.slice(
      -this.STAGNATION_WEEKS * 2,
      -this.STAGNATION_WEEKS
    );

    if (recentWeeks.length === 0 || previousWeeks.length === 0) return false;

    // Calculate average strength across all exercises
    const recentStrength = this.calculateAverageStrength(recentWeeks);
    const previousStrength = this.calculateAverageStrength(previousWeeks);

    const improvement = (recentStrength - previousStrength) / previousStrength;

    return improvement < this.STRENGTH_THRESHOLD;
  }

  /**
   * Calculate average strength across all exercises
   */
  private calculateAverageStrength(data: ProgressDataPoint[]): number {
    let totalStrength = 0;
    let count = 0;

    data.forEach(point => {
      Object.values(point.strength).forEach(weight => {
        totalStrength += weight;
        count++;
      });
    });

    return count > 0 ? totalStrength / count : 0;
  }

  /**
   * Detect volume stagnation
   */
  private detectVolumeStagnation(data: ProgressDataPoint[]): boolean {
    const recentWeeks = data.slice(-this.STAGNATION_WEEKS);
    const previousWeeks = data.slice(
      -this.STAGNATION_WEEKS * 2,
      -this.STAGNATION_WEEKS
    );

    if (recentWeeks.length === 0 || previousWeeks.length === 0) return false;

    const recentVolume = recentWeeks.reduce((sum, p) => sum + p.volume, 0) / recentWeeks.length;
    const previousVolume = previousWeeks.reduce((sum, p) => sum + p.volume, 0) / previousWeeks.length;

    const improvement = (recentVolume - previousVolume) / previousVolume;

    return improvement < this.VOLUME_THRESHOLD;
  }

  /**
   * Detect motivation drop
   */
  private detectMotivationDrop(data: ProgressDataPoint[]): boolean {
    const recentWeeks = data.slice(-this.STAGNATION_WEEKS);
    
    if (recentWeeks.length === 0) return false;

    const avgMotivation = recentWeeks.reduce((sum, p) => sum + p.motivation, 0) / recentWeeks.length;

    // Check for declining trend
    const trend = this.calculateTrend(recentWeeks.map(p => p.motivation));

    return avgMotivation < 6 || trend < -0.5;
  }

  /**
   * Detect fatigue accumulation
   */
  private detectFatigueAccumulation(data: ProgressDataPoint[]): boolean {
    const recentWeeks = data.slice(-this.STAGNATION_WEEKS);
    
    if (recentWeeks.length === 0) return false;

    const avgFatigue = recentWeeks.reduce((sum, p) => sum + p.fatigue, 0) / recentWeeks.length;

    // Check for increasing trend
    const trend = this.calculateTrend(recentWeeks.map(p => p.fatigue));

    return avgFatigue > 7 || trend > 0.5;
  }

  /**
   * Calculate trend (positive = increasing, negative = decreasing)
   */
  private calculateTrend(values: number[]): number {
    if (values.length < 2) return 0;

    let sum = 0;
    for (let i = 1; i < values.length; i++) {
      sum += values[i] - values[i - 1];
    }

    return sum / (values.length - 1);
  }

  /**
   * Calculate overall plateau score
   */
  private calculatePlateauScore(
    indicators: PlateauIndicators,
    data: ProgressDataPoint[]
  ): number {
    let score = 0;

    // Each indicator contributes to the score
    if (indicators.strengthStagnation) score += 30;
    if (indicators.volumeStagnation) score += 25;
    if (indicators.motivationDrop) score += 25;
    if (indicators.fatigueAccumulation) score += 20;

    // Adjust based on duration
    const duration = this.calculatePlateauDuration(data);
    if (duration > 4) score += 10;
    if (duration > 6) score += 10;

    return Math.min(score, 100);
  }

  /**
   * Calculate plateau duration in weeks
   */
  private calculatePlateauDuration(data: ProgressDataPoint[]): number {
    let duration = 0;

    for (let i = data.length - 1; i >= this.STAGNATION_WEEKS; i--) {
      const recentWeeks = data.slice(i - this.STAGNATION_WEEKS, i);
      const previousWeeks = data.slice(
        i - this.STAGNATION_WEEKS * 2,
        i - this.STAGNATION_WEEKS
      );

      const recentStrength = this.calculateAverageStrength(recentWeeks);
      const previousStrength = this.calculateAverageStrength(previousWeeks);

      const improvement = (recentStrength - previousStrength) / previousStrength;

      if (improvement < this.STRENGTH_THRESHOLD) {
        duration++;
      } else {
        break;
      }
    }

    return duration;
  }

  /**
   * Determine plateau severity
   */
  private determineSeverity(score: number): 'none' | 'mild' | 'moderate' | 'severe' {
    if (score < 40) return 'none';
    if (score < 60) return 'mild';
    if (score < 80) return 'moderate';
    return 'severe';
  }

  /**
   * Generate recommendations
   */
  private generateRecommendations(
    indicators: PlateauIndicators,
    severity: string
  ): string[] {
    const recommendations: string[] = [];

    if (indicators.strengthStagnation) {
      recommendations.push('Consider increasing training intensity or changing rep ranges');
      recommendations.push('Try different exercise variations to stimulate new adaptations');
    }

    if (indicators.volumeStagnation) {
      recommendations.push('Gradually increase training volume by 5-10%');
      recommendations.push('Add an extra set to key exercises');
    }

    if (indicators.motivationDrop) {
      recommendations.push('Switch to a new program to reignite motivation');
      recommendations.push('Set new short-term goals to maintain engagement');
      recommendations.push('Consider training with a partner or joining group classes');
    }

    if (indicators.fatigueAccumulation) {
      recommendations.push('Take a deload week to recover');
      recommendations.push('Reduce training volume by 40-50% for one week');
      recommendations.push('Focus on sleep quality and stress management');
    }

    if (severity === 'severe') {
      recommendations.push('Consider taking a full week off from training');
      recommendations.push('Consult with a coach for personalized program adjustments');
    }

    return recommendations;
  }

  /**
   * Generate specific interventions
   */
  private generateInterventions(
    indicators: PlateauIndicators,
    severity: string,
    duration: number
  ): Intervention[] {
    const interventions: Intervention[] = [];

    // Deload if fatigued
    if (indicators.fatigueAccumulation) {
      interventions.push({
        type: 'deload',
        priority: 1,
        description: 'Take a deload week with 50% volume reduction',
        expectedOutcome: 'Reduced fatigue, improved recovery, renewed strength gains'
      });
    }

    // Program change if multiple indicators
    const indicatorCount = Object.values(indicators).filter(Boolean).length;
    if (indicatorCount >= 3 || duration > 6) {
      interventions.push({
        type: 'program-change',
        priority: 2,
        description: 'Switch to a new training program with different stimulus',
        expectedOutcome: 'New adaptations, renewed motivation, breakthrough plateau'
      });
    }

    // Volume adjustment
    if (indicators.volumeStagnation && !indicators.fatigueAccumulation) {
      interventions.push({
        type: 'volume-adjustment',
        priority: 3,
        description: 'Increase weekly volume by 10-15%',
        expectedOutcome: 'Increased training stimulus, renewed progress'
      });
    }

    // Intensity adjustment
    if (indicators.strengthStagnation) {
      interventions.push({
        type: 'intensity-adjustment',
        priority: 3,
        description: 'Increase training intensity (lower reps, higher weight)',
        expectedOutcome: 'Strength gains, improved neural adaptations'
      });
    }

    // Rest if severe
    if (severity === 'severe') {
      interventions.push({
        type: 'rest',
        priority: 1,
        description: 'Take a full week off from training',
        expectedOutcome: 'Complete recovery, reduced fatigue, renewed motivation'
      });
    }

    return interventions.sort((a, b) => a.priority - b.priority);
  }

  /**
   * Create no-plateau result
   */
  private createNoPlateau(): PlateauAnalysis {
    return {
      isPlateaued: false,
      plateauScore: 0,
      indicators: {
        strengthStagnation: false,
        volumeStagnation: false,
        motivationDrop: false,
        fatigueAccumulation: false
      },
      duration: 0,
      severity: 'none',
      recommendations: [],
      interventions: []
    };
  }
}
