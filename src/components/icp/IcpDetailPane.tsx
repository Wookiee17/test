import React, { useState } from "react";
import { cn } from "@/lib/utils";
import { ChevronDown, ChevronRight, Target } from "lucide-react";
import IcpDetailSkeleton from "./skeletons/IcpDetailSkeleton";
import type {
  IcpSegment,
  IcpPersonaMapEntry,
  IcpSegmentAccount,
  IcpDealsGrouped,
  IcpSegmentDeal,
  IcpPersonaStance,
} from "@/types/icp";

// ── Helpers ───────────────────────────────────────────────────────────────────

function toLabel(key: string): string {
  return key
    .replace(/_([a-z])/g, (_, c) => " " + c.toUpperCase())
    .replace(/([A-Z])/g, " $1")
    .replace(/\s+/g, " ")
    .trim()
    .replace(/^(.)/, (c) => c.toUpperCase());
}

// ── Chip ─────────────────────────────────────────────────────────────────────

function Chip({ children }: { children: React.ReactNode }) {
  return (
    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs bg-blue-50 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300 border border-blue-100 dark:border-blue-800">
      {children}
    </span>
  );
}

// ── Criteria value renderer ───────────────────────────────────────────────────

function CriteriaValue({ value }: { value: unknown }) {
  if (Array.isArray(value)) {
    if (value.length === 0) return <span className="text-xs text-muted-foreground">—</span>;
    return (
      <div className="flex flex-wrap gap-1.5">
        {(value as unknown[]).map((v, i) => <Chip key={i}>{String(v)}</Chip>)}
      </div>
    );
  }
  if (typeof value === "object" && value !== null) {
    return (
      <div className="space-y-1.5">
        {Object.entries(value as Record<string, unknown>).map(([k, v]) => (
          <div key={k} className="flex gap-2 text-xs items-start">
            <span className="text-muted-foreground min-w-[80px] flex-shrink-0">{toLabel(k)}</span>
            <CriteriaValue value={v} />
          </div>
        ))}
      </div>
    );
  }
  return <Chip>{String(value ?? "—")}</Chip>;
}

// ── Criteria panel ────────────────────────────────────────────────────────────

function CriteriaPanel({
  label,
  criteria,
}: {
  label: string;
  criteria: Record<string, unknown> | null;
}) {
  const [open, setOpen] = useState(true);
  const hasData = criteria && Object.keys(criteria).length > 0;

  return (
    <div className="border border-gray-200 dark:border-gray-700 rounded-xl overflow-hidden">
      <button
        onClick={() => setOpen((o) => !o)}
        className="w-full flex items-center justify-between px-4 py-3 bg-white dark:bg-gray-900/60 text-left hover:bg-gray-50 dark:hover:bg-gray-800/40 transition-colors"
      >
        <span className="text-sm font-semibold text-foreground">{label}</span>
        {open
          ? <ChevronDown size={14} className="text-muted-foreground flex-shrink-0" />
          : <ChevronRight size={14} className="text-muted-foreground flex-shrink-0" />
        }
      </button>
      {open && (
        <div className="px-4 pb-4 pt-2 bg-white dark:bg-gray-900/40 space-y-3">
          {hasData ? (
            Object.entries(criteria!).map(([key, value]) => (
              <div key={key} className="flex gap-3 text-xs items-start">
                <span className="text-muted-foreground min-w-[120px] flex-shrink-0 pt-0.5">
                  {toLabel(key)}
                </span>
                <div className="flex-1">
                  <CriteriaValue value={value} />
                </div>
              </div>
            ))
          ) : (
            <p className="text-xs text-muted-foreground">No criteria defined</p>
          )}
        </div>
      )}
    </div>
  );
}

// ── Tier badge ────────────────────────────────────────────────────────────────

function TierBadge({ tier }: { tier: number }) {
  const t = Math.max(1, Math.min(3, tier)) as 1 | 2 | 3;
  const styles: Record<1 | 2 | 3, string> = {
    1: "bg-green-50 text-green-700 border border-green-200",
    2: "bg-amber-50 text-amber-700 border border-amber-200",
    3: "bg-gray-100 text-gray-500 border border-gray-200",
  };
  return (
    <span className={cn("text-xs font-medium px-3 py-1 rounded-full", styles[t])}>
      Tier{t}
    </span>
  );
}

// ── Metric card ───────────────────────────────────────────────────────────────

