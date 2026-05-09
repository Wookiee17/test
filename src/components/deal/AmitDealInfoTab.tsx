import React, { useState } from "react";
import { 
  Target, 
  TrendingUp, 
  TrendingDown, 
  Minus, 
  BrainCircuit, 
  AlertTriangle, 
  CheckCircle, 
  XCircle,
  MessageSquare,
  Activity,
  Zap,
  ArrowRight,
  Sparkles,
  ShieldAlert,
  Clock,
  UserCheck,
  FileText,
  Lightbulb,
  Info,
  Users
} from "lucide-react";
import { Card, CardHeader, CardTitle, CardContent, CardDescription, CardFooter } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Progress } from "@/components/ui/progress";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";

interface AmitDealInfoTabProps {
  deal: any;
  diData: any;
  isDiLoading: boolean;
  availablePeople?: any[];
}

// SAMPLE DATA - "The Art of the Possible"
const PREDICTIVE_OBJECTIONS = [
  { id: 1, type: "Pricing", likelihood: "High", description: "CFO likely to push back on Q3 budget allocation.", pivot: "Emphasize the 14% operational cost reduction seen in similar mid-market deployments within 60 days." },
  { id: 2, type: "Implementation Time", likelihood: "Medium", description: "VP Eng is concerned about API integration time.", pivot: "Bring up the pre-built connectors and offer a dedicated solutions architect for week 1." }
];

const DEFAULT_STAKEHOLDER_INTELLIGENCE = [
  { name: "Sarah Jenkins", role: "CFO", sentiment: "Neutral", trend: "down", keyCare: "ROI & Budget", avatar: "https://i.pravatar.cc/150?u=sarah" },
  { name: "Alex Chen", role: "VP Engineering", sentiment: "Positive", trend: "up", keyCare: "Technical Fit & Security", avatar: "https://i.pravatar.cc/150?u=alex" },
  { name: "David Miller", role: "Director of Ops", sentiment: "Negative", trend: "stable", keyCare: "Disruption to workflow", avatar: "https://i.pravatar.cc/150?u=david" }
];

const DEFAULT_MEETING_DEBRIEF = {
  summary: "The meeting went better than expected. Alex (VP Eng) was highly receptive to the new architecture overview, explicitly mentioning it resolves their current scaling bottlenecks. However, Sarah (CFO) raised significant concerns regarding the upfront implementation fee.",
  sentimentShifts: [
    { name: "Alex Chen", before: "Neutral", after: "Highly Positive", icon: <TrendingUp className="w-4 h-4 text-emerald-500" /> },
    { name: "Sarah Jenkins", before: "Neutral", after: "Hesitant", icon: <TrendingDown className="w-4 h-4 text-red-500" /> }
  ],
  nextBestActions: [
    { action: "Send Technical Whitepaper", target: "Alex Chen", reason: "Capitalize on his positive momentum regarding architecture." },
    { action: "Schedule ROI Deep Dive", target: "Sarah Jenkins", reason: "Directly address pricing concerns with hard numbers." }
  ]
};

