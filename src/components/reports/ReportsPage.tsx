import React, { useEffect, useMemo, useState } from "react";
import { type DateRange, type DateRangePreset } from "@/lib/reportsApi";
import { API_BASE_URL } from "@/lib/utils";
import { MessageSquare, BookCheck, Group, Handshake, ShieldAlert } from "lucide-react";
import UserFilterSelect from "@/components/reports/UserFilterSelect";
import { trackEvent } from "@/utils/tracking";
import TotalDMsCard from "@/components/reports/cards/TotalDMsCard";
import DmsPerAccountCard from "@/components/reports/cards/DmsPerAccountCard";
import DmsByTitleCard from "@/components/reports/cards/DmsByTitleCard";
import ContactsPerStageCard from "@/components/reports/cards/ContactsPerStageCard";
import AccountsWithOrgChartBuiltCard from "@/components/reports/cards/AccountsWithOrgChartBuiltCard";
import OrgChartContactsPerAccountCard from "@/components/reports/cards/OrgChartContactsPerAccountCard";
import ProspectingStatusPerAccountCard from "@/components/reports/cards/ProspectingStatusPerAccountCard";
import MeetingsBetweenOrgAndContactsCard from "@/components/reports/cards/MeetingsBetweenOrgAndContactsCard";
import VoiceNotesPerUserCard from "@/components/reports/cards/VoiceNotesPerUserCard";
import VideoNotesPerUserCard from "@/components/reports/cards/VideoNotesPerUserCard";
// SAL-130: Team-wide competitor & objection signal log
import { TeamSignalsLog } from "@/components/reports/TeamSignalsLog";

const presetOptions: Array<{ value: DateRangePreset; label: string }> = [
  { value: "daily", label: "Daily" },
  { value: "weekly", label: "Weekly" },
  { value: "monthly", label: "Monthly" },
  { value: "lifetime", label: "Lifetime" },
  { value: "custom", label: "Custom" },
];

type ReportsTabKey = "DMs" | "Prospecting" | "OrgCharts" | "Deals" | "Signals";

const reportTabs: Array<{ id: ReportsTabKey; label: string }> = [
  { id: "DMs", label: "DMs" },
  { id: "Prospecting", label: "Prospecting" },
  { id: "OrgCharts", label: "Org Charts" },
  { id: "Deals", label: "Deals" },
  // SAL-130: Team-wide competitor & objection signal log
  { id: "Signals", label: "Signals" },
];

