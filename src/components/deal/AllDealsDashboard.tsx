import React, { useState, useMemo, useEffect } from "react";
import {
  ChevronDown,
  ChevronUp,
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
  MoreVertical,
} from "lucide-react";
import {
  Mail20Regular,
  Chat20Regular,
  CalendarLtr20Regular,
  Call20Regular,
  Note20Regular,
} from "@fluentui/react-icons";
import { cn, DEAL_STAGE_OPTIONS } from "@/lib/utils";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { DealHealthScoreCard } from "./DealHealthScoreCard";
import { dealsApi } from "@/api/dealsApi";

type Role = "salesperson" | "manager";

interface Deal {
  id: string;
  company: string;
  value: string;
  probability: number;
  healthScore: number;
  engagementScore: number;
  lastActivity: string;
  lastInteractionDate: string | null;
  lastInteractionType: string | null;
  lastInteractionSummary: string | null;
  expectedClose: string;
  closedDateRaw: string | null;
  stage: string;
  risk?: "at-risk" | "stalled" | "accelerating" | "highly-engaged";
  nextAction: string;
  championStrength: number;
  _syntheticFields: Set<string>;
}

/** Standard stages from the API, used as canonical Kanban columns */
const STANDARD_STAGES: string[] = [...DEAL_STAGE_OPTIONS];

/**
 * Superscript indicator for synthetic (non-API) data.
 * Renders a styled "¹" with a title tooltip.
 */
function Sup1({ label }: { label?: string }) {
  return (
    <sup
      className="text-[8px] text-amber-500/80 font-bold ml-0.5 cursor-help select-none"
      title={label || "Synthetic — not sourced from CRM/API"}
    >
      ¹
    </sup>
  );
}

const STAGE_NORMALIZE: Record<string, string> = {
  appointmentscheduled: "Appointment Scheduled",
  qualifiedtobuy: "Qualified To Buy",
  presentationscheduled: "Presentation Scheduled",
  decisionmakerboughtin: "Decision Maker Bought-in",
  "decision maker bought-in": "Decision Maker Bought-in",
  contractsent: "Contract Sent",
  closedwon: "Closed Won",
  closedlost: "Closed Lost",
};

function normalizeStage(raw: string): string {
  return STAGE_NORMALIZE[raw.toLowerCase()] ?? raw;
}

function formatClosedDate(raw: string): string {
  try {
    const d = new Date(raw);
    if (isNaN(d.getTime())) return "--";
    return d.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
  } catch {
    return "--";
  }
}

function isDateOlderThan30Days(raw: string | null): boolean {
  if (!raw) return false;
  try {
    const d = new Date(raw);
    if (isNaN(d.getTime())) return false;
    return (Date.now() - d.getTime()) > 30 * 24 * 60 * 60 * 1000;
  } catch {
    return false;
  }
}

function getLastInteractionIcon(type: string | undefined) {
  const n = (type || "").toLowerCase().replace(/\s+/g, "");
  if (n === "meeting" || n === "calendarevent" || n === "event") return { Icon: CalendarLtr20Regular, color: "#8B5CF6" };
  if (n === "call") return { Icon: Call20Regular, color: "#EC4899" };
  if (n === "email" || n === "emaillog") return { Icon: Mail20Regular, color: "#EF4444" };
  if (n === "note") return { Icon: Note20Regular, color: "#0EA5E9" };
  return { Icon: Chat20Regular, color: "#444791" };
}

