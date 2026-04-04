// ICP (Ideal Customer Profile) TypeScript interfaces
// Aligned with v2.backend.fresh IcpController API responses

export type IcpPersonaStance =
  | "Champion"
  | "Blocker"
  | "Neutral"
  | "Evaluator"
  | "Influencer";

export type IcpDealStatus = "ClosedWon" | "Active" | "ClosedLost";

export interface IcpScoringWeights {
  firmographic: number;
  technographic: number;
  painBehavior: number;
  economic: number;
}

export interface IcpSegment {
  id: string;
  orgId: string;
  icpDefinitionId: string;
  name: string;
  tier: number;
  tierOverride: number | null;
  dealCount: number;
  avgAcv: number | null;
  avgVelocityDays: number | null;
  winRate: number | null;
  firmographicCriteria: Record<string, unknown> | null;
  technographicCriteria: Record<string, unknown> | null;
  painBehaviorCriteria: Record<string, unknown> | null;
  economicCriteria: Record<string, unknown> | null;
  scoringWeights: IcpScoringWeights | null;
  centroid: string | null;
}

export interface IcpDefinition {
  id: string;
  orgId: string;
  name: string;
  description: string | null;
  isDefault: boolean;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
  segments: IcpSegment[];
}

export interface IcpPersonaMapEntry {
  id: string;
  icpSegmentId: string;
  role: string;
  stance: IcpPersonaStance;
  inferredTitlePatterns: string[];
  frequencyPct: number;
  influenceLevel: string | null;
  confidence: number;
}

export interface IcpSegmentDeal {
  id: string;
  orgId: string;
  icpSegmentId: string;
  dealId: string;
  dealName?: string | null;
  fitScore: number;
  status: IcpDealStatus;
  predictedClosureDate: string | null;
  velocityBenchmarkDays: number | null;
  isRepresentative: boolean;
}

export interface IcpSegmentAccount {
  id: string;
  orgId: string;
  icpSegmentId: string;
  companyName: string;
  domain: string | null;
}

// API response shapes
export interface IcpSegmentListResponse {
  icpDefinitions: IcpDefinition[];
}

export interface IcpSegmentDetailResponse {
  segment: IcpSegment;
  personaMap: IcpPersonaMapEntry[];
}

export interface IcpSegmentDealsResponse {
  deals: IcpSegmentDeal[];
}

export interface IcpSegmentAccountsResponse {
  accounts: IcpSegmentAccount[];
}

// Derived / UI types
export interface IcpSegmentCard {
  segment: IcpSegment;
  definitionName: string;
  resolvedTier: 1 | 2 | 3;
  winRatePct: number | null;
  avgAcvFormatted: string;
  avgVelocityFormatted: string;
}

export interface IcpDealsGrouped {
  closedWon: IcpSegmentDeal[];
  active: IcpSegmentDeal[];
  closedLost: IcpSegmentDeal[];
}