function MetricCard({ label, value }: { label: string; value: string }) {
  return (
    <div className="border border-gray-200 dark:border-gray-700 rounded-xl p-4 bg-white dark:bg-gray-900/40 flex-1 min-w-0">
      <div className="text-xs text-muted-foreground mb-1">{label}</div>
      <div className="text-2xl font-bold text-foreground leading-tight">{value}</div>
    </div>
  );
}

// ── Scoring weights ───────────────────────────────────────────────────────────

function ScoringWeightsSection({ weights }: { weights: Record<string, number> | null }) {
  if (!weights) return <p className="text-sm text-muted-foreground">No scoring weights defined.</p>;

  const items = Object.entries(weights)
    .map(([key, value]) => ({ label: toLabel(key), value: value || 0 }))
    .sort((a, b) => b.value - a.value);

  if (items.length === 0) return <p className="text-sm text-muted-foreground">No scoring weights defined.</p>;

  return (
    <div className="space-y-3">
      {items.map(({ label, value }) => {
        const pct = Math.round(value * 100);
        return (
          <div key={label} className="flex items-center gap-3">
            <div className="w-32 text-sm text-muted-foreground flex-shrink-0">{label}</div>
            <div className="flex-1 bg-gray-100 dark:bg-gray-800 rounded-full h-2">
              <div
                className="bg-primary h-2 rounded-full transition-all"
                style={{ width: `${pct}%` }}
              />
            </div>
            <div className="text-sm text-muted-foreground w-10 text-right flex-shrink-0">{pct}%</div>
          </div>
        );
      })}
    </div>
  );
}

// ── Stance badge ──────────────────────────────────────────────────────────────

const stanceStyles: Record<IcpPersonaStance, string> = {
  Champion: "bg-green-50 text-green-700 border border-green-200",
  Blocker: "bg-red-50 text-red-700 border border-red-200",
  Neutral: "bg-gray-100 text-gray-500 border border-gray-200",
  Evaluator: "bg-blue-50 text-blue-700 border border-blue-200",
  Influencer: "bg-purple-50 text-purple-700 border border-purple-200",
};

function StanceBadge({ stance }: { stance: IcpPersonaStance }) {
  return (
    <span className={cn("text-xs font-medium px-2 py-0.5 rounded-full", stanceStyles[stance] ?? "bg-gray-100 text-gray-500 border border-gray-200")}>
      {stance}
    </span>
  );
}

// ── Fit score badge ───────────────────────────────────────────────────────────

function FitScoreBadge({ score }: { score: number }) {
  // score is 0–1, convert to pct
  const pct = Math.round(score * 100);
  const styles =
    pct >= 70 ? "bg-green-50 text-green-700 border border-green-200"
    : pct >= 40 ? "bg-amber-50 text-amber-700 border border-amber-200"
    : "bg-red-50 text-red-700 border border-red-200";
  return (
    <span className={cn("text-xs font-medium px-2.5 py-0.5 rounded-full", styles)}>
      {pct}%
    </span>
  );
}

// ── Status badge ──────────────────────────────────────────────────────────────

function StatusBadge({ status }: { status: string }) {
  const labels: Record<string, string> = {
    ClosedWon: "closed won",
    ClosedLost: "closed lost",
    Active: "active",
  };
  const styles: Record<string, string> = {
    ClosedWon: "bg-green-50 text-green-700 border border-green-200",
    ClosedLost: "bg-red-50 text-red-700 border border-red-200",
    Active: "bg-blue-50 text-blue-700 border border-blue-200",
  };
  return (
    <span className={cn("text-xs px-2.5 py-0.5 rounded-full", styles[status] ?? "bg-gray-100 text-gray-500 border border-gray-200")}>
      {labels[status] ?? status}
    </span>
  );
}

// ── Deal table ────────────────────────────────────────────────────────────────

