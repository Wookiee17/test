import React from 'react';
import {
  Loader2,
  AlertTriangle,
  CheckCircle,
  Clock,
  Users,
  Activity,
  Briefcase,
  Target,
  Mail,
  Calendar,
  ChevronRight,
  TrendingUp,
  TrendingDown,
  HeartPulse,
  Zap,
  FileText,
} from 'lucide-react';
import { useDealScore } from './hooks/useDealScore';
import { useDiDealData } from './hooks/useDiDealData';
import type { DiStakeholderItem, DiMilestoneItem, DiInsightItem, DiCrmActivityItem } from './hooks/useDiDealData';
import DealHealthRing from './DealHealthRing';
import type { DealHealthRingSegment } from '@/types/dealHealth';

// ── Helpers ───────────────────────────────────────────────────────────────────

function formatDate(value?: string | null): string {
  if (!value) return '—';
  try {
    return new Date(value).toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' });
  } catch { return value; }
}

function formatDateTime(value?: string | null): string {
  if (!value) return '—';
  try {
    return new Date(value).toLocaleString(undefined, { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' });
  } catch { return value; }
}

function verdictLabel(v: string): string {
  return ({ on_track: 'On Track', at_risk: 'At Risk', stalled: 'Stalled', closed_won: 'Closed Won', closed_lost: 'Closed Lost', pending: 'Pending' } as Record<string, string>)[v] ?? v;
}

function verdictColor(v: string): string {
  if (v === 'on_track') return 'text-green-600 bg-green-50 border-green-200';
  if (v === 'at_risk') return 'text-amber-600 bg-amber-50 border-amber-200';
  if (v === 'stalled') return 'text-red-600 bg-red-50 border-red-200';
  if (v === 'closed_won') return 'text-teams-accent bg-teams-accent/10 border-teams-accent/20';
  if (v === 'closed_lost') return 'text-teams-foreground-muted bg-teams-bg-secondary border-teams-divider';
  return 'text-teams-foreground-muted bg-teams-bg-secondary border-teams-divider';
}

function priorityColor(label: string): string {
  if (label === 'high_priority') return 'text-green-600 bg-green-50 border-green-200';
  if (label === 'medium_priority') return 'text-amber-600 bg-amber-50 border-amber-200';
  return 'text-red-600 bg-red-50 border-red-200';
}

function priorityText(label: string): string {
  if (label === 'high_priority') return 'High Priority';
  if (label === 'medium_priority') return 'Medium';
  if (label === 'low_priority') return 'Low Priority';
  return label;
}

function signalColor(status: string): string {
  if (status === 'identified' || status === 'yes' || status === 'painkiller') return 'text-green-700 bg-green-50 border-green-200';
  if (status === 'unclear') return 'text-amber-700 bg-amber-50 border-amber-200';
  if (status === 'vitamin') return 'text-teams-accent bg-teams-accent/10 border-teams-accent/20';
  if (status === 'not_identified' || status === 'no') return 'text-red-600 bg-red-50 border-red-200';
  return 'text-teams-foreground-muted bg-teams-bg-secondary border-teams-divider';
}

function confidenceColor(level: string): string {
  if (level === 'high') return 'text-green-700 bg-green-50 border-green-200';
  if (level === 'medium') return 'text-amber-600 bg-amber-50 border-amber-200';
  return 'text-teams-foreground-muted bg-teams-bg-secondary border-teams-divider';
}

function engagementColor(level: string): string {
  if (level === 'high') return 'text-green-600';
  if (level === 'medium') return 'text-amber-600';
  return 'text-teams-foreground-muted';
}

function activityIcon(type?: string): React.ReactNode {
  const t = (type ?? '').toLowerCase();
  if (t.includes('email') || t.includes('mail')) return <Mail className="w-3.5 h-3.5" />;
  if (t.includes('meet') || t.includes('call')) return <Calendar className="w-3.5 h-3.5" />;
  return <Activity className="w-3.5 h-3.5" />;
}

const MILESTONE_ORDER = ['first_outreach', 'first_response', 'first_meeting', 'proposal_sent', 'contract_sent', 'contract_signed', 'onboarding_started', 'closed'];

// ── Layout Primitives ─────────────────────────────────────────────────────────

const Section: React.FC<{ icon: React.ReactNode; title: string; badge?: number; children: React.ReactNode }> = ({ icon, title, badge, children }) => (
  <section>
    <div className="flex items-center gap-2 mb-3">
      <span className="text-teams-accent">{icon}</span>
      <h3 className="text-xs font-semibold text-teams-foreground uppercase tracking-wider">{title}</h3>
      {badge != null && badge > 0 && (
        <span className="ml-1 text-[10px] font-bold text-teams-accent bg-teams-accent/10 border border-teams-accent/20 rounded-full px-1.5 py-0.5">{badge}</span>
      )}
    </div>
    {children}
  </section>
);

const Card: React.FC<{ children: React.ReactNode; className?: string }> = ({ children, className = '' }) => (
  <div className={`rounded-lg border border-teams-divider bg-teams-bg ${className}`}>{children}</div>
);

const Empty: React.FC<{ text: string }> = ({ text }) => (
  <p className="text-xs text-teams-foreground-muted italic">{text}</p>
);

const StatPill: React.FC<{ label: string; value: React.ReactNode; color?: string }> = ({ label, value, color }) => (
  <div className="flex flex-col items-center rounded-lg bg-teams-bg-secondary border border-teams-divider px-3 py-2 min-w-[64px]">
    <span className={`text-sm font-bold ${color ?? 'text-teams-foreground'}`}>{value}</span>
    <span className="text-[9px] text-teams-foreground-muted mt-0.5 text-center">{label}</span>
  </div>
);

// ── Score History Sparkline ───────────────────────────────────────────────────

const Sparkline: React.FC<{ history: { scoreDate: string; compositeScore: number; grade: string }[] }> = ({ history }) => {
  if (history.length < 2) return null;
  const pts = history.slice(-14);
  const min = Math.min(...pts.map(p => p.compositeScore));
  const max = Math.max(...pts.map(p => p.compositeScore));
  const range = (max - min) || 1;
  const W = 280, H = 44;
  const path = pts.map((p, i) => {
    const x = (i / (pts.length - 1)) * W;
    const y = H - ((p.compositeScore - min) / range) * H;
    return `${i === 0 ? 'M' : 'L'}${x.toFixed(1)},${y.toFixed(1)}`;
  }).join(' ');

  return (
    <div className="space-y-2">
      <svg width="100%" viewBox={`0 0 ${W} ${H + 4}`} className="overflow-visible block">
        <path d={path} fill="none" stroke="currentColor" strokeWidth="1.5" className="text-teams-accent" />
        {pts.map((p, i) => {
          const x = (i / (pts.length - 1)) * W;
          const y = H - ((p.compositeScore - min) / range) * H;
          return <circle key={i} cx={x} cy={y} r="2.5" className="fill-teams-accent" />;
        })}
      </svg>
      <div className="flex justify-between text-[9px] text-teams-foreground-muted">
        <span>{pts[0].scoreDate?.slice(0, 10)}</span>
        <span className="font-medium text-teams-foreground">{pts.length} data points</span>
        <span>{pts[pts.length - 1].scoreDate?.slice(0, 10)}</span>
      </div>
    </div>
  );
};

// ── Main Component ────────────────────────────────────────────────────────────

interface DealHealthTabProps {
  dealId: string;
}

const DealHealthTab: React.FC<DealHealthTabProps> = ({ dealId }) => {
  const { score, status, history, isLoading: scoreLoading, error: scoreError } = useDealScore(dealId);
  const { data: di, isLoading: diLoading, errors: diErrors } = useDiDealData(dealId);

  if (scoreLoading || diLoading) {
    return (
      <div className="flex items-center justify-center py-20">
        <Loader2 className="w-5 h-5 animate-spin text-teams-accent" />
        <span className="ml-2 text-xs text-teams-foreground-muted">Loading deal data…</span>
      </div>
    );
  }

  if (scoreError && !score) {
    return (
      <div className="p-4">
        <div className="rounded-lg border border-red-200 bg-red-50/50 p-4">
          <div className="text-xs font-semibold text-red-700">Failed to load score</div>
          <div className="text-xs text-red-600 mt-1">{scoreError}</div>
        </div>
      </div>
    );
  }

  if (!score) {
    return (
      <div className="p-4">
        <Card className="p-4">
          <div className="text-xs font-medium text-teams-foreground">No score available</div>
          <div className="text-xs text-teams-foreground-muted mt-1">
            {status === 'closed_won' ? 'Deal closed (Won).' : status === 'closed_lost' ? 'Deal closed (Lost).' : 'Scoring has not been triggered yet.'}
          </div>
        </Card>
      </div>
    );
  }

  // Derived values
  const deltaLabel = score.scoreDelta != null
    ? (score.scoreDelta >= 0 ? `+${score.scoreDelta.toFixed(1)}` : score.scoreDelta.toFixed(1))
    : null;

  const segments: [DealHealthRingSegment, DealHealthRingSegment, DealHealthRingSegment] = [
    { id: 'outer', label: 'Momentum', value: score.stageVelocityScore, tooltip: { title: 'Momentum', lines: [`Stage + close-date: ${Math.round(score.stageVelocityScore)}%`] } },
    { id: 'middle', label: 'Engagement', value: score.engagementQualityScore, tooltip: { title: 'Engagement', lines: [`Email, meeting, call activity: ${Math.round(score.engagementQualityScore)}%`] } },
    { id: 'inner', label: 'Risk', value: score.riskScore, tooltip: { title: 'Risk', lines: [`${score.riskScore >= 70 ? 'Low' : score.riskScore >= 40 ? 'Medium' : 'High'} risk: ${Math.round(score.riskScore)}%`, ...(score.ghostFlag?.isFlagged ? ['⚠ Ghost risk'] : [])] } },
  ];

  // Guided actions derived from qualification signals
  const actions: { title: string; desc: string; high: boolean }[] = [];
  if (score.qualificationSignals) {
    const qs = score.qualificationSignals;
    if (qs.decisionMaker.status !== 'identified')
      actions.push({ title: 'Identify Decision Maker', desc: qs.decisionMaker.evidence || 'No decision maker identified — confirm who signs off.', high: true });
    if (qs.clearNeed.status !== 'yes')
      actions.push({ title: 'Validate Clear Need', desc: qs.clearNeed.evidence || 'Need not confirmed — validate the pain point.', high: false });
    if (qs.needType.status === 'vitamin')
      actions.push({ title: 'Strengthen Value Proposition', desc: qs.needType.evidence || 'Deal perceived as nice-to-have, not must-have.', high: false });
  }
  if (score.ghostFlag?.isFlagged)
    actions.push({ title: 'Re-engage Prospect', desc: `${score.ghostFlag.consecutiveOutboundCount} outbound messages without response.`, high: true });

  // Milestones: prefer detailed list from DI endpoint, fall back to summary milestones
  const milestones = di.milestones.length > 0
    ? di.milestones
    : (di.summary?.milestones ?? []).map(m => ({ id: '', milestoneType: m.milestoneType, detectedDate: m.detectedDate, sourceId: m.sourceId, confidence: 'medium' }));

  const detectedMilestones = milestones.filter(m => m.detectedDate);

  // Stakeholders: prefer detailed list from DI endpoint
  const stakeholders: DiStakeholderItem[] = di.stakeholders.length > 0
    ? di.stakeholders
    : [
        ...(di.summary?.briteTeam ?? []).map(s => ({ ...s, isRoleOverridden: false, engagementLevel: 'unknown', emailsSent: 0, emailsReceived: 0, callsMade: 0, callsReceived: 0, meetingsCount: 0, responseRate: 0 })),
        ...(di.summary?.prospectTeam ?? []).map(s => ({ ...s, isRoleOverridden: false, engagementLevel: 'unknown', emailsSent: 0, emailsReceived: 0, callsMade: 0, callsReceived: 0, meetingsCount: 0, responseRate: 0 })),
      ];

  // Timeline items from summary
  const timeline = di.summary?.activityTimeline?.items ?? [];

  const summary = di.summary;
  const verdict = summary?.verdict ?? 'pending';

  return (
    <div className="p-5 space-y-6 max-w-4xl">

      {/* ── 1. Score Header ── */}
      <Section icon={<HeartPulse className="w-4 h-4" />} title="Deal Health Score">
        <Card className="p-4">
          <div className="flex items-start gap-5 flex-wrap">
            <div className="shrink-0">
              <DealHealthRing segments={segments} />
            </div>
            <div className="flex-1 min-w-0 space-y-3">
              {/* Top row: score + grade + status */}
              <div className="flex items-baseline gap-3 flex-wrap">
                <span className="text-4xl font-bold text-teams-foreground">{Math.round(score.compositeScore)}</span>
                <span className="text-sm text-teams-foreground-muted">/&nbsp;100</span>
                <span className={`px-2 py-0.5 rounded border text-[10px] font-semibold ${priorityColor(score.statusLabel)}`}>
                  {priorityText(score.statusLabel)}
                </span>
                <span className="text-sm font-bold text-teams-foreground">Grade&nbsp;{score.grade}</span>
                {deltaLabel && (
                  <span className={`flex items-center gap-0.5 text-xs font-medium ${parseFloat(deltaLabel) >= 0 ? 'text-green-600' : 'text-red-500'}`}>
                    {parseFloat(deltaLabel) >= 0 ? <TrendingUp className="w-3.5 h-3.5" /> : <TrendingDown className="w-3.5 h-3.5" />}
                    {deltaLabel}
                  </span>
                )}
                {verdict !== 'pending' && (
                  <span className={`px-2 py-0.5 rounded border text-[10px] font-medium ${verdictColor(verdict)}`}>
                    {verdictLabel(verdict)}
                  </span>
                )}
              </div>

              {/* Sub-score pills */}
              <div className="flex gap-2 flex-wrap">
                <StatPill label="Momentum" value={`${Math.round(score.stageVelocityScore)}%`} color="text-teams-accent" />
                <StatPill label="Engagement" value={`${Math.round(score.engagementQualityScore)}%`} color="text-teams-accent" />
                <StatPill label="Risk Score" value={`${Math.round(score.riskScore)}%`}
                  color={score.riskScore >= 60 ? 'text-green-600' : score.riskScore >= 30 ? 'text-amber-600' : 'text-red-600'}
                />
                {score.icpSegmentName && (
                  <StatPill label="ICP Segment" value={score.icpSegmentName} />
                )}
                {summary && (
                  <StatPill label="Sources" value={summary.sourceCount} />
                )}
              </div>

              <div className="text-[10px] text-teams-foreground-muted">
                Computed: {formatDateTime(score.computedAt)}
                {score.icpFitPercentile != null && ` · Top ${100 - score.icpFitPercentile}% ICP fit`}
                {score.icpTier && ` · ${score.icpTier}`}
              </div>
            </div>
          </div>
        </Card>
      </Section>

      {/* ── 2. Deal Summary ── */}
      {summary && (
        <Section icon={<Target className="w-4 h-4" />} title="Deal Summary">
          <Card className="p-4">
            <div className="flex items-start gap-4 flex-wrap">
              <div className="flex-1 min-w-0 space-y-2">
                {summary.dealName && (
                  <div className="text-sm font-semibold text-teams-foreground">{summary.dealName}</div>
                )}
                <div className="flex items-center gap-2 flex-wrap">
                  <span className={`px-2 py-0.5 rounded border text-[10px] font-medium ${verdictColor(summary.verdict)}`}>
                    {verdictLabel(summary.verdict)}
                  </span>
                  <span className="text-[10px] text-teams-foreground-muted capitalize">{summary.healthTrend} trend</span>
                  <span className={`px-2 py-0.5 rounded border text-[10px] font-medium ${summary.refreshStatus === 'done' ? 'text-green-700 bg-green-50 border-green-200' : 'text-teams-foreground-muted bg-teams-bg-secondary border-teams-divider'}`}>
                    {summary.refreshStatus}
                  </span>
                </div>
                <div className="flex gap-5 text-xs text-teams-foreground-muted">
                  <span><span className="font-semibold text-teams-foreground">{summary.sourceCount}</span> sources</span>
                  {summary.lastRefreshedAt && (
                    <span>Updated: <span className="font-semibold text-teams-foreground">{formatDate(summary.lastRefreshedAt)}</span></span>
                  )}
                </div>
              </div>
            </div>
          </Card>
        </Section>
      )}

      {/* ── 3. Ghost Risk ── */}
      {score.ghostFlag?.isFlagged && (
        <div className="rounded-lg border border-red-200 bg-red-50/60 p-4 flex items-start gap-3">
          <AlertTriangle className="w-4 h-4 text-red-500 mt-0.5 shrink-0" />
          <div>
            <div className="text-xs font-semibold text-red-700">Ghost Risk Detected</div>
            <div className="text-xs text-red-600 mt-0.5">
              {score.ghostFlag.consecutiveOutboundCount} consecutive outbound messages without response.
              {score.ghostFlag.flaggedAt && <> Flagged {formatDate(score.ghostFlag.flaggedAt)}.</>}
            </div>
          </div>
        </div>
      )}

      {/* ── 4. Recommended Actions ── */}
      {actions.length > 0 && (
        <Section icon={<Zap className="w-4 h-4" />} title="Recommended Actions" badge={actions.length}>
          <div className="space-y-2">
            {actions.map((a, i) => (
              <Card key={i} className="p-3 flex items-start gap-3">
                <span className={`mt-1 shrink-0 w-2 h-2 rounded-full ${a.high ? 'bg-red-500' : 'bg-amber-400'}`} />
                <div className="flex-1 min-w-0">
                  <div className="text-xs font-medium text-teams-foreground">{a.title}</div>
                  <div className="text-[10px] text-teams-foreground-muted mt-0.5 leading-relaxed">{a.desc}</div>
                </div>
                <span className={`shrink-0 text-[10px] px-1.5 py-0.5 rounded border font-medium ${a.high ? 'text-red-600 bg-red-50 border-red-200' : 'text-amber-600 bg-amber-50 border-amber-200'}`}>
                  {a.high ? 'high' : 'medium'}
                </span>
              </Card>
            ))}
          </div>
        </Section>
      )}

      {/* ── 5. Qualification Signals ── */}
      {score.qualificationSignals && (
        <Section icon={<CheckCircle className="w-4 h-4" />} title="Qualification Signals">
          <Card className="p-4">
            <div className="grid grid-cols-3 gap-4">
              {[
                { label: 'Decision Maker', sig: score.qualificationSignals.decisionMaker },
                { label: 'Clear Need', sig: score.qualificationSignals.clearNeed },
                { label: 'Need Type', sig: score.qualificationSignals.needType },
              ].map(({ label, sig }) => (
                <div key={label} className="space-y-1.5">
                  <div className="text-[10px] font-semibold text-teams-foreground-muted uppercase tracking-wider">{label}</div>
                  <span className={`inline-block px-2 py-0.5 rounded border text-[10px] font-medium ${signalColor(sig.status)}`}>
                    {sig.status}
                  </span>
                  {sig.evidence && (
                    <div className="text-[10px] text-teams-foreground-muted leading-relaxed">{sig.evidence}</div>
                  )}
                  {sig.isOverridden && (
                    <div className="text-[10px] text-amber-600 font-medium">Overridden</div>
                  )}
                </div>
              ))}
            </div>
          </Card>
        </Section>
      )}

      {/* ── 6. Score History ── */}
      {history.length >= 2 && (
        <Section icon={<TrendingUp className="w-4 h-4" />} title="Score History">
          <Card className="p-4">
            <Sparkline history={history} />
            <div className="mt-3 flex gap-3 flex-wrap">
              {history.slice(-4).map((h, i) => (
                <div key={i} className="flex items-center gap-1.5 text-[10px]">
                  <span className={`font-bold ${h.compositeScore >= 85 ? 'text-green-600' : h.compositeScore >= 60 ? 'text-amber-600' : 'text-red-500'}`}>
                    {Math.round(h.compositeScore)}
                  </span>
                  <span className="text-teams-foreground-muted">{h.grade} · {h.scoreDate?.slice(0, 10)}</span>
                </div>
              ))}
            </div>
          </Card>
        </Section>
      )}

      {/* ── 7. Pain Points / Insights ── */}
      <Section icon={<Target className="w-4 h-4" />} title="Pain Points" badge={di.insights.length}>
        {di.insights.length === 0 ? (
          <Empty text="No insights extracted yet. Run the AI extraction to populate this section." />
        ) : (
          <Card>
            {di.insights.map((ins, i) => (
              <div key={ins.id || i} className={`flex gap-3 p-3 ${i < di.insights.length - 1 ? 'border-b border-teams-divider' : ''}`}>
                <div className="flex flex-col gap-1 shrink-0">
                  <span className={`inline-block px-1.5 py-0.5 rounded border text-[10px] font-medium capitalize ${confidenceColor(ins.confidenceLevel)}`}>
                    {ins.category}
                  </span>
                  {ins.verificationStatus && ins.verificationStatus !== 'unverified' && (
                    <span className="text-[9px] text-teams-foreground-muted">{ins.verificationStatus}</span>
                  )}
                </div>
                <p className="text-xs text-teams-foreground leading-relaxed">{ins.content}</p>
              </div>
            ))}
          </Card>
        )}
      </Section>

      {/* ── 8. Milestones ── */}
      <Section icon={<ChevronRight className="w-4 h-4" />} title="Deal Milestones" badge={detectedMilestones.length}>
        {milestones.length === 0 ? (
          <Empty text="No milestones detected yet." />
        ) : (
          <Card>
            {(milestones.length > 0 ? MILESTONE_ORDER : []).map((type, i) => {
              const m = milestones.find(x => x.milestoneType === type);
              const detected = !!m?.detectedDate;
              return (
                <div key={type} className={`flex items-center gap-3 px-4 py-2.5 ${i < MILESTONE_ORDER.length - 1 ? 'border-b border-teams-divider' : ''}`}>
                  <span className={`shrink-0 w-4 h-4 rounded-full border flex items-center justify-center ${detected ? 'bg-green-500 border-green-600' : 'bg-teams-bg-secondary border-teams-divider'}`}>
                    {detected && <CheckCircle className="w-3 h-3 text-white" />}
                  </span>
                  <div className="flex-1 min-w-0">
                    <div className={`text-xs font-medium capitalize ${detected ? 'text-teams-foreground' : 'text-teams-foreground-muted'}`}>
                      {type.replace(/_/g, ' ')}
                    </div>
                    {detected && m?.detectedDate && (
                      <div className="text-[10px] text-teams-foreground-muted">{formatDate(m.detectedDate)}</div>
                    )}
                  </div>
                  {m && detected && (
                    <span className={`shrink-0 text-[10px] px-1.5 py-0.5 rounded border font-medium ${confidenceColor(m.confidence)}`}>
                      {m.confidence}
                    </span>
                  )}
                </div>
              );
            })}
          </Card>
        )}
      </Section>

      {/* ── 9. Stakeholders ── */}
      <Section icon={<Users className="w-4 h-4" />} title="Stakeholders" badge={stakeholders.length}>
        {stakeholders.length === 0 ? (
          <Empty text="No stakeholders found for this deal." />
        ) : (
          <div className="grid grid-cols-2 gap-3">
            {stakeholders.map((s) => (
              <Card key={s.id} className="p-3 space-y-2">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <div className="text-xs font-semibold text-teams-foreground truncate">
                      {s.name ?? s.email ?? 'Unknown'}
                    </div>
                    {s.designation && (
                      <div className="text-[10px] text-teams-foreground-muted">{s.designation}</div>
                    )}
                    {s.email && s.name && (
                      <div className="text-[10px] text-teams-foreground-muted truncate">{s.email}</div>
                    )}
                  </div>
                  <div className="flex flex-col items-end gap-1 shrink-0">
                    <span className={`text-[10px] font-medium ${engagementColor(s.engagementLevel)}`}>
                      {s.engagementLevel}
                    </span>
                    {s.role && s.role !== 'unknown' && (
                      <span className="text-[10px] px-1.5 py-0.5 rounded border border-teams-divider bg-teams-bg-secondary text-teams-foreground-muted capitalize">
                        {s.role}
                      </span>
                    )}
                  </div>
                </div>
                <div className="flex gap-3 text-[10px] text-teams-foreground-muted">
                  <span className="flex items-center gap-1">
                    <Mail className="w-3 h-3" />
                    {s.emailsSent + s.emailsReceived}
                  </span>
                  <span className="flex items-center gap-1">
                    <Calendar className="w-3 h-3" />
                    {s.meetingsCount}
                  </span>
                  <span className={`px-1 py-0.5 rounded text-[9px] border ${s.side === 'brite' ? 'text-teams-accent border-teams-accent/30 bg-teams-accent/10' : 'border-teams-divider bg-teams-bg-secondary text-teams-foreground-muted'}`}>
                    {s.side}
                  </span>
                </div>
                {s.lastInteractionDate && (
                  <div className="text-[10px] text-teams-foreground-muted">
                    Last contact: {formatDate(s.lastInteractionDate)}
                  </div>
                )}
              </Card>
            ))}
          </div>
        )}
      </Section>

      {/* ── 10. CRM Activities ── */}
      <Section icon={<Clock className="w-4 h-4" />} title="CRM Activities" badge={di.crmActivities.length}>
        {di.crmActivities.length === 0 && timeline.length === 0 ? (
          <Empty text="No CRM activities found for this deal." />
        ) : (
          <Card>
            {(di.crmActivities.length > 0 ? di.crmActivities : timeline.map(t => ({ id: t.id, type: t.type, subject: t.subject, date: t.occurredAt }))).map((a, i, arr) => (
              <div key={a.id || i} className={`flex items-start gap-3 p-3 ${i < arr.length - 1 ? 'border-b border-teams-divider' : ''}`}>
                <span className="mt-0.5 text-teams-foreground-muted shrink-0">{activityIcon(a.type)}</span>
                <div className="flex-1 min-w-0">
                  <div className="text-xs text-teams-foreground truncate">
                    {a.subject ?? a.type ?? 'Activity'}
                  </div>
                  <div className="text-[10px] text-teams-foreground-muted">{formatDateTime(a.date)}</div>
                </div>
                {a.type && (
                  <span className="shrink-0 text-[10px] px-1.5 py-0.5 rounded border border-teams-divider bg-teams-bg-secondary text-teams-foreground-muted capitalize">
                    {a.type.replace(/_/g, ' ')}
                  </span>
                )}
              </div>
            ))}
          </Card>
        )}
      </Section>

      {/* ── Non-fatal errors ── */}
      {Object.keys(diErrors).length > 0 && (
        <div className="rounded-lg border border-amber-200 bg-amber-50/50 p-3 space-y-1">
          <div className="text-xs font-medium text-amber-700">Some sections could not be loaded</div>
          {Object.entries(diErrors).map(([k, msg]) => (
            <div key={k} className="text-[10px] text-amber-600">{k}: {msg}</div>
          ))}
        </div>
      )}
    </div>
  );
};

export default DealHealthTab;
