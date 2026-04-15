import React from 'react';
import {
  Loader2,
  CheckCircle,
  Clock,
  Users,
  Target,
  Mail,
  Calendar,
  ChevronRight,
  TrendingUp,
  TrendingDown,
  HeartPulse,
  Zap,
} from 'lucide-react';
import { useDealScore } from './hooks/useDealScore';
import { useDiDealData } from './hooks/useDiDealData';
import type { DiStakeholderItem, DiMilestoneItem, DiInsightItem } from './hooks/useDiDealData';
import DealHealthRing from './DealHealthRing';
import ActivityTimeline from './ActivityTimeline';
import DealNarrative from './DealNarrative';
import BusinessCase from './BusinessCase';
import InteractionMap from './InteractionMap';
import type { DealHealthRingSegment } from '@/types/dealHealth';
import { useFeatureCards } from '@/hooks/useFeatureCards';

// ── Card keys for Deal Health feature ─────────────────────────────────────────
// These must match the ComponentKey (or Name) of cards configured in the backend
// under the "Deal Health" feature.
const DH_CARDS = {
  SCORE: "Deal Health Score",
  SUMMARY: "Deal Summary",
  ACTIONS: "Recommended Actions",
  HISTORY: "Score History",
  NARRATIVE: "AI Narrative",
  INTERACTION_MAP: "Interaction Map",
  PAIN_POINTS: "Pain Points",
  MILESTONES: "Deal Milestones",
  STAKEHOLDERS: "Stakeholders",
  ACTIVITY_TIMELINE: "CRM Activity Timeline",
} as const;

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

// ── Sample Data ───────────────────────────────────────────────────────────────

const SAMPLE_SCORE = {
  compositeScore: 74,
  grade: 'B' as const,
  statusLabel: 'high_priority',
  stageVelocityScore: 82,
  engagementQualityScore: 71,
  riskScore: 65,
  scoreDelta: 3.5,
  icpSegmentName: 'Enterprise SaaS',
  icpFitPercentile: 22,
  icpTier: 'Tier 1',
  computedAt: '2026-04-10T14:23:00Z',
  ghostFlag: { isFlagged: false, consecutiveOutboundCount: 0 },
  qualificationSignals: {
    decisionMaker: { status: 'identified', evidence: 'VP of Sales confirmed as economic buyer.' },
    clearNeed: { status: 'yes', evidence: 'Pain point around manual reporting validated in discovery call.' },
    needType: { status: 'painkiller', evidence: 'Replacing a broken manual process.' },
  },
};

const SAMPLE_HISTORY = [
  { scoreDate: '2026-03-01', compositeScore: 45, grade: 'D' },
  { scoreDate: '2026-03-08', compositeScore: 52, grade: 'C' },
  { scoreDate: '2026-03-15', compositeScore: 61, grade: 'C' },
  { scoreDate: '2026-03-22', compositeScore: 68, grade: 'B' },
  { scoreDate: '2026-03-29', compositeScore: 70, grade: 'B' },
  { scoreDate: '2026-04-10', compositeScore: 74, grade: 'B' },
];

