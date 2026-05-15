import React, { useMemo, useState } from "react";
import { 
  Activity, 
  Users, 
  Zap, 
  CheckCircle2, 
  BrainCircuit, 
  TrendingUp, 
  TrendingDown, 
  AlertTriangle, 
  MessageSquare, 
  Calendar as CalendarIcon, 
  Mail, 
  Phone, 
  Video, 
  FileText, 
  History, 
  CheckCircle, 
  XCircle, 
  Info, 
  Flame, 
  ShieldAlert, 
  Clock, 
  BarChart2, 
  ArrowRight,
  ExternalLink,
  Target,
  Sparkles,
  Search,
  Filter,
  User,
  Calendar
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Progress } from "@/components/ui/progress";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Skeleton } from "@/components/ui/skeleton";
import { useDealCache } from "./hooks/useDealCache";
import { useDiDealData } from "@/components/deal-health/hooks/useDiDealData";
import { Deal, PastActivitiesFilter } from "@/types";
import { format, parseISO } from "date-fns";
import { PastActivitiesCard } from "./cards/PastActivitiesCard";
import { getAvatarColor } from "./utils/contactCardUtils";

interface EngagementIntelligenceTabProps {
  deal: Deal;
}

const EngagementIntelligenceTab: React.FC<EngagementIntelligenceTabProps> = ({ deal }) => {
  const { 
    activities, 
    upcomingEvents, 
    peopleYouKnow, 
    suggestedPeopleFromOrg 
  } = useDealCache(deal?.id || "", deal);
  
  const { diData, isDiLoading } = useDiDealData(deal?.id || "");

  const [pastActivitiesFilter, setPastActivitiesFilter] = useState<PastActivitiesFilter>({ contactIds: [], activityTypes: [] });

  const orgPeople = useMemo(() => {
    return [...(suggestedPeopleFromOrg?.data || []), ...(peopleYouKnow?.data || [])];
  }, [suggestedPeopleFromOrg?.data, peopleYouKnow?.data]);

  const pastActivitiesContacts = useMemo(() => {
    return (peopleYouKnow?.data || []).map(p => ({
      id: p.id!,
      name: p.name || p.email || "Contact",
      avatarColor: getAvatarColor(p.name || p.email || "")
    }));
  }, [peopleYouKnow?.data]);

  // Synthetic data for the "Intelligence" panel sections
  const behavioralSignals = [
    { id: 1, signal: "Proposal viewed 11 times in 48 hours", type: "positive", score: 85 },
    { id: 2, signal: "New stakeholders entering discussions", type: "positive", score: 70 },
    { id: 3, signal: "Executive participation in last meeting", type: "positive", score: 92 },
    { id: 4, signal: "Response times improving", type: "positive", score: 65 }
  ];

  const objections = [
    { id: 1, theme: "Security Compliance", count: 3, severity: "High", quote: "Need SOC2 Type II mapping for all cloud regions." },
    { id: 2, theme: "Pricing Pressure", count: 2, severity: "Medium", quote: "CFO comparing multi-year discount against monthly opex." },
    { id: 3, theme: "Implementation Timeline", count: 2, severity: "Medium", quote: "Concerned about Q3 go-live with current resource load." }
  ];

  const momentumSignals = [
    { id: 1, label: "Meeting Frequency", trend: "up", value: "+40%" },
    { id: 2, label: "Exec Participation", trend: "up", value: "High" },
    { id: 3, label: "Procurement Cycle", trend: "down", value: "Slow" },
    { id: 4, label: "Buying Urgency", trend: "up", value: "Strong" }
  ];

  const riskWatch = [
    { id: 1, risk: "Momentum slowing after pricing review", severity: "High" },
    { id: 2, risk: "Engagement concentrated in single champion", severity: "Medium" },
    { id: 3, risk: "Legal review has not started", severity: "High" }
  ];

  const recommendations = [
    { id: 1, action: "Multi-thread finance leadership", icon: <Users className="w-3.5 h-3.5" /> },
    { id: 2, action: "Address implementation concerns proactively", icon: <ShieldAlert className="w-3.5 h-3.5" /> },
    { id: 3, action: "Escalate executive sponsorship", icon: <Target className="w-3.5 h-3.5" /> },
    { id: 4, action: "Introduce customer success early", icon: <Sparkles className="w-3.5 h-3.5" /> }
  ];

  // Helper to get initials
  const getInitials = (name: string) => {
    return name.split(' ').map(n => n[0]).join('').toUpperCase();
  };

  const upcomingEventsList = upcomingEvents?.data || [];
  const isUpcomingEventsLoading = upcomingEvents?.loading;

  return (
    <div className="flex flex-col h-full bg-[#0A0A0A] text-white font-sans">
      {/* 1. AI-Generated Engagement Narrative */}
      <div className="px-6 py-5 border-b border-white/5 bg-gradient-to-r from-teams-accent/10 to-transparent shrink-0">
        <div className="flex items-start gap-4 max-w-6xl">
          <div className="w-10 h-10 rounded-full bg-teams-accent/20 flex items-center justify-center shrink-0">
            <BrainCircuit className="w-5 h-5 text-teams-accent" />
          </div>
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <h3 className="text-[10px] font-bold text-teams-accent uppercase tracking-widest">Engagement Intelligence Narrative</h3>
              <Badge variant="outline" className="text-[8px] h-4 bg-teams-accent/5 border-teams-accent/20 text-teams-accent uppercase px-1.5">AI Generated</Badge>
            </div>
            <p className="text-sm leading-relaxed text-white/90 font-medium">
              Engagement across the <strong>{deal.name}</strong> expansion remains strong overall, with increasing participation from operations and implementation leadership over the past two weeks. 
              Proposal interaction accelerated significantly following the latest pricing discussion, with 11 views recorded in 48 hours. 
              However, procurement responsiveness has slowed recently, and CFO engagement remains concentrated in a single thread. 
              AI analysis indicates high buying urgency but highlights elevated risk around legal alignment.
            </p>
          </div>
        </div>
      </div>

      <div className="flex-1 flex overflow-hidden">
        {/* 2. Main Activity Timeline (Center) */}
        <div className="flex-1 overflow-hidden flex flex-col border-r border-white/5">
          <div className="px-6 py-4 border-b border-white/5 flex items-center justify-between bg-black/20">
            <h2 className="text-xs font-bold uppercase tracking-wider flex items-center gap-2">
              <History className="w-4 h-4 text-teams-accent" />
              Engagement Activity Center
            </h2>
          </div>
          
          <ScrollArea className="flex-1 bg-slate-50/5 dark:bg-[#0A0A0A]">
            <div className="p-6 space-y-6 max-w-4xl mx-auto w-full">
              {/* Future Events Card - Exact from Overview */}
              <Card className="relative bg-[#121212] border-white/5 shadow-xl">
                {upcomingEventsList.length > 0 && (
                  <span className="absolute top-2 right-2 inline-flex items-center justify-center rounded-full px-2.5 py-0.5 text-xs font-medium bg-teams-accent/10 text-teams-accent border border-teams-accent/30">
                    {upcomingEventsList.length}
                  </span>
                )}
                <CardHeader className="p-4 pb-2">
                  <h3 className="text-sm font-bold flex items-center uppercase tracking-wider">
                    <CalendarIcon className="w-4 h-4 mr-2 text-emerald-500" />
                    Future Events
                  </h3>
                </CardHeader>
                <CardContent className="p-4 pt-2">
                  {isUpcomingEventsLoading ? (
                    <div className="space-y-2">
                      <Skeleton className="h-12 w-full bg-white/5" />
                      <Skeleton className="h-12 w-full bg-white/5" />
                    </div>
                  ) : upcomingEventsList.length === 0 ? (
                    <div className="flex flex-col items-center justify-center p-6 text-center">
                      <p className="text-xs font-medium text-white/40">No meetings scheduled.</p>
                      <p className="text-[10px] text-white/20 mt-1">Schedule your next step.</p>
                    </div>
                  ) : (
                    <div className="space-y-0">
                      {upcomingEventsList.slice(0, 5).map((event, index) => {
                        const rawDate = event.start || event.timestamp;
                        let dateLabel = "";
                        let timeLabel = "";
                        if (rawDate) {
                          const d = new Date(String(rawDate));
                          if (!isNaN(d.getTime())) {
                            dateLabel = d.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
                            timeLabel = d.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
                          }
                        }
                        const visibleCount = Math.min(5, upcomingEventsList.length);
                        return (
                          <div key={event.id || index} className="flex gap-3 cursor-pointer group py-2">
                            <div className="flex flex-col items-center">
                              <div className="w-7 h-7 rounded-full bg-white/5 flex items-center justify-center flex-shrink-0 group-hover:bg-white/10 transition-colors">
                                <CalendarIcon className="w-3.5 h-3.5 text-emerald-500" />
                              </div>
                              {index < visibleCount - 1 && <div className="w-px flex-1 bg-white/5 mt-1 mb-1" />}
                            </div>
                            <div className="flex-1 min-w-0">
                              {dateLabel && (
                                <p className="text-[10px] text-white/40">
                                  {dateLabel}{timeLabel && <><span className="mx-1 text-white/20">•</span>{timeLabel}</>}
                                </p>
                              )}
                              <p className="text-xs font-bold mt-0.5 line-clamp-1 group-hover:text-teams-accent transition-colors">
                                {event.subject || "Event"}
                              </p>
                              {event.location && <p className="text-[10px] text-white/30 truncate mt-0.5">{event.location}</p>}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </CardContent>
              </Card>

              {/* Past Activities Card - Exact from Overview */}
              <div className="w-full">
                <PastActivitiesCard
                  dealId={deal.id}
                  contacts={pastActivitiesContacts}
                  filter={pastActivitiesFilter}
                  onFilterChange={setPastActivitiesFilter}
                  onShowMore={() => {}} 
                  onItemClick={() => {}}
                  enabled={true}
                />
              </div>
            </div>
          </ScrollArea>
        </div>

        {/* 3. Right-Side Engagement Intelligence Panel */}
        <div className="w-[380px] flex flex-col overflow-hidden bg-black/40">
          <div className="px-5 py-4 border-b border-white/5 flex items-center justify-between">
            <h2 className="text-xs font-bold uppercase tracking-wider flex items-center gap-2">
              <Zap className="w-3.5 h-3.5 text-teams-accent" />
              Intelligence Center
            </h2>
            <Badge className="bg-teams-accent/10 text-teams-accent border-none text-[9px] h-4">Real-time</Badge>
          </div>
          
          <ScrollArea className="flex-1">
            <div className="p-4 space-y-4 pb-12">
              {/* SECTION A — Engagement Heatmap */}
              <div className="space-y-2">
                <h3 className="text-[10px] font-bold text-white/40 uppercase tracking-widest px-1">Engagement Heatmap</h3>
                <div className="bg-[#121212] border border-white/5 rounded-xl p-3 space-y-3">
                  {orgPeople.slice(0, 4).map((person, idx) => {
                    const score = 100 - (idx * 20) - (Math.random() * 10);
                    return (
                      <div key={idx} className="space-y-1.5">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-2">
                            <Avatar className="w-6 h-6 border border-white/10">
                              <AvatarFallback className="text-[9px] bg-teams-accent/20 text-teams-accent">{getInitials(person.name || "?")}</AvatarFallback>
                            </Avatar>
                            <span className="text-[11px] font-medium text-white/80">{person.name}</span>
                          </div>
                          <span className={`text-[9px] font-bold ${score > 70 ? 'text-emerald-400' : score > 40 ? 'text-amber-400' : 'text-red-400'}`}>
                            {score > 70 ? 'High' : score > 40 ? 'Med' : 'Low'}
                          </span>
                        </div>
                        <Progress value={score} className="h-1 bg-white/5" indicatorClassName={score > 70 ? 'bg-emerald-500' : score > 40 ? 'bg-amber-500' : 'bg-red-500'} />
                      </div>
                    );
                  })}
                  <p className="text-[9px] text-white/30 italic pt-1 border-t border-white/5">
                    * CFO inactive for 14 days. Procurement declining.
                  </p>
                </div>
              </div>

              {/* SECTION B — Behavioral Signals */}
              <div className="space-y-2">
                <h3 className="text-[10px] font-bold text-white/40 uppercase tracking-widest px-1">Behavioral Signals</h3>
                <div className="space-y-2">
                  {behavioralSignals.map(s => (
                    <div key={s.id} className="p-2.5 rounded-lg bg-emerald-500/5 border border-emerald-500/10 flex items-center gap-3">
                      <div className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                      <span className="text-[11px] text-white/80">{s.signal}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* SECTION C — Sentiment Trends */}
              <div className="space-y-2">
                <h3 className="text-[10px] font-bold text-white/40 uppercase tracking-widest px-1">Sentiment Trends</h3>
                <div className="bg-[#121212] border border-white/5 rounded-xl p-3 space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] text-white/60">Overall Sentiment</span>
                    <Badge className="bg-emerald-500/20 text-emerald-400 border-none text-[8px] h-3.5">Positive</Badge>
                  </div>
                  <div className="flex items-center gap-2">
                    <TrendingUp className="w-3.5 h-3.5 text-emerald-400" />
                    <p className="text-[10px] text-white/80 leading-relaxed">
                      Sentiment improved +15% after pricing clarification. Concern persists around implementation timing.
                    </p>
                  </div>
                </div>
              </div>

              {/* SECTION D — Objections & Friction */}
              <div className="grid grid-cols-1 gap-4">
                <div className="space-y-2">
                  <h3 className="text-[10px] font-bold text-white/40 uppercase tracking-widest px-1">Objections & Friction</h3>
                  <div className="space-y-2">
                    {objections.map(o => (
                      <div key={o.id} className="p-3 rounded-lg bg-[#121212] border border-white/5 hover:border-white/10 transition-all">
                        <div className="flex items-center justify-between mb-1.5">
                          <span className="text-[11px] font-bold text-white">{o.theme}</span>
                          <Badge className={`text-[8px] h-3.5 px-1 ${o.severity === 'High' ? 'bg-red-500/20 text-red-400' : 'bg-amber-500/20 text-amber-400'}`}>{o.severity}</Badge>
                        </div>
                        <p className="text-[10px] text-white/50 leading-relaxed italic">"{o.quote}"</p>
                        <div className="mt-2 flex items-center gap-1">
                          <MessageSquare className="w-2.5 h-2.5 text-white/30" />
                          <span className="text-[9px] text-white/30">{o.count} mentions across calls</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* SECTION E — Follow-Up Intelligence */}
              <div className="space-y-2">
                <h3 className="text-[10px] font-bold text-white/40 uppercase tracking-widest px-1">Follow-Up Intelligence</h3>
                <div className="p-3 rounded-lg bg-red-500/5 border border-red-500/10 space-y-2">
                  <div className="flex items-center gap-2">
                    <AlertTriangle className="w-3.5 h-3.5 text-red-400" />
                    <span className="text-[11px] font-bold text-red-400">Action Required</span>
                  </div>
                  <ul className="space-y-1.5 pl-5 list-disc">
                    <li className="text-[10px] text-white/80">3 action items overdue from last week</li>
                    <li className="text-[10px] text-white/80">Customer waiting on security docs</li>
                    <li className="text-[10px] text-white/80 text-red-300">No follow-up sent after exec review</li>
                  </ul>
                </div>
              </div>

              {/* SECTION G — Competitive Intelligence */}
              <div className="space-y-2">
                <h3 className="text-[10px] font-bold text-white/40 uppercase tracking-widest px-1">Competitive Intelligence</h3>
                <div className="p-3 rounded-lg bg-orange-500/5 border border-orange-500/10 space-y-2">
                  <div className="flex items-center gap-2">
                    <ShieldAlert className="w-3.5 h-3.5 text-orange-400" />
                    <span className="text-[11px] font-bold text-orange-400">Threat Detected</span>
                  </div>
                  <p className="text-[10px] text-white/80 leading-relaxed">
                    Competitor mentioned twice in latest call transcript. Pricing comparison behavior detected during implementation review.
                  </p>
                </div>
              </div>

              {/* SECTION H — Momentum Signals */}
              <div className="space-y-2">
                <h3 className="text-[10px] font-bold text-white/40 uppercase tracking-widest px-1">Momentum Signals</h3>
                <div className="grid grid-cols-2 gap-2">
                  {momentumSignals.map(m => (
                    <div key={m.id} className="p-2.5 rounded-lg bg-white/5 border border-white/10 text-center">
                      <p className="text-[9px] text-white/40 uppercase font-medium">{m.label}</p>
                      <div className="flex items-center justify-center gap-1.5 mt-1">
                        {m.trend === 'up' ? <TrendingUp className="w-3 h-3 text-emerald-400" /> : <TrendingDown className="w-3 h-3 text-red-400" />}
                        <span className={`text-xs font-bold ${m.trend === 'up' ? 'text-emerald-400' : 'text-red-400'}`}>{m.value}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* SECTION I — AI Strategic Recommendations */}
              <div className="space-y-2">
                <h3 className="text-[10px] font-bold text-teams-accent uppercase tracking-widest px-1">AI Coaching Layer</h3>
                <div className="space-y-2">
                  {recommendations.map(r => (
                    <div key={r.id} className="p-3 rounded-lg bg-teams-accent/5 border border-teams-accent/10 flex items-center gap-3 group cursor-pointer hover:bg-teams-accent/10 transition-all">
                      <div className="w-7 h-7 rounded-full bg-teams-accent/10 flex items-center justify-center text-teams-accent group-hover:scale-110 transition-all">
                        {r.icon}
                      </div>
                      <span className="text-[11px] font-medium text-white/80 group-hover:text-white">{r.action}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* SECTION J — Risk Watch */}
              <div className="space-y-2">
                <h3 className="text-[10px] font-bold text-red-400 uppercase tracking-widest px-1">Risk Watch</h3>
                <div className="space-y-2">
                  {riskWatch.map(r => (
                    <div key={r.id} className="p-2.5 rounded-lg bg-red-500/5 border border-red-500/10 flex items-center gap-3">
                      <ShieldAlert className="w-3.5 h-3.5 text-red-500" />
                      <span className="text-[11px] text-white/80 font-medium">{r.risk}</span>
                    </div>
                  ))}
                </div>
              </div>

            </div>
          </ScrollArea>
        </div>
      </div>
    </div>
  );
};

export default EngagementIntelligenceTab;