function DealTable({ deals }: { deals: IcpSegmentDeal[] }) {
  if (deals.length === 0) return <p className="text-xs text-muted-foreground py-2">No deals</p>;
  return (
    <table className="w-full text-xs">
      <thead>
        <tr className="border-b border-gray-200 dark:border-gray-700">
          <th className="text-left pb-2 font-medium text-muted-foreground uppercase tracking-wide">Deal</th>
          <th className="text-left pb-2 font-medium text-muted-foreground uppercase tracking-wide">Status</th>
          <th className="text-right pb-2 font-medium text-muted-foreground uppercase tracking-wide">Fit Score</th>
        </tr>
      </thead>
      <tbody>
        {deals.map((deal) => (
          <tr key={deal.id} className="border-b border-gray-100 dark:border-gray-800 last:border-0">
            <td className="py-2.5 pr-3 text-blue-600 dark:text-blue-400 font-medium truncate max-w-[240px]">
              {deal.dealName || `${deal.dealId.slice(0, 8)}…`}
            </td>
            <td className="py-2.5 pr-3">
              <StatusBadge status={deal.status} />
            </td>
            <td className="py-2.5 text-right">
              <FitScoreBadge score={deal.fitScore} />
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

// ── Collapsible deal group ────────────────────────────────────────────────────

function DealGroup({ label, deals }: { label: string; deals: IcpSegmentDeal[] }) {
  const [open, setOpen] = useState(true);
  return (
    <div className="mb-4">
      <button
        onClick={() => setOpen((o) => !o)}
        className="flex items-center gap-2 mb-2 hover:opacity-70 transition-opacity"
      >
        <span className="text-sm font-semibold text-foreground">{label}</span>
        <span className="text-sm text-muted-foreground">({deals.length})</span>
        {open
          ? <ChevronDown size={13} className="text-muted-foreground" />
          : <ChevronRight size={13} className="text-muted-foreground" />
        }
      </button>
      {open && <DealTable deals={deals} />}
    </div>
  );
}

// ── Section heading ───────────────────────────────────────────────────────────

function SectionHeading({ children }: { children: React.ReactNode }) {
  return (
    <h3 className="text-lg font-bold text-foreground mb-4">{children}</h3>
  );
}

// ── Empty state ───────────────────────────────────────────────────────────────

function EmptyState() {
  return (
    <div className="flex-1 flex flex-col items-center justify-center p-8 h-full">
      <div className="max-w-md text-center">
        <div className="w-16 h-16 bg-gray-100 dark:bg-gray-800 rounded-full flex items-center justify-center mx-auto mb-6">
          <Target className="w-8 h-8 text-primary" />
        </div>
        <p className="text-sm font-semibold mb-2">No segment selected</p>
        <p className="text-sm text-muted-foreground">
          Select an ICP segment from the list to view details
        </p>
      </div>
    </div>
  );
}

// ── Main component ────────────────────────────────────────────────────────────

interface Props {
  segment: IcpSegment | null;
  personaMap: IcpPersonaMapEntry[];
  accounts: IcpSegmentAccount[];
  deals: IcpDealsGrouped | null;
  isLoading: boolean;
  error: string | null;
  hasSelection: boolean;
}

export default function IcpDetailPane({
  segment,
  personaMap,
  accounts,
  deals,
  isLoading,
  error,
  hasSelection,
}: Props) {
  if (!hasSelection) return <EmptyState />;
  if (isLoading) return <IcpDetailSkeleton />;
  if (error) {
    return (
      <div className="flex items-center justify-center h-full">
        <p className="text-sm text-muted-foreground">{error}</p>
      </div>
    );
  }
  if (!segment) return <EmptyState />;

  const resolvedTier = segment.tierOverride ?? segment.tier;
  const winRatePct = segment.winRate != null ? Math.round(segment.winRate * 100) : null;
  const avgAcvFormatted = segment.avgAcv != null ? `$${(segment.avgAcv / 1000).toFixed(1)}k` : "—";
  const avgVelocityFormatted = segment.avgVelocityDays != null ? `${Math.round(segment.avgVelocityDays)} days` : "—";
  const totalDeals = (deals?.closedWon.length ?? 0) + (deals?.active.length ?? 0) + (deals?.closedLost.length ?? 0);

  return (
    <div className="h-full bg-background overflow-y-auto">
      <div className="max-w-4xl mx-auto p-6 space-y-8">

        {/* ── Header ── */}
        <div>
          <div className="flex items-start justify-between gap-4 mb-2">
            <h2 className="text-2xl font-bold text-foreground leading-tight">{segment.name}</h2>
            <div className="flex items-center gap-2 flex-shrink-0 mt-1">
              <span className="text-sm text-muted-foreground">Tier</span>
              <TierBadge tier={resolvedTier} />
            </div>
          </div>
          {/* Description placeholder — shown if available */}
          <p className="text-sm text-muted-foreground leading-relaxed">
            {segment.dealCount} deals · {avgAcvFormatted} avg ACV · {winRatePct !== null ? `${winRatePct}% win rate` : "—"}
          </p>
        </div>

        {/* ── Metric cards ── */}
        <div className="flex gap-3">
          <MetricCard label="Deals" value={String(segment.dealCount)} />
          <MetricCard label="Avg ACV" value={avgAcvFormatted} />
          <MetricCard label="Avg Velocity" value={avgVelocityFormatted} />
          <MetricCard label="Win Rate" value={winRatePct !== null ? `${winRatePct}%` : "—"} />
        </div>

        {/* ── Matching Criteria ── */}
        <div>
          <SectionHeading>Matching Criteria</SectionHeading>
          <div className="space-y-3">
            <CriteriaPanel label="Firmographic" criteria={segment.firmographicCriteria} />
            <CriteriaPanel label="Technographic" criteria={segment.technographicCriteria} />
            <CriteriaPanel label="Pain & Behavior" criteria={segment.painBehaviorCriteria} />
            <CriteriaPanel label="Economic" criteria={segment.economicCriteria} />
          </div>
        </div>

        {/* ── Scoring Weights ── */}
        <div>
          <SectionHeading>Scoring Weights</SectionHeading>
          <ScoringWeightsSection weights={segment.scoringWeights as Record<string, number> | null} />
        </div>

        {/* ── Persona Map ── */}
        <div>
          <SectionHeading>Persona Map</SectionHeading>
          {personaMap.length === 0 ? (
            <div className="border border-gray-200 dark:border-gray-700 rounded-xl p-6 text-center">
              <p className="text-sm text-muted-foreground">No persona data available.</p>
            </div>
          ) : (
            <div className="border border-gray-200 dark:border-gray-700 rounded-xl overflow-hidden">
              <table className="w-full text-xs">
                <thead>
                  <tr className="border-b border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800/40">
                    {["Role", "Stance", "Inferred Titles", "Frequency", "Confidence"].map((h) => (
                      <th key={h} className="text-left px-4 py-3 font-medium text-muted-foreground uppercase tracking-wide">
                        {h}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="bg-white dark:bg-gray-900/40">
                  {personaMap.map((entry) => (
                    <tr key={entry.id} className="border-b border-gray-100 dark:border-gray-800 last:border-0">
                      <td className="px-4 py-3 font-medium text-foreground">{entry.role}</td>
                      <td className="px-4 py-3"><StanceBadge stance={entry.stance} /></td>
                      <td className="px-4 py-3 text-muted-foreground">
                        {entry.inferredTitlePatterns?.length > 0
                          ? entry.inferredTitlePatterns.slice(0, 3).join(", ")
                            + (entry.inferredTitlePatterns.length > 3 ? ` +${entry.inferredTitlePatterns.length - 3} more` : "")
                          : "—"}
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-2">
                          <div className="w-16 bg-gray-100 dark:bg-gray-800 rounded-full h-1.5">
                            <div className="bg-primary h-1.5 rounded-full" style={{ width: `${entry.frequencyPct}%` }} />
                          </div>
                          <span className="text-muted-foreground">{entry.frequencyPct}%</span>
                        </div>
                      </td>
                      <td className="px-4 py-3 text-muted-foreground">
                        {Math.round(entry.confidence * 100)}%
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* ── Accounts ── */}
        <div>
          <SectionHeading>Accounts</SectionHeading>
          {accounts.length === 0 ? (
            <p className="text-sm text-muted-foreground">No accounts found.</p>
          ) : (
            <>
              <p className="text-sm text-muted-foreground mb-3">
                {accounts.length} account{accounts.length !== 1 ? "s" : ""} in this segment
              </p>
              <div className="border border-gray-200 dark:border-gray-700 rounded-xl p-4 max-h-60 overflow-y-auto bg-white dark:bg-gray-900/40">
                <div className="flex flex-wrap gap-2">
                  {accounts.map((acc) => (
                    <span
                      key={acc.id}
                      className="inline-flex items-center px-3 py-1 rounded-full border border-gray-200 dark:border-gray-700 text-sm text-foreground bg-white dark:bg-gray-900 hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors"
                    >
                      {acc.companyName}
                    </span>
                  ))}
                </div>
              </div>
            </>
          )}
        </div>

        {/* ── Deals in Segment ── */}
        <div>
          <SectionHeading>Deals in Segment</SectionHeading>
          {deals ? (
            <>
              <p className="text-sm text-muted-foreground mb-4">{totalDeals} deals total</p>
              <div className="space-y-2">
                <DealGroup label="Closed Won" deals={deals.closedWon} />
                <DealGroup label="Active" deals={deals.active} />
                <DealGroup label="Closed Lost" deals={deals.closedLost} />
              </div>
            </>
          ) : (
            <p className="text-sm text-muted-foreground">No deals data.</p>
          )}
        </div>

      </div>
    </div>
  );
}
