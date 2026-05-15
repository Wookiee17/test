import React, { useState, useMemo } from "react";
import { 
  ChevronDown, 
  Search, 
  Filter, 
  LayoutGrid, 
  Table as TableIcon, 
  Calendar, 
  TrendingUp, 
  Zap, 
  AlertCircle, 
  CheckCircle2, 
  Clock, 
  Users, 
  ArrowRight,
  Sparkles,
  BarChart3,
  ShieldCheck,
  FileText,
  Gavel,
  Trophy,
  XCircle,
  MoreVertical
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

type Role = "salesperson" | "manager";

interface Deal {
  id: string;
  company: string;
  value: string;
  probability: number;
  healthScore: number;
  engagementScore: number;
  lastActivity: string;
  expectedClose: string;
  stage: string;
  risk?: "at-risk" | "stalled" | "accelerating" | "highly-engaged";
  nextAction: string;
  championStrength: number;
}

const STAGES = [
  "Prospecting",
  "Discovery",
  "Qualification",
  "Proposal",
  "Security Review",
  "Procurement",
  "Negotiation",
  "Closed Won",
  "Closed Lost"
];

const MOCK_DEALS: Deal[] = [
  {
    id: "1",
    company: "Horizon Financial",
    value: "$450,000",
    probability: 85,
    healthScore: 92,
    engagementScore: 88,
    lastActivity: "2h ago",
    expectedClose: "Jun 15, 2026",
    stage: "Proposal",
    risk: "highly-engaged",
    nextAction: "Executive alignment call with CFO",
    championStrength: 90
  },
  {
    id: "2",
    company: "ABC Healthcare",
    value: "$1.2M",
    probability: 45,
    healthScore: 65,
    engagementScore: 42,
    lastActivity: "5d ago",
    expectedClose: "Aug 30, 2026",
    stage: "Security Review",
    risk: "at-risk",
    nextAction: "Resend security questionnaire",
    championStrength: 60
  },
  {
    id: "3",
    company: "Global Logistics",
    value: "$280,000",
    probability: 60,
    healthScore: 78,
    engagementScore: 75,
    lastActivity: "1d ago",
    expectedClose: "Jul 10, 2026",
    stage: "Discovery",
    risk: "accelerating",
    nextAction: "Complete solution mapping",
    championStrength: 75
  },
  {
    id: "4",
    company: "Apex Bank",
    value: "$850,000",
    probability: 70,
    healthScore: 72,
    engagementScore: 68,
    lastActivity: "3d ago",
    expectedClose: "Sep 20, 2026",
    stage: "Qualification",
    risk: "stalled",
    nextAction: "Connect with Head of Operations",
    championStrength: 55
  },
  {
    id: "5",
    company: "CloudScale Inc",
    value: "$150,000",
    probability: 95,
    healthScore: 98,
    engagementScore: 95,
    lastActivity: "1h ago",
    expectedClose: "May 25, 2026",
    stage: "Negotiation",
    risk: "highly-engaged",
    nextAction: "Final contract signature",
    championStrength: 95
  }
];

function DealCard({ deal }: { deal: Deal }) {
  return (
    <div 
      className={cn(
        "group bg-background border rounded-xl p-4 shadow-sm hover:shadow-md transition-all duration-200 cursor-pointer relative overflow-hidden border-l-4",
        deal.risk === "at-risk" ? "border-l-rose-500" : 
        deal.risk === "accelerating" ? "border-l-emerald-500" : 
        deal.risk === "highly-engaged" ? "border-l-teams-accent" : 
        deal.risk === "stalled" ? "border-l-amber-500" : "border-l-transparent"
      )}
    >
      <div className="flex justify-between items-start mb-3">
        <div>
          <h4 className="font-bold text-sm group-hover:text-teams-accent transition-colors">{deal.company}</h4>
          <div className="flex items-center gap-2 mt-1">
            <span className="text-xs font-medium">{deal.value}</span>
            <span className="text-[10px] text-muted-foreground">•</span>
            <span className="text-[10px] font-medium text-muted-foreground">{deal.probability}% probability</span>
          </div>
        </div>
        <button className="p-1 hover:bg-muted rounded-md text-muted-foreground opacity-0 group-hover:opacity-100 transition-all">
          <MoreVertical className="w-4 h-4" />
        </button>
      </div>

      <div className="grid grid-cols-2 gap-3 mb-4">
        <div className="p-2 rounded-lg bg-muted/30 border border-muted/50">
          <div className="text-[9px] uppercase tracking-wider text-muted-foreground mb-1">Health Score</div>
          <div className="flex items-center gap-2">
            <div className="flex-1 h-1.5 bg-muted rounded-full overflow-hidden">
              <div 
                className={cn(
                  "h-full transition-all",
                  deal.healthScore > 80 ? "bg-emerald-500" : deal.healthScore > 60 ? "bg-amber-500" : "bg-rose-500"
                )} 
                style={{ width: `${deal.healthScore}%` }} 
              />
            </div>
            <span className="text-[10px] font-bold">{deal.healthScore}</span>
          </div>
        </div>
        <div className="p-2 rounded-lg bg-muted/30 border border-muted/50">
          <div className="text-[9px] uppercase tracking-wider text-muted-foreground mb-1">Engagement</div>
          <div className="flex items-center gap-2">
            <div className="flex-1 h-1.5 bg-muted rounded-full overflow-hidden">
              <div 
                className={cn(
                  "h-full transition-all",
                  deal.engagementScore > 80 ? "bg-emerald-500" : deal.engagementScore > 60 ? "bg-amber-500" : "bg-rose-500"
                )} 
                style={{ width: `${deal.engagementScore}%` }} 
              />
            </div>
            <span className="text-[10px] font-bold">{deal.engagementScore}</span>
          </div>
        </div>
      </div>

      <div className="flex items-center justify-between mb-3 text-[10px]">
        <div className="flex items-center gap-1.5 text-muted-foreground">
          <Clock className="w-3 h-3" />
          Last active {deal.lastActivity}
        </div>
        <div className="flex items-center gap-1.5 font-medium">
          <Calendar className="w-3 h-3" />
          {deal.expectedClose}
        </div>
      </div>

      <div className="pt-3 border-t">
        <div className="flex items-center gap-2">
          <div className="p-1.5 rounded-lg bg-teams-accent/10">
            <Sparkles className="w-3 h-3 text-teams-accent" />
          </div>
          <div className="flex-1">
            <div className="text-[9px] uppercase tracking-wider text-muted-foreground font-bold">Next Recommended Action</div>
            <div className="text-[10px] font-medium line-clamp-1">{deal.nextAction}</div>
          </div>
          <ArrowRight className="w-3 h-3 text-muted-foreground group-hover:translate-x-1 transition-transform" />
        </div>
      </div>

      {deal.risk && (
        <div className="absolute top-2 right-2">
          <Badge 
            variant="secondary" 
            className={cn(
              "text-[8px] h-4 px-1 uppercase tracking-tighter border-0 shadow-none",
              deal.risk === "at-risk" ? "bg-rose-500/10 text-rose-600" : 
              deal.risk === "accelerating" ? "bg-emerald-500/10 text-emerald-600" : 
              deal.risk === "highly-engaged" ? "bg-teams-accent/10 text-teams-accent" : 
              "bg-amber-500/10 text-amber-600"
            )}
          >
            {deal.risk.replace('-', ' ')}
          </Badge>
        </div>
      )}
    </div>
  );
}

export default function AllDealsDashboard() {
  const [role, setRole] = useState<Role>("salesperson");
  const [view, setView] = useState<"kanban" | "table" | "timeline" | "forecast">("table");
  const [dealFilter, setDealFilter] = useState<string | null>(null);

  const filteredDeals = useMemo(() => {
    if (!dealFilter) return MOCK_DEALS;
    return MOCK_DEALS.filter(d => d.company === dealFilter);
  }, [dealFilter]);

  const summary = useMemo(() => {
    if (role === "salesperson") {
      return "Your pipeline remains healthy overall with strong momentum in enterprise healthcare opportunities. Two deals are showing elevated risk due to declining stakeholder engagement and delayed procurement activity. Your forecast currently sits at 92% attainment probability, with the strongest upside opportunity coming from the Horizon Financial expansion deal.";
    }
    return "North America enterprise pipeline creation increased 14% week-over-week, though late-stage conversion rates declined slightly in financial services. Forecast confidence remains moderate due to elevated dependency on five strategic accounts representing 38% of committed revenue.";
  }, [role]);

  return (
    <div className="flex flex-col h-full bg-background/50 overflow-hidden font-sans">
      {/* Header */}
      <header className="h-16 flex items-center justify-between px-6 border-b bg-background shrink-0">
        <div className="flex items-center gap-4">
          <div className="relative group">
            <button className="flex items-center gap-2 px-3 py-1.5 rounded-lg border bg-muted/50 hover:bg-muted transition-colors text-sm font-medium">
              <Users className="w-4 h-4 text-teams-accent" />
              {role === "salesperson" ? "Salesperson View" : "Manager / CRO View"}
              <ChevronDown className="w-4 h-4 text-muted-foreground group-hover:rotate-180 transition-transform duration-200" />
            </button>
            <div className="absolute top-full left-0 mt-1 w-56 bg-background border rounded-xl shadow-xl py-2 opacity-0 group-hover:opacity-100 pointer-events-none group-hover:pointer-events-auto transition-all duration-200 z-50">
              <button 
                onClick={() => setRole("salesperson")}
                className={cn(
                  "w-full text-left px-4 py-2 text-sm hover:bg-muted flex items-center justify-between",
                  role === "salesperson" && "text-teams-accent bg-teams-accent/5 font-medium"
                )}
              >
                Salesperson View
                {role === "salesperson" && <CheckCircle2 className="w-4 h-4" />}
              </button>
              <button 
                onClick={() => setRole("manager")}
                className={cn(
                  "w-full text-left px-4 py-2 text-sm hover:bg-muted flex items-center justify-between",
                  role === "manager" && "text-teams-accent bg-teams-accent/5 font-medium"
                )}
              >
                Manager / CRO View
                {role === "manager" && <CheckCircle2 className="text-teams-accent w-4 h-4" />}
              </button>
            </div>
          </div>

          {dealFilter && (
            <Badge 
              variant="secondary" 
              className="bg-teams-accent/10 text-teams-accent border-teams-accent/20 flex items-center gap-1 pl-2 pr-1 h-7"
            >
              Filter: {dealFilter}
              <button 
                onClick={() => setDealFilter(null)}
                className="hover:bg-teams-accent/20 rounded-full p-0.5"
              >
                <XCircle className="w-3.5 h-3.5" />
              </button>
            </Badge>
          )}

          <div className="h-6 w-px bg-border mx-2" />

          <div className="flex items-center bg-muted/50 rounded-lg p-1 gap-1">
            <button 
              onClick={() => setView("kanban")}
              className={cn("p-1.5 rounded-md transition-all", view === "kanban" ? "bg-background shadow-sm text-teams-accent" : "text-muted-foreground hover:text-foreground")}
            >
              <LayoutGrid className="w-4 h-4" />
            </button>
            <button 
              onClick={() => setView("table")}
              className={cn("p-1.5 rounded-md transition-all", view === "table" ? "bg-background shadow-sm text-teams-accent" : "text-muted-foreground hover:text-foreground")}
            >
              <TableIcon className="w-4 h-4" />
            </button>
            <button 
              onClick={() => setView("timeline")}
              className={cn("p-1.5 rounded-md transition-all", view === "timeline" ? "bg-background shadow-sm text-teams-accent" : "text-muted-foreground hover:text-foreground")}
            >
              <Calendar className="w-4 h-4" />
            </button>
            <button 
              onClick={() => setView("forecast")}
              className={cn("p-1.5 rounded-md transition-all", view === "forecast" ? "bg-background shadow-sm text-teams-accent" : "text-muted-foreground hover:text-foreground")}
            >
              <TrendingUp className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <input 
              type="text" 
              placeholder="Search pipeline..." 
              className="pl-9 pr-4 py-1.5 rounded-lg border bg-muted/30 focus:bg-background focus:ring-2 focus:ring-teams-accent/20 outline-none transition-all w-64 text-sm"
            />
          </div>
          <button className="flex items-center gap-2 px-3 py-1.5 rounded-lg border hover:bg-muted transition-colors text-sm">
            <Filter className="w-4 h-4" />
            Filters
          </button>
          <button className="flex items-center gap-2 px-4 py-1.5 rounded-lg bg-teams-accent text-white hover:bg-teams-accent/90 transition-colors text-sm font-medium shadow-lg shadow-teams-accent/20">
            Create Deal
          </button>
        </div>
      </header>

      <div className="flex-1 flex overflow-hidden">
        {/* Main Content Area */}
        <div className="flex-1 flex flex-col overflow-hidden">
          {/* Executive Summary Banner */}
          <div className="px-6 py-5 bg-gradient-to-r from-teams-accent/5 via-background to-transparent border-b shrink-0 relative overflow-hidden group">
            <div className="absolute top-0 right-0 p-8 opacity-5">
              <Sparkles className="w-32 h-32 text-teams-accent animate-pulse" />
            </div>
            <div className="max-w-4xl relative">
              <div className="flex items-center gap-2 mb-2">
                <div className="flex items-center justify-center w-5 h-5 rounded-full bg-teams-accent/10">
                  <Zap className="w-3 h-3 text-teams-accent" />
                </div>
                <span className="text-[10px] font-bold uppercase tracking-wider text-teams-accent">AI Operational Intelligence</span>
              </div>
              <p className="text-base leading-relaxed text-foreground/90 font-medium">
                {summary}
              </p>
            </div>
          </div>

          {/* View Selection Rendering */}
          <div className="flex-1 overflow-hidden">
            {view === "kanban" && (
              <div className="h-full overflow-x-auto overflow-y-hidden flex p-6 gap-6 bg-muted/10">
                {STAGES.map((stage) => (
                  <div key={stage} className="flex-col min-w-[320px] max-w-[320px] flex gap-4 shrink-0">
                    <div className="flex items-center justify-between px-2">
                      <div className="flex items-center gap-2">
                        <h3 className="text-xs font-bold uppercase tracking-widest text-muted-foreground">{stage}</h3>
                        <Badge variant="outline" className="bg-background/50 text-[10px] px-1.5 py-0 h-4 border-muted-foreground/20">
                          {filteredDeals.filter(d => d.stage === stage).length}
                        </Badge>
                      </div>
                      <div className="text-[10px] font-medium text-muted-foreground">
                        ${filteredDeals.filter(d => d.stage === stage).reduce((acc, d) => acc + parseInt(d.value.replace(/[^0-9]/g, '')), 0).toLocaleString()}
                      </div>
                    </div>
                    
                    <div className="flex-1 overflow-y-auto space-y-4 pr-1 scrollbar-thin scrollbar-thumb-muted-foreground/10 hover:scrollbar-thumb-muted-foreground/20 transition-all">
                      {filteredDeals.filter(d => d.stage === stage).map((deal) => (
                        <DealCard key={deal.id} deal={deal} />
                      ))}

                      <button className="w-full py-3 border-2 border-dashed rounded-xl border-muted hover:border-teams-accent/30 hover:bg-teams-accent/5 text-muted-foreground hover:text-teams-accent transition-all flex items-center justify-center gap-2 group">
                        <Plus className="w-4 h-4 transition-transform group-hover:rotate-90" />
                        <span className="text-xs font-medium">Add Deal</span>
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {view === "table" && (
              <div className="h-full overflow-auto p-6 bg-background">
                <div className="border rounded-xl overflow-hidden shadow-sm">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="bg-muted/50 border-b">
                        <th className="px-4 py-3 text-[10px] font-bold uppercase tracking-widest text-muted-foreground w-[25%]">Company</th>
                        <th className="px-4 py-3 text-[10px] font-bold uppercase tracking-widest text-muted-foreground w-[15%]">Stage</th>
                        <th className="px-4 py-3 text-[10px] font-bold uppercase tracking-widest text-muted-foreground w-[10%]">Value</th>
                        <th className="px-4 py-3 text-[10px] font-bold uppercase tracking-widest text-muted-foreground w-[10%]">Prob.</th>
                        <th className="px-4 py-3 text-[10px] font-bold uppercase tracking-widest text-muted-foreground w-[10%]">Health</th>
                        <th className="px-4 py-3 text-[10px] font-bold uppercase tracking-widest text-muted-foreground w-[15%]">Expected Close</th>
                        <th className="px-4 py-3 text-[10px] font-bold uppercase tracking-widest text-muted-foreground w-10"></th>
                      </tr>
                    </thead>
                    <tbody className="divide-y">
                      {filteredDeals.map((deal) => (
                        <tr key={deal.id} className="hover:bg-muted/30 transition-colors cursor-pointer group">
                          <td className="px-4 py-4">
                            <div className="flex items-center gap-3">
                              <div className={cn(
                                "w-2 h-2 rounded-full shrink-0",
                                deal.risk === "at-risk" ? "bg-rose-500" : 
                                deal.risk === "accelerating" ? "bg-emerald-500" : 
                                deal.risk === "highly-engaged" ? "bg-teams-accent" : "bg-amber-500"
                              )} />
                              <span className="font-bold text-sm">{deal.company}</span>
                            </div>
                          </td>
                          <td className="px-4 py-4">
                            <Badge variant="secondary" className="bg-muted/50 text-[10px] uppercase font-bold border-0">
                              {deal.stage}
                            </Badge>
                          </td>
                          <td className="px-4 py-4 font-medium text-sm">{deal.value}</td>
                          <td className="px-4 py-4 text-sm">{deal.probability}%</td>
                          <td className="px-4 py-4">
                            <div className="flex items-center gap-2">
                              <div className="flex-1 max-w-[60px] h-1.5 bg-muted rounded-full overflow-hidden">
                                <div 
                                  className={cn(
                                    "h-full transition-all",
                                    deal.healthScore > 80 ? "bg-emerald-500" : deal.healthScore > 60 ? "bg-amber-500" : "bg-rose-500"
                                  )} 
                                  style={{ width: `${deal.healthScore}%` }} 
                                />
                              </div>
                              <span className="text-[10px] font-bold">{deal.healthScore}</span>
                            </div>
                          </td>
                          <td className="px-4 py-4 text-xs font-medium text-muted-foreground">{deal.expectedClose}</td>
                          <td className="px-4 py-4">
                            <button className="p-1 hover:bg-muted rounded-md text-muted-foreground opacity-0 group-hover:opacity-100 transition-all">
                              <MoreVertical className="w-4 h-4" />
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {view === "timeline" && (
              <div className="h-full overflow-auto p-6 bg-muted/10">
                <div className="max-w-4xl mx-auto space-y-8">
                  {["May 2026", "Jun 2026", "Jul 2026", "Aug 2026"].map((month) => (
                    <div key={month} className="space-y-4">
                      <div className="flex items-center gap-4">
                        <h3 className="text-sm font-bold text-foreground">{month}</h3>
                        <div className="flex-1 h-px bg-border" />
                      </div>
                      <div className="space-y-3 pl-4 border-l-2 border-muted ml-1">
                        {filteredDeals.filter(d => d.expectedClose.includes(month.split(' ')[0])).map((deal) => (
                          <div key={deal.id} className="bg-background border rounded-xl p-4 shadow-sm hover:shadow-md transition-all flex items-center justify-between group">
                            <div className="flex items-center gap-4">
                              <div className="w-10 h-10 rounded-lg bg-muted flex items-center justify-center font-bold text-xs text-muted-foreground">
                                {deal.expectedClose.split(' ')[1].replace(',', '')}
                              </div>
                              <div>
                                <h4 className="font-bold text-sm">{deal.company}</h4>
                                <div className="text-[10px] text-muted-foreground font-medium">Stage: {deal.stage}</div>
                              </div>
                            </div>
                            <div className="flex items-center gap-8">
                              <div className="text-right">
                                <div className="text-xs font-bold">{deal.value}</div>
                                <div className="text-[10px] text-emerald-600 font-bold">{deal.probability}% Prob.</div>
                              </div>
                              <button className="p-2 hover:bg-muted rounded-lg transition-colors">
                                <ArrowRight className="w-4 h-4 text-muted-foreground" />
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {view === "forecast" && (
              <div className="h-full overflow-auto p-6 bg-background">
                <div className="max-w-5xl mx-auto space-y-8">
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <Card className="border-l-4 border-l-teams-accent shadow-sm">
                      <CardHeader className="pb-2">
                        <CardTitle className="text-xs font-bold uppercase tracking-widest text-muted-foreground">Weighted Forecast</CardTitle>
                      </CardHeader>
                      <CardContent>
                        <div className="text-3xl font-bold text-foreground">$1.84M</div>
                        <p className="text-[10px] text-emerald-600 font-bold mt-1">↑ 12% vs previous period</p>
                      </CardContent>
                    </Card>
                    <Card className="border-l-4 border-l-emerald-500 shadow-sm">
                      <CardHeader className="pb-2">
                        <CardTitle className="text-xs font-bold uppercase tracking-widest text-muted-foreground">Commit Amount</CardTitle>
                      </CardHeader>
                      <CardContent>
                        <div className="text-3xl font-bold text-foreground">$600K</div>
                        <p className="text-[10px] text-muted-foreground font-medium mt-1">CloudScale & Horizon expansion</p>
                      </CardContent>
                    </Card>
                    <Card className="border-l-4 border-l-amber-500 shadow-sm">
                      <CardHeader className="pb-2">
                        <CardTitle className="text-xs font-bold uppercase tracking-widest text-muted-foreground">Best Case Upside</CardTitle>
                      </CardHeader>
                      <CardContent>
                        <div className="text-3xl font-bold text-foreground">$2.9M</div>
                        <p className="text-[10px] text-muted-foreground font-medium mt-1">Based on acceleration trends</p>
                      </CardContent>
                    </Card>
                  </div>

                  <div className="space-y-4">
                    <h3 className="text-sm font-bold">Top Deals Contributing to Forecast</h3>
                    <div className="border rounded-xl overflow-hidden shadow-sm">
                      <div className="bg-muted/30 p-4 border-b grid grid-cols-4 text-[10px] font-bold uppercase tracking-widest text-muted-foreground">
                        <div>Deal Name</div>
                        <div>Total Value</div>
                        <div>Weighted Value</div>
                        <div>Status</div>
                      </div>
                      <div className="divide-y bg-background">
                        {filteredDeals.sort((a, b) => b.probability - a.probability).map((deal) => {
                          const value = parseInt(deal.value.replace(/[^0-9]/g, ''));
                          const weighted = (value * deal.probability) / 100;
                          return (
                            <div key={deal.id} className="p-4 grid grid-cols-4 items-center hover:bg-muted/20 transition-colors">
                              <div className="font-bold text-sm">{deal.company}</div>
                              <div className="text-sm font-medium">{deal.value}</div>
                              <div className="text-sm font-bold text-teams-accent">${weighted.toLocaleString()}</div>
                              <div>
                                <Badge 
                                  variant="secondary" 
                                  className={cn(
                                    "text-[9px] uppercase border-0 font-bold",
                                    deal.probability > 80 ? "bg-emerald-500/10 text-emerald-600" : 
                                    deal.probability > 50 ? "bg-amber-500/10 text-amber-600" : 
                                    "bg-rose-500/10 text-rose-600"
                                  )}
                                >
                                  {deal.probability > 80 ? "Commit" : deal.probability > 50 ? "Upside" : "Pipeline"}
                                </Badge>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Dynamic Intelligence Panel */}
        <aside className="w-80 border-l bg-background shrink-0 flex flex-col overflow-hidden shadow-2xl">
          <div className="p-6 border-b shrink-0 flex items-center justify-between">
            <h2 className="text-base font-bold flex items-center gap-2">
              <Zap className="w-4 h-4 text-teams-accent fill-teams-accent" />
              {role === "salesperson" ? "Deal Intelligence" : "Revenue Intelligence"}
            </h2>
            <div className="flex items-center justify-center w-6 h-6 rounded-lg bg-muted hover:bg-muted/80 cursor-pointer transition-colors">
              <MoreVertical className="w-3 h-3 text-muted-foreground" />
            </div>
          </div>

          <div className="flex-1 overflow-y-auto p-5 space-y-8 scrollbar-hide">
            {role === "salesperson" ? (
              <>
                <IntelligenceSection 
                  title="Immediate Actions" 
                  onItemClick={(deal) => { setDealFilter(deal); setView("table"); }}
                  items={[
                    { text: "Horizon Financial: Follow up with CFO", icon: <CheckCircle2 className="w-3.5 h-3.5 text-teams-accent" />, deal: "Horizon Financial" },
                    { text: "Apex Bank: Proposal unopened for 5 days", icon: <AlertCircle className="w-3.5 h-3.5 text-amber-500" />, deal: "Apex Bank" },
                    { text: "Schedule procurement alignment meeting", icon: <Clock className="w-3.5 h-3.5 text-muted-foreground" /> }
                  ]}
                />
                <IntelligenceSection 
                  title="At-Risk Deals" 
                  onItemClick={(deal) => { setDealFilter(deal); setView("table"); }}
                  items={[
                    { text: "ABC Healthcare: Declining engagement", icon: <AlertCircle className="w-3.5 h-3.5 text-rose-500" />, deal: "ABC Healthcare" },
                    { text: "Apex Bank: Champion inactive for 12 days", icon: <Clock className="w-3.5 h-3.5 text-muted-foreground" />, deal: "Apex Bank" },
                    { text: "ABC Healthcare: Security review stalled", icon: <ShieldCheck className="w-3.5 h-3.5 text-amber-500" />, deal: "ABC Healthcare" }
                  ]}
                />
                <IntelligenceSection 
                  title="AI Recommendations" 
                  onItemClick={(deal) => { setDealFilter(deal); setView("table"); }}
                  items={[
                    { text: "Global Logistics: Add executive sponsor", icon: <Users className="w-3.5 h-3.5 text-teams-accent" />, deal: "Global Logistics" },
                    { text: "ABC Healthcare: Multi-thread into ops leadership", icon: <Zap className="w-3.5 h-3.5 text-teams-accent" />, deal: "ABC Healthcare" },
                    { text: "Global Logistics: Bring SE into next call", icon: <Sparkles className="w-3.5 h-3.5 text-teams-accent" />, deal: "Global Logistics" }
                  ]}
                />
                <IntelligenceSection 
                  title="Hot Opportunities" 
                  onItemClick={(deal) => { setDealFilter(deal); setView("table"); }}
                  items={[
                    { text: "Horizon Financial: New buying signals detected", icon: <TrendingUp className="w-3.5 h-3.5 text-emerald-500" />, deal: "Horizon Financial" },
                    { text: "CloudScale Inc: Proposal viewed 7 times today", icon: <FileText className="w-3.5 h-3.5 text-teams-accent" />, deal: "CloudScale Inc" }
                  ]}
                />
                <IntelligenceSection 
                  title="Meeting Intelligence" 
                  onItemClick={(deal) => { setDealFilter(deal); setView("table"); }}
                  items={[
                    { text: "Horizon Financial: Competitor mentioned in call", icon: <AlertCircle className="w-3.5 h-3.5 text-amber-500" />, deal: "Horizon Financial" },
                    { text: "Global Logistics: Strong urgency signal detected", icon: <TrendingUp className="w-3.5 h-3.5 text-emerald-500" />, deal: "Global Logistics" }
                  ]}
                />
              </>
            ) : (
              <>
                <IntelligenceSection 
                  title="Team Pipeline Risks" 
                  onItemClick={(deal) => { setDealFilter(deal); setView("table"); }}
                  items={[
                    { text: "Enterprise pipeline coverage below target", icon: <AlertCircle className="w-3.5 h-3.5 text-rose-500" /> },
                    { text: "West region conversion rates declining", icon: <TrendingUp className="w-3.5 h-3.5 text-rose-500 rotate-180" /> },
                    { text: "ABC Healthcare: Mid-market proposal stage slowing", icon: <Clock className="w-3.5 h-3.5 text-amber-500" />, deal: "ABC Healthcare" }
                  ]}
                />
                <IntelligenceSection 
                  title="Forecast Risks" 
                  onItemClick={(deal) => { setDealFilter(deal); setView("table"); }}
                  items={[
                    { text: "32% of commit revenue lacks exec engagement", icon: <Users className="w-3.5 h-3.5 text-amber-500" /> },
                    { text: "ABC Healthcare: Showing elevated slippage risk", icon: <AlertCircle className="w-3.5 h-3.5 text-rose-500" />, deal: "ABC Healthcare" }
                  ]}
                />
                <IntelligenceSection 
                  title="Coaching Opportunities" 
                  onItemClick={(deal) => { setDealFilter(deal); setView("table"); }}
                  items={[
                    { text: "Global Logistics: Stage 2 qualification declining", icon: <BarChart3 className="w-3.5 h-3.5 text-teams-accent" />, deal: "Global Logistics" },
                    { text: "Rep onboarding ramp slower than average", icon: <Clock className="w-3.5 h-3.5 text-muted-foreground" /> }
                  ]}
                />
                <IntelligenceSection 
                  title="Strategic Insights" 
                  onItemClick={(deal) => { setDealFilter(deal); setView("table"); }}
                  items={[
                    { text: "Healthcare vertical accelerating", icon: <TrendingUp className="w-3.5 h-3.5 text-emerald-500" /> },
                    { text: "ABC Healthcare: Procurement cycles increasing", icon: <Clock className="w-3.5 h-3.5 text-amber-500" />, deal: "ABC Healthcare" }
                  ]}
                />
                <IntelligenceSection 
                  title="Executive Intervention Needed" 
                  onItemClick={(deal) => { setDealFilter(deal); setView("table"); }}
                  items={[
                    { text: "Apex Bank: CEO alignment recommended", icon: <Users className="w-3.5 h-3.5 text-teams-accent" />, deal: "Apex Bank" },
                    { text: "Horizon Financial: Pricing escalation required", icon: <Gavel className="w-3.5 h-3.5 text-rose-500" />, deal: "Horizon Financial" },
                    { text: "ABC Healthcare: Legal review bottleneck detected", icon: <FileText className="w-3.5 h-3.5 text-amber-500" />, deal: "ABC Healthcare" }
                  ]}
                />
              </>
            )}
          </div>
        </aside>
      </div>
    </div>
  );
}

function Plus(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg
      {...props}
      xmlns="http://www.w3.org/2000/svg"
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M5 12h14" />
      <path d="M12 5v14" />
    </svg>
  );
}

function IntelligenceSection({ 
  title, 
  items, 
  onItemClick 
}: { 
  title: string, 
  items: { text: string, icon: React.ReactNode, deal?: string }[],
  onItemClick: (deal: string) => void
}) {
  return (
    <div className="space-y-4">
      <h3 className="text-[10px] font-bold uppercase tracking-[0.1em] text-muted-foreground">{title}</h3>
      <div className="space-y-3">
        {items.map((item, i) => (
          <div 
            key={i} 
            onClick={() => item.deal && onItemClick(item.deal)}
            className={cn(
              "flex items-start gap-3 group p-2 rounded-lg transition-all border border-transparent",
              item.deal ? "cursor-pointer hover:bg-muted/50 hover:border-border" : "cursor-default opacity-80"
            )}
          >
            <div className="mt-0.5 shrink-0 transition-transform group-hover:scale-110 duration-200">
              {item.icon}
            </div>
            <div className="text-[11px] leading-relaxed text-foreground/80 group-hover:text-foreground font-medium">{item.text}</div>
          </div>
        ))}
      </div>
    </div>
  );
}
