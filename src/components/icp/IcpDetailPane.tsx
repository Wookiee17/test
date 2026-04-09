import React from "react";
import { cn } from "@/lib/utils";
import { Target, ChevronLeft, ChevronRight, Building2 } from "lucide-react";
import type { IcpSimpleSegment } from "@/types/icp";
import { useIcpSegmentDeals } from "./hooks/useIcpSegmentDeals";

// ── Helpers ────────────────────────────────────────────────────────────────────

function fmtAcv(value: number) {
  if (value === 0) return "—";
  if (value >= 1_000_000) return `$${(value / 1_000_000).toFixed(1)}M`;
  if (value >= 1_000) return `$${(value / 1_000).toFixed(1)}k`;
  return `$${Math.round(value)}`;
}

function fmtNum(value: number) {
  return value === 0 ? "—" : String(Math.round(value));
}

function fmtFloat(value: number) {
  return value === 0 ? "—" : value.toFixed(1);
}

// ── Win-rate bar ───────────────────────────────────────────────────────────────

function WinRateBar({ wonCount, lostCount, winRatePct }: { wonCount: number; lostCount: number; winRatePct: number }) {
  const pct = Math.round(winRatePct);
  const barColor = pct >= 80 ? "bg-green-500" : pct >= 60 ? "bg-amber-400" : "bg-red-400";
  const textColor = pct >= 80 ? "text-green-600" : pct >= 60 ? "text-amber-600" : "text-red-500";

  return (
    <div className="border border-teams-divider rounded-lg p-4 bg-card space-y-3">
      <div className="flex items-center justify-between">
        <span className="text-sm font-semibold text-foreground">Win / Loss</span>
        <span className={cn("text-2xl font-bold", textColor)}>{pct}%</span>
      </div>
      <div className="w-full bg-teams-hover rounded-full h-2">
        <div className={cn("h-2 rounded-full", barColor)} style={{ width: `${pct}%` }} />
      </div>
      <div className="flex justify-between text-xs text-muted-foreground">
        <span>{wonCount} won</span>
        <span>{lostCount} lost</span>
      </div>
    </div>
  );
}

// ── Stat row (min / avg / max  +  optional total) ──────────────────────────────

interface StatRowProps {
  label: string;
  min: number;
  avg: number;
  max: number;
  total?: number;
  fmt?: (n: number) => string;
  totalLabel?: string;
}

function StatRow({ label, min, avg, max, total, fmt = fmtNum, totalLabel = "Total" }: StatRowProps) {
  return (
    <div className="grid grid-cols-[120px_1fr_1fr_1fr] gap-2 items-center py-2.5 border-b border-teams-divider last:border-0">
      <span className="text-sm text-muted-foreground">{label}</span>
      <div className="text-center">
        <div className="text-[10px] text-muted-foreground mb-0.5">Min</div>
        <div className="text-sm font-semibold text-foreground">{fmt(min)}</div>
      </div>
      <div className="text-center">
        <div className="text-[10px] text-muted-foreground mb-0.5">Avg</div>
        <div className="text-sm font-semibold text-foreground">{fmt(avg)}</div>
      </div>
      <div className="text-center">
        <div className="text-[10px] text-muted-foreground mb-0.5">Max</div>
        <div className="text-sm font-semibold text-foreground">{fmt(max)}</div>
      </div>
      {total !== undefined && (
        <div className="col-start-2 col-span-3 flex justify-end pt-1">
          <span className="text-xs text-muted-foreground">
            {totalLabel}: <span className="font-medium text-foreground">{fmt(total)}</span>
          </span>
        </div>
      )}
    </div>
  );
}

// ── Section heading ────────────────────────────────────────────────────────────

