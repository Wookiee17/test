import { config } from "@/config/env";
import { API_ENDPOINTS } from "@/lib/utils";
import { captureApiError } from "@/utils/errorTracking";

export interface KanbanDeal {
  id: string;
  name: string;
  amount: number | null;
  stage: string;
  createDate: string | null;
  closedDate: string | null;
  ownerId: string;
  ownerName: string;
  ownerUserId: string;
  crmDealId: string;
  companyId: string | null;
  companyName: string | null;
  companyDomain: string | null;
  crmRedirectUrl: string | null;
  source: string | null;
  lastInteractionDate: string | null;
  lastInteractionType: string | null;
  lastInteractionSummary: string | null;
}

export interface KanbanStage {
  stageName: string;
  count: number;
  probability: string | null;
  deals: KanbanDeal[];
}

export interface KanbanResponse {
  stages: Record<string, KanbanStage>;
  totalCount: number;
  crmProviderId: string;
}

const PAGE_SIZE = 1000;

async function fetchPage(authToken: string, page: number, t0: number): Promise<KanbanResponse> {
  const res = await fetch(
    `${config.apis.main}/${API_ENDPOINTS.DEAL_PIPELINE}?page=${page}&pageSize=${PAGE_SIZE}`,
    { headers: { authToken, accept: "application/json" } }
  );
  if (!res.ok) {
    if (res.status >= 500 || res.status === 0) {
      captureApiError({
        endpoint: `/${API_ENDPOINTS.DEAL_PIPELINE}`,
        httpStatus: res.status,
        responseTimeMs: Date.now() - t0,
      });
    }
    throw new Error(`Deals pipeline API error: ${res.status}`);
  }
  return res.json();
}

export const dealsApi = {
  getKanban: async (): Promise<KanbanResponse> => {
    const t0 = Date.now();
    const authToken = localStorage.getItem("authToken") ?? "";

    const first = await fetchPage(authToken, 1, t0);
    const { totalCount } = first;

    // Count unique deal IDs in first page
    const seen = new Set<string>();
    Object.values(first.stages).forEach((s) => s.deals.forEach((d) => seen.add(d.id)));

    if (seen.size >= totalCount) {
      return first;
    }

    // Paginate until totalCount reached, merging into the first response
    const merged: KanbanResponse = {
      ...first,
      stages: Object.fromEntries(
        Object.entries(first.stages).map(([k, v]) => [k, { ...v, deals: [...v.deals] }])
      ),
    };

    let page = 2;
    while (seen.size < totalCount) {
      const sizeBefore = seen.size;
      const next = await fetchPage(authToken, page, t0);

      Object.entries(next.stages).forEach(([key, stage]) => {
        if (!merged.stages[key]) {
          merged.stages[key] = { ...stage, deals: [] };
        }
        stage.deals.forEach((d) => {
          if (!seen.has(d.id)) {
            seen.add(d.id);
            merged.stages[key].deals.push(d);
          }
        });
      });

      // No new deals returned — avoid infinite loop
      if (seen.size === sizeBefore) break;
      page++;
    }

    return merged;
  },
};
