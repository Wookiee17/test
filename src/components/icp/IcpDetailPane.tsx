import React, { useState } from "react";
import { cn } from "@/lib/utils";
import { Target, ChevronUp, ChevronDown, Search, X } from "lucide-react";
import type { IcpSimpleSegment, IcpDetailDeal, IcpDealRef, IcpRoleSummary } from "@/types/icp";
import { useIcpDetail } from "./hooks/useIcpDetail";
import { useFeatureCards } from "@/hooks/useFeatureCards";

// ── Card keys for ICP feature ──────────────────────────────────────────────────
// These must match the ComponentKey (or Name) of cards configured in the backend
// under the "ICP" feature.
const ICP_CARDS = {
  BENCHMARKS: "Benchmarks",
  ROLES_ENGAGED: "Roles Engaged",
  INPROGRESS_DEALS: "In-Progress Deals",
  CLOSED_WON_DEALS: "Closed-Won Deals",
  CLOSED_LOST_DEALS: "Closed-Lost Deals",
} as const;

// ── Formatters ─────────────────────────────────────────────────────────────────

function fmtAcv(n: number) {
  if (!n || n === 0) return "—";
  if (n >= 1_000_000) return `$${(n / 1_000_000).toFixed(1)}M`;
  if (n >= 1_000) return `$${Math.round(n / 1_000)}k`;
  return `$${Math.round(n)}`;
}

function fmtNum(n: number, decimals = 0) {
  return n === 0 ? "—" : n.toLocaleString("en-US", { maximumFractionDigits: decimals });
}

function fmtDate(s: string | null | undefined): string {
  if (!s) return "—";
  const usMatch = s.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})/);
  if (usMatch) {
    const d = new Date(
      parseInt(usMatch[3]),
      parseInt(usMatch[1]) - 1,
      parseInt(usMatch[2])
    );
    return d.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
  }
  const d = new Date(s);
  if (isNaN(d.getTime())) return s;
  return d.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
}

function daysBetween(a: string | null | undefined, b: string | null | undefined): number | null {
  if (!a) return null;
  const parseDs = (s: string) => {
    const m = s.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})/);
    if (m) return new Date(parseInt(m[3]), parseInt(m[1]) - 1, parseInt(m[2]));
    const d = new Date(s);
    return isNaN(d.getTime()) ? null : d;
  };
  const start = parseDs(a);
  if (!start) return null;
  const end = b ? (parseDs(b) ?? new Date()) : new Date();
  return Math.round((end.getTime() - start.getTime()) / 86400000);
}

// ── Empty state ────────────────────────────────────────────────────────────────

function EmptyState() {
  return (
    <div className="flex-1 flex flex-col items-center justify-center p-8 h-full">
      <div className="max-w-md text-center">
        <div className="w-16 h-16 bg-teams-hover rounded-full flex items-center justify-center mx-auto mb-6">
          <Target className="w-8 h-8 text-primary" />
        </div>
        <p className="text-sm font-semibold mb-2">No segment selected</p>
        <p className="text-sm text-muted-foreground">
          Select an ICP segment from the list to view metrics
        </p>
      </div>
    </div>
  );
}

// ── Section heading ────────────────────────────────────────────────────────────

function SectionHeading({ children }: { children: React.ReactNode }) {
  return <h3 className="text-sm font-semibold text-foreground">{children}</h3>;
}

// ── Stat cards row ─────────────────────────────────────────────────────────────

function StatCard({ label, value, sub }: { label: string; value: string | number; sub?: string }) {
  return (
    <div className="border border-teams-divider rounded-lg px-3 py-2.5 bg-card flex-1">
      <div className="text-[10px] text-muted-foreground mb-1 uppercase tracking-wide">{label}</div>
      <div className="text-lg font-bold text-foreground leading-tight">{value}</div>
      {sub && <div className="text-[10px] text-muted-foreground mt-0.5">{sub}</div>}
    </div>
  );
}

// ── Benchmark row (min / avg / max + optional total) ──────────────────────────

interface BenchRowProps {
  label: string;
  min: number;
  avg: number;
  max: number;
  total?: number;
  currency?: boolean;
}

