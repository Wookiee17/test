export interface DealIntelligenceInsightDto {
  id: string;
  category: string;
  content: string;
  confidenceLevel: string;
}

export interface DealIntelligenceBusinessCaseBlockDto {
  blockType: string;
  content: string;
  sortOrder: number;
}

export interface DealIntelligenceBusinessCaseDto {
  title?: string;
  status?: string;
  shareToken?: string;
  sharedAt?: string;
  blocks: DealIntelligenceBusinessCaseBlockDto[];
}

export interface DealIntelligenceMilestoneDto {
  milestoneType: string;
  detectedDate?: string;
  confidence: string;
}

export interface DealIntelligenceStakeholderDto {
  id: string;
  name?: string;
  email?: string;
  designation?: string;
  side: string;
  role: string;
  engagementScore: number;
  engagementLevel: string;
  emailsSent: number;
  emailsReceived: number;
  meetingsCount: number;
  lastInteractionDate?: string;
}

export interface DealIntelligenceCrmActivityDto {
  id: string;
  type?: string;
  subject?: string;
  timestamp: string;
}

export interface DealIntelligenceQualificationSignalItem {
  status: string;
  evidence?: string;
  isOverridden: boolean;
}

export interface DealIntelligenceDto {
  dealName?: string;
  healthScore: number;
  verdict: string;
  healthTrend: string;
  lastRefreshedAt?: string;
  refreshStatus: string;
  sourceCount: number;
  painPoints: DealIntelligenceInsightDto[];
  businessCase?: DealIntelligenceBusinessCaseDto;
  milestones: DealIntelligenceMilestoneDto[];
  stakeholders: DealIntelligenceStakeholderDto[];
  crmActivities: DealIntelligenceCrmActivityDto[];
  qualificationSignals?: {
    decisionMaker: DealIntelligenceQualificationSignalItem;
    clearNeed: DealIntelligenceQualificationSignalItem;
    needType: DealIntelligenceQualificationSignalItem;
  };
  ghostFlag?: {
    isFlagged: boolean;
    consecutiveOutboundCount: number;
    flaggedAt?: string;
  };
}
