import { LoadingMetrics, LayoutShift } from '@/types/loading';

class PerformanceTracker {
  private metrics: LoadingMetrics[] = [];
  private layoutShifts: LayoutShift[] = [];
  private startTimes: Record<string, number> = {};

  // Timing methods
  startTiming = (cardId: string, phase: string): void => {
    const key = `${cardId}-${phase}`;
    this.startTimes[key] = Date.now();
  };

  endTiming = (cardId: string, phase: string): number | undefined => {
    const key = `${cardId}-${phase}`;
    const startTime = this.startTimes[key];
    if (!startTime) return undefined;

    const endTime = Date.now();
    const duration = endTime - startTime;
    
    // Clean up start time
    delete this.startTimes[key];
    
    return duration;
  };

  getTiming = (cardId: string, phase: string): number | undefined => {
    const key = `${cardId}-${phase}`;
    const startTime = this.startTimes[key];
    if (!startTime) return undefined;
    
    return Date.now() - startTime;
  };

  // Metrics recording
  recordMetric = (metric: LoadingMetrics): void => {
    this.metrics.push(metric);
  };

  recordLayoutShift = (shift: LayoutShift): void => {
    this.layoutShifts.push(shift);
  };

  // Metrics retrieval
  getMetrics = (cardId?: string): LoadingMetrics[] => {
    if (cardId) {
      return this.metrics.filter(metric => metric.cardId === cardId);
    }
    return [...this.metrics];
  };

  getLayoutShifts = (cardId?: string): LayoutShift[] => {
    if (cardId) {
      return this.layoutShifts.filter(shift => shift.cardId === cardId);
    }
    return [...this.layoutShifts];
  };

  // Performance calculations
  getAverageLoadTime = (): number => {
    if (this.metrics.length === 0) return 0;
    
    const totalTime = this.metrics.reduce((sum, metric) => sum + metric.totalTime, 0);
    return totalTime / this.metrics.length;
  };

  getSuccessRate = (): number => {
    if (this.metrics.length === 0) return 0;
    
    const successfulMetrics = this.metrics.filter(metric => metric.success);
    return (successfulMetrics.length / this.metrics.length) * 100;
  };

  getTotalLayoutShift = (): number => {
    return this.layoutShifts.reduce((total, shift) => total + shift.shiftAmount, 0);
  };

  getLayoutStabilityScore = (): number => {
    if (this.layoutShifts.length === 0) return 1.0; // Perfect score
    
    const totalShift = this.getTotalLayoutShift();
    const maxAcceptableShift = 10; // 10px threshold from requirements
    
    // Score decreases as shift increases, but never goes below 0
    const score = Math.max(0, 1 - (totalShift / maxAcceptableShift));
    return score;
  };

  // Card-specific metrics
  getCardMetrics = (cardId: string): {
    loadTime: number;
    success: boolean;
    shiftAmount: number;
    transitionTime: number;
  } => {
    const cardMetrics = this.getMetrics(cardId);
    const cardShifts = this.getLayoutShifts(cardId);
    
    if (cardMetrics.length === 0) {
      return {
        loadTime: 0,
        success: false,
        shiftAmount: 0,
        transitionTime: 0
      };
    }

    const latestMetric = cardMetrics[cardMetrics.length - 1];
    const totalShift = cardShifts.reduce((total, shift) => total + shift.shiftAmount, 0);

    return {
      loadTime: latestMetric.totalTime,
      success: latestMetric.success,
      shiftAmount: totalShift,
      transitionTime: latestMetric.transitionTime
    };
  };

  // Performance thresholds validation
  validatePerformanceThresholds = (): {
    skeletonAppearance: boolean;
    transitionTime: boolean;
    layoutStability: boolean;
    successRate: boolean;
  } => {
    const avgLoadTime = this.getAverageLoadTime();
    const layoutScore = this.getLayoutStabilityScore();
    const successRate = this.getSuccessRate();

    return {
      skeletonAppearance: avgLoadTime <= 1000, // <1s
      transitionTime: this.metrics.every(m => m.transitionTime <= 500), // <500ms
      layoutStability: layoutScore >= 0.9, // <10px shifts
      successRate: successRate >= 90 // 90% success rate
    };
  };

  // Debug and monitoring
  getPerformanceReport = (): {
    summary: {
      totalCards: number;
      averageLoadTime: number;
      successRate: number;
      layoutStabilityScore: number;
    };
    cardDetails: Array<{
      cardId: string;
      loadTime: number;
      success: boolean;
      shiftAmount: number;
      transitionTime: number;
    }>;
    thresholds: {
      skeletonAppearance: boolean;
      transitionTime: boolean;
      layoutStability: boolean;
      successRate: boolean;
    };
    issues: string[];
  } => {
    const thresholds = this.validatePerformanceThresholds();
    const issues: string[] = [];

    if (!thresholds.skeletonAppearance) {
      issues.push('Skeleton appearance time exceeds 1 second threshold');
    }
    if (!thresholds.transitionTime) {
      issues.push('Transition time exceeds 500ms threshold');
    }
    if (!thresholds.layoutStability) {
      issues.push('Layout stability below 90% (excessive layout shifts)');
    }
    if (!thresholds.successRate) {
      issues.push('Success rate below 90%');
    }

    const cardIds = [...new Set(this.metrics.map(m => m.cardId))];
    const cardDetails = cardIds.map(cardId => ({
      cardId,
      ...this.getCardMetrics(cardId)
    }));

    return {
      summary: {
        totalCards: cardIds.length,
        averageLoadTime: this.getAverageLoadTime(),
        successRate: this.getSuccessRate(),
        layoutStabilityScore: this.getLayoutStabilityScore()
      },
      cardDetails,
      thresholds,
      issues
    };
  };

  // Reset methods
  reset = (): void => {
    this.metrics = [];
    this.layoutShifts = [];
    this.startTimes = {};
  };

  resetCard = (cardId: string): void => {
    this.metrics = this.metrics.filter(metric => metric.cardId !== cardId);
    this.layoutShifts = this.layoutShifts.filter(shift => shift.cardId !== cardId);
    
    // Remove start times for this card
    Object.keys(this.startTimes).forEach(key => {
      if (key.startsWith(`${cardId}-`)) {
        delete this.startTimes[key];
      }
    });
  };
}

// Singleton instance
export const performanceTracker = new PerformanceTracker();

// Utility functions for common performance tracking
export const startCardLoading = (cardId: string): void => {
  performanceTracker.startTiming(cardId, 'loading');
};

export const completeCardLoading = (cardId: string, success: boolean = true): void => {
  const loadTime = performanceTracker.endTiming(cardId, 'loading');
  const transitionTime = performanceTracker.getTiming(cardId, 'transition') || 0;
  
  if (loadTime !== undefined) {
    performanceTracker.recordMetric({
      cardId,
      skeletonAppearTime: 0, // Would be tracked when skeleton first appears
      dataLoadTime: loadTime,
      transitionTime,
      totalTime: loadTime + transitionTime,
      success
    });
  }
};

export const recordLayoutShift = (
  cardId: string, 
  beforeHeight: number, 
  afterHeight: number
): void => {
  const shiftAmount = Math.abs(afterHeight - beforeHeight);
  
  performanceTracker.recordLayoutShift({
    cardId,
    beforeHeight,
    afterHeight,
    shiftAmount,
    timestamp: Date.now()
  });
};

export const startTransition = (cardId: string): void => {
  performanceTracker.startTiming(cardId, 'transition');
};

export const completeTransition = (cardId: string): void => {
  performanceTracker.endTiming(cardId, 'transition');
};

export default performanceTracker;