function BenchRow({ label, min, avg, max, total, currency }: BenchRowProps) {
  const fmt = currency ? fmtAcv : (n: number) => fmtNum(n, 1);
  return (
    <tr className="border-b border-teams-divider last:border-0">
      <td className="py-2 pr-4 text-xs text-muted-foreground font-medium whitespace-nowrap">{label}</td>
      <td className="py-2 px-3 text-xs text-foreground text-right font-semibold">{fmt(avg)}</td>
      <td className="py-2 px-3 text-xs text-muted-foreground text-right">{fmt(min)}</td>
      <td className="py-2 px-3 text-xs text-muted-foreground text-right">{fmt(max)}</td>
      {total !== undefined && (
        <td className="py-2 pl-3 text-xs text-muted-foreground/60 text-right">{fmt(total)}</td>
      )}
    </tr>
  );
}

// ── Roles bar chart ────────────────────────────────────────────────────────────

function RolesSection({ roles, wonCount }: { roles: IcpRoleSummary[]; wonCount: number }) {
  if (roles.length === 0) {
    return (
      <p className="text-sm text-muted-foreground py-4 text-center">
        No contact designation data available.
      </p>
    );
  }
  const maxCount = Math.max(...roles.map((r) => r.count), 1);
  return (
    <div className="space-y-2">
      <p className="text-xs text-muted-foreground mb-3">
        From {wonCount} closed-won deal{wonCount !== 1 ? "s" : ""}
      </p>
      {roles.map((r) => (
        <div key={r.role} className="flex items-center gap-3">
          <span className="text-xs text-foreground w-48 truncate flex-shrink-0" title={r.role}>
            {r.role}
          </span>
          <div className="flex-1 bg-teams-hover rounded-full h-1.5">
            <div
              className="bg-primary h-1.5 rounded-full"
              style={{ width: `${Math.round((r.count / maxCount) * 100)}%` }}
            />
          </div>
          <span className="text-xs text-muted-foreground w-8 text-right flex-shrink-0">{r.count}</span>
        </div>
      ))}
    </div>
  );
}

// ── Sortable deal table ────────────────────────────────────────────────────────

type SortKey = "dealName" | "acv" | "days" | "date";

function SortHeader({
  label,
  sortKey,
  current,
  dir,
  onSort,
  align = "left",
}: {
  label: string;
  sortKey: SortKey;
  current: SortKey;
  dir: "asc" | "desc";
  onSort: (k: SortKey) => void;
  align?: "left" | "right";
}) {
  const active = current === sortKey;
  return (
    <th
      className={cn(
        "py-2 text-[10px] font-semibold text-muted-foreground uppercase tracking-wide cursor-pointer select-none whitespace-nowrap hover:text-foreground",
        align === "right" ? "text-right pr-0" : "text-left pr-4"
      )}
      onClick={() => onSort(sortKey)}
    >
      {label}
      {active ? (
        dir === "asc" ? (
          <ChevronUp className="inline w-3 h-3 ml-0.5" />
        ) : (
          <ChevronDown className="inline w-3 h-3 ml-0.5" />
        )
      ) : (
        <span className="text-muted-foreground/30 ml-0.5">↕</span>
      )}
    </th>
  );
}

// ── Closed-Won deal table ──────────────────────────────────────────────────────

