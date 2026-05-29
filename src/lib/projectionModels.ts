// Projection Models - Predictive analytics for weight, muscle, and fat loss
import { ProgressDataPoint, Projection } from '@/stores/progressStore';

export class ProjectionModels {
  private readonly MIN_DATA_POINTS = 7;

  /**
   * Generate weight projection for next 8 weeks
   */
  generateWeightProjection(
    historicalData: ProgressDataPoint[],
    weeks: number = 8
  ): Projection[] {
    if (historicalData.length < this.MIN_DATA_POINTS) {
      throw new Error('Insufficient data for projection');
    }

    const weights = historicalData
      .map(dp => ({ date: new Date(dp.date), weight: dp.weight }))
      .filter(d => d.weight !== undefined) as { date: Date; weight: number }[];

    // Calculate trend using linear regression
    const trend = this.calculateLinearTrend(weights.map(w => w.weight));
    const avgWeight = weights.reduce((sum, w) => sum + w.weight, 0) / weights.length;
    const stdDev = this.calculateStdDev(weights.map(w => w.weight));

    const projections: Projection[] = [];
    const lastDate = weights[weights.length - 1].date;

    for (let week = 1; week <= weeks; week++) {
      const projectedDate = new Date(lastDate);
      projectedDate.setDate(projectedDate.getDate() + week * 7);

      const projectedWeight = avgWeight + trend * week;
      
      // Confidence interval widens over time
      const confidenceWidth = stdDev * (1 + week * 0.1);

      projections.push({
        date: projectedDate,
        metric: 'weight',
        value: projectedWeight,
        confidenceInterval: {
          lower: projectedWeight - confidenceWidth,
          upper: projectedWeight + confidenceWidth
        }
      });
    }

    return projections;
  }

  /**
   * Generate muscle gain projection
   */
  generateMuscleGainProjection(
    historicalData: ProgressDataPoint[],
    strengthData: Record<string, number[]>,
    weeks: number = 8
  ): Projection[] {
    // Estimate muscle gain from strength progression
    const avgStrengthGain = this.calculateAverageStrengthGain(strengthData);
    
    // Muscle gain rate based on strength gains
    // Beginner: 1-2 lbs/month, Intermediate: 0.5-1 lb/month, Advanced: 0.25-0.5 lb/month
    const muscleGainRate = this.estimateMuscleGainRate(avgStrengthGain);

    const projections: Projection[] = [];
    const startDate = new Date();

    for (let week = 1; week <= weeks; week++) {
      const projectedDate = new Date(startDate);
      projectedDate.setDate(projectedDate.getDate() + week * 7);

      const projectedGain = muscleGainRate * (week / 4); // Convert to monthly rate
      const confidence = Math.max(0.5, 1 - week * 0.05); // Confidence decreases over time

      projections.push({
        date: projectedDate,
        metric: 'muscle',
        value: projectedGain,
        confidenceInterval: {
          lower: projectedGain * (1 - confidence * 0.3),
          upper: projectedGain * (1 + confidence * 0.3)
        }
      });
    }

    return projections;
  }

  /**
   * Generate fat loss projection
   */
  generateFatLossProjection(
    calorieDeficit: number,
    complianceRate: number,
    weeks: number = 8
  ): Projection[] {
    // 3500 calories = 1 lb of fat
    const weeklyFatLoss = (calorieDeficit * 7 * complianceRate) / 3500;

    const projections: Projection[] = [];
    const startDate = new Date();

    for (let week = 1; week <= weeks; week++) {
      const projectedDate = new Date(startDate);
      projectedDate.setDate(projectedDate.getDate() + week * 7);

      const projectedLoss = weeklyFatLoss * week;
      const confidence = Math.max(0.6, 1 - week * 0.04);

      projections.push({
        date: projectedDate,
        metric: 'fat',
        value: -projectedLoss, // Negative for loss
        confidenceInterval: {
          lower: -projectedLoss * (1 + confidence * 0.2),
          upper: -projectedLoss * (1 - confidence * 0.2)
        }
      });
    }

    return projections;
  }

  /**
   * Calculate linear trend
   */
  private calculateLinearTrend(values: number[]): number {
    const n = values.length;
    const xMean = (n - 1) / 2;
    const yMean = values.reduce((sum, v) => sum + v, 0) / n;

    let numerator = 0;
    let denominator = 0;

    for (let i = 0; i < n; i++) {
      numerator += (i - xMean) * (values[i] - yMean);
      denominator += Math.pow(i - xMean, 2);
    }

    return denominator !== 0 ? numerator / denominator : 0;
  }

  /**
   * Calculate standard deviation
   */
  private calculateStdDev(values: number[]): number {
    const mean = values.reduce((sum, v) => sum + v, 0) / values.length;
    const squaredDiffs = values.map(v => Math.pow(v - mean, 2));
    const variance = squaredDiffs.reduce((sum, v) => sum + v, 0) / values.length;
    return Math.sqrt(variance);
  }

  /**
   * Calculate average strength gain
   */
  private calculateAverageStrengthGain(strengthData: Record<string, number[]>): number {
    const gains: number[] = [];

    Object.values(strengthData).forEach(exerciseData => {
      if (exerciseData.length >= 2) {
        const firstValue = exerciseData[0];
        const lastValue = exerciseData[exerciseData.length - 1];
        const gain = (lastValue - firstValue) / firstValue;
        gains.push(gain);
      }
    });

    return gains.length > 0
      ? gains.reduce((sum, g) => sum + g, 0) / gains.length
      : 0;
  }

  /**
   * Estimate muscle gain rate based on strength progression
   */
  private estimateMuscleGainRate(strengthGain: number): number {
    // High strength gains (>20%) = beginner = 1.5 lbs/month
    if (strengthGain > 0.2) return 1.5;
    
    // Moderate gains (10-20%) = intermediate = 0.75 lbs/month
    if (strengthGain > 0.1) return 0.75;
    
    // Low gains (<10%) = advanced = 0.375 lbs/month
    return 0.375;
  }

  /**
   * Update projection based on actual progress
   */
  updateProjection(
    originalProjection: Projection[],
    actualData: ProgressDataPoint[]
  ): Projection[] {
    // Adjust future projections based on actual vs predicted
    const lastActual = actualData[actualData.length - 1];
    const correspondingProjection = originalProjection.find(
      p => Math.abs(new Date(p.date).getTime() - new Date(lastActual.date).getTime()) < 7 * 24 * 60 * 60 * 1000
    );

    if (!correspondingProjection || !lastActual.weight) {
      return originalProjection;
    }

    const error = lastActual.weight - correspondingProjection.value;
    const adjustmentFactor = error / correspondingProjection.value;

    // Adjust future projections
    return originalProjection.map(proj => {
      if (new Date(proj.date) > new Date(lastActual.date)) {
        return {
          ...proj,
          value: proj.value * (1 + adjustmentFactor * 0.5), // 50% correction
          confidenceInterval: {
            lower: proj.confidenceInterval.lower * (1 + adjustmentFactor * 0.5),
            upper: proj.confidenceInterval.upper * (1 + adjustmentFactor * 0.5)
          }
        };
      }
      return proj;
    });
  }
}