const SAMPLE_DI = {
  summary: {
    dealName: 'Sample Deal — Enterprise Tier',
    verdict: 'on_track' as const,
    healthTrend: 'improving',
    refreshStatus: 'done',
    sourceCount: 14,
    lastRefreshedAt: '2026-04-10T14:23:00Z',
    briteTeam: [] as DiStakeholderItem[],
    prospectTeam: [] as DiStakeholderItem[],
    milestones: [] as DiMilestoneItem[],
    activityTimeline: { items: [] },
  },
  milestones: [
    { id: 'm1', milestoneType: 'first_outreach', detectedDate: '2026-02-01', sourceId: 'e1', confidence: 'high' },
    { id: 'm2', milestoneType: 'first_response', detectedDate: '2026-02-03', sourceId: 'e2', confidence: 'high' },
    { id: 'm3', milestoneType: 'first_meeting', detectedDate: '2026-02-10', sourceId: 'e3', confidence: 'high' },
    { id: 'm4', milestoneType: 'proposal_sent', detectedDate: '2026-03-01', sourceId: 'e4', confidence: 'medium' },
    { id: 'm5', milestoneType: 'contract_sent', detectedDate: null, sourceId: null, confidence: 'low' },
  ] as DiMilestoneItem[],
  stakeholders: [
    { id: 's1', name: 'Sarah Johnson', email: 'sarah@example.com', designation: 'VP of Sales', role: 'champion', side: 'prospect', engagementLevel: 'high', emailsSent: 8, emailsReceived: 6, callsMade: 2, callsReceived: 1, meetingsCount: 3, responseRate: 75, lastInteractionDate: '2026-04-08', isRoleOverridden: false },
    { id: 's2', name: 'Michael Chen', email: 'mchen@example.com', designation: 'CTO', role: 'decision_maker', side: 'prospect', engagementLevel: 'medium', emailsSent: 3, emailsReceived: 2, callsMade: 0, callsReceived: 0, meetingsCount: 1, responseRate: 66, lastInteractionDate: '2026-03-25', isRoleOverridden: false },
    { id: 's3', name: 'Alex Rivera', email: 'alex@saleslife.ai', designation: 'Account Executive', role: 'seller', side: 'brite', engagementLevel: 'high', emailsSent: 11, emailsReceived: 8, callsMade: 3, callsReceived: 2, meetingsCount: 3, responseRate: 72, lastInteractionDate: '2026-04-10', isRoleOverridden: false },
  ] as DiStakeholderItem[],
  insights: [
    { id: 'i1', category: 'pain_point', content: 'Current reporting process takes 3+ hours per week. Team is looking to automate before Q2 close.', confidenceLevel: 'high', verificationStatus: 'verified' },
    { id: 'i2', category: 'objection', content: 'Budget approval requires CFO sign-off — Q2 cycle begins May 1.', confidenceLevel: 'medium', verificationStatus: 'unverified' },
    { id: 'i3', category: 'risk', content: 'Competitor also in evaluation; decision expected by Apr 30.', confidenceLevel: 'medium', verificationStatus: 'unverified' },
  ] as DiInsightItem[],
};

// ── Main Component ────────────────────────────────────────────────────────────

interface DealHealthTabProps {
  dealId: string;
  showSampleData?: boolean;
}

