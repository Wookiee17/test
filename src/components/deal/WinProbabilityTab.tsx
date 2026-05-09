import React, { useState, useEffect, useMemo } from "react";
import { 
  TrendingUp, 
  TrendingDown, 
  AlertTriangle, 
  CheckCircle2, 
  ChevronDown, 
  ChevronUp, 
  RotateCcw, 
  Info,
  Calendar,
  Users,
  Target,
  Zap,
  Activity,
  ArrowRight
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { useToast } from "@/components/ui/use-toast";
import { cn } from "@/lib/utils";

interface Signal {
  id: string;
  label: string;
  group: "Hygiene" | "Stakeholder" | "Competitive" | "Momentum";
  description: string;
  impact: number; // Max percentage impact
  detected: boolean;
  source?: string;
}

interface WinProbabilityTabProps {
  deal: any;
  diData?: any;
  activities?: any[];
  people?: any[];
  upcomingEvents?: any[];
}

const INITIAL_SIGNALS: Signal[] = [
  { id: "recent_interaction", label: "Recent Interaction", group: "Momentum", description: "Interaction within the last 3 days", impact: 12, detected: true, source: "Activity Timeline" },
  { id: "multi_stakeholder", label: "Multi-Stakeholder Engagement", group: "Stakeholder", description: "At least 3 unique stakeholders engaged", impact: 15, detected: false, source: "Meeting Attendees" },
  { id: "exec_attendance", label: "Executive Attendance", group: "Stakeholder", description: "VP or C-level attended at least one meeting", impact: 18, detected: true, source: "Role Detection" },
  { id: "competitor_mentions", label: "No Competitor Mentions", group: "Competitive", description: "No competitors mentioned in meeting summaries", impact: -10, detected: false, source: "AI Summary" },
  { id: "stage_velocity", label: "Deal Stage Velocity", group: "Momentum", description: "Moving through stages faster than org average", impact: 10, detected: true, source: "HubSpot History" },
  { id: "close_date_pushed", label: "Stable Close Date", group: "Hygiene", description: "Close date has not been pushed more than once", impact: -8, detected: true, source: "CRM Updates" },
  { id: "activity_volume", label: "High Activity Volume", group: "Momentum", description: "Total activities exceed org average for this stage", impact: 7, detected: true, source: "Activity Log" },
  { id: "amount_match", label: "Deal Size Match", group: "Hygiene", description: "Deal amount is within 20% of org average win size", impact: 5, detected: false, source: "Deal Data" },
  { id: "icp_match", label: "ICP Industry Match", group: "Competitive", description: "Prospect industry matches org Ideal Customer Profile", impact: 8, detected: true, source: "Company Intelligence" },
  { id: "next_step_exists", label: "Formal Next Step", group: "Momentum", description: "Future calendar event linked to this deal", impact: 12, detected: true, source: "Calendar Sync" },
];

export default function WinProbabilityTab({ deal, diData, activities, people, upcomingEvents }: WinProbabilityTabProps) {
  const [signals, setSignals] = useState<Signal[]>(INITIAL_SIGNALS);
  const [sandboxSignals, setSandboxSignals] = useState<Signal[]>(INITIAL_SIGNALS);
  const [isSandboxOpen, setIsSandboxOpen] = useState(false);
  const [isCompareMode, setIsCompareMode] = useState(false);
  const [expandedGroups, setExpandedGroups] = useState<string[]>(["Hygiene", "Stakeholder", "Competitive", "Momentum"]);
  const [completedActions, setCompletedActions] = useState<string[]>([]);
  const { toast } = useToast();

  // Persistence
  useEffect(() => {
    const saved = localStorage.getItem(`whatif_${deal?.id}`);
    if (saved) {
      setSandboxSignals(JSON.parse(saved));
    }
  }, [deal?.id]);

  useEffect(() => {
    localStorage.setItem(`whatif_${deal?.id}`, JSON.stringify(sandboxSignals));
  }, [sandboxSignals, deal?.id]);

  const handleActionToggle = (id: string) => {
    const isNowDone = !completedActions.includes(id);
    setCompletedActions(prev => isNowDone ? [...prev, id] : prev.filter(a => a !== id));
    
    if (isNowDone) {
      toast({
        title: "Action Completed!",
        description: "Would you like to recalculate your live win probability based on this change?",
        action: (
          <Button variant="outline" size="sm" onClick={() => {
            // In a real app, this would trigger a backend update.
            // Here we just update the 'live' signals to match the sandbox for the demo.
            setSignals([...sandboxSignals]);
            toast({ title: "Score Updated", description: "Your live win probability has been recalculated." });
          }}>
            Recalculate
          </Button>
        ),
      });
    }
  };

  // Calculate scores
  const calculateScore = (currentSignals: Signal[]) => {
    const baseScore = 50; // Start at 50%
    const totalImpact = currentSignals.reduce((acc, s) => {
      // For negative impact signals (like competitor mentions), 'detected' means the risk IS present, so subtract.
      // But let's simplify: if 'detected' is true, it's a POSITIVE signal unless impact is negative.
      if (s.impact > 0) {
        return acc + (s.detected ? s.impact : 0);
      } else {
        // For negative impact (e.g. competitor mentions: -10), detected=true means the COMPETITOR IS THERE, so subtract 10.
        return acc + (s.detected ? s.impact : 0);
      }
    }, 0);
    return Math.min(Math.max(baseScore + totalImpact, 0), 100);
  };

  const currentScore = useMemo(() => calculateScore(signals), [signals]);
  const sandboxScore = useMemo(() => calculateScore(sandboxSignals), [sandboxSignals]);

  const scoreColor = currentScore >= 70 ? "text-green-500" : currentScore >= 40 ? "text-amber-500" : "text-red-500";
  const scoreBg = currentScore >= 70 ? "bg-green-500" : currentScore >= 40 ? "bg-amber-500" : "bg-red-500";

  // Top Risks (Signals that are FALSE and have positive impact, or TRUE and have negative impact)
  const risks = useMemo(() => {
    return INITIAL_SIGNALS
      .filter(s => (s.impact > 0 && !s.detected) || (s.impact < 0 && s.detected))
      .sort((a, b) => Math.abs(b.impact) - Math.abs(a.impact))
      .slice(0, 3);
  }, []);

  // Recommended Actions
  const actions = [
    { id: "exec_call", text: `Ask your champion to arrange a 15-minute intro call with the VP of Sales at ${deal?.companies?.[0]?.companyName || "the account"} before your next meeting.`, risk: "exec_attendance" },
    { id: "stakeholder_sync", text: "Multi-stakeholder engagement is low. Identify and reach out to at least 2 more buying committee members.", risk: "multi_stakeholder" }
  ];

  const handleToggleSandbox = (id: string) => {
    setSandboxSignals(prev => prev.map(s => s.id === id ? { ...s, detected: !s.detected } : s));
  };

  const resetSandbox = () => {
    setSandboxSignals([...signals]);
  };

  const toggleGroup = (group: string) => {
    setExpandedGroups(prev => prev.includes(group) ? prev.filter(g => g !== group) : [...prev, group]);
  };

  const ScoreGauge = ({ score, size = "large" }: { score: number, size?: "large" | "small" }) => {
    const radius = size === "large" ? 80 : 40;
    const stroke = size === "large" ? 12 : 6;
    const normalizedRadius = radius - stroke * 2;
    const circumference = normalizedRadius * 2 * Math.PI;
    const strokeDashoffset = circumference - (score / 100) * circumference;

    return (
      <div className="relative flex items-center justify-center">
        <svg height={radius * 2} width={radius * 2} className="transform -rotate-90">
          <circle
            stroke="currentColor"
            fill="transparent"
            strokeWidth={stroke}
            strokeDasharray={circumference + " " + circumference}
            style={{ strokeDashoffset: 0 }}
            strokeOpacity={0.1}
            r={normalizedRadius}
            cx={radius}
            cy={radius}
          />
          <circle
            className={cn("transition-all duration-1000 ease-out", score >= 70 ? "text-green-500" : score >= 40 ? "text-amber-500" : "text-red-500")}
            stroke="currentColor"
            fill="transparent"
            strokeWidth={stroke}
            strokeDasharray={circumference + " " + circumference}
            style={{ strokeDashoffset }}
            strokeLinecap="round"
            r={normalizedRadius}
            cx={radius}
            cy={radius}
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className={cn("font-bold", size === "large" ? "text-4xl" : "text-xl", scoreColor)}>{score}%</span>
          {size === "large" && <span className="text-[10px] text-muted-foreground uppercase tracking-wider font-semibold">Win Prob</span>}
        </div>
      </div>
    );
  };

  return (
    <div className="flex flex-col gap-6 p-6 animate-in fade-in duration-500 h-full overflow-y-auto pb-20">
      
      {/* Header Section: Gauge & Summary */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-center">
        <div className="flex flex-col items-center justify-center p-6 bg-white/5 rounded-3xl border border-white/10 backdrop-blur-md shadow-xl">
          <ScoreGauge score={currentScore} />
          <div className="mt-4 text-center">
            <p className="text-sm text-muted-foreground">
              Deals at this stage in your org average <span className="font-bold text-foreground">58%</span> — you are at <span className={cn("font-bold", scoreColor)}>{currentScore}%</span>.
            </p>
          </div>
        </div>

        <div className="md:col-span-2 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {/* Top Risks */}
            <Card className="bg-white/5 border-white/10 backdrop-blur-sm overflow-hidden">
              <CardHeader className="p-4 pb-2">
                <CardTitle className="text-sm font-semibold flex items-center gap-2">
                  <AlertTriangle className="w-4 h-4 text-amber-500" />
                  Top Risks
                </CardTitle>
              </CardHeader>
              <CardContent className="p-4 pt-0 space-y-3">
                {risks.map(risk => (
                  <div key={risk.id} className="flex items-start justify-between gap-3 group">
                    <div className="flex items-start gap-2">
                      <div className={cn("w-1.5 h-1.5 rounded-full mt-1.5 shrink-0", Math.abs(risk.impact) > 10 ? "bg-red-500" : "bg-amber-500")} />
                      <span className="text-xs text-muted-foreground group-hover:text-foreground transition-colors">{risk.label}</span>
                    </div>
                    <span className="text-[10px] font-mono font-bold text-red-500/80">{risk.impact > 0 ? "-" : "+"}{Math.abs(risk.impact)}%</span>
                  </div>
                ))}
              </CardContent>
            </Card>

            {/* Recommended Actions */}
            <Card className="bg-white/5 border-white/10 backdrop-blur-sm">
              <CardHeader className="p-4 pb-2">
                <CardTitle className="text-sm font-semibold flex items-center gap-2 text-teams-accent">
                  <Zap className="w-4 h-4 fill-teams-accent" />
                  What to Do This Week
                </CardTitle>
              </CardHeader>
              <CardContent className="p-4 pt-0 space-y-3">
                {actions.map(action => (
                  <div key={action.id} className={cn("flex items-start gap-3 p-2 rounded-lg border border-transparent transition-all", completedActions.includes(action.id) ? "opacity-50 line-through scale-95" : "hover:bg-white/5 hover:border-white/10")}>
                    <button 
                      onClick={() => handleActionToggle(action.id)}
                      className={cn("mt-0.5 w-4 h-4 rounded border flex items-center justify-center transition-all", completedActions.includes(action.id) ? "bg-teams-accent border-teams-accent" : "border-white/20 hover:border-teams-accent")}
                    >
                      {completedActions.includes(action.id) && <CheckCircle2 className="w-3 h-3 text-white" />}
                    </button>
                    <p className="text-xs text-muted-foreground leading-relaxed">{action.text}</p>
                  </div>
                ))}
              </CardContent>
            </Card>
          </div>
        </div>
      </div>

      {/* What-If Scenario Sandbox */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <h3 className="text-lg font-bold">What-If Scenario Sandbox</h3>
            <Badge variant="outline" className="bg-teams-accent/10 text-teams-accent border-teams-accent/30 animate-pulse">PLANNING MODE</Badge>
          </div>
          <div className="flex items-center gap-2">
            <Button 
              variant="ghost" 
              size="sm" 
              className="text-xs flex items-center gap-2 hover:bg-white/5"
              onClick={resetSandbox}
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Reset to Live
            </Button>
            <Button 
              variant="outline" 
              size="sm" 
              className={cn("text-xs flex items-center gap-2", isCompareMode && "bg-teams-accent text-white border-teams-accent")}
              onClick={() => setIsCompareMode(!isCompareMode)}
            >
              <Activity className="w-3.5 h-3.5" />
              Compare Mode
            </Button>
          </div>
        </div>

        <div className={cn("grid gap-6 transition-all duration-500", isCompareMode ? "grid-cols-1 lg:grid-cols-2" : "grid-cols-1")}>
          {/* Main Controls */}
          <div className="space-y-4">
            {(["Hygiene", "Stakeholder", "Competitive", "Momentum"] as const).map(group => (
              <div key={group} className="rounded-xl border border-white/5 bg-white/5 overflow-hidden">
                <button 
                  onClick={() => toggleGroup(group)}
                  className="w-full flex items-center justify-between p-4 hover:bg-white/5 transition-colors"
                >
                  <div className="flex items-center gap-2">
                    {group === "Hygiene" && <RotateCcw className="w-4 h-4 text-blue-400" />}
                    {group === "Stakeholder" && <Users className="w-4 h-4 text-purple-400" />}
                    {group === "Competitive" && <Target className="w-4 h-4 text-red-400" />}
                    {group === "Momentum" && <Zap className="w-4 h-4 text-amber-400" />}
                    <span className="text-sm font-bold uppercase tracking-wider">{group}</span>
                  </div>
                  {expandedGroups.includes(group) ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                </button>
                
                {expandedGroups.includes(group) && (
                  <div className="p-4 pt-0 space-y-1 divide-y divide-white/5">
                    {sandboxSignals.filter(s => s.group === group).map(signal => (
                      <div key={signal.id} className="flex items-center justify-between py-3 group">
                        <div className="space-y-0.5">
                          <div className="flex items-center gap-2">
                            <span className="text-sm font-medium">{signal.label}</span>
                            <TooltipProvider>
                              <Tooltip>
                                <TooltipTrigger>
                                  <Info className="w-3.5 h-3.5 text-muted-foreground/50 cursor-help" />
                                </TooltipTrigger>
                                <TooltipContent className="bg-slate-900 border-slate-800 text-xs max-w-xs">
                                  <p>{signal.description}</p>
                                  {signal.source && <p className="mt-1 text-teams-accent font-bold">Source: {signal.source}</p>}
                                </TooltipContent>
                              </Tooltip>
                            </TooltipProvider>
                          </div>
                          <p className="text-[10px] text-muted-foreground">{signal.description}</p>
                        </div>
                        <div className="flex items-center gap-4">
                          <span className={cn("text-xs font-mono font-bold", signal.impact > 0 ? "text-green-500" : "text-red-500")}>
                            {signal.impact > 0 ? "+" : ""}{signal.impact}%
                          </span>
                          <Switch 
                            checked={signal.detected} 
                            onCheckedChange={() => handleToggleSandbox(signal.id)}
                            className="data-[state=checked]:bg-teams-accent"
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>

          {/* Comparison / Results Section */}
          <div className={cn("space-y-6", !isCompareMode && "hidden lg:block")}>
             <Card className="bg-slate-900/40 border-slate-800 backdrop-blur-xl h-full flex flex-col items-center justify-center p-8 sticky top-24">
                <div className="absolute top-4 left-4">
                  <h4 className="text-xs font-bold uppercase tracking-widest text-muted-foreground opacity-50">Scenario Outcome</h4>
                </div>
                
                <div className="flex flex-col items-center gap-8 w-full">
                  <div className="flex items-center gap-12">
                    <div className="flex flex-col items-center gap-2 opacity-60">
                      <span className="text-[10px] font-bold uppercase">Current</span>
                      <ScoreGauge score={currentScore} size="small" />
                    </div>
                    <div className="flex flex-col items-center gap-2">
                       <ArrowRight className="w-6 h-6 text-muted-foreground animate-pulse" />
                    </div>
                    <div className="flex flex-col items-center gap-2">
                      <span className="text-[10px] font-bold uppercase text-teams-accent">Projected</span>
                      <ScoreGauge score={sandboxScore} size="small" />
                    </div>
                  </div>

                  <div className="text-center space-y-2">
                    <div className="text-5xl font-black flex items-center justify-center gap-2">
                      <span className={cn(sandboxScore > currentScore ? "text-green-500" : sandboxScore < currentScore ? "text-red-500" : "text-foreground")}>
                        {sandboxScore > currentScore ? "+" : ""}{sandboxScore - currentScore}%
                      </span>
                    </div>
                    <p className="text-sm font-medium text-muted-foreground">
                      Change in Win Probability if conditions are met.
                    </p>
                  </div>

                  <div className="w-full space-y-4 pt-8 border-t border-white/10">
                    <div className="flex justify-between items-center text-xs">
                      <span className="text-muted-foreground">Scenario Label</span>
                      <input 
                        type="text" 
                        placeholder="e.g. Best case — executive secured" 
                        className="bg-transparent text-right outline-none text-teams-accent placeholder:text-muted-foreground/30 font-bold"
                      />
                    </div>
                    <Button className="w-full bg-teams-accent hover:bg-teams-accent/80 text-white font-bold h-12 shadow-[0_0_20px_rgba(79,70,229,0.3)]">
                      Apply as Goal
                    </Button>
                  </div>
                </div>
             </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