const AmitDealInfoTab: React.FC<AmitDealInfoTabProps> = ({ deal, diData, isDiLoading, availablePeople = [] }) => {
  const [activeTab, setActiveTab] = useState("pre-meeting");

  const dealAmount = deal?.amount ? `$${Number(deal.amount).toLocaleString()}` : "—";
  const healthScore = diData?.summary?.healthScore || 65;
  const winProbability = Math.min(healthScore + 12, 98); // Mocked prediction

  const p1Name = availablePeople[0]?.name || availablePeople[0]?.email || "Sarah Jenkins";
  const p1Role = availablePeople[0]?.title || "CFO";
  const p1Avatar = availablePeople[0]?.avatar || availablePeople[0]?.profile_pic || "https://i.pravatar.cc/150?u=sarah";

  const p2Name = availablePeople[1]?.name || availablePeople[1]?.email || "Alex Chen";
  const p2Role = availablePeople[1]?.title || "VP Engineering";
  const p2Avatar = availablePeople[1]?.avatar || availablePeople[1]?.profile_pic || "https://i.pravatar.cc/150?u=alex";

  const p3Name = availablePeople[2]?.name || availablePeople[2]?.email || "David Miller";
  const p3Role = availablePeople[2]?.title || "Director of Ops";
  const p3Avatar = availablePeople[2]?.avatar || availablePeople[2]?.profile_pic || "https://i.pravatar.cc/150?u=david";

  const STAKEHOLDER_INTELLIGENCE = availablePeople.length > 0 ? [
    { name: p1Name, role: p1Role, sentiment: "Neutral", trend: "down", keyCare: "ROI & Budget", avatar: p1Avatar },
    ...(availablePeople.length > 1 ? [{ name: p2Name, role: p2Role, sentiment: "Positive", trend: "up", keyCare: "Technical Fit & Security", avatar: p2Avatar }] : []),
    ...(availablePeople.length > 2 ? [{ name: p3Name, role: p3Role, sentiment: "Negative", trend: "stable", keyCare: "Disruption to workflow", avatar: p3Avatar }] : [])
  ] : DEFAULT_STAKEHOLDER_INTELLIGENCE;

  const MEETING_DEBRIEF = {
    summary: `The meeting went better than expected. ${p2Name} (${p2Role}) was highly receptive to the new architecture overview, explicitly mentioning it resolves their current scaling bottlenecks. However, ${p1Name} (${p1Role}) raised significant concerns regarding the upfront implementation fee.`,
    sentimentShifts: [
      { name: p2Name, before: "Neutral", after: "Highly Positive", icon: <TrendingUp className="w-4 h-4 text-emerald-500" /> },
      { name: p1Name, before: "Neutral", after: "Hesitant", icon: <TrendingDown className="w-4 h-4 text-red-500" /> }
    ],
    nextBestActions: [
      { action: "Send Technical Whitepaper", target: p2Name, reason: "Capitalize on his positive momentum regarding architecture." },
      { action: "Schedule ROI Deep Dive", target: p1Name, reason: "Directly address pricing concerns with hard numbers." }
    ]
  };


  return (
    <div className="flex-1 overflow-auto p-4 md:p-6 space-y-6 h-full pb-20 animate-in fade-in duration-300">
      
      {/* ── Top Section: The AI Cockpit ── */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        
        {/* Deal Overview & Exec Summary */}
        <Card className="md:col-span-2 border-border/50 shadow-sm relative overflow-hidden">
          <div className="absolute top-0 right-0 p-4 opacity-10">
            <BrainCircuit className="w-32 h-32" />
          </div>
          <CardHeader className="pb-3 relative z-10">
            <div className="flex justify-between items-start">
              <div>
                <CardTitle className="text-xl font-bold flex items-center gap-2">
                  <Sparkles className="w-5 h-5 text-indigo-500" />
                  AI Executive Briefing
                </CardTitle>
                <CardDescription className="text-sm mt-1">
                  Generated from emails, calls, and historical deal patterns
                </CardDescription>
              </div>
              <Badge variant="outline" className="bg-indigo-50 text-indigo-700 border-indigo-200 dark:bg-indigo-900/30 dark:text-indigo-300 dark:border-indigo-800">
                Auto-Generated
              </Badge>
            </div>
          </CardHeader>
          <CardContent className="relative z-10">
            <div className="text-sm text-foreground/80 leading-relaxed space-y-3">
              <p>
                <strong>Situation:</strong> {deal?.name || "This deal"} has been progressing well through the discovery phase. Engagement is high from technical buyers, but economic buyers remain quiet.
              </p>
              <p>
                <strong>AI Insight:</strong> Deals with this specific product mix (Platform + API) that stall at this stage usually do so due to hidden budget constraints. The AI model detects a 78% similarity to the 'Acme Corp' lost deal from Q2.
              </p>
              <p>
                <strong>Recommendation:</strong> Proactively address the cost of inaction in the next touchpoint. Do not wait for them to bring up pricing.
              </p>
            </div>
            
            <div className="mt-6 flex flex-wrap gap-4">
              <div className="bg-muted/50 rounded-lg p-3 flex-1 min-w-[140px]">
                <p className="text-[11px] text-muted-foreground uppercase tracking-wider mb-1">Target Amount</p>
                <p className="text-xl font-bold">{dealAmount}</p>
              </div>
              <div className="bg-muted/50 rounded-lg p-3 flex-1 min-w-[140px]">
                <p className="text-[11px] text-muted-foreground uppercase tracking-wider mb-1">Time in Stage</p>
                <p className="text-xl font-bold">14 Days <span className="text-xs text-amber-500 font-normal ml-1">(+3 vs avg)</span></p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Prediction Engine */}
        <Card className="border-border/50 shadow-sm bg-gradient-to-br from-card to-indigo-50/30 dark:to-indigo-950/20">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-semibold flex items-center gap-2">
              <Target className="w-4 h-4 text-emerald-500" />
              Closing Prediction
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-6 pt-2">
            
            <div className="flex flex-col items-center justify-center pt-2">
              <div className="relative">
                <svg className="w-32 h-32 transform -rotate-90">
                  <circle cx="64" cy="64" r="56" fill="transparent" stroke="currentColor" strokeWidth="8" className="text-muted" />
                  <circle cx="64" cy="64" r="56" fill="transparent" stroke="currentColor" strokeWidth="8" strokeDasharray={56 * 2 * Math.PI} strokeDashoffset={56 * 2 * Math.PI * (1 - winProbability / 100)} className="text-emerald-500 transition-all duration-1000 ease-in-out" />
                </svg>
                <div className="absolute inset-0 flex flex-col items-center justify-center">
                  <span className="text-3xl font-bold">{winProbability}%</span>
                </div>
              </div>
              <p className="text-xs text-muted-foreground mt-3 font-medium uppercase tracking-wider">Win Probability</p>
            </div>

            <div className="space-y-3 bg-background rounded-lg p-3 border shadow-sm">
              <p className="text-xs font-semibold flex items-center gap-1.5 text-indigo-600 dark:text-indigo-400">
                <Lightbulb className="w-3.5 h-3.5" /> What-If Scenario
              </p>
              <p className="text-[11px] text-muted-foreground leading-snug">
                Securing a meeting with the CFO this week will increase your win probability by <span className="font-bold text-emerald-500">+14%</span> based on historical win rates for this cohort.
              </p>
            </div>

          </CardContent>
        </Card>
      </div>

      <Separator className="my-2" />

      {/* ── Inner Tabs: Pre & Post Meeting ── */}
      <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
        <TabsList className="grid w-full max-w-[400px] grid-cols-2">
          <TabsTrigger value="pre-meeting" className="data-[state=active]:bg-teams-accent data-[state=active]:text-white">Pre-Meeting Prep</TabsTrigger>
          <TabsTrigger value="post-meeting" className="data-[state=active]:bg-teams-accent data-[state=active]:text-white">Post-Meeting Debrief</TabsTrigger>
        </TabsList>
        
        {/* PRE-MEETING PREP TAB */}
        <TabsContent value="pre-meeting" className="mt-6 space-y-6 animate-in fade-in slide-in-from-bottom-2 duration-500">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            
            {/* Stakeholder Intelligence */}
            <Card className="border-border/50 shadow-sm">
              <CardHeader className="pb-3">
                <CardTitle className="text-sm flex items-center gap-2">
                  <Users className="w-4 h-4 text-blue-500" /> Stakeholder Intelligence
                </CardTitle>
                <CardDescription className="text-xs">Predicted alignment and key care-abouts</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                {STAKEHOLDER_INTELLIGENCE.map((person, idx) => (
                  <div key={idx} className="flex items-start gap-4 p-3 rounded-lg border bg-card hover:bg-muted/50 transition-colors">
                    <Avatar className="h-10 w-10 border shadow-sm mt-0.5">
                      <AvatarImage src={person.avatar} />
                      <AvatarFallback>{person.name.charAt(0)}</AvatarFallback>
                    </Avatar>
                    <div className="flex-1 min-w-0">
                      <div className="flex justify-between items-start mb-1">
                        <div>
                          <p className="text-sm font-semibold truncate">{person.name}</p>
                          <p className="text-[11px] text-muted-foreground">{person.role}</p>
                        </div>
                        <Badge variant="outline" className={`text-[10px] uppercase px-1.5 py-0 h-5 ${
                          person.sentiment === 'Positive' ? 'bg-emerald-50 text-emerald-700 border-emerald-200' :
                          person.sentiment === 'Negative' ? 'bg-red-50 text-red-700 border-red-200' :
                          'bg-amber-50 text-amber-700 border-amber-200'
                        }`}>
                          {person.sentiment}
                        </Badge>
                      </div>
                      <div className="mt-2 text-xs bg-muted/50 p-2 rounded">
                        <span className="font-medium text-foreground/70">Cares about:</span> {person.keyCare}
                      </div>
                    </div>
                  </div>
                ))}
              </CardContent>
            </Card>

            {/* Predictive Objections */}
            <Card className="border-border/50 shadow-sm border-amber-200 dark:border-amber-900/50 relative overflow-hidden">
              <div className="absolute top-0 right-0 w-1 h-full bg-amber-400"></div>
              <CardHeader className="pb-3">
                <CardTitle className="text-sm flex items-center gap-2 text-amber-600 dark:text-amber-400">
                  <ShieldAlert className="w-4 h-4" /> Predictive Objections
                </CardTitle>
                <CardDescription className="text-xs">What they are likely to push back on today</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                {PREDICTIVE_OBJECTIONS.map((obj) => (
                  <div key={obj.id} className="space-y-2">
                    <div className="flex items-center gap-2">
                      <Badge variant="secondary" className="bg-amber-100 text-amber-800 hover:bg-amber-100 dark:bg-amber-900/50 dark:text-amber-300">
                        {obj.type}
                      </Badge>
                      <span className="text-[10px] text-muted-foreground uppercase tracking-wider">Likelihood: {obj.likelihood}</span>
                    </div>
                    <p className="text-sm">{obj.description}</p>
                    <div className="bg-indigo-50/50 dark:bg-indigo-950/20 p-3 rounded-lg border border-indigo-100 dark:border-indigo-900/50 flex gap-2 items-start mt-2">
                      <Lightbulb className="w-4 h-4 text-indigo-500 mt-0.5 flex-shrink-0" />
                      <div className="text-xs text-indigo-900 dark:text-indigo-200">
                        <span className="font-semibold block mb-0.5">AI Pivot Strategy:</span>
                        {obj.pivot}
                      </div>
                    </div>
                    {obj.id !== PREDICTIVE_OBJECTIONS[PREDICTIVE_OBJECTIONS.length - 1].id && <Separator className="my-3" />}
                  </div>
                ))}
              </CardContent>
            </Card>

          </div>
        </TabsContent>

        {/* POST-MEETING STRATEGY TAB */}
        <TabsContent value="post-meeting" className="mt-6 space-y-6 animate-in fade-in slide-in-from-bottom-2 duration-500">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            
            {/* AI Meeting Summary */}
            <Card className="lg:col-span-2 border-border/50 shadow-sm">
              <CardHeader className="pb-3">
                <CardTitle className="text-sm flex items-center gap-2">
                  <FileText className="w-4 h-4 text-blue-500" /> AI Debrief Summary
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="bg-muted/30 p-4 rounded-xl border relative">
                  <MessageSquare className="absolute top-4 right-4 w-12 h-12 text-muted/40" />
                  <p className="text-sm leading-relaxed relative z-10 text-foreground/90">
                    {MEETING_DEBRIEF.summary}
                  </p>
                </div>
                
                <h4 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mt-6 mb-3">Sentiment Shifts Detected</h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {MEETING_DEBRIEF.sentimentShifts.map((shift, idx) => (
                    <div key={idx} className="flex items-center justify-between p-3 border rounded-lg bg-card">
                      <span className="text-sm font-medium">{shift.name}</span>
                      <div className="flex items-center gap-2 text-xs">
                        <span className="text-muted-foreground">{shift.before}</span>
                        <ArrowRight className="w-3 h-3 text-muted-foreground" />
                        <span className="font-semibold flex items-center gap-1">
                          {shift.after} {shift.icon}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Next Best Action */}
            <Card className="border-border/50 shadow-sm bg-gradient-to-b from-card to-indigo-50/10 dark:to-indigo-950/10">
              <CardHeader className="pb-3">
                <CardTitle className="text-sm flex items-center gap-2 text-indigo-600 dark:text-indigo-400">
                  <Zap className="w-4 h-4" /> Next Best Actions
                </CardTitle>
                <CardDescription className="text-xs">AI prescribed follow-ups</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                {MEETING_DEBRIEF.nextBestActions.map((nba, idx) => (
                  <div key={idx} className="relative pl-5 before:absolute before:left-1 before:top-1.5 before:w-2 before:h-2 before:bg-indigo-500 before:rounded-full before:ring-4 before:ring-indigo-100 dark:before:ring-indigo-900/50">
                    <p className="text-sm font-semibold">{nba.action}</p>
                    <p className="text-[11px] text-muted-foreground mt-0.5">Target: {nba.target}</p>
                    <div className="mt-2 text-[11px] bg-muted/50 p-2 rounded text-foreground/80 border-l-2 border-indigo-300">
                      {nba.reason}
                    </div>
                  </div>
                ))}
                
                <button className="w-full mt-4 py-2 text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-700 rounded-md transition-colors shadow-sm">
                  Generate Draft Follow-ups
                </button>
              </CardContent>
            </Card>

          </div>
        </TabsContent>
      </Tabs>

      {/* Global Footnote for Art of the Possible */}
      <div className="text-center pt-8 pb-4">
        <p className="text-[10px] text-muted-foreground/60 italic flex items-center justify-center gap-1.5 max-w-2xl mx-auto">
          <Info className="w-3 h-3 flex-shrink-0" />
          Note: This "Amit's Deal Info" view is currently demonstrating "The Art of the Possible" with AI. 
          The Predictive Objections, Stakeholder Sentiment, and Next Best Action sections utilize sample data as the underlying AI endpoints are not yet fully implemented in this environment.
        </p>
      </div>

    </div>
  );
};

export default AmitDealInfoTab;
