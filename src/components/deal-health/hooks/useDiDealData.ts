import { useState, useEffect, useCallback } from "react";
import { handleAuthFailure } from "@/utils/authUtils";
import { API_BASE_URL, API_ENDPOINTS } from "@/lib/utils";

// ── Types ─────────────────────────────────────────────────────────────────────

export interface DiStakeholderItem {
  id: string;
  name?: string;
  email?: string;
  designation?: string;
  side: string;
  role: string;
  isRoleOverridden: boolean;
  engagementScore: number;
  engagementLevel: string;
  emailsSent: number;
  emailsReceived: number;
  callsMade: number;
  callsReceived: number;
  meetingsCount: number;
  responseRate: number;
  lastInteractionDate?: string;
  lastResponseDate?: string;
}

export interface DiMilestoneItem {
  id: string;
  milestoneType: string;
  detectedDate?: string;
  sourceId?: string;
  confidence: string;
}

export interface DiInsightItem {
  id: string;
  category: string;
  content: string;
  confidenceLevel: string;
  verificationStatus: string;
  solutionFit?: string;
  addressedFlag: boolean;
  createdAt: string;
}

export interface DiCrmActivityItem {
  id: string;
  type?: string;
  subject?: string;
  date?: string;
  crmDealId?: string;
}

export interface DiTimelineItem {
  id: string;
  occurredAt?: string;
  type: string;
  subject?: string;
}

export interface DiSummary {
  dealId: string;
  crmDealId: string;
  dealName?: string;
  healthScore: number;
  verdict: string;
  healthTrend: string;
  lastRefreshedAt?: string;
  refreshStatus: string;
  sourceCount: number;
  briteTeam: { id: string; name?: string; email?: string; side: string; role: string; engagementScore: number; lastInteractionDate?: string }[];
  prospectTeam: { id: string; name?: string; email?: string; side: string; role: string; engagementScore: number; lastInteractionDate?: string }[];
  milestones: { milestoneType: string; detectedDate?: string; sourceId?: string }[];
  activityTimeline: { items: DiTimelineItem[]; pagination?: { total: number; page: number; pageSize: number; totalPages: number } } | null;
}

export interface DiDealData {
  summary: DiSummary | null;
  stakeholders: DiStakeholderItem[];
  milestones: DiMilestoneItem[];
  insights: DiInsightItem[];
  crmActivities: DiCrmActivityItem[];
}

interface UseDiDealDataResult {
  data: DiDealData;
  isLoading: boolean;
  errors: Partial<Record<keyof DiDealData, string>>;
  refetch: () => void;
}

function headers(): Record<string, string> {
  return { authToken: localStorage.getItem("authToken") || "" };
}

async function fetchJson<T>(url: string): Promise<T> {
  const res = await fetch(url, { method: "GET", headers: headers() });
  if (res.status === 401) {
    handleAuthFailure();
    throw new Error("Unauthorized");
  }
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return res.json() as Promise<T>;
}

// ── Hook ─────────────────────────────────────────────────────────────────────

export function useDiDealData(dealId: string | null | undefined): UseDiDealDataResult {
  const [data, setData] = useState<DiDealData>({
    summary: null,
    stakeholders: [],
    milestones: [],
    insights: [],
    crmActivities: [],
  });
  const [isLoading, setIsLoading] = useState(false);
  const [errors, setErrors] = useState<Partial<Record<keyof DiDealData, string>>>({});

  const fetchAll = useCallback(async () => {
    if (!dealId) return;
    setIsLoading(true);

    const base = `${API_BASE_URL}/api/di/deals`;
    const errs: Partial<Record<keyof DiDealData, string>> = {};
    const next: DiDealData = {
      summary: null,
      stakeholders: [],
      milestones: [],
      insights: [],
      crmActivities: [],
    };

    // Fetch all in parallel — each is a separate network request (no shared DbContext)
    const [summaryResult, insightsResult, activitiesResult] =
      await Promise.allSettled([
        fetchJson<DiSummary>(
          `${base}/${API_ENDPOINTS.DI_DEAL_SUMMARY}/${dealId}/summary`
        ),
        // fetchJson<{ items: DiStakeholderItem[]; total: number }>(
        //   `${base}/${dealId}/stakeholders/${API_ENDPOINTS.DI_STAKEHOLDERS}`
        // ),
        // fetchJson<{ items: DiMilestoneItem[] }>(
        //   `${base}/${dealId}/milestones/${API_ENDPOINTS.DI_MILESTONES}`
        // ),
        fetchJson<{ items: DiInsightItem[]; pagination: unknown }>(
          `${base}/${dealId}/insights/${API_ENDPOINTS.DI_INSIGHTS}`
        ),
        fetchJson<{ items: DiCrmActivityItem[]; total: number }>(
          `${base}/${API_ENDPOINTS.DI_CRM_ACTIVITIES}/${dealId}/crm-activities`
        ),
      ]);

    if (summaryResult.status === "fulfilled") {
      next.summary = summaryResult.value;
    } else {
      errs.summary = summaryResult.reason?.message ?? "Failed";
    }

    // if (stakeholdersResult.status === "fulfilled") {
    //   next.stakeholders = stakeholdersResult.value?.items ?? [];
    // } else {
    //   errs.stakeholders = stakeholdersResult.reason?.message ?? "Failed";
    // }

    // if (milestonesResult.status === "fulfilled") {
    //   next.milestones = milestonesResult.value?.items ?? [];
    // } else {
    //   errs.milestones = milestonesResult.reason?.message ?? "Failed";
    // }

    if (insightsResult.status === "fulfilled") {
      next.insights = insightsResult.value?.items ?? [];
    } else {
      errs.insights = insightsResult.reason?.message ?? "Failed";
    }

    if (activitiesResult.status === "fulfilled") {
      next.crmActivities = activitiesResult.value?.items ?? [];
    } else {
      errs.crmActivities = activitiesResult.reason?.message ?? "Failed";
    }

    setData(next);
    setErrors(errs);
    setIsLoading(false);
  }, [dealId]);

  useEffect(() => {
    fetchAll();
  }, [fetchAll]);

  return { data, isLoading, errors, refetch: fetchAll };
}