const ReportsPage: React.FC = () => {
  const [preset, setPreset] = useState<DateRangePreset>("weekly");
  const [customStart, setCustomStart] = useState<string>("");
  const [customEnd, setCustomEnd] = useState<string>("");
  const [customError, setCustomError] = useState<string>("");
  const [isChartsRefreshing, setIsChartsRefreshing] = useState<boolean>(false);
  const [activeTab, setActiveTab] = useState<ReportsTabKey>("DMs");
  const [selectedUserIds, setSelectedUserIds] = useState<string[]>([]);

  // Helper: format a UTC date to input[type=date] value (YYYY-MM-DD)
  const toInputDateUtc = (d: Date) => {
    const y = d.getUTCFullYear();
    const m = String(d.getUTCMonth() + 1).padStart(2, "0");
    const day = String(d.getUTCDate()).padStart(2, "0");
    return `${y}-${m}-${day}`;
  };

  // When user clicks a preset, handle defaulting of custom dates
  const handlePresetClick = (value: DateRangePreset) => {
    if (value === "custom") {
      // If no custom dates selected yet, default to last 7 days
      if (!customStart || !customEnd) {
        const todayUtc = new Date();
        const startUtc = new Date(Date.UTC(
          todayUtc.getUTCFullYear(),
          todayUtc.getUTCMonth(),
          todayUtc.getUTCDate() - 6, // inclusive last 7 days
          0, 0, 0
        ));
        const endUtc = new Date(Date.UTC(
          todayUtc.getUTCFullYear(),
          todayUtc.getUTCMonth(),
          todayUtc.getUTCDate(),
          23, 59, 59
        ));
        setCustomStart(toInputDateUtc(startUtc));
        setCustomEnd(toInputDateUtc(endUtc));
      }
    }
    setPreset(value);
  };

  const toUtcIso = (dateStr: string, endOfDay = false) => {
    if (!dateStr) return undefined;
    const d = new Date(dateStr + "T00:00:00Z");
    if (Number.isNaN(d.getTime())) return undefined;
    const year = d.getUTCFullYear();
    const month = d.getUTCMonth();
    const day = d.getUTCDate();
    const h = endOfDay ? 23 : 0;
    const m = endOfDay ? 59 : 0;
    const s = endOfDay ? 59 : 0;
    return new Date(Date.UTC(year, month, day, h, m, s)).toISOString();
  };

  const dateRange: DateRange = useMemo(() => {
    if (preset !== "custom") return { preset };
    // Validate custom dates
    let err = "";
    if ((customStart && !customEnd) || (!customStart && customEnd)) {
      err = "Please select both start and end dates";
    } else if (customStart && customEnd) {
      const s = new Date(customStart + "T00:00:00Z");
      const e = new Date(customEnd + "T00:00:00Z");
      if (s.getTime() > e.getTime()) {
        err = "Start date must be before or equal to end date";
      }
    }
    setCustomError(err);
    if (err) return { preset: "custom" };
    const startUtc = toUtcIso(customStart, false);
    const endUtc = toUtcIso(customEnd, true);
    return { preset: "custom", startUtc, endUtc };
  }, [preset, customStart, customEnd]);

  const handleUserSelect = (userIds: string[]) => {
    setSelectedUserIds(userIds);
    trackEvent({ page: "Reports", element: "UserFilter", pageAction: userIds.length ? "selected" : "cleared" });
  };

  // Comma-joined user IDs for API calls, or undefined for "All Users"
  const userIdParam = selectedUserIds.length > 0 ? selectedUserIds.join(",") : undefined;

  // Visual top progress indicator whenever the charts are refreshing based on dateRange changes
  useEffect(() => {
    setIsChartsRefreshing(true);
    const t = setTimeout(() => setIsChartsRefreshing(false), 1200);
    return () => clearTimeout(t);
  }, [dateRange.preset, dateRange.startUtc, dateRange.endUtc]);

  type CardsApiItem = {
    id: string;
    name?: string;
    title?: string;
    description?: string;
    cardType?: string;
    CardType?: string;
    showSequence?: number;
    ShowSequence?: number;
  };
  const [availableCards, setAvailableCards] = useState<CardsApiItem[]>([]);
  const [isLoadingCards, setIsLoadingCards] = useState<boolean>(false);

  // Normalize string to compare names robustly
  const norm = (s?: string) => (s || "").toLowerCase().replace(/[^a-z0-9]+/g, "").trim();

  // Map normalized names to internal component IDs
  const nameToId = useMemo<Record<string, string>>(() => ({
    [norm("Total DMs")]: "TotalDMs",
    [norm("Total Dms")]: "TotalDMs",
    [norm("DMs per Account")]: "DMsPerAccount",
    [norm("DMs by Title")]: "DMsByTitle",
    [norm("Contacts per Stage")]: "ContactsPerStage",
    [norm("Accounts with Org Chart Built")]: "AccountsWithOrgChartBuilt",
    [norm("Org Chart Contacts per Account")]: "OrgChartContactsPerAccount",
    [norm("Prospecting Status per Account")]: "ProspectingStatusPerAccount",
    [norm("Meetings between Org and Contacts")]: "MeetingsBetweenOrgAndContacts",
    [norm("Meetings between Org chart Contacts")]: "MeetingsBetweenOrgAndContacts",
    [norm("Voice Notes per User")]: "VoiceNotesPerUser",
    [norm("Video Notes per User")]: "VideoNotesPerUser",
    [norm("Total voice notes")]: "TotalVoiceNotes",
    [norm("Total video notes")]: "TotalVideoNotes",
  }), []);

  useEffect(() => {
    const fetchCards = async () => {
      setIsLoadingCards(true);
      try {
        const token = localStorage.getItem("authToken") || "";
        // We can pass the same range preset to align with reports period
        const res = await fetch(`${API_BASE_URL}/2EAE28A9?range=${encodeURIComponent(preset)}`, {
          method: "GET",
          headers: { "Content-Type": "application/json", authToken: token },
        });
        if (!res.ok) throw new Error(`Cards fetch failed: ${res.status}`);
        const data = await res.json();
        const list: CardsApiItem[] = Array.isArray(data) ? data : (data?.cards ?? data?.Cards ?? []);
        setAvailableCards(list);
      } catch (e) {
        console.warn("Failed to fetch cards for ReportsPage", e);
        setAvailableCards([]);
      } finally {
        setIsLoadingCards(false);
      }
    };
    fetchCards();
  }, [preset]);

  const analyticsCardIds = useMemo(() => {
    const sorted = [...availableCards]
      .sort((a, b) => {
        const sa = (a.showSequence ?? a.ShowSequence ?? 0) as number;
        const sb = (b.showSequence ?? b.ShowSequence ?? 0) as number;
        return sa - sb;
      });

    return sorted
      .map((c) => nameToId[norm(c.name || c.title)])
      .filter((id): id is string => Boolean(id));
  }, [availableCards, nameToId]);

  const getTabsForCard = (id: string): ReportsTabKey[] => {
    switch (id) {
      case "TotalDMs":
      case "DMsPerAccount":
      case "DMsByTitle":
      case "TotalVoiceNotes":
      case "VoiceNotesPerUser":
      case "TotalVideoNotes":
      case "VideoNotesPerUser":
        return ["DMs"];
      case "ContactsPerStage":
      case "ProspectingStatusPerAccount":
        return ["Prospecting"];
      case "AccountsWithOrgChartBuilt":
      case "OrgChartContactsPerAccount":
        return ["OrgCharts"];
      case "MeetingsBetweenOrgAndContacts":
        return ["Deals"];
      default:
        return ["Deals"];
    }
  };

  const getTabIcon = (tab: ReportsTabKey) => {
    switch (tab) {
      case "DMs":
        return <MessageSquare className="h-3.5 w-3.5 text-teams-accent" />;
      case "Prospecting":
        return <BookCheck className="h-3.5 w-3.5 text-teams-accent" />;
      case "OrgCharts":
        return <Group className="h-3.5 w-3.5 text-teams-accent" />;
      case "Signals":
        return <ShieldAlert className="h-3.5 w-3.5 text-teams-accent" />;
      case "Deals":
      default:
        return <Handshake className="h-3.5 w-3.5 text-teams-accent" />;
    }
  };

  return (
    <div className="flex h-full w-full bg-gradient-to-br from-teams-background via-teams-background to-teams-surface text-teams-foreground">
      <div className="flex-1 overflow-auto">
        <div className="flex items-center justify-between border-b border-teams-border/50 bg-teams-surface/50 backdrop-blur-sm px-6 py-4 shadow-sm">
          <div>
            <div className="text-xs font-bold bg-gradient-to-r from-teams-accent to-purple-500 bg-clip-text text-transparent">Reports Overview</div>
            <div className="text-xs text-teams-muted mt-0.5">Analytics and insights for your sales activities</div>
          </div>
          <div className="flex items-center gap-3">
            <UserFilterSelect
              selectedUserIds={selectedUserIds}
              onSelect={handleUserSelect}
            />
            <div className="flex items-center gap-2 rounded-full border border-teams-border/60 bg-teams-surface/40 p-1 shadow-sm">
              {presetOptions.map((o) => (
                <button
                  key={o.value}
                  type="button"
                  className={
                    "px-3 py-1.5 text-xs rounded-full font-medium transition-all duration-200 focus:outline-none focus-visible:ring-2 " +
                    (preset === o.value
                      ? "bg-teams-accent/20 text-teams-accent border border-teams-accent/40 shadow-sm"
                      : "text-teams-muted hover:text-teams-foreground hover:bg-teams-hover/60")
                  }
                  aria-pressed={preset === o.value}
                  aria-current={preset === o.value ? "true" : undefined}
                  onClick={() => handlePresetClick(o.value)}
                >
                  {o.label}
                </button>
              ))}
            </div>
            {preset === "custom" && (
              <div className="flex items-center gap-2">
                <input
                  type="date"
                  className="rounded-lg border border-teams-border/50 bg-teams-surface/80 px-3 py-1.5 text-xs font-medium focus:outline-none focus:ring-2 focus:ring-teams-accent focus:border-teams-accent transition-all"
                  value={customStart}
                  onChange={(e) => setCustomStart(e.target.value)}
                  aria-label="Custom start date (UTC)"
                  aria-invalid={!!customError}
                  max={customEnd || undefined}
                />
                <span className="text-xs text-teams-muted font-medium">to</span>
                <input
                  type="date"
                  className="rounded-lg border border-teams-border/50 bg-teams-surface/80 px-3 py-1.5 text-xs font-medium focus:outline-none focus:ring-2 focus:ring-teams-accent focus:border-teams-accent transition-all"
                  value={customEnd}
                  onChange={(e) => setCustomEnd(e.target.value)}
                  aria-label="Custom end date (UTC)"
                  aria-invalid={!!customError}
                  min={customStart || undefined}
                />
                {customError && (
                  <span className="ml-2 text-[11px] text-red-500 bg-red-500/10 px-2 py-1 rounded-md">{customError}</span>
                )}
              </div>
            )}
          </div>
        </div>
        <div className="p-6">
          {isChartsRefreshing && (
            <div className="mb-4 h-1 w-full overflow-hidden rounded bg-teams-border/40">
              <div className="h-full w-1/3 animate-[progress_1.2s_ease_infinite] bg-gradient-to-r from-teams-accent/60 via-purple-500/60 to-teams-accent/60" />
            </div>
          )}
          <div className="mb-4 flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
            <div className="flex flex-wrap items-center gap-2 rounded-full border border-teams-border/60 bg-teams-surface/60 p-1 shadow-sm">
              {reportTabs.map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  className={
                    "px-3 py-1.5 text-xs rounded-full font-medium transition-all duration-200 focus:outline-none focus-visible:ring-2 " +
                    (activeTab === tab.id
                      ? "bg-teams-accent/20 text-teams-accent border border-teams-accent/40 shadow-sm"
                      : "text-teams-muted hover:text-teams-foreground hover:bg-teams-hover/60")
                  }
                  aria-pressed={activeTab === tab.id}
                  aria-current={activeTab === tab.id ? "true" : undefined}
                  onClick={() => setActiveTab(tab.id)}
                >
                  {tab.label}
                </button>
              ))}
            </div>
            <div className="flex items-center gap-2 text-[11px] text-teams-muted md:text-xs">
              <span>View analytics grouped by</span>
              <div className="inline-flex items-center gap-1.5 rounded-full border border-teams-border/60 bg-teams-surface/80 px-2.5 py-1 shadow-sm">
                {getTabIcon(activeTab)}
                <span className="text-[11px] font-semibold text-teams-foreground">
                  {reportTabs.find((t) => t.id === activeTab)?.label ?? activeTab}
                </span>
              </div>
            </div>
          </div>
          {/* SAL-130: Signals tab renders full-width team log — skip the analytics card grid */}
          {activeTab === "Signals" && (
            <div className="rounded-xl border border-teams-border/50 bg-teams-surface/60 p-5 shadow-sm">
              <div className="mb-4">
                <div className="text-xs font-bold text-teams-foreground">Team Signals Log</div>
                <div className="text-xs text-teams-muted mt-0.5">
                  Competitor mentions and objections across all meetings — filtered to your scope
                </div>
              </div>
              <TeamSignalsLog currentUserId={localStorage.getItem("userId") ?? undefined} />
            </div>
          )}
          <div className={`grid gap-6 md:grid-cols-2 xl:grid-cols-3 ${activeTab === "Signals" ? "hidden" : ""}`}>
            {isLoadingCards ? (
              Array.from({ length: 6 }).map((_, i) => (
                <div key={`s-${i}`} className="group relative rounded-xl border border-teams-border/50 bg-teams-surface/60 p-5 shadow-sm">
                  <div className="h-4 w-40 animate-pulse rounded bg-teams-hover/60" />
                  <div className="mt-4 h-36 w-full animate-pulse rounded-lg bg-teams-hover/40" />
                </div>
              ))
            ) : (
              (() => {
                const baseIds = [...analyticsCardIds];
                if (!baseIds.includes("ProspectingStatusPerAccount")) {
                  baseIds.push("ProspectingStatusPerAccount");
                }
                const filteredIds = baseIds.filter((id) => getTabsForCard(id).includes(activeTab));
                if (filteredIds.length === 0) {
                  return (
                    <div className="col-span-full rounded-xl border border-dashed border-teams-border/60 bg-teams-surface/40 p-6 text-center text-xs text-teams-muted">
                      No analytics cards are available for this tab yet.
                    </div>
                  );
                }
                return filteredIds.map((id) => (
                  id === "TotalDMs" ? (
                    <TotalDMsCard key={id} dateRange={dateRange} userId={userIdParam} />
                  ) : id === "DMsPerAccount" ? (
                    <DmsPerAccountCard key={id} dateRange={dateRange} userId={userIdParam} />
                  ) : id === "DMsByTitle" ? (
                    <DmsByTitleCard key={id} dateRange={dateRange} userId={userIdParam} />
                  ) : id === "ContactsPerStage" ? (
                    <ContactsPerStageCard key={id} dateRange={dateRange} userId={userIdParam} />
                  ) : id === "AccountsWithOrgChartBuilt" ? (
                    <AccountsWithOrgChartBuiltCard key={id} dateRange={dateRange} userId={userIdParam} />
                  ) : id === "OrgChartContactsPerAccount" ? (
                    <OrgChartContactsPerAccountCard key={id} dateRange={dateRange} userId={userIdParam} />
                  ) : id === "ProspectingStatusPerAccount" ? (
                    <ProspectingStatusPerAccountCard key={id} dateRange={dateRange} userId={userIdParam} />
                  ) : id === "MeetingsBetweenOrgAndContacts" ? (
                    <MeetingsBetweenOrgAndContactsCard key={id} dateRange={dateRange} userId={userIdParam} />
                  ) : id === "TotalVoiceNotes" ? (
                    <VoiceNotesPerUserCard key={id} dateRange={dateRange} userId={userIdParam} />
                  ) : id === "TotalVideoNotes" ? (
                    <VideoNotesPerUserCard key={id} dateRange={dateRange} userId={userIdParam} />
                  ) : (
                    <div key={id} className="rounded-lg border border-teams-border bg-teams-surface p-4">
                      <div className="text-xs font-semibold">{id}</div>
                      <div className="mt-2 text-xs text-teams-muted">Not configured</div>
                    </div>
                  )
                ));
              })()
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ReportsPage;

