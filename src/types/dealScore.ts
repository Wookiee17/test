export interface GhostFlagDto {
  isFlagged: boolean;
  consecutiveOutboundCount: number;
  flaggedAt: string | null;
  lastOutboundAt: string | null;
  lastResponseReceivedAt: string | null;
}

export interface QualificationSignalItemDto {
  status: string;
  evidence: string | null;
  isOverridden: boolean;
  conflictFlaggedAt: string | null;
  conflictEvidence: string | null;
}

export interface QualificationSignalsDto {
  decisionMaker: QualificationSignalItemDto;
  clearNeed: QualificationSignalItemDto;
  needType: QualificationSignalItemDto;
}

export interface DealScoreDto {
  dealId: string;
  compositeScore: number;
  riskScore: number;
  engagementQualityScore: number;
  stageVelocityScore: number;
  historicalMatchScore: number;
  icpFitPercentile: number | null;
  icpSegmentName: string | null;
  icpTier: string | null;
  statusLabel: string;
  grade: string;
  scoreDelta: number | null;
  scoreDate: string;
  computedAt: string;
  ghostFlag: GhostFlagDto | null;
  qualificationSignals: QualificationSignalsDto | null;
}

export interface ScorePendingDto {
  status: string;
}

export interface ScoreSnapshotDto {
  scoreDate: string;
  compositeScore: number;
  riskScore: number;
  engagementQualityScore: number;
  stageVelocityScore: number;
  historicalMatchScore: number;
  statusLabel: string;
  grade: string;
  scoreDelta: number | null;
}

export type DealScoreResponse = DealScoreDto | ScorePendingDto;

export function isDealScoreDto(resp: DealScoreResponse): resp is DealScoreDto {
  return 'compositeScore' in resp;
}
