import config from "@/config/env";

export type DateRangePreset = "daily" | "weekly" | "monthly" | "lifetime" | "custom";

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

// Meetings between Org chart Contacts
// We return the same response shape as ProspectingStatusPerAccountResponse so the UI can reuse it.
export async function fetchMeetingsBetweenOrgAndContacts(range: DateRange, userId?: string): Promise<ProspectingStatusPerAccountResponse> {
  const params: Record<string, string> = { range: range.preset };
  if (range.preset === "custom" && range.startUtc && range.endUtc) {
    params.from = range.startUtc;
    params.to = range.endUtc;
  }
  if (userId) params.userIds = userId;
  type RawContact = {
    ContactId?: string; contactId?: string;
    LastDmSentOn?: string | null; lastDmSentOn?: string | null;
    contactName?: string; ContactName?: string;
    dmSent?: boolean; DmSent?: boolean;
    sentOn?: string | null; SentOn?: string | null;
    id?: string;
    displayName?: string;
    email?: string;
    designation?: string;
    linkedin?: string;
    industry?: string;
    domain?: string | null;

    Designation?: string;
    Linkedin?: string;
    LinkedIn?: string;
    Industry?: string;
    Domain?: string | null;
  };
  type RawItem = {
    companyId?: string; CompanyId?: string;
    companyName?: string; CompanyName?: string;
    // meetings count from API
    meetings?: number; Meetings?: number;
    totalContacts?: number; TotalContacts?: number;
    contacts?: RawContact[]; Contacts?: RawContact[];
    latestDmSentOn?: string | null; LatestDmSentOn?: string | null;
  };
  type RawRes = {
    From?: string; from?: string;
    To?: string; to?: string;
    Count?: number; count?: number;
    Items?: RawItem[]; items?: RawItem[];
    Contacts?: RawContact[]; contacts?: RawContact[];
  };
  const raw = await apiGet<RawRes>("E1F2A3B4", params);
  const list: RawItem[] = (raw?.Items ?? raw?.items ?? []) as RawItem[];

  const normalizeContact = (c: RawContact) => ({
    ContactId: (c?.ContactId ?? c?.contactId ?? c?.displayName ?? c?.email ?? c?.id ?? "").toString(),
    LastDmSentOn: (
      c?.LastDmSentOn ?? c?.lastDmSentOn ?? c?.SentOn ?? c?.sentOn ?? null
    ) as string | null,
    ContactName: (c?.ContactName ?? c?.contactName ?? c?.displayName ?? undefined) as string | undefined,
    DmSent: c?.DmSent ?? c?.dmSent ?? undefined,
    SentOn: c?.SentOn ?? c?.sentOn ?? undefined,
    Email: (c?.email ?? undefined) as string | undefined,
    Designation: (c?.designation ?? c?.Designation ?? undefined) as string | undefined,
    LinkedIn: (c?.linkedin ?? c?.Linkedin ?? c?.LinkedIn ?? undefined) as string | undefined,
    Industry: (c?.industry ?? c?.Industry ?? undefined) as string | undefined,
    Domain: (c?.domain ?? c?.Domain ?? undefined) as string | undefined,
  });

  const topContacts = (raw?.Contacts ?? raw?.contacts ?? []) as RawContact[];

  const items: ProspectingStatusPerAccountItem[] = (topContacts.length > 0
    ? (() => {
        const byIndustry = new Map<string, RawContact[]>();
        for (const c of topContacts) {
          const industry = (c?.industry ?? c?.Industry ?? "Unknown") || "Unknown";
          if (!byIndustry.has(industry)) byIndustry.set(industry, []);
          byIndustry.get(industry)!.push(c);
        }

        const grouped: ProspectingStatusPerAccountItem[] = Array.from(byIndustry.entries()).map(([industry, contacts]) => ({
          CompanyId: industry,
          CompanyName: industry,
          ProspectedCount: contacts.length,
          TotalContacts: contacts.length,
          LatestDmSentOn: null,
          Contacts: contacts.map(normalizeContact),
        })) as ProspectingStatusPerAccountItem[];

        grouped.sort((a, b) => (b.ProspectedCount ?? 0) - (a.ProspectedCount ?? 0));
        return grouped;
      })()
    : list.map((it) => {
        const contacts = (it?.Contacts ?? it?.contacts ?? []).map(normalizeContact);
        return {
          CompanyId: it?.CompanyId ?? it?.companyId ?? "—",
          CompanyName: it?.CompanyName ?? it?.companyName ?? undefined,
          ProspectedCount: (it?.Meetings ?? it?.meetings ?? 0) as number,
          TotalContacts: it?.TotalContacts ?? it?.totalContacts ?? 0,
          LatestDmSentOn: it?.LatestDmSentOn ?? it?.latestDmSentOn ?? null,
          Contacts: contacts,
        } as ProspectingStatusPerAccountItem;
      })) as ProspectingStatusPerAccountItem[];

  return {
    From: raw?.From ?? raw?.from,
    To: raw?.To ?? raw?.to,
    Count: raw?.Count ?? raw?.count,
    Items: items,
  } as ProspectingStatusPerAccountResponse;
}

