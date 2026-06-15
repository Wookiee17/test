import { config } from "@/config/env";
import { API_ENDPOINTS } from "@/lib/utils";
import { captureApiError } from "@/utils/errorTracking";

export interface KanbanDeal {
  id: string;
  name: string;
  amount: number | null;
  stage: string;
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

export const dealsApi = {
  getKanban: async (page = 1, pageSize = 200): Promise<KanbanResponse> => {
    const t0 = Date.now();
    const authToken = localStorage.getItem("authToken") ?? "";
    const res = await fetch(
      `${config.apis.main}/${API_ENDPOINTS.DEAL_PIPELINE}?page=${page}&pageSize=${pageSize}`,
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
  },
};