const DealHealthTab: React.FC<DealHealthTabProps> = ({ dealId, showSampleData = false }) => {
  const { score: liveScore, status: liveStatus, history: liveHistory, isLoading: scoreLoading, error: scoreError } = useDealScore(dealId);
  const { data: liveDi, isLoading: diLoading, errors: diErrors } = useDiDealData(dealId);
  const hasCard = useFeatureCards("Deals");

  // When sample mode is active, override live data with sample data
  const score = showSampleData ? SAMPLE_SCORE : liveScore;
  const status = showSampleData ? 'pending' : liveStatus;
  const history = showSampleData ? SAMPLE_HISTORY : liveHistory;
  const di = showSampleData ? SAMPLE_DI : liveDi;

  if (!showSampleData && (scoreLoading || diLoading)) {
    return (
      <div className="flex items-center justify-center py-20">
        <Loader2 className="w-5 h-5 animate-spin text-teams-accent" />
        <span className="ml-2 text-xs text-teams-foreground-muted">Loading deal data…</span>
      </div>
    );
  }

  if (!showSampleData && scoreError && !score) {
    return (
      <div className="p-4">
        <div className="rounded-lg border border-red-200 bg-red-50/50 p-4">
          <div className="text-xs font-semibold text-red-700">Failed to load score</div>
          <div className="text-xs text-red-600 mt-1">{scoreError}</div>
        </div>
      </div>
    );
  }

  if (!showSampleData && !score) {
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
    <div className="p-5 space-y-6 w-full">

      {/* ── Sample data banner ── */}
      {showSampleData && (
        <div className="rounded-lg border border-amber-200 bg-amber-50/60 px-4 py-2.5 flex items-center gap-2">
          <span className="text-[10px] font-bold text-amber-700 uppercase tracking-wide">Sample Data</span>
          <span className="text-xs text-amber-700">This is illustrative data. Scores will appear here once scoring is triggered on the live deal.</span>
        </div>
      )}

      {/* ── 1. Score Header ── */}
      {hasCard(DH_CARDS.SCORE) && (<Section icon={<HeartPulse className="w-4 h-4" />} title="Deal Health Score">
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
      </Section>)}

      {/* ── 2. Deal Summary ── */}
      {hasCard(DH_CARDS.SUMMARY) && summary && (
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

      {/* ── 3. Recommended Actions ── */}
      {hasCard(DH_CARDS.ACTIONS) && actions.length > 0 && (
        <Section icon={<Zap className="w-4 h-4" />} title="Recommended Actions" badge={actions.length}>
          <div className="space-y-2">
            {actions.map((a, i) => (
              <Card key={i} className="p-3">
                <div className="flex items-start gap-3">
                  <span className={`mt-0.5 shrink-0 text-[10px] font-bold px-2 py-0.5 rounded ${a.high ? 'bg-red-100 text-red-700 border border-red-200' : 'bg-amber-100 text-amber-700 border border-amber-200'}`}>
                    {a.high ? 'URGENT' : 'THIS WEEK'}
                  </span>
                  <div className="flex-1 min-w-0">
                    <div className="text-xs font-semibold text-teams-foreground">{a.title}</div>
                    <div className="text-[10px] text-teams-foreground-muted mt-1 leading-relaxed">{a.desc}</div>
                  </div>
                </div>
              </Card>
            ))}
          </div>
        </Section>
      )}

      {/* ── 4. Score History ── */}
      {hasCard(DH_CARDS.HISTORY) && history.length >= 2 && (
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

      {/* ── 5. AI Deal Summary (Narrative) ── */}
      {hasCard(DH_CARDS.NARRATIVE) && <DealNarrative dealId={dealId} />}

      {/* ── 6. Interaction Map ── */}
      {hasCard(DH_CARDS.INTERACTION_MAP) && (
        <section>
          <div className="flex items-center gap-2 mb-3">
            <span className="text-teams-accent"><Users className="w-4 h-4" /></span>
            <h3 className="text-xs font-semibold text-teams-foreground uppercase tracking-wider">Interaction Map</h3>
          </div>
          <InteractionMap dealId={dealId} />
        </section>
      )}

      {/* ── 7. Pain Points / Insights ── */}
      {hasCard(DH_CARDS.PAIN_POINTS) && (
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
      )}

      {/* ── 8. Milestones ── */}
      {hasCard(DH_CARDS.MILESTONES) && (
        <Section icon={<ChevronRight className="w-4 h-4" />} title="Deal Milestones" badge={detectedMilestones.length}>
          {milestones.length === 0 ? (
            <Empty text="No milestones detected yet." />
          ) : (
            <Card className="px-6 py-5 overflow-x-auto">
              <div className="flex items-start" style={{ minWidth: 'max-content' }}>
                {MILESTONE_ORDER.map((type, i) => {
                  const m = milestones.find(x => x.milestoneType === type);
                  const detected = !!m?.detectedDate;
                  const isLast = i === MILESTONE_ORDER.length - 1;
                  return (
                    <div key={type} className="flex items-start">
                      {/* Node */}
                      <div className="flex flex-col items-center" style={{ minWidth: 88 }}>
                        <div className={`w-6 h-6 rounded-full border-2 flex items-center justify-center flex-shrink-0 ${detected ? 'bg-green-500 border-green-500' : 'bg-transparent border-teams-divider'}`}>
                          {detected && <CheckCircle className="w-3.5 h-3.5 text-white" />}
                        </div>
                        <div className="mt-2 text-center px-1">
                          <div className={`text-[10px] font-medium capitalize leading-tight ${detected ? 'text-teams-foreground' : 'text-teams-foreground-muted'}`}>
                            {type.replace(/_/g, ' ')}
                          </div>
                          <div className="text-[9px] text-teams-foreground-muted mt-0.5">
                            {detected && m?.detectedDate ? formatDate(m.detectedDate) : 'Not yet'}
                          </div>
                        </div>
                      </div>
                      {/* Connector line */}
                      {!isLast && (
                        <div className={`mt-3 h-0.5 w-8 flex-shrink-0 ${detected ? 'bg-green-400' : 'bg-teams-divider'}`} />
                      )}
                    </div>
                  );
                })}
              </div>
            </Card>
          )}
        </Section>
      )}

      {/* ── 9. Stakeholders ── */}
      {hasCard(DH_CARDS.STAKEHOLDERS) && (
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
      )}

      {/* ── 10. CRM Activity Timeline ── */}
      {hasCard(DH_CARDS.ACTIVITY_TIMELINE) && (
        <Section icon={<Clock className="w-4 h-4" />} title="CRM Activity Timeline">
          <ActivityTimeline
            dealId={dealId}
            verdict={verdict}
            totalCount={summary?.sourceCount}
          />
        </Section>
      )}

      {/* ── Non-fatal errors ── */}
      {!showSampleData && Object.keys(diErrors).length > 0 && (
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
