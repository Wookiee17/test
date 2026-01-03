export type DealHealthPriorityBucket = 'high' | 'medium' | 'low';

export interface DealHealthRingSegment {
  id: string;
  label: string;
  value: number;
  tooltip: {
    title: string;
    lines: string[];
  };
}

export interface DealScoreDimension {
  id: string;
  name: string;
  description: string;
  maxPoints: number;
}

export interface DealScoreBucket {
  id: DealHealthPriorityBucket;
  label: string;
  range: {
    min: number;
    max: number;
  };
  meaning: string;
}

export interface DealHealthTabContent {
  guidedActions: {
    id: string;
    title: string;
    description: string;
    priority: DealHealthPriorityBucket;
  }[];
  dealInsights: {
    id: string;
    title: string;
    description: string;
  }[];
  dealScore: {
    score: number;
    bucketId: DealHealthPriorityBucket;
    summary: string;
  };
  dealScoreFactors: {
    totalPossibleScore: number;
    dimensions: DealScoreDimension[];
    buckets: DealScoreBucket[];
  };
}

export interface DealHealthModel {
  dealId: string;
  overall: {
    score: number;
    label: string;
  };
  ring: {
    segments: [DealHealthRingSegment, DealHealthRingSegment, DealHealthRingSegment];
  };
  tab: DealHealthTabContent;
}

export interface DealHealthMockDataset {
  default: DealHealthModel;
  byDealId: Record<string, DealHealthModel>;
}