function WonDealsTable({ deals, emptyMessage }: { deals: IcpDetailDeal[]; emptyMessage?: string }) {
  const [sort, setSort] = useState<SortKey>("acv");
  const [dir, setDir] = useState<"asc" | "desc">("desc");

  function handleSort(k: SortKey) {
    if (k === sort) setDir((d) => (d === "asc" ? "desc" : "asc"));
    else { setSort(k); setDir("desc"); }
  }

  const sorted = [...deals].sort((a, b) => {
    let av: number | string, bv: number | string;
    if (sort === "dealName") { av = a.dealName; bv = b.dealName; }
    else if (sort === "acv") { av = a.acv; bv = b.acv; }
    else if (sort === "days") { av = a.velocityDays ?? 0; bv = b.velocityDays ?? 0; }
    else { av = a.closeDate ?? ""; bv = b.closeDate ?? ""; }
    if (av < bv) return dir === "asc" ? -1 : 1;
    if (av > bv) return dir === "asc" ? 1 : -1;
    return 0;
  });

  if (deals.length === 0) {
    return (
      <p className="text-sm text-muted-foreground text-center py-6">
        {emptyMessage ?? "No deals found — DI pipeline may not have processed this segment yet."}
      </p>
    );
  }

  return (
    <div className="overflow-x-auto">
      <table className="min-w-full">
        <thead>
          <tr className="border-b border-teams-divider">
            <SortHeader label="Deal" sortKey="dealName" current={sort} dir={dir} onSort={handleSort} />
            <SortHeader label="ACV" sortKey="acv" current={sort} dir={dir} onSort={handleSort} align="right" />
            <SortHeader label="Days" sortKey="days" current={sort} dir={dir} onSort={handleSort} align="right" />
            <SortHeader label="Close Date" sortKey="date" current={sort} dir={dir} onSort={handleSort} align="right" />
          </tr>
        </thead>
        <tbody>
          {sorted.map((deal) => (
            <tr
              key={deal.cdealId}
              className="border-b border-teams-divider last:border-0 hover:bg-teams-hover teams-transition"
            >
              <td className="py-2 pr-4">
                <div className="text-sm font-medium text-foreground truncate max-w-[200px]">
                  {deal.dealName}
                </div>
                {deal.accountName && (
                  <div className="text-xs text-muted-foreground truncate max-w-[200px]">
                    {deal.accountName}
                  </div>
                )}
              </td>
              <td className="py-2 pr-0 text-sm font-semibold text-foreground text-right whitespace-nowrap">
                {deal.acv > 0 ? fmtAcv(deal.acv) : "—"}
              </td>
              <td className="py-2 pl-4 text-sm text-muted-foreground text-right whitespace-nowrap">
                {deal.velocityDays ? `${deal.velocityDays}d` : "—"}
              </td>
              <td className="py-2 pl-4 text-sm text-muted-foreground text-right whitespace-nowrap">
                {fmtDate(deal.closeDate)}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

// ── Deal ref table (in-progress / lost) ───────────────────────────────────────

function DealRefTable({
  deals,
  emptyMessage,
  showDaysSoFar,
}: {
  deals: IcpDealRef[];
  emptyMessage: string;
  showDaysSoFar?: boolean;
}) {
  const [sort, setSort] = useState<SortKey>("acv");
  const [dir, setDir] = useState<"asc" | "desc">("desc");

  function handleSort(k: SortKey) {
    if (k === sort) setDir((d) => (d === "asc" ? "desc" : "asc"));
    else { setSort(k); setDir("desc"); }
  }

  const sorted = [...deals].sort((a, b) => {
    let av: number | string, bv: number | string;
    if (sort === "dealName") { av = a.dealName; bv = b.dealName; }
    else if (sort === "acv") { av = a.acv ?? 0; bv = b.acv ?? 0; }
    else if (sort === "days") {
      const aDate = showDaysSoFar ? a.startDate : a.closeDate;
      const bDate = showDaysSoFar ? b.startDate : b.closeDate;
      av = daysBetween(aDate, showDaysSoFar ? null : a.closeDate) ?? 0;
      bv = daysBetween(bDate, showDaysSoFar ? null : b.closeDate) ?? 0;
    } else {
      av = showDaysSoFar ? (a.startDate ?? "") : (a.closeDate ?? "");
      bv = showDaysSoFar ? (b.startDate ?? "") : (b.closeDate ?? "");
    }
    if (av < bv) return dir === "asc" ? -1 : 1;
    if (av > bv) return dir === "asc" ? 1 : -1;
    return 0;
  });

  if (deals.length === 0) {
    return (
      <p className="text-sm text-muted-foreground text-center py-4">{emptyMessage}</p>
    );
  }

  return (
    <div className="overflow-x-auto">
      <table className="min-w-full">
        <thead>
          <tr className="border-b border-teams-divider">
            <SortHeader label="Deal" sortKey="dealName" current={sort} dir={dir} onSort={handleSort} />
            <th className="py-2 pr-0 text-[10px] font-semibold text-muted-foreground uppercase tracking-wide text-right">
              ACV
            </th>
            <SortHeader
              label={showDaysSoFar ? "Days So Far" : "Days"}
              sortKey="days"
              current={sort}
              dir={dir}
              onSort={handleSort}
              align="right"
            />
            {showDaysSoFar ? (
              <SortHeader label="Start Date" sortKey="date" current={sort} dir={dir} onSort={handleSort} align="right" />
            ) : (
              <SortHeader label="Close Date" sortKey="date" current={sort} dir={dir} onSort={handleSort} align="right" />
            )}
          </tr>
        </thead>
        <tbody>
          {sorted.map((deal) => {
            const dateField = showDaysSoFar ? deal.startDate : deal.closeDate;
            const days = daysBetween(deal.startDate, showDaysSoFar ? null : deal.closeDate);
            return (
              <tr
                key={deal.cdealId}
                className="border-b border-teams-divider last:border-0 hover:bg-teams-hover/50 teams-transition"
              >
                <td className="py-2 pr-4">
                  <div className="text-sm font-medium text-foreground truncate max-w-[200px]">
                    {deal.dealName}
                  </div>
                  {deal.accountName && (
                    <div className="text-xs text-muted-foreground truncate max-w-[200px]">
                      {deal.accountName}
                    </div>
                  )}
                </td>
                <td className="py-2 pr-0 text-sm font-semibold text-foreground text-right whitespace-nowrap">
                  {deal.acv && deal.acv > 0 ? fmtAcv(deal.acv) : "—"}
                </td>
                <td className="py-2 pl-4 text-sm text-muted-foreground text-right whitespace-nowrap">
                  {days != null ? `${days}d` : "—"}
                </td>
                <td className="py-2 pl-4 text-sm text-muted-foreground text-right whitespace-nowrap">
                  {fmtDate(dateField)}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

// ── Detail sections loading skeleton ──────────────────────────────────────────

function DetailSkeleton() {
  return (
    <div className="space-y-6 animate-pulse">
      {[80, 50, 60].map((w, i) => (
        <div key={i} className="border border-teams-divider rounded-lg overflow-hidden bg-card">
          <div className="px-4 py-3 border-b border-teams-divider bg-teams-hover">
            <div className={`h-3.5 bg-teams-hover rounded w-${w === 80 ? "32" : w === 50 ? "24" : "28"}`} />
          </div>
          <div className="p-4 space-y-3">
            {Array.from({ length: 3 }).map((_, j) => (
              <div key={j} className="flex gap-4">
                <div className="h-3 bg-teams-hover rounded flex-1" />
                <div className="h-3 bg-teams-hover rounded w-16" />
                <div className="h-3 bg-teams-hover rounded w-12" />
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}

// ── Deal search bar ────────────────────────────────────────────────────────────

function DealSearchBar({
  value,
  onChange,
  totalCount,
  matchCount,
}: {
  value: string;
  onChange: (v: string) => void;
  totalCount: number;
  matchCount: number;
}) {
  return (
    <div className="flex items-center gap-3">
      <div className="relative flex-1">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-muted-foreground" />
        <input
          type="text"
          placeholder="Search deals…"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="w-full h-8 pl-8 pr-8 rounded-md bg-teams-input text-sm border-0 focus:outline-none focus:ring-1 focus:ring-primary"
        />
        {value && (
          <button
            onClick={() => onChange("")}
            className="absolute right-2 top-1/2 -translate-y-1/2 w-4 h-4 rounded-full flex items-center justify-center hover:bg-teams-hover teams-transition"
          >
            <X className="w-3 h-3 text-muted-foreground" />
          </button>
        )}
      </div>
      {value && (
        <span className="text-xs text-muted-foreground flex-shrink-0">
          {matchCount} of {totalCount}
        </span>
      )}
    </div>
  );
}

// ── Main component ─────────────────────────────────────────────────────────────

interface Props {
  segment: IcpSimpleSegment | null;
  hasSelection: boolean;
}

export default function IcpDetailPane({ segment, hasSelection }: Props) {
  const { detail, isLoading, error } = useIcpDetail(
    segment?.icpType ?? null,
    segment?.groupKey ?? null
  );
  const [dealSearch, setDealSearch] = useState("");
  const hasCard = useFeatureCards("ICPs");

  if (!hasSelection) return <EmptyState />;
  if (!segment) return <EmptyState />;

  const typeLabel = segment.icpType === "IICP" ? "Industry ICP" : "Company Size ICP";
  const shortLabel = segment.icpType === "IICP" ? "I-ICP" : "S-ICP";
  const winPct = Math.round(segment.winRatePct);

  // Filter deals by search query
  const q = dealSearch.trim().toLowerCase();
  const filterWon = (deals: IcpDetailDeal[]) =>
    q ? deals.filter((d) =>
      d.dealName.toLowerCase().includes(q) ||
      (d.accountName ?? "").toLowerCase().includes(q)
    ) : deals;
  const filterRef = (deals: IcpDealRef[]) =>
    q ? deals.filter((d) =>
      d.dealName.toLowerCase().includes(q) ||
      (d.accountName ?? "").toLowerCase().includes(q)
    ) : deals;

  const filteredInProgress = detail ? filterRef(detail.inProgressDeals) : [];
  const filteredWon = detail ? filterWon(detail.deals) : [];
  const filteredLost = detail ? filterRef(detail.lostDeals) : [];
  const totalDeals = detail
    ? detail.inProgressDeals.length + detail.deals.length + detail.lostDeals.length
    : 0;
  const matchDeals = filteredInProgress.length + filteredWon.length + filteredLost.length;

  return (
    <div className="h-full bg-teams overflow-y-auto">
      <div className="p-6 space-y-6">

        {/* ── Header ── */}
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="font-mono text-xs font-semibold text-primary bg-primary/10 px-2 py-0.5 rounded">
              {shortLabel}
            </span>
            <span className="text-xs text-muted-foreground">{typeLabel}</span>
            <span className="text-xs text-muted-foreground">·</span>
            <span className="text-xs text-muted-foreground">
              Computed {new Date(segment.computedAt).toLocaleDateString("en-US", {
                month: "short", day: "numeric", year: "numeric"
              })}
            </span>
          </div>
          <h2 className="text-2xl font-bold text-foreground leading-tight">{segment.groupKey}</h2>
          <p className="text-sm text-muted-foreground mt-1">
            {segment.wonCount + segment.lostCount} closed deals
          </p>
        </div>

        {/* ── Top Stats ── */}
        <div className="flex gap-3">
          <StatCard label="Won" value={segment.wonCount} />
          <StatCard label="Lost" value={segment.lostCount} />
          <StatCard label="Win Rate" value={`${winPct}%`} />
          <StatCard label="Total ACV" value={fmtAcv(segment.totalAcv)} />
        </div>

        {/* ── Benchmarks ── */}
        {hasCard(ICP_CARDS.BENCHMARKS) && <div className="border border-teams-divider rounded-lg overflow-hidden bg-card">
          <div className="px-4 py-3 border-b border-teams-divider bg-teams-hover">
            <SectionHeading>Benchmarks — closed-won deals</SectionHeading>
          </div>
          <div className="px-4 py-2 overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="text-[10px] text-muted-foreground border-b border-teams-divider">
                  <th className="text-left pb-2 pr-4">Metric</th>
                  <th className="text-right pb-2 px-3">Avg</th>
                  <th className="text-right pb-2 px-3">Min</th>
                  <th className="text-right pb-2 px-3">Max</th>
                  <th className="text-right pb-2 pl-3">Total</th>
                </tr>
              </thead>
              <tbody>
                <BenchRow
                  label="ACV"
                  min={segment.minAcv} avg={segment.avgAcv} max={segment.maxAcv}
                  total={segment.totalAcv} currency
                />
                <BenchRow
                  label="Days to Close"
                  min={segment.minVelocityDays} avg={segment.avgVelocityDays} max={segment.maxVelocityDays}
                />
                <BenchRow
                  label="Touchpoints"
                  min={segment.minTouchpoints} avg={segment.avgTouchpoints} max={segment.maxTouchpoints}
                  total={segment.totalTouchpoints}
                />
                <BenchRow
                  label="People Contacted"
                  min={segment.minUniqueContacts} avg={segment.avgUniqueContacts} max={segment.maxUniqueContacts}
                />
                <BenchRow
                  label="Emails"
                  min={segment.minEmails} avg={segment.avgEmails} max={segment.maxEmails}
                  total={segment.totalEmails}
                />
                <BenchRow
                  label="Meetings"
                  min={segment.minMeetings} avg={segment.avgMeetings} max={segment.maxMeetings}
                  total={segment.totalMeetings}
                />
                <BenchRow
                  label="Calls"
                  min={segment.minCalls} avg={segment.avgCalls} max={segment.maxCalls}
                  total={segment.totalCalls}
                />
                <BenchRow
                  label="Confirmed Pains"
                  min={segment.minConfirmedPains} avg={segment.avgConfirmedPains}
                  max={segment.maxConfirmedPains} total={segment.totalConfirmedPains}
                />
              </tbody>
            </table>
          </div>
        </div>}

        {/* ── Detail sections (loaded async) ── */}
        {isLoading ? (
          <DetailSkeleton />
        ) : error ? (
          <div className="text-sm text-red-600 bg-red-50 border border-red-200 rounded-lg px-4 py-3">
            {error}
          </div>
        ) : detail ? (
          <>
            {/* ── Roles Engaged ── */}
            {hasCard(ICP_CARDS.ROLES_ENGAGED) && (
              <div className="border border-teams-divider rounded-lg overflow-hidden bg-card">
                <div className="px-4 py-3 border-b border-teams-divider bg-teams-hover">
                  <SectionHeading>Roles Engaged</SectionHeading>
                </div>
                <div className="px-4 py-4">
                  <RolesSection roles={detail.rolesSummary} wonCount={segment.wonCount} />
                </div>
              </div>
            )}

            {/* ── Deal search bar (only if at least one deal table card is enabled) ── */}
            {(hasCard(ICP_CARDS.INPROGRESS_DEALS) || hasCard(ICP_CARDS.CLOSED_WON_DEALS) || hasCard(ICP_CARDS.CLOSED_LOST_DEALS)) && (
              <DealSearchBar
                value={dealSearch}
                onChange={setDealSearch}
                totalCount={totalDeals}
                matchCount={matchDeals}
              />
            )}

            {/* ── In-Progress Deals ── */}
            {hasCard(ICP_CARDS.INPROGRESS_DEALS) && (
              <div className="border border-teams-divider rounded-lg overflow-hidden bg-card">
                <div className="px-4 py-3 border-b border-teams-divider bg-teams-hover flex items-center gap-2">
                  <SectionHeading>In-Progress Deals</SectionHeading>
                  <span className="text-xs text-muted-foreground">
                    ({q ? `${filteredInProgress.length} of ` : ""}{detail.inProgressDeals.length})
                  </span>
                </div>
                <div className="px-4 py-2">
                  <DealRefTable
                    deals={filteredInProgress}
                    emptyMessage={q ? "No matching deals." : "No active deals in this profile."}
                    showDaysSoFar
                  />
                </div>
              </div>
            )}

            {/* ── Closed-Won Deals ── */}
            {hasCard(ICP_CARDS.CLOSED_WON_DEALS) && (
              <div className="border border-teams-divider rounded-lg overflow-hidden bg-card">
                <div className="px-4 py-3 border-b border-teams-divider bg-teams-hover flex items-center gap-2">
                  <SectionHeading>Closed-Won Deals</SectionHeading>
                  <span className="text-xs text-muted-foreground">
                    ({q ? `${filteredWon.length} of ` : ""}{detail.deals.length})
                  </span>
                </div>
                <div className="px-4 py-2">
                  <WonDealsTable deals={filteredWon} emptyMessage={q ? "No matching deals." : undefined} />
                </div>
              </div>
            )}

            {/* ── Closed-Lost Deals ── */}
            {hasCard(ICP_CARDS.CLOSED_LOST_DEALS) && (
              <div className="border border-rose-200 rounded-lg overflow-hidden bg-rose-50/40 dark:bg-rose-950/10">
                <div className="px-4 py-3 border-b border-rose-200 bg-rose-50/60 dark:bg-rose-950/20 flex items-center gap-2">
                  <h3 className="text-sm font-semibold text-rose-700 dark:text-rose-400">Closed-Lost Deals</h3>
                  <span className="text-xs text-rose-400">
                    ({q ? `${filteredLost.length} of ` : ""}{detail.lostDeals.length})
                  </span>
                </div>
                <div className="px-4 py-2">
                  <DealRefTable
                    deals={filteredLost}
                    emptyMessage={q ? "No matching deals." : "No lost deals in this profile."}
                  />
                </div>
              </div>
            )}
          </>
        ) : null}

      </div>
    </div>
  );
}