export async function fetchAccountsWithOrgChartBuiltByUser(range: DateRange, userId?: string): Promise<AccountsWithOrgChartBuiltByUserResponse> {
  const params: Record<string, string> = { range: range.preset };
  if (range.preset === "custom" && range.startUtc && range.endUtc) {
    params.from = range.startUtc;
    params.to = range.endUtc;
  }
  if (userId) params.userIds = userId;
  // Support both old flat item shape and new nested per-user shape with accounts[]
  type RawAccount = {
    id?: string | null;
    Id?: string | null;
    accountId?: string | null;
    AccountId?: string | null;
    name?: string | null;
    Name?: string | null;
    accountName?: string | null;
    AccountName?: string | null;
  };
  type RawItem = {
    // Flat fields (legacy or mixed)
    userId?: string;
    UserId?: string;
    name?: string;
    Name?: string;
    hasBuilt?: boolean;
    HasBuilt?: boolean;
    accountId?: string | null;
    AccountId?: string | null;
    accountName?: string | null;
    AccountName?: string | null;
    lastUpdated?: string | null;
    LastUpdated?: string | null;
    // New nested accounts per user
    accounts?: RawAccount[];
    Accounts?: RawAccount[];
  };
  type RawRes = { from?: string; to?: string; From?: string; To?: string; items?: RawItem[]; Items?: RawItem[] };
  const raw = await apiGet<RawRes>("A1B2C3D4", params);
  const rawList: RawItem[] = raw?.Items ?? raw?.items ?? [];

  // If new shape: items are per-user objects containing accounts[]
  const isNestedPerUser = Array.isArray(rawList) && rawList.some((x) => Array.isArray(x?.accounts) || Array.isArray(x?.Accounts));

  const byUser = new Map<string, { name: string; accounts: Map<string, AccountsWithOrgChartBuiltByUserAccount> }>();

  if (isNestedPerUser) {
    const users = rawList as RawItem[];
    for (const u of users) {
      const built = (u.hasBuilt ?? u.HasBuilt) === true;
      // We only care about users who have built at least one account
      if (!built) continue;
      const userId = (u.userId ?? u.UserId ?? "").toString();
      if (!userId) continue;
      const name = (u.name ?? u.Name ?? "—").toString();
      const last = (u.lastUpdated ?? u.LastUpdated ?? undefined) ?? undefined;
      const accs = (u.accounts ?? u.Accounts ?? []) as RawAccount[];
      if (!Array.isArray(accs) || accs.length === 0) continue;

      if (!byUser.has(userId)) byUser.set(userId, { name, accounts: new Map() });
      const bucket = byUser.get(userId)!;

      for (const a of accs) {
        const key = (
          a.id ?? a.Id ?? a.accountId ?? a.AccountId ?? a.name ?? a.Name ?? a.accountName ?? a.AccountName ?? ""
        ) as string | null;
        if (!key) continue;

        const accountId = (a.id ?? a.Id ?? a.accountId ?? a.AccountId ?? undefined) as string | undefined;
        const accountName = (a.name ?? a.Name ?? a.accountName ?? a.AccountName ?? undefined) as string | undefined;

        const existing = bucket.accounts.get(key);
        if (!existing) {
          bucket.accounts.set(key, {
            AccountId: accountId ?? key,
            AccountName: accountName ?? accountId ?? key,
            LastUpdated: last,
          });
        } else {
          // Keep most recent lastUpdated across duplicates
          const prev = existing.LastUpdated ? Date.parse(existing.LastUpdated) : 0;
          const cur = last ? Date.parse(last) : 0;
          if (cur > prev) existing.LastUpdated = last;
        }
      }
    }
  } else {
    // Legacy/flat list: each row indicates a user-account built event
    const list: RawItem[] = rawList as RawItem[];
    for (const it of list) {
      const built = (it.hasBuilt ?? it.HasBuilt) === true;
      if (!built) continue;
      const userId = (it.userId ?? it.UserId ?? "").toString();
      const name = (it.name ?? it.Name ?? "—").toString();
      if (!userId) continue;
      const accountKey = (it.accountId ?? it.AccountId ?? it.accountName ?? it.AccountName ?? "").toString();
      if (!accountKey) continue;
      const accountName = (it.accountName ?? it.AccountName ?? undefined) ?? undefined;
      const accountId = (it.accountId ?? it.AccountId ?? undefined) ?? undefined;
      const updated = it.lastUpdated ?? it.LastUpdated ?? undefined;

      if (!byUser.has(userId)) byUser.set(userId, { name, accounts: new Map() });
      const u = byUser.get(userId)!;
      const existing = u.accounts.get(accountKey);
      if (!existing) {
        u.accounts.set(accountKey, { AccountId: accountId ?? accountKey, AccountName: accountName ?? accountKey, LastUpdated: updated ?? undefined });
      } else {
        const prev = existing.LastUpdated ? Date.parse(existing.LastUpdated) : 0;
        const cur = updated ? Date.parse(updated) : 0;
        if (cur > prev) existing.LastUpdated = updated ?? undefined;
      }
    }
  }

  const items: AccountsWithOrgChartBuiltByUserItem[] = Array.from(byUser.entries()).map(([userId, v]) => ({
    UserId: userId,
    Name: v.name,
    Accounts: Array.from(v.accounts.values()).sort(
      (a, b) => (b.LastUpdated ? Date.parse(b.LastUpdated) : 0) - (a.LastUpdated ? Date.parse(a.LastUpdated) : 0)
    ),
  }));

  // Sort users by most recent account update desc
  items.sort((a, b) => {
    const aTop = a.Accounts[0]?.LastUpdated ? Date.parse(a.Accounts[0].LastUpdated) : 0;
    const bTop = b.Accounts[0]?.LastUpdated ? Date.parse(b.Accounts[0].LastUpdated) : 0;
    return bTop - aTop;
  });

  return {
    From: raw?.From ?? raw?.from,
    To: raw?.To ?? raw?.to,
    Items: items,
  } as AccountsWithOrgChartBuiltByUserResponse;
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
  return apiGet<CardConfigResponse>("C4D8F1A3", params);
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

export async function fetchTotalDMsKpi(range: DateRange, userId?: string): Promise<TotalDMsKpiResponse> {
  const params: Record<string, string> = { range: range.preset };
  if (range.preset === "custom" && range.startUtc && range.endUtc) {
    params.from = range.startUtc;
    params.to = range.endUtc;
  }
  if (userId) params.userIds = userId;
  type RawKpi = {
    Range?: string; range?: string;
    From?: string; from?: string;
    To?: string; to?: string;
    Count?: number; count?: number;
  };
  const raw = await apiGet<RawKpi>("4659CA33", params);
  // Normalize casing from backend (range/from/to/count) to expected (Range/From/To/Count)
  return {
    Range: raw?.Range ?? raw?.range ?? String(range.preset),
    From: raw?.From ?? raw?.from,
    To: raw?.To ?? raw?.to,
    Count: raw?.Count ?? raw?.count ?? 0,
  };
}

export async function fetchTotalDMsTrend(userId?: string): Promise<TotalDMsTrendResponse> {
  type RawTrend = Partial<Record<string, number>> & {
    Yesterday?: number; yesterday?: number; yDay?: number;
    "7Days"?: number; sevenDays?: number; seven_days?: number; "7days"?: number;
    "14Days"?: number; fourteenDays?: number; fourteen_days?: number; "14days"?: number;
    "30Days"?: number; thirtyDays?: number; thirty_days?: number; "30days"?: number;
    "90Days"?: number; ninetyDays?: number; ninety_days?: number; "90days"?: number;
  };
  const trendParams: Record<string, string> | undefined = userId ? { userIds: userId } : undefined;
  const raw = await apiGet<RawTrend>("4659CA33", trendParams);
  // Support both exact keys and lowercase fallbacks if backend changes casing
  return {
    Yesterday: raw?.Yesterday ?? raw?.yesterday ?? raw?.yDay ?? 0,
    "7Days": raw?.["7Days"] ?? raw?.sevenDays ?? raw?.seven_days ?? raw?.["7days"],
    "14Days": raw?.["14Days"] ?? raw?.fourteenDays ?? raw?.fourteen_days ?? raw?.["14days"],
    "30Days": raw?.["30Days"] ?? raw?.thirtyDays ?? raw?.thirty_days ?? raw?.["30days"],
    "90Days": raw?.["90Days"] ?? raw?.ninetyDays ?? raw?.ninety_days ?? raw?.["90days"],
  } as TotalDMsTrendResponse;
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

export async function fetchDmsPerAccount(range: DateRange, userId?: string): Promise<DmsPerAccountResponse> {
  const params: Record<string, string> = { range: range.preset };
  if (range.preset === "custom" && range.startUtc && range.endUtc) {
    params.from = range.startUtc;
    params.to = range.endUtc;
  }
  if (userId) params.userIds = userId;
  type RawItem = { Account?: string; account?: string; Count?: number; count?: number };
  type RawRes = { From?: string; from?: string; To?: string; to?: string; Items?: RawItem[]; items?: RawItem[] };
  const raw = await apiGet<RawRes>("9F3C21A8", params);
  const list: RawItem[] = (raw?.Items ?? raw?.items ?? []) as RawItem[];
  const items = list.map((it) => ({
    Account: it?.Account ?? it?.account ?? "Unknown",
    Count: it?.Count ?? it?.count ?? 0,
  }));
  return {
    From: raw?.From ?? raw?.from,
    To: raw?.To ?? raw?.to,
    Items: items,
  } as DmsPerAccountResponse;
}

export type DmsByTitleResponse = {
  From?: string;
  To?: string;
  CLevel?: number;
  Director?: number;
  Manager?: number;
  Other?: number;
};

export async function fetchDmsByTitle(range: DateRange, userId?: string): Promise<DmsByTitleResponse> {
  const params: Record<string, string> = { range: range.preset };
  if (range.preset === "custom" && range.startUtc && range.endUtc) {
    params.from = range.startUtc;
    params.to = range.endUtc;
  }
  if (userId) params.userIds = userId;
  type RawRes = {
    From?: string; from?: string;
    To?: string; to?: string;
    CLevel?: number; cLevel?: number; clevel?: number;
    Director?: number; director?: number;
    Manager?: number; manager?: number;
    Other?: number; other?: number;
  };
  const raw = await apiGet<RawRes>("7A52E3F9", params);
  return {
    From: raw?.From ?? raw?.from,
    To: raw?.To ?? raw?.to,
    CLevel: raw?.CLevel ?? raw?.cLevel ?? raw?.clevel ?? 0,
    Director: raw?.Director ?? raw?.director ?? 0,
    Manager: raw?.Manager ?? raw?.manager ?? 0,
    Other: raw?.Other ?? raw?.other ?? 0,
  } as DmsByTitleResponse;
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

export async function fetchContactsPerStage(range: DateRange, userId?: string): Promise<ContactsPerStageResponse> {
  const params: Record<string, string> = { range: range.preset };
  if (range.preset === "custom" && range.startUtc && range.endUtc) {
    params.from = range.startUtc;
    params.to = range.endUtc;
  }
  if (userId) params.userIds = userId;
  type RawItem = { userId?: string; UserId?: string; Name?: string; name?: string; Green?: number; green?: number; Yellow?: number; yellow?: number; Red?: number; red?: number };
  type RawRes = { From?: string; from?: string; To?: string; to?: string; Items?: RawItem[]; items?: RawItem[] };
  const raw = await apiGet<RawRes>("8C4D2A17", params);
  const list: RawItem[] = (raw?.Items ?? raw?.items ?? []) as RawItem[];
  const items = list.map((it) => ({
    UserId: it?.UserId ?? it?.userId,
    Name: it?.Name ?? it?.name ?? "—",
    Green: it?.Green ?? it?.green ?? 0,
    Yellow: it?.Yellow ?? it?.yellow ?? 0,
    Red: it?.Red ?? it?.red ?? 0,
  }));
  return {
    From: raw?.From ?? raw?.from,
    To: raw?.To ?? raw?.to,
    Items: items,
  } as ContactsPerStageResponse;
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

export type AccountsWithOrgChartBuiltByUserAccount = {
  AccountId?: string;
  AccountName?: string;
  LastUpdated?: string;
};

export type AccountsWithOrgChartBuiltByUserItem = {
  UserId: string;
  Name: string;
  Accounts: AccountsWithOrgChartBuiltByUserAccount[];
};

export type AccountsWithOrgChartBuiltByUserResponse = {
  From?: string;
  To?: string;
  Items: AccountsWithOrgChartBuiltByUserItem[];
};

export async function fetchAccountsWithOrgChartBuilt(range: DateRange, userId?: string): Promise<AccountsWithOrgChartBuiltResponse> {
  const params: Record<string, string> = { range: range.preset };
  if (range.preset === "custom" && range.startUtc && range.endUtc) {
    params.from = range.startUtc;
    params.to = range.endUtc;
  }
  if (userId) params.userIds = userId;
  // Support both old (company-centric) and new (user-centric) shapes
  type RawItem = {
    // Old shape
    companyId?: string;
    companyName?: string;
    lastUpdated?: string;
    CompanyId?: string;
    CompanyName?: string;
    LastUpdated?: string;
    // New shape
    userId?: string;
    UserId?: string;
    name?: string;
    Name?: string;
    hasBuilt?: boolean;
    HasBuilt?: boolean;
    accountId?: string | null;
    AccountId?: string | null;
    accountName?: string | null;
    AccountName?: string | null;
  };
  type RawRes = { from?: string; to?: string; From?: string; To?: string; items?: RawItem[]; Items?: RawItem[] };
  const raw = await apiGet<RawRes>("A1B2C3D4", params);
  const list: RawItem[] = (raw?.Items ?? raw?.items ?? []) as RawItem[];
  // Determine if this looks like the new user-centric response
  const looksNewShape = list.some((it) =>
    typeof (it.hasBuilt ?? it.HasBuilt) !== "undefined" ||
    typeof (it.accountId ?? it.AccountId) !== "undefined" ||
    typeof (it.accountName ?? it.AccountName) !== "undefined"
  );

  let items: AccountsWithOrgChartBuiltItem[];
  if (looksNewShape) {
    // New response: aggregate by account (only where hasBuilt === true)
    const byAccount = new Map<string, { name: string; lastUpdated?: string }>();
    for (const it of list) {
      const built = (it.hasBuilt ?? it.HasBuilt) === true;
      if (!built) continue;
      // Prefer accountId as key when present; fallback to accountName
      const key = (it.accountId ?? it.AccountId ?? it.accountName ?? it.AccountName ?? "").toString();
      if (!key) continue;
      const displayName = (it.accountName ?? it.AccountName ?? it.accountId ?? it.AccountId ?? "—").toString();
      const updated = it.lastUpdated ?? it.LastUpdated ?? undefined;
      const existing = byAccount.get(key);
      if (!existing) {
        byAccount.set(key, { name: displayName, lastUpdated: updated });
      } else {
        // Keep the most recent lastUpdated
        const prev = existing.lastUpdated ? Date.parse(existing.lastUpdated) : 0;
        const cur = updated ? Date.parse(updated) : 0;
        if (cur > prev) existing.lastUpdated = updated;
      }
    }
    items = Array.from(byAccount.values()).map((v) => ({
      CompanyId: v.name || "—",
      LastUpdated: v.lastUpdated,
    }));
  } else {
    // Backward compatibility: old company-centric response
    items = list.map((it) => ({
      // Prefer human-friendly companyName, fallback to id
      CompanyId: it?.companyName ?? it?.CompanyName ?? it?.companyId ?? it?.CompanyId ?? "—",
      LastUpdated: it?.lastUpdated ?? it?.LastUpdated,
    }));
  }
  return {
    From: raw?.From ?? raw?.from,
    To: raw?.To ?? raw?.to,
    Items: items,
  } as AccountsWithOrgChartBuiltResponse;
}

export type OrgChartContactsPerAccountUser = {
  UserId: string;
  Name: string;
  ContactCount: number;
};

export type OrgChartContactsPerAccountItem = {
  CompanyId: string;
  ContactCount: number;
  Users?: OrgChartContactsPerAccountUser[];
};

export type OrgChartContactsPerAccountResponse = {
  From?: string;
  To?: string;
  Items: OrgChartContactsPerAccountItem[];
};

export async function fetchOrgChartContactsPerAccount(range: DateRange, userId?: string): Promise<OrgChartContactsPerAccountResponse> {
  const params: Record<string, string> = { range: range.preset };
  if (range.preset === "custom" && range.startUtc && range.endUtc) {
    params.from = range.startUtc;
    params.to = range.endUtc;
  }
  if (userId) params.userIds = userId;
  type RawUser = { userId?: string; UserId?: string; name?: string; Name?: string; contactCount?: number; ContactCount?: number };
  type RawItem = { companyId?: string; companyName?: string; contactCount?: number; CompanyId?: string; CompanyName?: string; ContactCount?: number; users?: RawUser[]; Users?: RawUser[] };
  type RawRes = { from?: string; to?: string; From?: string; To?: string; items?: RawItem[]; Items?: RawItem[] };
  const raw = await apiGet<RawRes>("B2C3D4E5", params);
  const list: RawItem[] = (raw?.Items ?? raw?.items ?? []) as RawItem[];
  const items: OrgChartContactsPerAccountItem[] = list.map((it) => ({
    CompanyId: it?.companyName ?? it?.CompanyName ?? it?.companyId ?? it?.CompanyId ?? "—",
    ContactCount: it?.contactCount ?? it?.ContactCount ?? 0,
    Users: (it?.users ?? it?.Users ?? []).map((u) => ({
      UserId: u?.UserId ?? u?.userId ?? "",
      Name: u?.Name ?? u?.name ?? "—",
      ContactCount: u?.ContactCount ?? u?.contactCount ?? 0,
    })),
  }));
  return {
    From: raw?.From ?? raw?.from,
    To: raw?.To ?? raw?.to,
    Items: items,
  } as OrgChartContactsPerAccountResponse;
}

export type ProspectingStatusContact = {
  ContactId: string;
  LastDmSentOn: string | null;
  // New fields (optional) from updated response
  ContactName?: string;
  DmSent?: boolean;
  SentOn?: string | null;
};

export type ProspectingStatusPerAccountItem = {
  CompanyId: string;
  TotalContacts: number;
  ProspectedCount: number;
  AllProspected?: boolean;
  Contacts?: ProspectingStatusContact[];
  // New optional fields from updated response
  CompanyName?: string;
  LatestDmSentOn?: string | null;
};

export type ProspectingStatusPerAccountResponse = {
  From?: string;
  To?: string;
  // Some implementations may return only an aggregate Count instead of Items[]
  Count?: number;
  Items: ProspectingStatusPerAccountItem[];
};

export async function fetchProspectingStatusPerAccount(range: DateRange, userId?: string): Promise<ProspectingStatusPerAccountResponse> {
  const params: Record<string, string> = { range: range.preset };
  if (range.preset === "custom" && range.startUtc && range.endUtc) {
    params.from = range.startUtc;
    params.to = range.endUtc;
  }
  if (userId) params.userIds = userId;
  type RawContact = {
    ContactId?: string; contactId?: string;
    LastDmSentOn?: string | null; lastDmSentOn?: string | null;
    contactName?: string; ContactName?: string;
    dmSent?: boolean; DmSent?: boolean;
    sentOn?: string | null; SentOn?: string | null;
  };
  type RawItem = {
    companyId?: string; CompanyId?: string;
    companyName?: string; CompanyName?: string;
    totalContacts?: number; TotalContacts?: number;
    prospectedCount?: number; ProspectedCount?: number;
    allProspected?: boolean; AllProspected?: boolean;
    latestDmSentOn?: string | null; LatestDmSentOn?: string | null;
    contacts?: RawContact[]; Contacts?: RawContact[];
  };
  type RawRes = {
    From?: string; from?: string;
    To?: string; to?: string;
    Count?: number; count?: number;
    Items?: RawItem[]; items?: RawItem[];
  };
  console.log("[Reports] Calling C3D4E5F6 with", params);
  const raw = await apiGet<RawRes>("C3D4E5F6", params);
  const list: RawItem[] = (raw?.Items ?? raw?.items ?? []) as RawItem[];
  const items: ProspectingStatusPerAccountItem[] = list.map((it) => {
    const contacts = (it?.Contacts ?? it?.contacts ?? []).map((c) => ({
      ContactId: c?.ContactId ?? c?.contactId ?? "",
      LastDmSentOn: (
        c?.LastDmSentOn ?? c?.lastDmSentOn ?? c?.SentOn ?? c?.sentOn ?? null
      ) as string | null,
      ContactName: c?.ContactName ?? c?.contactName ?? undefined,
      DmSent: c?.DmSent ?? c?.dmSent ?? undefined,
      SentOn: c?.SentOn ?? c?.sentOn ?? undefined,
    }));
    return {
      CompanyId: it?.CompanyId ?? it?.companyId ?? "—",
      CompanyName: it?.CompanyName ?? it?.companyName ?? undefined,
      TotalContacts: it?.TotalContacts ?? it?.totalContacts ?? 0,
      ProspectedCount: it?.ProspectedCount ?? it?.prospectedCount ?? 0,
      AllProspected: it?.AllProspected ?? it?.allProspected,
      LatestDmSentOn: it?.LatestDmSentOn ?? it?.latestDmSentOn ?? null,
      Contacts: contacts,
    } as ProspectingStatusPerAccountItem;
  });
  return {
    From: raw?.From ?? raw?.from,
    To: raw?.To ?? raw?.to,
    Count: raw?.Count ?? raw?.count,
    Items: items,
  } as ProspectingStatusPerAccountResponse;
}

// Voice Notes Per User
export type VoiceNotesPerUserItem = {
  UserId: string;
  UserName: string;
  Count: number;
};

export type VoiceNotesPerUserResponse = {
  From?: string;
  To?: string;
  Items: VoiceNotesPerUserItem[];
};

export async function fetchVoiceNotesPerUser(range: DateRange, userId?: string): Promise<VoiceNotesPerUserResponse> {
  const params: Record<string, string> = { range: range.preset, type: "voice" };
  if (range.preset === "custom" && range.startUtc && range.endUtc) {
    params.from = range.startUtc;
    params.to = range.endUtc;
  }
  if (userId) params.userIds = userId;
  type RawItem = {
    userId?: string; UserId?: string;
    userName?: string; UserName?: string; name?: string; Name?: string;
    totalVoiceNotes?: number; TotalVoiceNotes?: number;
    totalVideoNotes?: number; TotalVideoNotes?: number;
    totalOther?: number; TotalOther?: number;
  };
  type RawRes = {
    from?: string; From?: string;
    to?: string; To?: string;
    items?: RawItem[]; Items?: RawItem[];
  };
  const raw = await apiGet<RawRes>("D4E5F6A7", params);
  const list: RawItem[] = (raw?.Items ?? raw?.items ?? []) as RawItem[];
  const items: VoiceNotesPerUserItem[] = list.map((it) => ({
    UserId: (it?.UserId ?? it?.userId ?? "").toString(),
    UserName: (it?.UserName ?? it?.userName ?? it?.Name ?? it?.name ?? "Unknown").toString(),
    Count: (it?.TotalVoiceNotes ?? it?.totalVoiceNotes ?? 0) as number,
  }));
  return {
    From: raw?.From ?? raw?.from,
    To: raw?.To ?? raw?.to,
    Items: items,
  };
}

// Video Notes Per User
export type VideoNotesPerUserItem = {
  UserId: string;
  UserName: string;
  Count: number;
};

export type VideoNotesPerUserResponse = {
  From?: string;
  To?: string;
  Items: VideoNotesPerUserItem[];
};

export async function fetchVideoNotesPerUser(range: DateRange, userId?: string): Promise<VideoNotesPerUserResponse> {
  const params: Record<string, string> = { range: range.preset, type: "video" };
  if (range.preset === "custom" && range.startUtc && range.endUtc) {
    params.from = range.startUtc;
    params.to = range.endUtc;
  }
  if (userId) params.userIds = userId;
  type RawItem = {
    userId?: string; UserId?: string;
    userName?: string; UserName?: string; name?: string; Name?: string;
    totalVoiceNotes?: number; TotalVoiceNotes?: number;
    totalVideoNotes?: number; TotalVideoNotes?: number;
    totalOther?: number; TotalOther?: number;
  };
  type RawRes = {
    from?: string; From?: string;
    to?: string; To?: string;
    items?: RawItem[]; Items?: RawItem[];
  };
  const raw = await apiGet<RawRes>("D4E5F6A7", params);
  const list: RawItem[] = (raw?.Items ?? raw?.items ?? []) as RawItem[];
  const items: VideoNotesPerUserItem[] = list.map((it) => ({
    UserId: (it?.UserId ?? it?.userId ?? "").toString(),
    UserName: (it?.UserName ?? it?.userName ?? it?.Name ?? it?.name ?? "Unknown").toString(),
    Count: (it?.TotalVideoNotes ?? it?.totalVideoNotes ?? 0) as number,
  }));
  return {
    From: raw?.From ?? raw?.from,
    To: raw?.To ?? raw?.to,
    Items: items,
  };
}

// Generic Notes Per Account (voice & video) - new endpoint E5F6A7B8
export type NotesPerAccountItem = {
  Account: string;
  TotalVoiceNotes: number;
  TotalVideoNotes: number;
  TotalOther: number;
};

export type NotesPerAccountResponse = {
  From?: string;
  To?: string;
  Items: NotesPerAccountItem[];
};

export async function fetchNotesPerAccount(range: DateRange, userId?: string): Promise<NotesPerAccountResponse> {
  const params: Record<string, string> = { range: range.preset };
  if (range.preset === "custom" && range.startUtc && range.endUtc) {
    params.from = range.startUtc;
    params.to = range.endUtc;
  }
  if (userId) params.userIds = userId;
  type RawItem = {
    account?: string; Account?: string;
    totalVoiceNotes?: number; TotalVoiceNotes?: number;
    totalVideoNotes?: number; TotalVideoNotes?: number;
    totalOther?: number; TotalOther?: number;
  };
  type RawRes = {
    from?: string; From?: string;
    to?: string; To?: string;
    items?: RawItem[]; Items?: RawItem[];
  };
  const raw = await apiGet<RawRes>("E5F6A7B8", params);
  const list: RawItem[] = (raw?.Items ?? raw?.items ?? []) as RawItem[];
  const items: NotesPerAccountItem[] = list.map((it) => ({
    Account: (it?.Account ?? it?.account ?? "—").toString(),
    TotalVoiceNotes: (it?.TotalVoiceNotes ?? it?.totalVoiceNotes ?? 0) as number,
    TotalVideoNotes: (it?.TotalVideoNotes ?? it?.totalVideoNotes ?? 0) as number,
    TotalOther: (it?.TotalOther ?? it?.totalOther ?? 0) as number,
  }));
  return {
    From: raw?.From ?? raw?.from,
    To: raw?.To ?? raw?.to,
    Items: items,
  };
}

// DMs Per Account - new detailed API A8F4D2E1, normalized into DmsPerAccountResponse
export async function fetchDmsPerAccountV2(range: DateRange, userId?: string): Promise<DmsPerAccountResponse> {
  const params: Record<string, string> = { range: range.preset };
  if (range.preset === "custom" && range.startUtc && range.endUtc) {
    params.from = range.startUtc;
    params.to = range.endUtc;
  }
  if (userId) params.userIds = userId;
  type RawItem = {
    account?: string; Account?: string;
    totalDMsSent?: number; TotalDMsSent?: number;
  };
  type RawRes = {
    from?: string; From?: string;
    to?: string; To?: string;
    items?: RawItem[]; Items?: RawItem[];
  };
  const raw = await apiGet<RawRes>("A8F4D2E1", params);
  const list: RawItem[] = (raw?.Items ?? raw?.items ?? []) as RawItem[];
  const items: DmsPerAccountItem[] = list.map((it) => ({
    Account: (it?.Account ?? it?.account ?? "Unknown").toString(),
    Count: (it?.TotalDMsSent ?? it?.totalDMsSent ?? 0) as number,
  }));
  return {
    From: raw?.From ?? raw?.from,
    To: raw?.To ?? raw?.to,
    Items: items,
  };
}

export type DmsPerAccountContactDetail = {
  ContactId: string;
  Name?: string;
  Title?: string;
  Email?: string;
  DmCount: number;
};

export type DmsPerAccountUserDetail = {
  UserId: string;
  UserName?: string;
  DmCount: number;
  Contacts: DmsPerAccountContactDetail[];
};

export type DmsPerAccountDetailsItem = {
  Account: string;
  Users: DmsPerAccountUserDetail[];
};

export type DmsPerAccountDetailsResponse = {
  From?: string;
  To?: string;
  Items: DmsPerAccountDetailsItem[];
};

export async function fetchDmsPerAccountDetails(range: DateRange, userId?: string): Promise<DmsPerAccountDetailsResponse> {
  const params: Record<string, string> = { range: range.preset };
  if (range.preset === "custom" && range.startUtc && range.endUtc) {
    params.from = range.startUtc;
    params.to = range.endUtc;
  }
  if (userId) params.userIds = userId;
  type RawContact = {
    contactId?: string; ContactId?: string;
    name?: string; Name?: string;
    title?: string; Title?: string;
    email?: string; Email?: string;
    dmCount?: number; DmCount?: number;
  };
  type RawUser = {
    userId?: string; UserId?: string;
    userName?: string; UserName?: string;
    dmCount?: number; DmCount?: number;
    contacts?: RawContact[]; Contacts?: RawContact[];
  };
  type RawItem = {
    account?: string; Account?: string;
    users?: RawUser[]; Users?: RawUser[];
  };
  type RawRes = {
    from?: string; From?: string;
    to?: string; To?: string;
    items?: RawItem[]; Items?: RawItem[];
  };
  const raw = await apiGet<RawRes>("A8F4D2E1", params);
  const list: RawItem[] = (raw?.Items ?? raw?.items ?? []) as RawItem[];
  const items: DmsPerAccountDetailsItem[] = list.map((it) => {
    const usersRaw = (it?.users ?? it?.Users ?? []) as RawUser[];
    const users: DmsPerAccountUserDetail[] = usersRaw.map((u) => {
      const contactsRaw = (u?.contacts ?? u?.Contacts ?? []) as RawContact[];
      const contacts: DmsPerAccountContactDetail[] = contactsRaw.map((c) => ({
        ContactId: (c?.ContactId ?? c?.contactId ?? "").toString(),
        Name: (c?.Name ?? c?.name ?? undefined) as string | undefined,
        Title: (c?.Title ?? c?.title ?? undefined) as string | undefined,
        Email: (c?.Email ?? c?.email ?? undefined) as string | undefined,
        DmCount: (c?.DmCount ?? c?.dmCount ?? 0) as number,
      }));
      return {
        UserId: (u?.UserId ?? u?.userId ?? "").toString(),
        UserName: (u?.UserName ?? u?.userName ?? undefined) as string | undefined,
        DmCount: (u?.DmCount ?? u?.dmCount ?? 0) as number,
        Contacts: contacts,
      };
    });
    return {
      Account: (it?.Account ?? it?.account ?? "—").toString(),
      Users: users,
    };
  });
  return {
    From: raw?.From ?? raw?.from,
    To: raw?.To ?? raw?.to,
    Items: items,
  };
}

// DMs By Title detailed drilldown shapes (B7C3D9E1)
export type DmsByTitleContactDetail = {
  ContactId: string;
  Name?: string;
  Email?: string;
  Linkedin?: string;
  Title?: string;
  DmCount: number;
};

export type DmsByTitleUserDetail = {
  UserId: string;
  UserName?: string;
  DmCount: number;
  Contacts: DmsByTitleContactDetail[];
};

export type DmsByTitleDetailsItem = {
  TitleBucket: string;
  TotalDMsSent: number;
  Users: DmsByTitleUserDetail[];
};

export type DmsByTitleDetailsResponse = {
  From?: string;
  To?: string;
  Items: DmsByTitleDetailsItem[];
};

export async function fetchDmsByTitleDetails(range: DateRange, userId?: string): Promise<DmsByTitleDetailsResponse> {
  const params: Record<string, string> = { range: range.preset };
  if (range.preset === "custom" && range.startUtc && range.endUtc) {
    params.from = range.startUtc;
    params.to = range.endUtc;
  }
  if (userId) params.userIds = userId;
  type RawContact = {
    contactId?: string; ContactId?: string;
    name?: string; Name?: string;
    email?: string; Email?: string;
    linkedin?: string; Linkedin?: string;
    title?: string; Title?: string;
    dmCount?: number; DmCount?: number;
  };
  type RawUser = {
    userId?: string; UserId?: string;
    userName?: string; UserName?: string;
    dmCount?: number; DmCount?: number;
    contacts?: RawContact[]; Contacts?: RawContact[];
  };
  type RawItem = {
    titleBucket?: string; TitleBucket?: string;
    totalDMsSent?: number; TotalDMsSent?: number;
    users?: RawUser[]; Users?: RawUser[];
  };
  type RawRes = {
    from?: string; From?: string;
    to?: string; To?: string;
    items?: RawItem[]; Items?: RawItem[];
  };
  const raw = await apiGet<RawRes>("B7C3D9E1", params);
  const list: RawItem[] = (raw?.Items ?? raw?.items ?? []) as RawItem[];
  const items: DmsByTitleDetailsItem[] = list.map((it) => {
    const usersRaw = (it?.users ?? it?.Users ?? []) as RawUser[];
    const users: DmsByTitleUserDetail[] = usersRaw.map((u) => {
      const contactsRaw = (u?.contacts ?? u?.Contacts ?? []) as RawContact[];
      const contacts: DmsByTitleContactDetail[] = contactsRaw.map((c) => ({
        ContactId: (c?.ContactId ?? c?.contactId ?? "").toString(),
        Name: (c?.Name ?? c?.name ?? undefined) as string | undefined,
        Email: (c?.Email ?? c?.email ?? undefined) as string | undefined,
        Linkedin: (c?.Linkedin ?? c?.linkedin ?? undefined) as string | undefined,
        Title: (c?.Title ?? c?.title ?? undefined) as string | undefined,
        DmCount: (c?.DmCount ?? c?.dmCount ?? 0) as number,
      }));
      return {
        UserId: (u?.UserId ?? u?.userId ?? "").toString(),
        UserName: (u?.UserName ?? u?.userName ?? undefined) as string | undefined,
        DmCount: (u?.DmCount ?? u?.dmCount ?? 0) as number,
        Contacts: contacts,
      };
    });
    return {
      TitleBucket: (it?.TitleBucket ?? it?.titleBucket ?? "Other").toString(),
      TotalDMsSent: (it?.TotalDMsSent ?? it?.totalDMsSent ?? 0) as number,
      Users: users,
    };
  });
  return {
    From: raw?.From ?? raw?.from,
    To: raw?.To ?? raw?.to,
    Items: items,
  };
}

// DMs By Title - new detailed API B7C3D9E1, normalized into DmsByTitleResponse
export async function fetchDmsByTitleV2(range: DateRange, userId?: string): Promise<DmsByTitleResponse> {
  const params: Record<string, string> = { range: range.preset };
  if (range.preset === "custom" && range.startUtc && range.endUtc) {
    params.from = range.startUtc;
    params.to = range.endUtc;
  }
  if (userId) params.userIds = userId;
  type RawItem = {
    titleBucket?: string; TitleBucket?: string;
    totalDMsSent?: number; TotalDMsSent?: number;
  };
  type RawRes = {
    from?: string; From?: string;
    to?: string; To?: string;
    items?: RawItem[]; Items?: RawItem[];
  };
  const raw = await apiGet<RawRes>("B7C3D9E1", params);
  const list: RawItem[] = (raw?.Items ?? raw?.items ?? []) as RawItem[];

  const norm = (s?: string) => (s ?? "").toLowerCase().replace(/[^a-z0-9]+/g, "");
  const sumFor = (bucketKey: string) =>
    list
      .filter((b) => norm(b.TitleBucket ?? b.titleBucket) === bucketKey)
      .reduce((acc, b) => acc + ((b.TotalDMsSent ?? b.totalDMsSent ?? 0) as number), 0);

  const cLevel = sumFor("clevel");
  const director = sumFor("director");
  const manager = sumFor("manager");
  const other = sumFor("other");

  return {
    From: raw?.From ?? raw?.from,
    To: raw?.To ?? raw?.to,
    CLevel: cLevel,
    Director: director,
    Manager: manager,
    Other: other,
  } as DmsByTitleResponse;
}
