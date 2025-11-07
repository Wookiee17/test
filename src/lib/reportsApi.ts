import config from "@/config/env";

export type DateRangePreset = "daily" | "weekly" | "monthly" | "custom";

export type DateRange = {
  preset: DateRangePreset;
  startUtc?: string;
  endUtc?: string;
};

export type ReportCardConfig = {
  id: string;
  enabled: boolean;
  title?: string;
};

export type CardConfigResponse = {
  cards: ReportCardConfig[];
};

function getBaseUrl(): string {
  const fromLS = typeof window !== "undefined" ? localStorage.getItem("BASE_URL") : null;
  if (fromLS && fromLS.trim().length > 0) return fromLS;
  return config.api.baseUrl || "";
}

function getAuthToken(): string {
  if (typeof window !== "undefined") {
    return localStorage.getItem("authToken") || "";
  }
  return "";
}

async function apiGet<T>(endpointId: string, params?: Record<string, string | number | boolean | undefined>): Promise<T> {
  const base = getBaseUrl();
  const qs = params
    ? "?" + Object.entries(params)
        .filter(([, v]) => v !== undefined && v !== null)
        .map(([k, v]) => `${encodeURIComponent(k)}=${encodeURIComponent(String(v))}`)
        .join("&")
    : "";
  const res = await fetch(`${base}/${endpointId}${qs}`, {
    method: "GET",
    headers: {
      accept: "application/json",
      authToken: getAuthToken(),
      "Content-Type": "application/json",
      "x-client": "saleslife",
    },
  });
  if (!res.ok) {
    const text = await res.text().catch(() => "");
    throw new Error(`GET ${endpointId} failed: ${res.status} ${text}`);
  }
  return res.json() as Promise<T>;
}

export async function fetchCardConfig(dateRange: DateRange): Promise<CardConfigResponse> {
  const params: Record<string, string> = { range: dateRange.preset };
  if (dateRange.preset === "custom" && dateRange.startUtc && dateRange.endUtc) {
    params.start = dateRange.startUtc;
    params.end = dateRange.endUtc;
  }
  return apiGet<CardConfigResponse>("2EAE28A9", params);
}

export type TotalDMsKpiResponse = {
  Range: string;
  From?: string;
  To?: string;
  Count: number;
};

export type TotalDMsTrendResponse = {
  Yesterday?: number;
  "7Days"?: number;
  "14Days"?: number;
  "30Days"?: number;
  "90Days"?: number;
};

export async function fetchTotalDMsKpi(range: DateRange): Promise<TotalDMsKpiResponse> {
  const params: Record<string, string> = { range: range.preset };
  if (range.preset === "custom" && range.startUtc && range.endUtc) {
    params.from = range.startUtc;
    params.to = range.endUtc;
  }
  return apiGet<TotalDMsKpiResponse>("4659CA33", params);
}

export async function fetchTotalDMsTrend(): Promise<TotalDMsTrendResponse> {
  return apiGet<TotalDMsTrendResponse>("4659CA33");
}

export type DmsPerAccountItem = {
  Account: string;
  Count: number;
};

export type DmsPerAccountResponse = {
  From?: string;
  To?: string;
  Items: DmsPerAccountItem[];
};

export async function fetchDmsPerAccount(range: DateRange): Promise<DmsPerAccountResponse> {
  const params: Record<string, string> = { range: range.preset };
  if (range.preset === "custom" && range.startUtc && range.endUtc) {
    params.from = range.startUtc;
    params.to = range.endUtc;
  }
  return apiGet<DmsPerAccountResponse>("9F3C21A8", params);
}

export type DmsByTitleResponse = {
  From?: string;
  To?: string;
  CLevel?: number;
  Director?: number;
  Manager?: number;
  Other?: number;
};

export async function fetchDmsByTitle(range: DateRange): Promise<DmsByTitleResponse> {
  const params: Record<string, string> = { range: range.preset };
  if (range.preset === "custom" && range.startUtc && range.endUtc) {
    params.from = range.startUtc;
    params.to = range.endUtc;
  }
  return apiGet<DmsByTitleResponse>("7A52E3F9", params);
}

export type ContactsPerStageItem = {
  UserId?: string;
  Name?: string;
  Green?: number;
  Yellow?: number;
  Red?: number;
};

export type ContactsPerStageResponse = {
  From?: string;
  To?: string;
  Items: ContactsPerStageItem[];
};

export async function fetchContactsPerStage(range: DateRange): Promise<ContactsPerStageResponse> {
  const params: Record<string, string> = { range: range.preset };
  if (range.preset === "custom" && range.startUtc && range.endUtc) {
    params.from = range.startUtc;
    params.to = range.endUtc;
  }
  return apiGet<ContactsPerStageResponse>("8C4D2A17", params);
}

export type AccountsWithOrgChartBuiltItem = {
  CompanyId: string;
  LastUpdated?: string;
};

export type AccountsWithOrgChartBuiltResponse = {
  From?: string;
  To?: string;
  Items: AccountsWithOrgChartBuiltItem[];
};

export async function fetchAccountsWithOrgChartBuilt(range: DateRange): Promise<AccountsWithOrgChartBuiltResponse> {
  const params: Record<string, string> = { range: range.preset };
  if (range.preset === "custom" && range.startUtc && range.endUtc) {
    params.from = range.startUtc;
    params.to = range.endUtc;
  }
  return apiGet<AccountsWithOrgChartBuiltResponse>("A1B2C3D4", params);
}

export type OrgChartContactsPerAccountItem = {
  CompanyId: string;
  ContactCount: number;
};

export type OrgChartContactsPerAccountResponse = {
  From?: string;
  To?: string;
  Items: OrgChartContactsPerAccountItem[];
};

export async function fetchOrgChartContactsPerAccount(range: DateRange): Promise<OrgChartContactsPerAccountResponse> {
  const params: Record<string, string> = { range: range.preset };
  if (range.preset === "custom" && range.startUtc && range.endUtc) {
    params.from = range.startUtc;
    params.to = range.endUtc;
  }
  return apiGet<OrgChartContactsPerAccountResponse>("B2C3D4E5", params);
}

export type ProspectingStatusContact = {
  ContactId: string;
  LastDmSentOn: string | null;
};

export type ProspectingStatusPerAccountItem = {
  CompanyId: string;
  TotalContacts: number;
  ProspectedCount: number;
  AllProspected?: boolean;
  Contacts?: ProspectingStatusContact[];
};

export type ProspectingStatusPerAccountResponse = {
  From?: string;
  To?: string;
  Items: ProspectingStatusPerAccountItem[];
};

export async function fetchProspectingStatusPerAccount(range: DateRange): Promise<ProspectingStatusPerAccountResponse> {
  const params: Record<string, string> = { range: range.preset };
  if (range.preset === "custom" && range.startUtc && range.endUtc) {
    params.from = range.startUtc;
    params.to = range.endUtc;
  }
  return apiGet<ProspectingStatusPerAccountResponse>("C3D4E5F6", params);
}
