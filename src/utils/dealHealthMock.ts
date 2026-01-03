import type { DealHealthMockDataset, DealHealthModel, DealHealthPriorityBucket } from '@/types/dealHealth';
import rawMock from '@/mock/dealHealth.mock.json';

const createSafeDefault = (): DealHealthModel => ({
  dealId: 'default',
  overall: { score: 0, label: 'No Data' },
  ring: {
    segments: [
      { id: 'outer', label: 'Outer', value: 0, tooltip: { title: 'Outer', lines: ['No data'] } },
      { id: 'middle', label: 'Middle', value: 0, tooltip: { title: 'Middle', lines: ['No data'] } },
      { id: 'inner', label: 'Inner', value: 0, tooltip: { title: 'Inner', lines: ['No data'] } },
    ],
  },
  tab: {
    guidedActions: [],
    dealInsights: [],
    dealScore: { score: 0, bucketId: 'low', summary: 'No data available.' },
    dealScoreFactors: { totalPossibleScore: 100, dimensions: [], buckets: [] },
  },
});

const safeDataset: DealHealthMockDataset = (() => {
  try {
    const candidate = rawMock as unknown as Partial<DealHealthMockDataset>;
    const defaultEntry = candidate?.default;
    const byDealId = candidate?.byDealId;
    if (!defaultEntry || !byDealId || typeof byDealId !== 'object') {
      return { default: createSafeDefault(), byDealId: {} };
    }
    return {
      default: defaultEntry as DealHealthModel,
      byDealId: byDealId as Record<string, DealHealthModel>,
    };
  } catch {
    return { default: createSafeDefault(), byDealId: {} };
  }
})();

export const getDealHealthMockDataset = (): DealHealthMockDataset => safeDataset;

export const getDealHealthForDeal = (dealId?: string | null): DealHealthModel => {
  const trimmed = (dealId || '').trim();
  if (trimmed && safeDataset.byDealId && safeDataset.byDealId[trimmed]) {
    return safeDataset.byDealId[trimmed];
  }
  return safeDataset.default;
};

export const getBucketForScore = (
  score: number,
  buckets: { id: DealHealthPriorityBucket; range: { min: number; max: number } }[]
): DealHealthPriorityBucket => {
  for (const b of buckets) {
    if (score >= b.range.min && score <= b.range.max) {
      return b.id;
    }
  }
  if (score >= 85) return 'high';
  if (score >= 60) return 'medium';
  return 'low';
};
