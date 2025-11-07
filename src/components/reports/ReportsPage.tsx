import React, { useMemo, useState } from "react";
import { type DateRange, type DateRangePreset } from "@/lib/reportsApi";
import TotalDMsCard from "@/components/reports/cards/TotalDMsCard";
import DmsPerAccountCard from "@/components/reports/cards/DmsPerAccountCard";
import DmsByTitleCard from "@/components/reports/cards/DmsByTitleCard";
import ContactsPerStageCard from "@/components/reports/cards/ContactsPerStageCard";
import AccountsWithOrgChartBuiltCard from "@/components/reports/cards/AccountsWithOrgChartBuiltCard";
import OrgChartContactsPerAccountCard from "@/components/reports/cards/OrgChartContactsPerAccountCard";
import ProspectingStatusPerAccountCard from "@/components/reports/cards/ProspectingStatusPerAccountCard";

const presetOptions: { value: DateRangePreset; label: string }[] = [
  { value: "daily", label: "Daily" },
  { value: "weekly", label: "Weekly" },
  { value: "monthly", label: "Monthly" },
  { value: "custom", label: "Custom" },
];

const ReportsPage: React.FC = () => {
  const [preset, setPreset] = useState<DateRangePreset>("weekly");
  const [customStart, setCustomStart] = useState<string>("");
  const [customEnd, setCustomEnd] = useState<string>("");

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
    const startUtc = toUtcIso(customStart, false);
    const endUtc = toUtcIso(customEnd, true);
    return { preset: "custom", startUtc, endUtc };
  }, [preset, customStart, customEnd]);

  const enabledCards = useMemo(
    () => [
      { id: "TotalDMs", title: "Total DMs" },
      { id: "DMsPerAccount", title: "DMs per Account" },
      { id: "DMsByTitle", title: "DMs by Title" },
      { id: "ContactsPerStage", title: "Contacts per Stage" },
      { id: "AccountsWithOrgChartBuilt", title: "Accounts with Org Chart Built" },
      { id: "OrgChartContactsPerAccount", title: "Org Chart Contacts per Account" },
      { id: "ProspectingStatusPerAccount", title: "Prospecting Status per Account" },
    ],
    []
  );

  return (
    <div className="flex h-full w-full bg-teams-background text-teams-foreground">
      <div className="flex-1 overflow-auto">
        <div className="flex items-center justify-between border-b border-teams-border px-4 py-3">
          <div className="text-base font-semibold">Reports Overview</div>
          <div className="flex items-center gap-2">
            <div className="inline-flex rounded-md border border-teams-border p-0.5">
              {presetOptions.map((o) => (
                <button
                  key={o.value}
                  type="button"
                  className={
                    "px-3 py-1 text-xs rounded " +
                    (preset === o.value
                      ? "bg-teams-hover"
                      : "bg-teams-surface hover:bg-teams-hover")
                  }
                  aria-pressed={preset === o.value}
                  onClick={() => setPreset(o.value)}
                >
                  {o.label}
                </button>
              ))}
            </div>
            {preset === "custom" && (
              <div className="flex items-center gap-2">
                <input
                  type="date"
                  className="rounded-md border border-teams-border bg-teams-surface px-2 py-1 text-xs focus:outline-none focus:ring-2 focus:ring-teams-accent"
                  value={customStart}
                  onChange={(e) => setCustomStart(e.target.value)}
                  aria-label="Custom start date (UTC)"
                />
                <span className="text-xs text-teams-muted">to</span>
                <input
                  type="date"
                  className="rounded-md border border-teams-border bg-teams-surface px-2 py-1 text-xs focus:outline-none focus:ring-2 focus:ring-teams-accent"
                  value={customEnd}
                  onChange={(e) => setCustomEnd(e.target.value)}
                  aria-label="Custom end date (UTC)"
                />
              </div>
            )}
          </div>
        </div>
        <div className="p-4">
          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {enabledCards.map((c) => (
              c.id === "TotalDMs" ? (
                <TotalDMsCard key={c.id} dateRange={dateRange} />
              ) : c.id === "DMsPerAccount" ? (
                <DmsPerAccountCard key={c.id} dateRange={dateRange} />
              ) : c.id === "DMsByTitle" ? (
                <DmsByTitleCard key={c.id} dateRange={dateRange} />
              ) : c.id === "ContactsPerStage" ? (
                <ContactsPerStageCard key={c.id} dateRange={dateRange} />
              ) : c.id === "AccountsWithOrgChartBuilt" ? (
                <AccountsWithOrgChartBuiltCard key={c.id} dateRange={dateRange} />
              ) : c.id === "OrgChartContactsPerAccount" ? (
                <OrgChartContactsPerAccountCard key={c.id} dateRange={dateRange} />
              ) : c.id === "ProspectingStatusPerAccount" ? (
                <ProspectingStatusPerAccountCard key={c.id} dateRange={dateRange} />
              ) : (
                <div key={c.id} className="h-40 rounded-lg border border-teams-border bg-teams-surface p-4">
                  <div className="text-sm font-semibold">{c.title || c.id}</div>
                  <div className="mt-2 text-xs text-teams-muted">Placeholder</div>
                </div>
              )
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ReportsPage;