function SectionHeading({ children }: { children: React.ReactNode }) {
  return <h3 className="text-base font-bold text-foreground mb-0">{children}</h3>;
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

// ── Deals card ─────────────────────────────────────────────────────────────────

function DealsCard({ segmentId }: { segmentId: string }) {
  const { deals, total, page, pageSize, totalPages, isLoading, error, setPage } =
    useIcpSegmentDeals(segmentId);

  const start = total === 0 ? 0 : (page - 1) * pageSize + 1;
  const end = Math.min(page * pageSize, total);

  return (
    <div className="border border-teams-divider rounded-lg overflow-hidden bg-card">
      {/* Header */}
      <div className="px-4 py-3 border-b border-teams-divider bg-teams-hover flex items-center justify-between">
        <div className="flex items-center gap-2">
          <SectionHeading>Closed Deals</SectionHeading>
          {!isLoading && total > 0 && (
            <span className="text-sm text-muted-foreground">({total})</span>
          )}
        </div>
      </div>

      {/* Loading */}
      {isLoading ? (
        <div className="divide-y divide-teams-divider">
          {Array.from({ length: 5 }).map((_, i) => (
            <div key={i} className="px-4 py-3 flex items-center gap-3 animate-pulse">
              <div className="flex-1 space-y-1.5">
                <div className="h-3.5 bg-teams-hover rounded w-3/4" />
                <div className="h-3 bg-teams-hover rounded w-1/2" />
              </div>
              <div className="w-16 h-3.5 bg-teams-hover rounded" />
              <div className="w-10 h-3.5 bg-teams-hover rounded" />
              <div className="w-10 h-5 bg-teams-hover rounded-full" />
            </div>
          ))}
        </div>
      ) : error ? (
        <div className="px-4 py-6 text-center text-sm text-muted-foreground">{error}</div>
      ) : deals.length === 0 ? (
        <div className="px-4 py-6 flex flex-col items-center gap-2 text-center">
          <Building2 className="w-6 h-6 text-muted-foreground" />
          <p className="text-sm text-muted-foreground">No deals found for this segment</p>
        </div>
      ) : (
        <>
          {/* Column headers */}
          <div className="px-4 py-2 grid grid-cols-[1fr_80px_70px_52px] gap-3 border-b border-teams-divider bg-teams-hover/50">
            <span className="text-[10px] font-semibold text-muted-foreground uppercase tracking-wide">Deal / Company</span>
            <span className="text-[10px] font-semibold text-muted-foreground uppercase tracking-wide text-right">ACV</span>
            <span className="text-[10px] font-semibold text-muted-foreground uppercase tracking-wide text-right">Days</span>
            <span className="text-[10px] font-semibold text-muted-foreground uppercase tracking-wide text-center">Result</span>
          </div>

          {/* Deal rows */}
          <div className="divide-y divide-teams-divider">
            {deals.map((deal) => (
              <div
                key={deal.id}
                className="px-4 py-2.5 grid grid-cols-[1fr_80px_70px_52px] gap-3 items-center hover:bg-teams-hover teams-transition"
              >
                {/* Name + company */}
                <div className="min-w-0">
                  <p className="text-sm font-medium text-foreground truncate">
                    {deal.name || deal.crmDealId || "—"}
                  </p>
                  {deal.companyName && (
                    <p className="text-xs text-muted-foreground truncate">{deal.companyName}</p>
                  )}
                </div>

                {/* ACV */}
                <div className="text-sm font-semibold text-foreground text-right tabular-nums">
                  {fmtAcv(deal.amount)}
                </div>

                {/* Days to close */}
                <div className="text-sm text-muted-foreground text-right tabular-nums">
                  {deal.daysToClose != null ? `${deal.daysToClose}d` : "—"}
                </div>

                {/* Won / Lost badge */}
                <div className="flex justify-center">
                  <span
                    className={cn(
                      "text-[10px] font-semibold px-1.5 py-0.5 rounded-full whitespace-nowrap",
                      deal.isWon
                        ? "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400"
                        : "bg-red-100 text-red-600 dark:bg-red-900/30 dark:text-red-400"
                    )}
                  >
                    {deal.isWon ? "Won" : "Lost"}
                  </span>
                </div>
              </div>
            ))}
          </div>

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="px-4 py-2.5 border-t border-teams-divider flex items-center justify-between">
              <span className="text-xs text-muted-foreground">
                {start}–{end} of {total}
              </span>
              <div className="flex items-center gap-1">
                <button
                  onClick={() => setPage(page - 1)}
                  disabled={page <= 1}
                  className="w-7 h-7 rounded flex items-center justify-center text-muted-foreground hover:bg-teams-hover teams-transition disabled:opacity-40 disabled:cursor-not-allowed"
                >
                  <ChevronLeft size={14} />
                </button>
                <span className="text-xs text-muted-foreground px-1 tabular-nums">
                  {page} / {totalPages}
                </span>
                <button
                  onClick={() => setPage(page + 1)}
                  disabled={page >= totalPages}
                  className="w-7 h-7 rounded flex items-center justify-center text-muted-foreground hover:bg-teams-hover teams-transition disabled:opacity-40 disabled:cursor-not-allowed"
                >
                  <ChevronRight size={14} />
                </button>
              </div>
            </div>
          )}
        </>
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
  if (!hasSelection) return <EmptyState />;
  if (!segment) return <EmptyState />;

  const typeLabel = segment.icpType === "IICP" ? "Industry ICP" : "Company Size ICP";

  return (
    <div className="h-full bg-teams overflow-y-auto">
      <div className="p-6 space-y-6">

        {/* Header */}
        <div>
          <div className="flex items-center gap-3 mb-1">
            <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">
              {typeLabel}
            </span>
            <span className="text-xs text-muted-foreground">·</span>
            <span className="text-xs font-semibold text-primary">{segment.label}</span>
          </div>
          <h2 className="text-2xl font-bold text-foreground leading-tight">{segment.groupKey}</h2>
          <p className="text-sm text-muted-foreground mt-1">
            {segment.wonCount + segment.lostCount} closed deals ·{" "}
            Last computed {new Date(segment.computedAt).toLocaleDateString()}
          </p>
        </div>

        {/* Win / Loss bar */}
        <WinRateBar
          wonCount={segment.wonCount}
          lostCount={segment.lostCount}
          winRatePct={segment.winRatePct}
        />

        {/* ACV */}
        <div className="border border-teams-divider rounded-lg overflow-hidden bg-card">
          <div className="px-4 py-3 border-b border-teams-divider bg-teams-hover">
            <SectionHeading>ACV</SectionHeading>
          </div>
          <div className="px-4 divide-y divide-teams-divider">
            <StatRow
              label="ACV"
              min={segment.minAcv}
              avg={segment.avgAcv}
              max={segment.maxAcv}
              total={segment.totalAcv}
              fmt={fmtAcv}
              totalLabel="Total ACV"
            />
          </div>
        </div>

        {/* Activity metrics */}
        <div className="border border-teams-divider rounded-lg overflow-hidden bg-card">
          <div className="px-4 py-3 border-b border-teams-divider bg-teams-hover">
            <SectionHeading>Activity Metrics</SectionHeading>
          </div>
          <div className="px-4">
            <StatRow
              label="Days to Close"
              min={segment.minVelocityDays}
              avg={segment.avgVelocityDays}
              max={segment.maxVelocityDays}
              fmt={fmtFloat}
            />
            <StatRow
              label="Touchpoints"
              min={segment.minTouchpoints}
              avg={segment.avgTouchpoints}
              max={segment.maxTouchpoints}
              total={segment.totalTouchpoints}
              fmt={fmtFloat}
            />
            <StatRow
              label="People Connected"
              min={segment.minUniqueContacts}
              avg={segment.avgUniqueContacts}
              max={segment.maxUniqueContacts}
              fmt={fmtFloat}
            />
            <StatRow
              label="Emails"
              min={segment.minEmails}
              avg={segment.avgEmails}
              max={segment.maxEmails}
              total={segment.totalEmails}
              fmt={fmtFloat}
            />
            <StatRow
              label="Meetings"
              min={segment.minMeetings}
              avg={segment.avgMeetings}
              max={segment.maxMeetings}
              total={segment.totalMeetings}
              fmt={fmtFloat}
            />
            <StatRow
              label="Calls"
              min={segment.minCalls}
              avg={segment.avgCalls}
              max={segment.maxCalls}
              total={segment.totalCalls}
              fmt={fmtFloat}
            />
          </div>
        </div>

        {/* Closed Deals drill-down */}
        <DealsCard segmentId={segment.id} />

      </div>
    </div>
  );
}
