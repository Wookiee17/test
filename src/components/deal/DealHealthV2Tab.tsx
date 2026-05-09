import React, { useState, useEffect, useRef } from "react";
import { Card, CardHeader, CardTitle, CardContent, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { Progress } from "@/components/ui/progress";
import {
  Activity, AlertTriangle, BarChart3, Brain, Calendar, CheckCircle2, ChevronRight,
  Clock, Flag, Layers, Mail, MessageSquare, Phone, Send, Shield, Sparkles,
  Target, TrendingDown, TrendingUp, User, Users, Zap, XCircle, Eye
} from "lucide-react";

/* ── mock data ── */
const HEALTH = { score: 68, trend: -3, status: "At Risk", winProb: 51, daysLeft: 42, proposalAge: 21 };

const DIMENSIONS = [
  { name: "Deal Stage", pts: "14/20", pct: 70, color: "bg-emerald-500" },
  { name: "Account Engagement", pts: "9/15", pct: 60, color: "bg-amber-500" },
  { name: "Deal Value", pts: "11/15", pct: 73, color: "bg-violet-500" },
  { name: "Multi-threading", pts: "5/10", pct: 50, color: "bg-amber-500" },
  { name: "Champion Presence", pts: "3/10", pct: 30, color: "bg-red-500", critical: true },
  { name: "ICP Fit", pts: "8/10", pct: 80, color: "bg-violet-500" },
  { name: "Close Date Proximity", pts: "11/15", pct: 73, color: "bg-amber-500" },
  { name: "Economic Buyer Access", pts: "4/10", pct: 40, color: "bg-red-500", critical: true },
];

const RISKS = [
  { severity: "CRITICAL", label: "No champion identified", detail: "No internal sponsor. Deal has no pull from inside.", bg: "bg-red-500/10 border-red-500/25" },
  { severity: "HIGH", label: "Proposal unresponsive 21 days", detail: "No reply from David Chen since proposal sent Apr 13.", bg: "bg-red-500/10 border-red-500/25" },
  { severity: "WARN", label: "Incumbent renewal in ~6 weeks", detail: "HubSpot contract renews mid-June. If renewed, window closes.", bg: "bg-amber-500/10 border-amber-500/25" },
];

const STAKEHOLDERS = [
  { initials: "DC", name: "David Chen", role: "CTO · Primary", eng: 28, status: "Dark 21d", statusColor: "destructive", bgColor: "bg-indigo-600" },
  { initials: "PS", name: "Priya Sharma", role: "Sr. Product Manager", eng: 55, status: "Cold", statusColor: "secondary", bgColor: "bg-violet-600" },
  { initials: "KP", name: "Kevin Park", role: "IT Lead · Technical", eng: 42, status: "Cold", statusColor: "secondary", bgColor: "bg-indigo-800" },
];

const CLOSE_PLAN = [
  { label: "Discovery call", detail: "Apr 10 · Budget confirmed $80–100K", status: "done" },
  { label: "Demo delivered", detail: "Apr 13 · Positive reception from CTO", status: "done" },
  { label: "Proposal sent", detail: "Apr 13 · Pro Platform v1 sent", status: "done" },
  { label: "Proposal follow-up", detail: "BLOCKED — no response 21 days", status: "risk" },
  { label: "Champion identified", detail: "Not started", status: "todo" },
  { label: "Business case / ROI workshop", detail: "Not started", status: "todo" },
  { label: "Negotiation & close", detail: "Target: Jun 15", status: "todo" },
];

const ACTIONS = [
  { num: 1, title: "Schedule Value Engineering Workshop", desc: "No champion means no internal pull. A value workshop brings business stakeholders into the deal.", priority: "Urgent", pColor: "destructive" },
  { num: 2, title: "Re-engage CTO David Chen", desc: "21 days since proposal sent. Draft a 'checking in' email anchored to Q2 pain points.", priority: "High", pColor: "outline" },
  { num: 3, title: "Map incumbent renewal timeline", desc: "HubSpot renewal in ~6 weeks. Confirm exact date and use as urgency driver.", priority: "High", pColor: "outline" },
  { num: 4, title: "Identify Finance/Procurement contact", desc: "Multi-threading is critical. Request an intro to a business stakeholder.", priority: "Medium", pColor: "secondary" },
];

const SIGNALS = [
  { label: "Email response rate", filled: 1, total: 5, color: "bg-red-500" },
  { label: "Meeting frequency", filled: 2, total: 5, color: "bg-violet-500" },
  { label: "Champion engagement", filled: 1, total: 5, color: "bg-red-500" },
  { label: "Economic buyer access", filled: 1, total: 5, color: "bg-red-500" },
  { label: "Proposal engagement", filled: 1, total: 5, color: "bg-red-500" },
];

const COMPETITORS = [
  { code: "HB", name: "HubSpot (Legacy)", detail: "Incumbent tool in use. Renewal in ~6 weeks.", severity: "Critical", color: "text-red-500 bg-red-500/10" },
  { code: "SF", name: "Salesforce", detail: "Evaluated 6 months ago, budget concerns.", severity: "Medium", color: "text-slate-400 bg-slate-500/10" },
  { code: "SQ", name: "Status Quo", detail: "Budget not formally approved. Depends on CTO approval.", severity: "High", color: "text-amber-500 bg-amber-500/10" },
];

const ACTIVITIES = [
  { icon: <Sparkles className="w-3.5 h-3.5 text-violet-400" />, iconBg: "bg-violet-500/15", title: "Vivi AI Alert: Deal at risk", sub: "No champion identified and proposal dormant for 21 days.", time: "Today" },
  { icon: <Mail className="w-3.5 h-3.5 text-blue-400" />, iconBg: "bg-blue-500/15", title: "Follow-up email sent, no response", sub: "4th contact attempt. David Chen unresponsive.", time: "May 1" },
  { icon: <Eye className="w-3.5 h-3.5 text-red-400" />, iconBg: "bg-red-500/15", title: "Proposal opened 1×", sub: "Sent Apr 13. Opened Apr 14 (3 min). No download or reply.", time: "Apr 13–14" },
];

/* ── Simulated Badge Component ── */
const SimulatedBadge = () => (
  <Badge variant="outline" className="bg-muted/50 text-[9px] h-4 py-0 px-1 border-dashed font-normal opacity-70">
    Simulated
  </Badge>
);

/* ── component ── */
const DealHealthV2Tab: React.FC<{ deal?: any, diData?: any }> = ({ deal, diData }) => {
  const [barsAnimated, setBarsAnimated] = useState(false);
  useEffect(() => { const t = setTimeout(() => setBarsAnimated(true), 200); return () => clearTimeout(t); }, []);

  const severityBadge = (s: string) => {
    if (s === "CRITICAL" || s === "HIGH") return <span className="text-[9px] bg-red-500 text-white px-1.5 py-0.5 rounded-full font-extrabold tracking-wide">{s}</span>;
    return <span className="text-[9px] bg-amber-500 text-black px-1.5 py-0.5 rounded-full font-extrabold tracking-wide">{s}</span>;
  };

  const msIcon = (status: string) => {
    if (status === "done") return <div className="w-5 h-5 rounded-full bg-emerald-500/15 border border-emerald-500/40 flex items-center justify-center text-emerald-500 text-[9px] font-bold shrink-0">✓</div>;
    if (status === "risk") return <div className="w-5 h-5 rounded-full bg-red-500/15 border border-red-500/40 flex items-center justify-center text-red-500 text-[9px] font-bold shrink-0">!</div>;
    return <div className="w-5 h-5 rounded-full bg-muted border border-border flex items-center justify-center text-muted-foreground text-[9px] shrink-0">○</div>;
  };

  // Real data extraction from deal + diData
  const dealName = deal?.name || "Vertex Systems — Pro Platform";
  const dealStage = deal?.stage || "Proposal";
  const daysToClose = deal?.days_to_close || HEALTH.daysLeft;

  const realHealthScore = diData?.summary?.healthScore ?? HEALTH.score;
  const realHealthTrend = diData?.summary?.healthTrend ?? `↓ -${Math.abs(HEALTH.trend)} pts`;
  const realVerdict = diData?.summary?.verdict;
  const realInsights = diData?.insights || [];
  const realStakeholders = diData?.stakeholders || [];
  const realMilestones = diData?.milestones || [];
  const realActivities = diData?.crmActivities || [];

  return (
    <div className="h-full overflow-y-auto p-4 space-y-4 animate-in fade-in duration-300">

      {/* Vivi AI Banner */}
      <div className="bg-gradient-to-r from-violet-600/15 to-indigo-600/5 border border-violet-500/25 rounded-xl p-4 flex gap-3">
        <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-violet-600 to-indigo-700 flex items-center justify-center shrink-0 mt-0.5 shadow-lg shadow-violet-500/20">
          <Sparkles className="w-4 h-4 text-white" />
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-1">
            <p className="text-[10px] font-bold uppercase tracking-widest text-violet-400">Vivi AI — Deal Pulse</p>
            {realVerdict ? <Badge variant="secondary" className="h-4 text-[8px] bg-emerald-500/10 text-emerald-500 border-emerald-500/20">Real Insight</Badge> : <SimulatedBadge />}
          </div>
          <p className="text-xs text-foreground leading-relaxed">
            {realVerdict ? (
              <span>{realVerdict} <strong className="text-violet-400">{dealName}</strong> is currently in <strong className="text-violet-400">{dealStage}</strong>.</span>
            ) : (
              <>
                <strong className="text-red-500">No champion identified</strong> and your proposal for <strong className="text-violet-400">{dealName}</strong> has been silent for 21 days. Deals with no internal champion in <strong className="text-violet-400">{dealStage}</strong> stage close at <strong className="text-red-500">3× slower rates</strong>. The incumbent (HubSpot legacy) renews in ~6 weeks.
              </>
            )}
          </p>
          <div className="flex gap-2 mt-3 flex-wrap">
            <Button size="sm" className="h-7 text-[11px] bg-violet-600 hover:bg-violet-700"><Calendar className="w-3 h-3 mr-1" /> Schedule Next Step</Button>
            <Button size="sm" variant="outline" className="h-7 text-[11px]"><Send className="w-3 h-3 mr-1" /> Draft Follow-up</Button>
          </div>
        </div>
        <div className="text-right shrink-0">
          <p className="text-[10px] text-muted-foreground">Updated {diData?.summary?.lastRefreshedAt ? new Date(diData.summary.lastRefreshedAt).toLocaleTimeString() : "6 min ago"}</p>
          <div className="flex items-center gap-1.5 justify-end mt-1"><span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" /><span className="text-[10px] text-emerald-500 font-semibold">Live</span></div>
        </div>
      </div>

      {/* KPI Row */}
      <div className="grid grid-cols-4 gap-3">
        {[
          { label: "Health Score", value: realHealthScore, sub: realHealthTrend, subColor: realHealthTrend.includes("↓") || realHealthTrend.includes("-") ? "text-red-500" : "text-emerald-500", valGrad: true, simulated: !diData?.summary },
          { label: "Win Probability", value: `${HEALTH.winProb}%`, sub: "↓ -3% declining", subColor: "text-red-500", valColor: "text-amber-500", simulated: true },
          { label: "Days to Close", value: daysToClose, sub: deal?.closeddate ? `Target: ${new Date(deal.closeddate).toLocaleDateString()}` : "Jun 15 target", subColor: "text-muted-foreground", valColor: "text-amber-500" },
          { label: "Proposal Age", value: `${HEALTH.proposalAge}d`, sub: "No response yet", subColor: "text-red-500", valColor: "text-red-500", simulated: true },
        ].map((k, i) => (
          <Card key={i} className="border-border/50 relative overflow-hidden">
            {k.simulated && <div className="absolute top-1 right-1"><SimulatedBadge /></div>}
            {!k.simulated && <div className="absolute top-1 right-1"><Badge variant="secondary" className="h-4 text-[8px] bg-emerald-500/10 text-emerald-500 border-emerald-500/20">Real</Badge></div>}
            <CardContent className="p-3">
              <p className="text-[9px] font-bold uppercase tracking-widest text-muted-foreground">{k.label}</p>
              <p className={`text-2xl font-extrabold mt-1 ${k.valGrad ? 'bg-gradient-to-r from-amber-500 to-yellow-400 bg-clip-text text-transparent' : k.valColor || ''}`}>{k.value}</p>
              <p className={`text-[10px] mt-0.5 ${k.subColor}`}>{k.sub}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Health Ring + Guided Actions */}
      <div className="grid grid-cols-3 gap-4">
        <Card className="col-span-2 border-border/50">
          <CardHeader className="pb-2 flex flex-row items-center justify-between">
            <CardTitle className="text-xs font-semibold flex items-center gap-2"><Activity className="w-3.5 h-3.5 text-violet-500" /> Deal Health Overview</CardTitle>
            {diData?.summary ? <Badge variant="secondary" className="h-4 text-[8px] bg-emerald-500/10 text-emerald-500 border-emerald-500/20">Real Data</Badge> : <SimulatedBadge />}
          </CardHeader>
          <CardContent>
            <div className="flex gap-6 flex-wrap">
              {/* Score + badges + metrics */}
              <div className="flex-1 min-w-[200px]">
                <p className="text-5xl font-extrabold bg-gradient-to-r from-amber-500 to-yellow-400 bg-clip-text text-transparent">{realHealthScore}</p>
                <div className="flex gap-2 mt-2 flex-wrap">
                  <Badge variant="outline" className={`bg-${realHealthScore < 50 ? 'red' : 'amber'}-500/10 text-${realHealthScore < 50 ? 'red' : 'amber'}-500 border-${realHealthScore < 50 ? 'red' : 'amber'}-500/30`}>
                    {realHealthScore < 40 ? "Critical" : realHealthScore < 70 ? "At Risk" : "Stable"}
                  </Badge>
                  {realStakeholders.length === 0 && <Badge variant="outline" className="bg-red-500/10 text-red-500 border-red-500/30">No Stakeholders</Badge>}
                  <span className={`text-[11px] ${realHealthTrend.includes('↓') ? 'text-red-500' : 'text-emerald-500'}`}>{realHealthTrend} this week</span>
                </div>
                <p className="text-xs text-muted-foreground mt-3 leading-relaxed">
                  {realVerdict || "No internal champion identified. Proposal unresponsive 21 days. Incumbent renewal in 6 weeks creates narrow close window."}
                </p>
                <Separator className="my-3" />
                <div className="grid grid-cols-3 gap-2">
                  {[
                    { l: "Win Prob", v: "51%", s: "↓ -3 pts", sc: "text-red-500", vc: "text-amber-500" },
                    { l: "Days Left", v: daysToClose, s: deal?.closeddate ? "Real Date" : "Jun 15 target", sc: "text-muted-foreground", vc: "text-amber-500" },
                    { l: "Stakeholders", v: realStakeholders.length || "3", s: realStakeholders.length > 0 ? "Real Data" : "0 champions", sc: realStakeholders.length > 0 ? "text-emerald-500" : "text-red-500", vc: "text-foreground" },
                  ].map((m, i) => (
                    <div key={i}>
                      <p className="text-[9px] uppercase tracking-widest text-muted-foreground font-semibold">{m.l}</p>
                      <p className={`text-lg font-extrabold ${m.vc}`}>{m.v}</p>
                      <p className={`text-[10px] ${m.sc}`}>{m.s}</p>
                    </div>
                  ))}
                </div>
              </div>
              {/* Dimension bars */}
              <div className="flex-1 min-w-[200px] space-y-2 relative">
                {!diData?.summary && <div className="absolute inset-0 bg-background/40 backdrop-blur-[1px] z-10 flex items-center justify-center"><SimulatedBadge /></div>}
                <p className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground mb-2">Score Factors — {realHealthScore}/100</p>
                {DIMENSIONS.map((d, i) => (
                  <div key={i}>
                    <div className="flex justify-between text-[11px] mb-0.5">
                      <span className={d.critical ? 'text-red-500 font-semibold' : 'text-foreground'}>{d.name}</span>
                      <span className={`text-[10px] ${d.critical ? 'text-red-500' : 'text-muted-foreground'}`}>{d.pts}{d.critical ? ' — Critical' : ''}</span>
                    </div>
                    <div className="h-1 bg-muted rounded-full overflow-hidden">
                      <div className={`h-full rounded-full transition-all duration-1000 ease-out ${d.color}`} style={{ width: barsAnimated ? `${d.pct}%` : '0%' }} />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Guided Actions */}
        <Card className="border-border/50">
          <CardHeader className="pb-2 flex flex-row items-center justify-between">
            <CardTitle className="text-xs font-semibold flex items-center gap-2"><CheckCircle2 className="w-3.5 h-3.5 text-violet-500" /> Guided Actions</CardTitle>
            <SimulatedBadge />
          </CardHeader>
          <CardContent className="space-y-2">
            {ACTIONS.map((a, i) => (
              <div key={i} className="flex gap-2 p-2 rounded-lg border bg-muted/30 hover:bg-muted/50 transition-colors cursor-pointer">
                <div className={`w-5 h-5 rounded-full flex items-center justify-center text-[9px] font-bold text-white shrink-0 mt-0.5 ${a.num === 1 ? 'bg-red-500' : a.num <= 3 ? 'bg-amber-500 text-black' : 'bg-violet-600'}`}>{a.num}</div>
                <div className="flex-1 min-w-0">
                  <p className="text-[11px] font-semibold">{a.title}</p>
                  <p className="text-[10px] text-muted-foreground mt-0.5 leading-relaxed">{a.desc}</p>
                </div>
                <Badge variant={a.pColor as any} className="shrink-0 text-[9px] h-5 self-start">{a.priority}</Badge>
              </div>
            ))}
            <Separator className="my-2" />
            <p className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground mb-1">Deal Signals</p>
            {SIGNALS.map((s, i) => (
              <div key={i} className="flex items-center justify-between">
                <span className="text-[11px] text-muted-foreground">{s.label}</span>
                <div className="flex gap-1">{Array.from({ length: s.total }).map((_, j) => <div key={j} className={`w-1.5 h-1.5 rounded-full ${j < s.filled ? s.color : 'bg-muted'}`} />)}</div>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>

      {/* Stakeholders + Close Plan + Risks */}
      <div className="grid grid-cols-3 gap-4">
        {/* Stakeholders */}
        <Card className="border-border/50">
          <CardHeader className="pb-2 flex flex-row items-center justify-between">
            <CardTitle className="text-xs font-semibold flex items-center gap-2"><Users className="w-3.5 h-3.5 text-violet-500" /> Stakeholder Coverage</CardTitle>
            {realStakeholders.length > 0 ? <Badge variant="secondary" className="h-4 text-[8px] bg-emerald-500/10 text-emerald-500 border-emerald-500/20">Real</Badge> : <SimulatedBadge />}
          </CardHeader>
          <CardContent className="space-y-1">
            {realStakeholders.length === 0 && (
              <div className="bg-red-500/8 border border-red-500/20 rounded-md p-2 flex items-center gap-2 mb-2">
                <AlertTriangle className="w-3 h-3 text-red-500 shrink-0" />
                <span className="text-[10px] font-bold text-red-500">No real stakeholders detected in this deal</span>
              </div>
            )}
            {(realStakeholders.length > 0 ? realStakeholders : STAKEHOLDERS).map((s: any, i: number) => (
              <div key={i} className={`flex items-center gap-2.5 p-2 rounded-md ${s.engagementScore < 30 ? 'bg-red-500/5' : ''}`}>
                <div className={`w-7 h-7 rounded-full ${s.bgColor || 'bg-violet-600'} flex items-center justify-center text-[10px] font-bold text-white shrink-0`}>
                  {s.initials || s.name?.split(' ').map((n: string) => n[0]).join('') || 'U'}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-xs font-semibold flex items-center gap-1.5">{s.name}</p>
                  <p className="text-[10px] text-muted-foreground truncate">{s.role || s.designation || "Stakeholder"}</p>
                  <div className="flex items-center gap-2 mt-1">
                    <div className="w-12 h-1 bg-muted rounded-full overflow-hidden">
                      <div className={`h-full rounded-full ${(s.engagementScore ?? s.eng) < 40 ? 'bg-red-500' : 'bg-amber-500'}`} 
                           style={{ width: barsAnimated ? `${s.engagementScore ?? s.eng}%` : '0%', transition: 'width 1s ease-out' }} />
                    </div>
                    <span className={`text-[9px] ${(s.engagementScore ?? s.eng) < 40 ? 'text-red-500' : 'text-amber-500'}`}>{s.engagementScore ?? s.eng}%</span>
                  </div>
                </div>
                <Badge variant={(s.statusColor || (s.engagementLevel === 'High' ? 'default' : 'secondary')) as any} className="text-[9px] shrink-0">
                  {s.status || s.engagementLevel || "Cold"}
                </Badge>
              </div>
            ))}
            <Separator className="my-2" />
            <div className="grid grid-cols-3 gap-1.5 text-center">
              <div className={`bg-${realStakeholders.length > 0 ? 'emerald' : 'red'}-500/8 border border-${realStakeholders.length > 0 ? 'emerald' : 'red'}-500/15 rounded p-1.5`}>
                <p className={`text-sm font-extrabold text-${realStakeholders.length > 0 ? 'emerald' : 'red'}-500`}>{realStakeholders.length}/3</p>
                <p className={`text-[9px] text-${realStakeholders.length > 0 ? 'emerald' : 'red'}-500`}>Engaged</p>
              </div>
              <div className="bg-muted/50 rounded p-1.5"><p className="text-sm font-extrabold">{realStakeholders.length > 0 ? "Real" : "1"}</p><p className="text-[9px] text-muted-foreground">Source</p></div>
              <div className="bg-red-500/8 border border-red-500/15 rounded p-1.5">
                <p className="text-[10px] font-extrabold text-red-500">Champion</p>
                <p className="text-[9px] text-red-500">{realStakeholders.some((s: any) => s.role === 'Champion') ? 'Found' : 'Missing ⚠'}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Close Plan */}
        <Card className="border-border/50">
          <CardHeader className="pb-2 flex flex-row items-center justify-between">
            <CardTitle className="text-xs font-semibold flex items-center gap-2"><Flag className="w-3.5 h-3.5 text-violet-500" /> Close Plan</CardTitle>
            {realMilestones.length > 0 ? <Badge variant="secondary" className="h-4 text-[8px] bg-emerald-500/10 text-emerald-500 border-emerald-500/20">Real</Badge> : <SimulatedBadge />}
          </CardHeader>
          <CardContent className="space-y-0">
            {(realMilestones.length > 0 ? realMilestones.slice(0, 7) : CLOSE_PLAN).map((m: any, i: number) => (
              <div key={i} className="flex gap-2.5 py-1.5 relative">
                {i < (realMilestones.length > 0 ? realMilestones.length : CLOSE_PLAN.length) - 1 && <div className="absolute left-[9px] top-[22px] w-px h-[calc(100%-6px)] bg-border z-0" />}
                <div className="relative z-10">{msIcon(m.status || "done")}</div>
                <div>
                  <p className={`text-[11px] font-semibold ${m.status === 'todo' ? 'text-muted-foreground' : ''}`}>{m.label || m.milestoneType}</p>
                  <p className={`text-[10px] mt-0.5 ${m.status === 'risk' ? 'text-red-500' : 'text-muted-foreground'}`}>
                    {m.detail || (m.detectedDate ? `Detected: ${new Date(m.detectedDate).toLocaleDateString()}` : "In Progress")}
                  </p>
                </div>
              </div>
            ))}
            <Separator className="my-2" />
            <div className="flex justify-between text-[11px] mb-1"><span className="text-muted-foreground">Progress</span><span className="font-bold text-amber-500">{realMilestones.length > 0 ? "60%" : "43%"}</span></div>
            <div className="h-1.5 bg-muted rounded-full overflow-hidden"><div className="h-full bg-amber-500 rounded-full transition-all duration-1000" style={{ width: barsAnimated ? (realMilestones.length > 0 ? '60%' : '43%') : '0%' }} /></div>
          </CardContent>
        </Card>

        {/* Risk Factors */}
        <Card className="border-border/50">
          <CardHeader className="pb-2 flex flex-row items-center justify-between">
            <CardTitle className="text-xs font-semibold flex items-center gap-2"><AlertTriangle className="w-3.5 h-3.5 text-red-500" /> Risk Factors</CardTitle>
            <SimulatedBadge />
          </CardHeader>
          <CardContent className="space-y-2">
            {RISKS.map((r, i) => (
              <div key={i} className={`border rounded-lg p-2.5 ${r.bg}`}>
                <div className="flex items-center gap-2 mb-1">{severityBadge(r.severity)}<span className={`text-xs font-bold ${r.severity === 'WARN' ? 'text-amber-500' : 'text-red-500'}`}>{r.label}</span></div>
                <p className="text-[10px] text-muted-foreground">{r.detail}</p>
              </div>
            ))}
            <Separator className="my-2" />
            <p className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground mb-2 flex items-center justify-between">Competitive Risk <SimulatedBadge /></p>
            {COMPETITORS.map((c, i) => (
              <div key={i} className="flex gap-2 p-2 rounded-md border bg-muted/30">
                <div className={`w-7 h-7 rounded-md flex items-center justify-center text-[8px] font-black shrink-0 ${c.color}`}>{c.code}</div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between"><p className="text-[11px] font-semibold">{c.name}</p><Badge variant="secondary" className="text-[8px] h-4">{c.severity}</Badge></div>
                  <p className="text-[10px] text-muted-foreground mt-0.5">{c.detail}</p>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>

      {/* Recent Activity */}
      <Card className="border-border/50">
        <CardHeader className="pb-2 flex flex-row items-center justify-between">
          <CardTitle className="text-xs font-semibold flex items-center gap-2"><Activity className="w-3.5 h-3.5 text-violet-500" /> Recent Activity</CardTitle>
          {realActivities.length > 0 ? <Badge variant="secondary" className="h-4 text-[8px] bg-emerald-500/10 text-emerald-500 border-emerald-500/20">Real CRM Data</Badge> : <SimulatedBadge />}
        </CardHeader>
        <CardContent className="space-y-0">
          {(realActivities.length > 0 ? realActivities : ACTIVITIES).map((a: any, i: number) => (
            <div key={i} className={`flex gap-3 py-2.5 ${i < (realActivities.length > 0 ? realActivities.length : ACTIVITIES.length) - 1 ? 'border-b' : ''}`}>
              <div className={`w-7 h-7 rounded-lg ${a.iconBg || 'bg-muted'} flex items-center justify-center shrink-0`}>
                {a.icon || <Activity className="w-3.5 h-3.5" />}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-xs font-semibold">{a.title || a.subject}</p>
                <p className="text-[10px] text-muted-foreground mt-0.5">{a.sub || a.type || "CRM Activity"}</p>
              </div>
              <span className="text-[10px] text-muted-foreground shrink-0">
                {a.time || (a.date ? new Date(a.date).toLocaleDateString() : "Recent")}
              </span>
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  );
};

export default DealHealthV2Tab;

export default DealHealthV2Tab;