function DealCard({ deal }: { deal: Deal }) {
  const isSynthetic = (field: string) => deal._syntheticFields.has(field);
  const { Icon: InteractionIcon, color: interactionColor } = getLastInteractionIcon(deal.lastInteractionType);
  return (
    <div className="group relative">
      {/* Last Interaction tooltip — SAL-686 */}
      {deal.lastInteractionDate && (
        <div className="absolute bottom-full left-0 right-0 mb-1.5 z-50 invisible group-hover:visible opacity-0 group-hover:opacity-100 transition-all duration-200 pointer-events-none">
          <div className="bg-popover border border-border/60 rounded-xl p-3 shadow-[0_8px_30px_rgba(0,0,0,0.5)] backdrop-blur-sm">
            <p className="text-[9px] uppercase tracking-wider text-muted-foreground/60 font-bold mb-2">Last Activity</p>
            <div className="flex items-start gap-2">
              <InteractionIcon style={{ color: interactionColor, fontSize: 16, marginTop: 2, flexShrink: 0 }} />
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between gap-2 mb-1">
                  <span className="text-[9px] uppercase tracking-wider text-muted-foreground font-bold capitalize">
                    {deal.lastInteractionType || "Interaction"}
                  </span>
                  <span className="text-[9px] text-muted-foreground/60 shrink-0">{deal.lastActivity}</span>
                </div>
                <p className="text-[10px] text-foreground/90 leading-relaxed line-clamp-3">
                  {deal.lastInteractionSummary || "—"}
                </p>
              </div>
            </div>
          </div>
        </div>
      )}

      <div
        className={cn(
          "bg-background border rounded-xl p-4 shadow-sm hover:shadow-md transition-all duration-200 cursor-pointer relative overflow-hidden border-l-4",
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
            <span className="text-[10px] font-medium text-muted-foreground">
              {deal.probability}% probability{isSynthetic("probability") && <Sup1 />}
            </span>
          </div>
        </div>
        <button className="p-1 hover:bg-muted rounded-md text-muted-foreground opacity-0 group-hover:opacity-100 transition-all">
          <MoreVertical className="w-4 h-4" />
        </button>
      </div>

      <div className="grid grid-cols-2 gap-3 mb-4">
        <div className="p-2 rounded-lg bg-muted/30 border border-muted/50">
          <div className="text-[9px] uppercase tracking-wider text-muted-foreground mb-1">
            Health Score{isSynthetic("healthScore") && <Sup1 />}
          </div>
          <div className="flex items-center gap-2">
            <div className="flex-1 h-1.5 bg-muted rounded-full overflow-hidden">
              <div 
                className={cn(
                  "h-full transition-all",
                  deal.healthScore >= 75 ? "bg-emerald-500" : deal.healthScore >= 50 ? "bg-amber-500" : "bg-rose-500"
                )} 
                style={{ width: `${deal.healthScore}%` }} 
              />
            </div>
            <span className="text-[10px] font-bold">{deal.healthScore}</span>
          </div>
        </div>
        <div className="p-2 rounded-lg bg-muted/30 border border-muted/50">
          <div className="text-[9px] uppercase tracking-wider text-muted-foreground mb-1">
            Engagement{isSynthetic("engagementScore") && <Sup1 />}
          </div>
          <div className="flex items-center gap-2">
            <div className="flex-1 h-1.5 bg-muted rounded-full overflow-hidden">
              <div 
                className={cn(
                  "h-full transition-all",
                  deal.engagementScore >= 75 ? "bg-emerald-500" : deal.engagementScore >= 50 ? "bg-amber-500" : "bg-rose-500"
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
          {deal.lastInteractionDate ? (
            <span title="Hover card to see details" className="flex items-center gap-1">
              <InteractionIcon style={{ color: interactionColor, fontSize: 12 }} />
              {deal.lastActivity}
            </span>
          ) : (
            <>
              <Clock className="w-3 h-3" />
              <span className="text-muted-foreground/50">No activity</span>
            </>
          )}
        </div>
        <div className={cn(
          "flex items-center gap-1.5 font-medium rounded px-1.5 py-0.5",
          isDateOlderThan30Days(deal.closedDateRaw)
            ? "bg-red-500/20 text-red-400"
            : ""
        )}>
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
            <div className="text-[9px] uppercase tracking-wider text-muted-foreground font-bold">
              Next Recommended Action{isSynthetic("nextAction") && <Sup1 />}
            </div>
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
            {deal.risk.replace('-', ' ')}{isSynthetic("risk") && <Sup1 />}
          </Badge>
        </div>
      )}
      </div>{/* end inner card */}
    </div>
  );
}

interface AllDealsDashboardProps {
  deals?: any[];
}

type MetricFilter =
  | "healthy"
  | "at-risk"
  | "critical"
  | "closing-this-month"
  | "past-due"
  | null;

export default function AllDealsDashboard({ deals }: AllDealsDashboardProps) {
  const [role, setRole] = useState<Role>("salesperson");
  const [view, setView] = useState<"kanban" | "table" | "timeline" | "forecast">("table");
  const [dealFilter, setDealFilter] = useState<string | null>(null);
  const [metricFilter, setMetricFilter] = useState<MetricFilter>(null);
  const [expandedDealId, setExpandedDealId] = useState<string | null>(null);

  const [kanbanDeals, setKanbanDeals] = useState<Deal[]>([]);
  const [isLoadingKanban, setIsLoadingKanban] = useState(true);

  useEffect(() => {
    dealsApi.getKanban().then((resp) => {
      const seen = new Map<string, Deal>();
      Object.values(resp.stages).forEach((stage) => {
        const prob = stage.probability ? Math.round(parseFloat(stage.probability) * 100) : 0;
        stage.deals.forEach((d) => {
          if (seen.has(d.id)) return;
          const canonStage = normalizeStage(d.stage ?? stage.stageName);
          seen.set(d.id, {
            id: d.id,
            company: d.companyName ?? d.name,
            value: d.amount != null ? `$${d.amount.toLocaleString()}` : "$0",
            probability: prob,
            healthScore: 0,
            engagementScore: 0,
            lastActivity: d.lastInteractionDate ? formatClosedDate(d.lastInteractionDate) : "--",
            lastInteractionDate: d.lastInteractionDate ?? null,
            lastInteractionType: d.lastInteractionType ?? null,
            lastInteractionSummary: d.lastInteractionSummary ?? null,
            expectedClose: d.closedDate ? formatClosedDate(d.closedDate) : "--",
            closedDateRaw: d.closedDate ?? null,
            stage: canonStage,
            risk: undefined,
            nextAction: "--",
            championStrength: 0,
            _syntheticFields: new Set([
              "healthScore", "engagementScore",
              "risk", "nextAction", "championStrength",
            ]),
          });
        });
      });
      setKanbanDeals([...seen.values()]);
      setIsLoadingKanban(false);
    }).catch(() => setIsLoadingKanban(false));
  }, []);

  const toggleMetricFilter = (filter: NonNullable<MetricFilter>) => {
    setMetricFilter(prev => (prev === filter ? null : filter));
  };

  const processedDeals = useMemo(() => {
    if (!deals || deals.length === 0) {
      return [];
    }

    return deals.map((d: any) => {
      // Track which fields are synthetically generated
      const syntheticFields = new Set<string>();

      // Resolve company name (from API)
      let companyName = "Unknown Company";
      if (d.companies && d.companies.length > 0) {
        companyName = d.companies[0].companyName;
      } else if (d.Companies && d.Companies.length > 0) {
        companyName = d.Companies[0].CompanyName;
      } else if (d.name) {
        companyName = d.name.split("-")[0].trim();
      }

      // Resolve value (from API)
      let formattedValue = "$0";
      if (d.amount !== undefined && d.amount !== null) {
        const numeric = typeof d.amount === "number" ? d.amount : parseFloat(String(d.amount).replace(/[^0-9.]/g, ''));
        if (!isNaN(numeric)) {
          formattedValue = `$${numeric.toLocaleString()}`;
        } else {
          formattedValue = String(d.amount);
        }
      }

      // Generate deterministic metrics based on deal id/hash
      // These are ALL synthetic — no API provides health/engagement scores yet
      let hash = 0;
      const idStr = String(d.id || d.crmdealid || companyName);
      for (let i = 0; i < idStr.length; i++) {
        hash = idStr.charCodeAt(i) + ((hash << 5) - hash);
      }
      const getDeterministicScore = (min: number, max: number, offset: number) => {
        const range = max - min;
        const val = Math.abs((hash + offset) % range);
        return min + val;
      };

      const healthScore = getDeterministicScore(40, 95, 1);
      syntheticFields.add("healthScore");

      const engagementScore = getDeterministicScore(45, 95, 2);
      syntheticFields.add("engagementScore");

      let probability: number;
      if (d.probability !== undefined) {
        probability = d.probability;
      } else {
        probability = getDeterministicScore(30, 90, 3);
        syntheticFields.add("probability");
      }

      const championStrength = getDeterministicScore(40, 90, 4);
      syntheticFields.add("championStrength");

      // Determine risk level based on synthetic health score
      let risk: "at-risk" | "stalled" | "accelerating" | "highly-engaged" = "stalled";
      if (healthScore > 80 && engagementScore > 80) {
        risk = "highly-engaged";
      } else if (healthScore > 70) {
        risk = "accelerating";
      } else if (healthScore < 50) {
        risk = "at-risk";
      }
      syntheticFields.add("risk");

      // Format expected close date (from API)
      let expectedClose = "Next 30 Days";
      if (d.closeddate) {
        try {
          const dateObj = new Date(d.closeddate);
          if (!isNaN(dateObj.getTime())) {
            expectedClose = dateObj.toLocaleDateString("en-US", {
              month: "short",
              day: "numeric",
              year: "numeric"
            });
          }
        } catch (e) {}
      } else if (d.closedDate) {
        expectedClose = d.closedDate;
      }

      // Stage lookup/cleanup — match against standard stages, keep original if no match
      let stage = d.stage || "Appointment Scheduled";
      const matchedStage = STANDARD_STAGES.find(s => s.toLowerCase() === stage.toLowerCase()) || stage;

      // Synthetic: next action and last activity
      const nextAction = healthScore < 50 
        ? "Re-engage executive stakeholders immediately" 
        : "Schedule final technical review and contract review";
      syntheticFields.add("nextAction");
      syntheticFields.add("lastActivity");

      return {
        id: d.id,
        company: companyName,
        value: formattedValue,
        probability,
        healthScore,
        engagementScore,
        lastActivity: "1d ago",
        expectedClose,
        stage: matchedStage,
        risk,
        nextAction,
        championStrength,
        _syntheticFields: syntheticFields
      };
    });
  }, [deals]);

  const filteredDeals = useMemo(() => {
    const today = new Date();
    const currentMonth = today.getMonth();
    const currentYear = today.getFullYear();

    return processedDeals.filter(d => {
      // Text search filter
      if (dealFilter) {
        const q = dealFilter.toLowerCase();
        if (!d.company.toLowerCase().includes(q) && !d.stage.toLowerCase().includes(q)) {
          return false;
        }
      }

      // Metric filter
      if (metricFilter === "healthy" && d.healthScore < 75) return false;
      if (metricFilter === "at-risk" && (d.healthScore < 50 || d.healthScore >= 75)) return false;
      if (metricFilter === "critical" && d.healthScore >= 50) return false;
      if (metricFilter === "closing-this-month") {
        if (!d.expectedClose || d.expectedClose === "Next 30 Days") return true;
        try {
          const cd = new Date(d.expectedClose);
          if (isNaN(cd.getTime())) return false;
          if (cd.getMonth() !== currentMonth || cd.getFullYear() !== currentYear) return false;
        } catch { return false; }
      }
      if (metricFilter === "past-due") {
        if (!d.expectedClose || d.expectedClose === "Next 30 Days") return false;
        try {
          const cd = new Date(d.expectedClose);
          if (isNaN(cd.getTime()) || cd >= today) return false;
        } catch { return false; }
      }

      return true;
    });
  }, [processedDeals, dealFilter, metricFilter]);

  const kanbanFilteredDeals = useMemo(() => {
    if (!dealFilter) return kanbanDeals;
    const q = dealFilter.toLowerCase();
    return kanbanDeals.filter(
      (d) => d.company.toLowerCase().includes(q) || d.stage.toLowerCase().includes(q)
    );
  }, [kanbanDeals, dealFilter]);

  const summary = useMemo(() => {
    if (role === "salesperson") {
      return "Your pipeline remains healthy overall with strong momentum in enterprise healthcare opportunities. Two deals are showing elevated risk due to declining stakeholder engagement and delayed procurement activity. Your forecast currently sits at 92% attainment probability, with the strongest upside opportunity coming from the Horizon Financial expansion deal.";
    }
    return "North America enterprise pipeline creation increased 14% week-over-week, though late-stage conversion rates declined slightly in financial services. Forecast confidence remains moderate due to elevated dependency on five strategic accounts representing 38% of committed revenue.";
  }, [role]);

  // Dynamic metrics calculation
  const metrics = useMemo(() => {
    const parseAmount = (valStr: string) => {
      const num = parseFloat(valStr.replace(/[^0-9.]/g, ""));
      return isNaN(num) ? 0 : num;
    };

    let totalPipeline = 0;
    let weightedForecast = 0;
    
    let healthyCount = 0;
    let healthyValue = 0;
    let atRiskCount = 0;
    let atRiskValue = 0;
    let criticalCount = 0;
    let criticalValue = 0;

    let totalDaysToClose = 0;
    let dealsWithCloseDateCount = 0;
    let closingThisMonthCount = 0;
    let closingThisMonthValue = 0;
    let pastDueCount = 0;

    const today = new Date();
    const currentMonth = today.getMonth();
    const currentYear = today.getFullYear();

    processedDeals.forEach((d) => {
      const amt = parseAmount(d.value);
      totalPipeline += amt;
      weightedForecast += (amt * d.probability) / 100;

      // Health categorisation
      if (d.healthScore >= 75) {
        healthyCount++;
        healthyValue += amt;
      } else if (d.healthScore >= 50) {
        atRiskCount++;
        atRiskValue += amt;
      } else {
        criticalCount++;
        criticalValue += amt;
      }

      // Close date logic
      if (d.expectedClose && d.expectedClose !== "Next 30 Days") {
        try {
          const closeDateObj = new Date(d.expectedClose);
          if (!isNaN(closeDateObj.getTime())) {
            // Days to close
            const diffTime = closeDateObj.getTime() - today.getTime();
            const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
            totalDaysToClose += diffDays;
            dealsWithCloseDateCount++;

            // Closing this month
            if (closeDateObj.getMonth() === currentMonth && closeDateObj.getFullYear() === currentYear) {
              closingThisMonthCount++;
              closingThisMonthValue += amt;
            }

            // Past due
            if (closeDateObj < today) {
              pastDueCount++;
            }
          }
        } catch (e) {}
      } else {
        totalDaysToClose += 30;
        dealsWithCloseDateCount++;
        closingThisMonthCount++;
        closingThisMonthValue += amt;
      }
    });

    const avgDaysToClose = dealsWithCloseDateCount > 0 
      ? Math.max(1, Math.round(totalDaysToClose / dealsWithCloseDateCount)) 
      : 30;

    // Quota attainment against $2.5M target
    const quotaTarget = 2500000;
    const quotaAttainment = Math.round((weightedForecast / quotaTarget) * 100);

    return {
      totalPipeline,
      weightedForecast,
      quotaAttainment,
      healthyCount,
      healthyValue,
      atRiskCount,
      atRiskValue,
      criticalCount,
      criticalValue,
      avgDaysToClose,
      closingThisMonthCount,
      closingThisMonthValue,
      pastDueCount
    };
  }, [processedDeals]);

  // Compute Kanban columns: standard stages + any extra stages from the API data
  const kanbanStages = useMemo(() => {
    const source = kanbanDeals.length > 0 ? kanbanDeals : processedDeals;
    const extraStages = new Set<string>();
    source.forEach(d => {
      if (!STANDARD_STAGES.includes(d.stage as typeof STANDARD_STAGES[number])) {
        extraStages.add(d.stage);
      }
    });
    const closedIdx = STANDARD_STAGES.indexOf("Closed Won");
    const before = STANDARD_STAGES.slice(0, closedIdx >= 0 ? closedIdx : STANDARD_STAGES.length);
    const closed = closedIdx >= 0 ? STANDARD_STAGES.slice(closedIdx) : [];
    return [...before, ...Array.from(extraStages), ...closed];
  }, [kanbanDeals, processedDeals]);

  const formatCompactVal = (num: number) => {
    if (num >= 1000000) {
      return `$${(num / 1000000).toFixed(2).replace(/\.00$/, '')}M`;
    }
    if (num >= 1000) {
      return `$${(num / 1000).toFixed(1).replace(/\.0$/, '')}K`;
    }
    return `$${num.toLocaleString()}`;
  };

  return (
    <div className="flex flex-col h-full bg-background/50 overflow-hidden font-sans text-foreground">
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
              Search: {dealFilter}
              <button 
                onClick={() => setDealFilter(null)}
                className="hover:bg-teams-accent/20 rounded-full p-0.5"
              >
                <XCircle className="w-3.5 h-3.5" />
              </button>
            </Badge>
          )}
          {metricFilter && (
            <Badge
              variant="secondary"
              className={cn(
                "flex items-center gap-1 pl-2 pr-1 h-7 border",
                metricFilter === "healthy" && "bg-emerald-500/10 text-emerald-600 border-emerald-500/20",
                metricFilter === "at-risk" && "bg-amber-500/10 text-amber-600 border-amber-500/20",
                metricFilter === "critical" && "bg-rose-500/10 text-rose-600 border-rose-500/20",
                metricFilter === "closing-this-month" && "bg-indigo-500/10 text-indigo-600 border-indigo-500/20",
                metricFilter === "past-due" && "bg-rose-500/10 text-rose-600 border-rose-500/20"
              )}
            >
              {metricFilter === "healthy" && "🟢 Healthy"}
              {metricFilter === "at-risk" && "🟡 At Risk"}
              {metricFilter === "critical" && "🔴 Critical"}
              {metricFilter === "closing-this-month" && "📅 Closing This Month"}
              {metricFilter === "past-due" && "⚠️ Past Due"}
              <button
                onClick={() => setMetricFilter(null)}
                className="hover:bg-black/10 rounded-full p-0.5"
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
              onChange={(e) => setDealFilter(e.target.value)}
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

          {/* Summary Metrics Bar */}
          <div className="px-6 py-4 border-b bg-background/30 backdrop-blur-sm shrink-0">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              
              {/* CORE GROUP */}
              <div className="space-y-3">
                <div className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground flex items-center gap-1.5 font-sans border-b border-border/40 pb-1.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-teams-accent animate-pulse" />
                  Pipeline Core
                </div>
                <div className="space-y-2">
                  <div className="flex items-center justify-between text-xs py-1 hover:bg-muted/10 px-1 rounded transition-colors cursor-default">
                    <span className="text-muted-foreground font-medium">Total Pipeline</span>
                    <div className="text-right flex items-center gap-2">
                      <span className="font-extrabold text-foreground tracking-tight">{formatCompactVal(metrics.totalPipeline)}</span>
                      <span className="text-[10px] text-muted-foreground font-medium">
                        {(dealFilter || metricFilter)
                          ? `${filteredDeals.length} / ${processedDeals.length} deals`
                          : `${processedDeals.length} deals`}
                      </span>
                    </div>
                  </div>
                  <div className="flex items-center justify-between text-xs py-1 hover:bg-muted/10 px-1 rounded transition-colors cursor-default">
                    <span className="text-muted-foreground font-medium">Weighted Forecast</span>
                    <div className="text-right flex items-center gap-2">
                      <span className="font-extrabold text-teams-accent tracking-tight">{formatCompactVal(metrics.weightedForecast)}</span>
                      <span className="text-[10px] text-muted-foreground font-medium">(Adjusted)</span>
                    </div>
                  </div>
                  <div className="flex items-center justify-between text-xs py-1 hover:bg-muted/10 px-1 rounded transition-colors cursor-default">
                    <span className="text-muted-foreground font-medium">Quota Attainment</span>
                    <div className="text-right flex items-center gap-2">
                      <span className="font-extrabold text-foreground tracking-tight">{metrics.quotaAttainment}%</span>
                      <span className="text-[10px] text-emerald-500 font-bold">(Target $2.5M)</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* HEALTH GROUP */}
              <div className="space-y-3">
                <div className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground flex items-center gap-1.5 font-sans border-b border-border/40 pb-1.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                  Deal Health
                </div>
                <div className="space-y-2">
                  <div
                    onClick={() => toggleMetricFilter("healthy")}
                    className={cn(
                      "flex items-center justify-between text-xs py-1 px-1 rounded transition-all cursor-pointer",
                      metricFilter === "healthy"
                        ? "bg-emerald-500/10 ring-1 ring-emerald-500/30"
                        : "hover:bg-emerald-500/5"
                    )}
                  >
                    <span className={cn("font-medium", metricFilter === "healthy" ? "text-emerald-600" : "text-muted-foreground")}>🟢 Healthy Deals</span>
                    <div className="text-right flex items-center gap-2">
                      <span className="font-extrabold text-emerald-500 tracking-tight">{metrics.healthyCount}</span>
                      <span className="text-[10px] text-muted-foreground font-medium">({formatCompactVal(metrics.healthyValue)})</span>
                    </div>
                  </div>
                  <div
                    onClick={() => toggleMetricFilter("at-risk")}
                    className={cn(
                      "flex items-center justify-between text-xs py-1 px-1 rounded transition-all cursor-pointer",
                      metricFilter === "at-risk"
                        ? "bg-amber-500/10 ring-1 ring-amber-500/30"
                        : "hover:bg-amber-500/5"
                    )}
                  >
                    <span className={cn("font-medium", metricFilter === "at-risk" ? "text-amber-600" : "text-muted-foreground")}>🟡 At Risk</span>
                    <div className="text-right flex items-center gap-2">
                      <span className="font-extrabold text-amber-500 tracking-tight">{metrics.atRiskCount}</span>
                      <span className="text-[10px] text-muted-foreground font-medium">({formatCompactVal(metrics.atRiskValue)})</span>
                    </div>
                  </div>
                  <div
                    onClick={() => toggleMetricFilter("critical")}
                    className={cn(
                      "flex items-center justify-between text-xs py-1 px-1 rounded transition-all cursor-pointer",
                      metricFilter === "critical"
                        ? "bg-rose-500/10 ring-1 ring-rose-500/30"
                        : "hover:bg-rose-500/5"
                    )}
                  >
                    <span className={cn("font-medium", metricFilter === "critical" ? "text-rose-600" : "text-muted-foreground")}>🔴 Critical</span>
                    <div className="text-right flex items-center gap-2">
                      <span className="font-extrabold text-rose-500 tracking-tight">{metrics.criticalCount}</span>
                      <span className="text-[10px] text-muted-foreground font-medium">({formatCompactVal(metrics.criticalValue)})</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* VELOCITY GROUP */}
              <div className="space-y-3">
                <div className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground flex items-center gap-1.5 font-sans border-b border-border/40 pb-1.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-indigo-500 animate-pulse" />
                  Velocity
                </div>
                <div className="space-y-2">
                  <div className="flex items-center justify-between text-xs py-1 hover:bg-muted/10 px-1 rounded transition-colors cursor-default">
                    <span className="text-muted-foreground font-medium">Avg Days to Close</span>
                    <div className="text-right flex items-center gap-2">
                      <span className="font-extrabold text-foreground tracking-tight">{metrics.avgDaysToClose} days</span>
                      <span className="text-[10px] text-muted-foreground font-medium">(Baseline)</span>
                    </div>
                  </div>
                  <div
                    onClick={() => toggleMetricFilter("closing-this-month")}
                    className={cn(
                      "flex items-center justify-between text-xs py-1 px-1 rounded transition-all cursor-pointer",
                      metricFilter === "closing-this-month"
                        ? "bg-indigo-500/10 ring-1 ring-indigo-500/30"
                        : "hover:bg-indigo-500/5"
                    )}
                  >
                    <span className={cn("font-medium", metricFilter === "closing-this-month" ? "text-indigo-600" : "text-muted-foreground")}>Closing This Month</span>
                    <div className="text-right flex items-center gap-2">
                      <span className="font-extrabold text-foreground tracking-tight">{metrics.closingThisMonthCount}</span>
                      <span className="text-[10px] text-muted-foreground font-medium">({formatCompactVal(metrics.closingThisMonthValue)})</span>
                    </div>
                  </div>
                  <div
                    onClick={() => toggleMetricFilter("past-due")}
                    className={cn(
                      "flex items-center justify-between text-xs py-1 px-1 rounded transition-all cursor-pointer",
                      metricFilter === "past-due"
                        ? "bg-rose-500/10 ring-1 ring-rose-500/30"
                        : "hover:bg-rose-500/5"
                    )}
                  >
                    <span className={cn("font-medium", metricFilter === "past-due" ? "text-rose-600" : "text-muted-foreground")}>Past Due Deals</span>
                    <div className="text-right flex items-center gap-2">
                      <span className="font-extrabold text-rose-500 tracking-tight">{metrics.pastDueCount}</span>
                      <span className="text-[10px] text-muted-foreground font-medium">(Action req.)</span>
                    </div>
                  </div>
                </div>
              </div>

            </div>
          </div>

          {/* View Selection Rendering */}
          <div className="flex-1 flex flex-col overflow-hidden">
            {view === "kanban" && (
              <div className="flex-1 flex flex-col bg-muted/10 overflow-hidden">
                {isLoadingKanban ? (
                  <div className="flex-1 overflow-x-auto flex p-6 gap-6">
                    {[1, 2, 3].map((i) => (
                      <div key={i} className="min-w-[320px] max-w-[320px] space-y-4 shrink-0">
                        <Skeleton className="h-5 w-36" />
                        <Skeleton className="h-36 w-full rounded-xl" />
                        <Skeleton className="h-36 w-full rounded-xl" />
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="flex-1 overflow-x-auto overflow-y-hidden flex p-6 gap-6">
                    {kanbanStages.map((stage) => (
                      <div key={stage} className="flex flex-col min-w-[320px] max-w-[320px] gap-4 shrink-0 self-stretch">
                        <div className="flex items-center justify-between px-2 shrink-0">
                          <div className="flex items-center gap-2">
                            <h3 className="text-xs font-bold uppercase tracking-widest text-muted-foreground">{stage}</h3>
                            <Badge variant="outline" className="bg-background/50 text-[10px] px-1.5 py-0 h-4 border-muted-foreground/20">
                              {kanbanFilteredDeals.filter(d => d.stage === stage).length}
                            </Badge>
                          </div>
                          <div className="text-[10px] font-medium text-muted-foreground">
                            ${kanbanFilteredDeals.filter(d => d.stage === stage).reduce((acc, d) => acc + parseInt(d.value.replace(/[^0-9]/g, '') || "0"), 0).toLocaleString()}
                          </div>
                        </div>

                        <div className="flex-1 min-h-0 overflow-y-auto space-y-4 pr-1 scrollbar-thin scrollbar-thumb-muted-foreground/10 hover:scrollbar-thumb-muted-foreground/20 transition-all">
                          {kanbanFilteredDeals.filter(d => d.stage === stage).map((deal) => (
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
                <div className="px-6 py-2 border-t bg-background/50 text-[10px] text-muted-foreground flex items-center gap-1.5 shrink-0">
                  <span className="text-amber-500/80 font-bold text-[9px]">¹</span>
                  <span>¹ AI-estimated fields (health score, engagement, risk) — not from CRM</span>
                </div>
              </div>
            )}

            {view === "table" && (
              <div className="flex-1 overflow-auto p-6 bg-background">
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
                        <React.Fragment key={deal.id}>
                          <tr 
                            onClick={() => setExpandedDealId(expandedDealId === deal.id ? null : deal.id)}
                            className={cn(
                              "hover:bg-muted/30 transition-colors cursor-pointer group",
                              expandedDealId === deal.id && "bg-muted/50 shadow-inner"
                            )}
                          >
                            <td className="px-4 py-4">
                              <div className="flex items-center gap-3">
                                <div className={cn(
                                  "w-2 h-2 rounded-full shrink-0",
                                  deal.risk === "at-risk" ? "bg-rose-500" : 
                                  deal.risk === "accelerating" ? "bg-emerald-500" : 
                                  deal.risk === "highly-engaged" ? "bg-teams-accent" : "bg-amber-500"
                                )} />
                                <div className="flex items-center gap-2">
                                  <span className="font-bold text-sm text-foreground group-hover:text-teams-accent transition-colors">
                                    {deal.company}
                                  </span>
                                  {expandedDealId === deal.id ? <ChevronUp className="w-3 h-3 text-muted-foreground" /> : <ChevronDown className="w-3 h-3 text-muted-foreground opacity-0 group-hover:opacity-100 transition-opacity" />}
                                </div>
                              </div>
                            </td>
                            <td className="px-4 py-4">
                              <Badge variant="secondary" className="bg-muted/50 text-[10px] uppercase font-bold border-0">
                                {deal.stage}
                              </Badge>
                            </td>
                            <td className="px-4 py-4 font-medium text-sm">{deal.value}</td>
                            <td className="px-4 py-4 text-sm">
                              {deal.probability}%{deal._syntheticFields.has("probability") && <Sup1 />}
                            </td>
                            <td className="px-4 py-4">
                              <div className="flex items-center gap-2">
                                <div className="flex-1 max-w-[60px] h-1.5 bg-muted rounded-full overflow-hidden">
                                  <div 
                                    className={cn(
                                      "h-full transition-all",
                                      deal.healthScore >= 75 ? "bg-emerald-500" : deal.healthScore >= 50 ? "bg-amber-500" : "bg-rose-500"
                                    )} 
                                    style={{ width: `${deal.healthScore}%` }} 
                                  />
                                </div>
                                <span className="text-[10px] font-bold">
                                  {deal.healthScore}{deal._syntheticFields.has("healthScore") && <Sup1 />}
                                </span>
                              </div>
                            </td>
                            <td className="px-4 py-4 text-xs font-medium text-muted-foreground">{deal.expectedClose}</td>
                            <td className="px-4 py-4">
                              <button className="p-1 hover:bg-muted rounded-md text-muted-foreground opacity-0 group-hover:opacity-100 transition-all">
                                <MoreVertical className="w-4 h-4" />
                              </button>
                            </td>
                          </tr>
                          {expandedDealId === deal.id && (
                            <tr className="bg-[#0A0F1E] border-x-4 border-l-teams-accent border-r-teams-accent animate-in fade-in slide-in-from-top-4 duration-300">
                              <td colSpan={7} className="p-0">
                                <div className="p-8">
                                  <DealHealthScoreCard 
                                    dealId={deal.id} 
                                    dealName={deal.company}
                                    dealValue={deal.value}
                                    dealStage={deal.stage}
                                    dealCloseDate={deal.expectedClose}
                                    onClose={() => setExpandedDealId(null)} 
                                  />
                                </div>
                              </td>
                            </tr>
                          )}
                        </React.Fragment>
                      ))}
                    </tbody>
                  </table>
                </div>
                {/* Synthetic data footnote */}
                <div className="mt-4 px-2 text-[10px] text-muted-foreground flex items-center gap-1.5">
                  <span className="text-amber-500/80 font-bold text-[9px]">¹</span>
                  <span>Synthetic data — not sourced from CRM/API</span>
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
                                <div className="text-[10px] text-emerald-600 font-bold">
                                  {deal.probability}% Prob.{deal._syntheticFields.has("probability") && <Sup1 />}
                                </div>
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
                          const value = parseInt(deal.value.replace(/[^0-9]/g, '') || "0");
                          const weighted = (value * deal.probability) / 100;
                          return (
                            <div key={deal.id} className="p-4 grid grid-cols-4 items-center hover:bg-muted/20 transition-colors">
                              <div className="font-bold text-sm">{deal.company}</div>
                              <div className="text-sm font-medium">{deal.value}</div>
                              <div className="text-sm font-bold text-teams-accent">
                                ${weighted.toLocaleString()}{deal._syntheticFields.has("probability") && <Sup1 />}
                              </div>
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
                  {/* Synthetic data footnote */}
                  <div className="text-[10px] text-muted-foreground flex items-center gap-1.5 mt-4">
                    <span className="text-amber-500/80 font-bold text-[9px]">¹</span>
                    <span>Synthetic data — not sourced from CRM/API. Weighted values may use synthetic probability.</span>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Dynamic Intelligence Panel */}
        <aside className="w-64 border-l bg-background shrink-0 flex flex-col overflow-hidden shadow-2xl">
          <div className="p-6 border-b shrink-0 flex items-center justify-between">
            <h2 className="text-base font-bold flex items-center gap-2">
              <Zap className="w-4 h-4 text-teams-accent fill-teams-accent" />
              {role === "salesperson" ? "Deal Intelligence" : "Revenue Intelligence"}
            </h2>
            <div className="flex items-center justify-center w-6 h-6 rounded-lg bg-muted hover:bg-muted/80 cursor-pointer transition-colors">
              <MoreVertical className="w-3 h-3 text-muted-foreground" />
            </div>
          </div>

          <div className="flex-1 overflow-y-auto p-5 space-y-8 no-scrollbar">
            {role === "salesperson" ? (
              <>
                <IntelligenceSection 
                  title="Immediate Actions" 
                  onItemClick={(deal) => setDealFilter(deal)}
                  items={[
                    { text: "Horizon Financial: Follow up with CFO", icon: <CheckCircle2 className="w-3.5 h-3.5 text-teams-accent" />, deal: "Horizon Financial" },
                    { text: "Apex Bank: Proposal unopened for 5 days", icon: <AlertCircle className="w-3.5 h-3.5 text-amber-500" />, deal: "Apex Bank" },
                    { text: "Schedule procurement alignment meeting", icon: <Clock className="w-3.5 h-3.5 text-muted-foreground" /> }
                  ]}
                />
                <IntelligenceSection 
                  title="At-Risk Deals" 
                  onItemClick={(deal) => setDealFilter(deal)}
                  items={[
                    { text: "ABC Healthcare: Declining engagement", icon: <AlertCircle className="w-3.5 h-3.5 text-rose-500" />, deal: "ABC Healthcare" },
                    { text: "Apex Bank: Champion inactive for 12 days", icon: <Clock className="w-3.5 h-3.5 text-muted-foreground" />, deal: "Apex Bank" }
                  ]}
                />
              </>
            ) : (
              <>
                <IntelligenceSection 
                  title="Team Pipeline Risks" 
                  onItemClick={(deal) => setDealFilter(deal)}
                  items={[
                    { text: "Enterprise pipeline coverage below target", icon: <AlertCircle className="w-3.5 h-3.5 text-rose-500" /> },
                    { text: "West region conversion rates declining", icon: <TrendingUp className="w-3.5 h-3.5 text-rose-500 rotate-180" /> }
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
