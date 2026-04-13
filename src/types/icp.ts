// ICP (Ideal Customer Profile) TypeScript interfaces
// Aligned with v2.backend.fresh SimpleIcpService — industry and company-size segments

/** Raw row returned by GET api/Icp/simple/iicp or GET api/Icp/simple/sicp */
export interface IcpSimpleSegment {
  id: string;
  tenantId: string;

  /** "IICP" | "SICP" */
  icpType: string;

  /** Industry name (IICP) or size band e.g. "51-200" (SICP) */
  groupKey: string;

  /** Sequential label: I-ICP-1 … or S-ICP-1 … ranked by won count desc */
  label: string;

  // Win / loss
  wonCount: number;
  lostCount: number;
  /** Won / (Won + Lost) × 100 */
  winRatePct: number;

  // ACV (won deals only)
  minAcv: number;
  avgAcv: number;
  maxAcv: number;
  totalAcv: number;

  // Days to close (won deals only)
  minVelocityDays: number;
  avgVelocityDays: number;
  maxVelocityDays: number;

  // Touchpoints — all CRM activities
  minTouchpoints: number;
  avgTouchpoints: number;
  maxTouchpoints: number;
  totalTouchpoints: number;

  // Unique people contacted
  minUniqueContacts: number;
  avgUniqueContacts: number;
  maxUniqueContacts: number;

  // Emails
  minEmails: number;
  avgEmails: number;
  maxEmails: number;
  totalEmails: number;

  // Meetings
  minMeetings: number;
  avgMeetings: number;
  maxMeetings: number;
  totalMeetings: number;

  // Calls
  minCalls: number;
  avgCalls: number;
  maxCalls: number;
  totalCalls: number;

  // Pain points (zeroed in v2 — kept for schema compatibility)
  minConfirmedPains: number;
  avgConfirmedPains: number;
  maxConfirmedPains: number;
  totalConfirmedPains: number;

  computedAt: string;
}

/** Combined response fetched from both /simple/iicp and /simple/sicp */
export interface IcpSimpleData {
  iicp: IcpSimpleSegment[];
  sicp: IcpSimpleSegment[];
}

// ── Detail endpoint types ─────────────────────────────────────────────────────

export interface IcpDetailContact {
  name: string;
  designation: string | null;
  role: string;
  activityCount: number;
}

export interface IcpDetailMilestone {
  milestoneType: string;
  occurredAt: string | null;
}

export interface IcpDetailDeal {
  cdealId: string;
  crmDealId: string | null;
  dealName: string;
  accountName: string | null;
  industry: string | null;
  staffCount: number | null;
  acv: number;
  velocityDays: number | null;
  startDate: string | null;
  closeDate: string | null;
  healthScore: number;
  healthTrend: string;
  stakeholders: IcpDetailContact[];
  milestones: IcpDetailMilestone[];
}

export interface IcpDealRef {
  cdealId: string;
  crmDealId: string | null;
  dealName: string;
  accountName: string | null;
  acv: number | null;
  stage: string;
  staffCount: number | null;
  startDate: string | null;
  closeDate: string | null;
}

export interface IcpRoleSummary {
  role: string;
  count: number;
}

export interface IcpSegmentDetail {
  segment: IcpSimpleSegment;
  deals: IcpDetailDeal[];
  inProgressDeals: IcpDealRef[];
  lostDeals: IcpDealRef[];
  rolesSummary: IcpRoleSummary[];
}
