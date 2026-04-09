import React from "react";
import {
  X,
  Loader2,
  AlertTriangle,
  CheckCircle,
  Clock,
  Users,
  Activity,
  Briefcase,
  Target,
  FileText,
  Mail,
  Calendar,
  ChevronRight,
} from "lucide-react";
import { useDealIntelligence } from "./hooks/useDealIntelligence";
import type {
  DealIntelligenceInsightDto,
  DealIntelligenceMilestoneDto,
  DealIntelligenceStakeholderDto,
  DealIntelligenceCrmActivityDto,
  DealIntelligenceBusinessCaseBlockDto,
  DealIntelligenceQualificationSignalItem,
} from "@/types/dealIntelligence";

interface DealIntelligencePanelProps {
  dealId?: string | null;
  isOpen: boolean;
  onClose: () => void;
}

// ── Helpers ──────────────────────────────────────────────────────────────────

function formatDate(value?: string | null): string {
  if (!value) return "—";
  try {
    return new Date(value).toLocaleDateString(undefined, {
      year: "numeric",
      month: "short",
      day: "numeric",
    });
  } catch {
    return value;
  }
}

function formatDateTime(value?: string | null): string {
  if (!value) return "—";
  try {
    return new Date(value).toLocaleString(undefined, {
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  } catch {
    return value;
  }
}

function verdictLabel(verdict: string): string {
  const map: Record<string, string> = {
    on_track: "On Track",
    at_risk: "At Risk",
    closed_won: "Closed Won",
    closed_lost: "Closed Lost",
    pending: "Pending",
  };
  return map[verdict] ?? verdict;
}

function verdictClass(verdict: string): string {
  if (verdict === "on_track") return "bg-green-100 text-green-700";
  if (verdict === "at_risk") return "bg-amber-100 text-amber-700";
  if (verdict === "closed_won") return "bg-blue-100 text-blue-700";
  if (verdict === "closed_lost") return "bg-red-100 text-red-700";
  return "bg-teams-bg-secondary text-teams-foreground-muted";
}

function signalStatusClass(status: string): string {
  if (status === "identified" || status === "yes" || status === "painkiller")
    return "bg-green-100 text-green-700";
  if (status === "unclear") return "bg-amber-100 text-amber-700";
  if (status === "vitamin") return "bg-blue-100 text-blue-700";
  return "bg-teams-bg-secondary text-teams-foreground-muted";
}

function confidenceBadge(level: string): string {
  if (level === "high") return "bg-green-100 text-green-700";
  if (level === "medium") return "bg-amber-100 text-amber-700";
  return "bg-teams-bg-secondary text-teams-foreground-muted";
}

function engagementClass(level: string): string {
  if (level === "high") return "text-green-600";
  if (level === "medium") return "text-amber-600";
  return "text-teams-foreground-muted";
}

function activityTypeIcon(type?: string): React.ReactNode {
  if (!type) return <Activity className="w-3.5 h-3.5" />;
  const t = type.toLowerCase();
  if (t.includes("email") || t.includes("mail")) return <Mail className="w-3.5 h-3.5" />;
  if (t.includes("meet") || t.includes("call")) return <Calendar className="w-3.5 h-3.5" />;
  return <Activity className="w-3.5 h-3.5" />;
}

// ── Sub-sections ─────────────────────────────────────────────────────────────

const SectionHeader: React.FC<{ icon: React.ReactNode; title: string }> = ({
  icon,
  title,
}) => (
  <div className="flex items-center gap-2 mb-3">
    <span className="text-teams-accent">{icon}</span>
    <h3 className="text-xs font-semibold text-teams-foreground uppercase tracking-wide">
      {title}
    </h3>
  </div>
);

const QualificationSignalCell: React.FC<{
  label: string;
  signal: DealIntelligenceQualificationSignalItem;
}> = ({ label, signal }) => (
  <div className="flex flex-col gap-1">
    <div className="text-[10px] text-teams-foreground-muted font-medium uppercase tracking-wide">
      {label}
    </div>
    <span
      className={`inline-block px-2 py-0.5 rounded text-[10px] font-medium ${signalStatusClass(
        signal.status
      )}`}
    >
      {signal.status}
    </span>
    {signal.evidence && (
      <div className="text-[10px] text-teams-foreground-muted leading-relaxed">
        {signal.evidence}
      </div>
    )}
    {signal.isOverridden && (
      <span className="text-[10px] text-amber-600 font-medium">Overridden</span>
    )}
  </div>
);

const InsightRow: React.FC<{ insight: DealIntelligenceInsightDto }> = ({
  insight,
}) => (
  <div className="flex gap-2 py-2 border-b border-teams-divider last:border-0">
    <span
      className={`mt-0.5 shrink-0 inline-block px-1.5 py-0.5 rounded text-[10px] font-medium ${confidenceBadge(
        insight.confidenceLevel
      )}`}
    >
      {insight.category}
    </span>
    <p className="text-xs text-teams-foreground leading-relaxed">{insight.content}</p>
  </div>
);

const MilestoneRow: React.FC<{ milestone: DealIntelligenceMilestoneDto }> = ({
  milestone,
}) => (
  <div className="flex items-start gap-2 py-1.5">
    <CheckCircle className="w-3.5 h-3.5 text-green-500 mt-0.5 shrink-0" />
    <div>
      <div className="text-xs font-medium text-teams-foreground">
        {milestone.milestoneType}
      </div>
      {milestone.detectedDate && (
        <div className="text-[10px] text-teams-foreground-muted">
          {formatDate(milestone.detectedDate)}
        </div>
      )}
    </div>
    <span
      className={`ml-auto shrink-0 text-[10px] px-1.5 py-0.5 rounded font-medium ${confidenceBadge(
        milestone.confidence
      )}`}
    >
      {milestone.confidence}
    </span>
  </div>
);

const StakeholderCard: React.FC<{
  stakeholder: DealIntelligenceStakeholderDto;
}> = ({ stakeholder }) => (
  <div className="rounded-md border border-teams-divider p-3 space-y-2">
    <div className="flex items-start justify-between gap-2">
      <div>
        <div className="text-xs font-semibold text-teams-foreground">
          {stakeholder.name ?? stakeholder.email ?? "Unknown"}
        </div>
        {stakeholder.designation && (
          <div className="text-[10px] text-teams-foreground-muted">
            {stakeholder.designation}
          </div>
        )}
      </div>
      <span
        className={`shrink-0 text-[10px] font-medium ${engagementClass(
          stakeholder.engagementLevel
        )}`}
      >
        {stakeholder.engagementLevel}
      </span>
    </div>
    <div className="flex gap-3 text-[10px] text-teams-foreground-muted">
      <span className="flex items-center gap-1">
        <Mail className="w-3 h-3" />
        {stakeholder.emailsSent + stakeholder.emailsReceived}
      </span>
      <span className="flex items-center gap-1">
        <Calendar className="w-3 h-3" />
        {stakeholder.meetingsCount}
      </span>
      <span className="capitalize">{stakeholder.side}</span>
      <span>·</span>
      <span className="capitalize">{stakeholder.role}</span>
    </div>
    {stakeholder.lastInteractionDate && (
      <div className="text-[10px] text-teams-foreground-muted">
        Last: {formatDate(stakeholder.lastInteractionDate)}
      </div>
    )}
  </div>
);

const ActivityRow: React.FC<{
  activity: DealIntelligenceCrmActivityDto;
}> = ({ activity }) => (
  <div className="flex items-start gap-2 py-2 border-b border-teams-divider last:border-0">
    <span className="mt-0.5 text-teams-foreground-muted shrink-0">
      {activityTypeIcon(activity.type)}
    </span>
    <div className="min-w-0 flex-1">
      <div className="text-xs text-teams-foreground truncate">
        {activity.subject ?? activity.type ?? "Activity"}
      </div>
      <div className="text-[10px] text-teams-foreground-muted">
        {formatDateTime(activity.timestamp)}
      </div>
    </div>
    {activity.type && (
      <span className="shrink-0 text-[10px] px-1.5 py-0.5 rounded bg-teams-bg-secondary text-teams-foreground-muted capitalize">
        {activity.type}
      </span>
    )}
  </div>
);

const BusinessCaseBlock: React.FC<{
  block: DealIntelligenceBusinessCaseBlockDto;
}> = ({ block }) => (
  <div className="py-2 border-b border-teams-divider last:border-0">
    <div className="text-[10px] text-teams-foreground-muted uppercase tracking-wide mb-1">
      {block.blockType}
    </div>
    <p className="text-xs text-teams-foreground leading-relaxed">{block.content}</p>
  </div>
);

// ── Main Panel ────────────────────────────────────────────────────────────────

const DealIntelligencePanel: React.FC<DealIntelligencePanelProps> = ({
  dealId,
  isOpen,
  onClose,
}) => {
  const { intelligence, isLoading, error } = useDealIntelligence(
    isOpen ? dealId : null
  );

  if (!isOpen) return null;

  return (
    <>
      {/* Backdrop */}
      <div
        className="fixed inset-0 z-40 bg-black/40"
        onClick={onClose}
        aria-hidden="true"
      />

      {/* Panel */}
      <div className="fixed inset-y-0 right-0 z-50 w-[640px] max-w-full bg-teams-bg shadow-xl flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-teams-divider shrink-0">
          <div>
            <h2 className="text-sm font-semibold text-teams-foreground">
              Deal Intelligence
            </h2>
            {intelligence?.dealName && (
              <p className="text-xs text-teams-foreground-muted mt-0.5">
                {intelligence.dealName}
              </p>
            )}
          </div>
          <button
            onClick={onClose}
            className="rounded p-1 hover:bg-teams-hover text-teams-foreground-muted"
            aria-label="Close panel"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto px-5 py-4 space-y-6">
          {isLoading && (
            <div className="flex items-center justify-center py-16">
              <Loader2 className="w-6 h-6 animate-spin text-teams-accent" />
            </div>
          )}

          {error && (
            <div className="rounded-md border border-red-200 p-4 bg-red-50/40">
              <div className="text-xs font-medium text-red-700">
                Error loading deal intelligence
              </div>
              <div className="text-xs text-red-600 mt-1">{error}</div>
            </div>
          )}

          {!isLoading && !error && intelligence && (
            <>
              {/* ── Deal Summary ──────────────────────────────────────────── */}
              <section>
                <SectionHeader
                  icon={<Target className="w-4 h-4" />}
                  title="Deal Summary"
                />
                <div className="rounded-md border border-teams-divider p-4 space-y-3">
                  <div className="flex items-center gap-3 flex-wrap">
                    <div className="text-2xl font-bold text-teams-foreground">
                      {Math.round(intelligence.healthScore)}
                    </div>
                    <span
                      className={`px-2 py-0.5 rounded text-[10px] font-medium ${verdictClass(
                        intelligence.verdict
                      )}`}
                    >
                      {verdictLabel(intelligence.verdict)}
                    </span>
                    <span className="text-[10px] text-teams-foreground-muted capitalize">
                      {intelligence.healthTrend} trend
                    </span>
                    <span
                      className={`px-2 py-0.5 rounded text-[10px] font-medium ${
                        intelligence.refreshStatus === "done"
                          ? "bg-green-100 text-green-700"
                          : "bg-teams-bg-secondary text-teams-foreground-muted"
                      }`}
                    >
                      {intelligence.refreshStatus}
                    </span>
                  </div>
                  <div className="flex gap-6 text-xs text-teams-foreground-muted">
                    <span>
                      <span className="font-medium text-teams-foreground">
                        {intelligence.sourceCount}
                      </span>{" "}
                      sources
                    </span>
                    {intelligence.lastRefreshedAt && (
                      <span>
                        Last updated:{" "}
                        <span className="font-medium text-teams-foreground">
                          {formatDate(intelligence.lastRefreshedAt)}
                        </span>
                      </span>
                    )}
                  </div>
                </div>
              </section>

              {/* ── Qualification Signals ─────────────────────────────────── */}
              {intelligence.qualificationSignals && (
                <section>
                  <SectionHeader
                    icon={<CheckCircle className="w-4 h-4" />}
                    title="Qualification Signals"
                  />
                  <div className="rounded-md border border-teams-divider p-4 grid grid-cols-3 gap-4">
                    <QualificationSignalCell
                      label="Decision Maker"
                      signal={intelligence.qualificationSignals.decisionMaker}
                    />
                    <QualificationSignalCell
                      label="Clear Need"
                      signal={intelligence.qualificationSignals.clearNeed}
                    />
                    <QualificationSignalCell
                      label="Need Type"
                      signal={intelligence.qualificationSignals.needType}
                    />
                  </div>
                </section>
              )}

              {/* ── Ghost Flag ────────────────────────────────────────────── */}
              {intelligence.ghostFlag?.isFlagged && (
                <section>
                  <div className="rounded-md border border-red-200 bg-red-50/50 p-4 flex items-start gap-3">
                    <AlertTriangle className="w-4 h-4 text-red-500 mt-0.5 shrink-0" />
                    <div>
                      <div className="text-xs font-semibold text-red-700">
                        Ghost Risk Detected
                      </div>
                      <div className="text-xs text-red-600 mt-0.5">
                        {intelligence.ghostFlag.consecutiveOutboundCount} consecutive
                        outbound messages without response.
                        {intelligence.ghostFlag.flaggedAt && (
                          <> Flagged {formatDate(intelligence.ghostFlag.flaggedAt)}.</>
                        )}
                      </div>
                    </div>
                  </div>
                </section>
              )}

              {/* ── Pain Points ───────────────────────────────────────────── */}
              <section>
                <SectionHeader
                  icon={<Target className="w-4 h-4" />}
                  title="Pain Points"
                />
                {intelligence.painPoints.length === 0 ? (
                  <p className="text-xs text-teams-foreground-muted">
                    No pain points extracted yet.
                  </p>
                ) : (
                  <div className="rounded-md border border-teams-divider divide-y divide-teams-divider">
                    <div className="px-4">
                      {intelligence.painPoints.map((insight) => (
                        <InsightRow key={insight.id} insight={insight} />
                      ))}
                    </div>
                  </div>
                )}
              </section>

              {/* ── Business Case ─────────────────────────────────────────── */}
              <section>
                <SectionHeader
                  icon={<Briefcase className="w-4 h-4" />}
                  title="Business Case"
                />
                {!intelligence.businessCase ||
                intelligence.businessCase.blocks.length === 0 ? (
                  <p className="text-xs text-teams-foreground-muted">
                    No business case generated yet.
                  </p>
                ) : (
                  <div className="rounded-md border border-teams-divider px-4">
                    {intelligence.businessCase.blocks.map((block, idx) => (
                      <BusinessCaseBlock
                        key={`${block.blockType}-${idx}`}
                        block={block}
                      />
                    ))}
                  </div>
                )}
              </section>

              {/* ── Milestones ────────────────────────────────────────────── */}
              <section>
                <SectionHeader
                  icon={<ChevronRight className="w-4 h-4" />}
                  title="Milestones"
                />
                {intelligence.milestones.length === 0 ? (
                  <p className="text-xs text-teams-foreground-muted">
                    No milestones detected yet.
                  </p>
                ) : (
                  <div className="rounded-md border border-teams-divider px-4 divide-y divide-teams-divider">
                    {intelligence.milestones.map((m) => (
                      <MilestoneRow
                        key={`${m.milestoneType}-${m.detectedDate}`}
                        milestone={m}
                      />
                    ))}
                  </div>
                )}
              </section>

              {/* ── Stakeholders ──────────────────────────────────────────── */}
              <section>
                <SectionHeader
                  icon={<Users className="w-4 h-4" />}
                  title="Stakeholders"
                />
                {intelligence.stakeholders.length === 0 ? (
                  <p className="text-xs text-teams-foreground-muted">
                    No stakeholders identified yet.
                  </p>
                ) : (
                  <div className="grid grid-cols-2 gap-3">
                    {intelligence.stakeholders.map((s) => (
                      <StakeholderCard key={s.id} stakeholder={s} />
                    ))}
                  </div>
                )}
              </section>

              {/* ── Activity Timeline ─────────────────────────────────────── */}
              <section>
                <SectionHeader
                  icon={<Clock className="w-4 h-4" />}
                  title="Activity Timeline"
                />
                {intelligence.crmActivities.length === 0 ? (
                  <p className="text-xs text-teams-foreground-muted">
                    No CRM activities found.
                  </p>
                ) : (
                  <div className="rounded-md border border-teams-divider px-4">
                    {intelligence.crmActivities.map((a) => (
                      <ActivityRow key={a.id} activity={a} />
                    ))}
                  </div>
                )}
              </section>
            </>
          )}

          {!isLoading && !error && !intelligence && (
            <div className="rounded-md border border-teams-divider p-4 bg-teams-bg-secondary/40">
              <div className="text-xs font-medium text-teams-foreground">
                No intelligence data
              </div>
              <div className="text-xs text-teams-foreground-muted mt-1">
                Deal intelligence has not been generated for this deal yet.
              </div>
            </div>
          )}
        </div>
      </div>
    </>
  );
};

export default DealIntelligencePanel;
