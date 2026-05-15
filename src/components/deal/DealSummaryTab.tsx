import React, { useMemo } from "react";
import { 
  BarChart2, 
  CheckCircle2, 
  Circle, 
  Clock, 
  AlertCircle, 
  TrendingUp, 
  Users, 
  Target, 
  Zap, 
  FileText, 
  Shield, 
  DollarSign, 
  Calendar,
  MessageSquare,
  ArrowUpRight,
  MoreHorizontal,
  ChevronRight,
  Plus,
  Share2,
  Lock,
  Search,
  ExternalLink,
  PlayCircle,
  FileBadge
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Separator } from "@/components/ui/separator";
import { 
  LineChart, 
  Line, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip as RechartsTooltip, 
  ResponsiveContainer,
  AreaChart,
  Area
} from "recharts";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";

import { JOURNEY_STAGES } from "./journey/seedData";

interface DealSummaryTabProps {
  deal?: any;
  availablePeople?: any[];
}

const DealSummaryTab: React.FC<DealSummaryTabProps> = ({ deal, availablePeople = [] }) => {
  // Sync with Journey Data
  const currentStage = JOURNEY_STAGES.find(s => s.status === 'current') || JOURNEY_STAGES[0];
  const completedStages = JOURNEY_STAGES.filter(s => s.status === 'completed');
  
  // Synthetic Data for Stage Durations
  const stageDurations = [
    { name: "Discovery", days: 12, avg: 10, status: "yellow" },
    { name: "Qualification", days: 15, avg: 20, status: "green" },
    { name: "Solutioning", days: 8, avg: 15, status: "green" },
    { name: "Negotiation", days: 0, avg: 10, status: "gray" },
    { name: "Closing", days: 0, avg: 5, status: "gray" },
  ];

  // Synthetic Data for Demonstration
  const scoreTrendData = [
    { name: "Week 1", score: 45 },
    { name: "Week 2", score: 52 },
    { name: "Week 3", score: 48 },
    { name: "Week 4", score: 61 },
    { name: "Week 5", score: 65 },
    { name: "Week 6", score: 72 },
  ];

  const meddpicc = [
    { letter: "M", title: "Metrics", status: "Complete", color: "bg-emerald-500", detail: "Annual savings of $450k confirmed by CFO." },
    { letter: "E", title: "Economic Buyer", status: "Identified", color: "bg-blue-500", detail: "Marcus Reid (VP RevOps) confirmed as decision maker." },
    { letter: "D", title: "Decision Criteria", status: "Complete", color: "bg-emerald-500", detail: "Security, Scale, and Integration with Salesforce are key." },
    { letter: "D", title: "Decision Process", status: "In Progress", color: "bg-amber-500", detail: "Awaiting legal review cycle 2." },
    { letter: "P", title: "Paper Process", status: "In Progress", color: "bg-amber-500", detail: "Procurement portal access granted." },
    { letter: "I", title: "Identify Pain", status: "Complete", color: "bg-emerald-500", detail: "Current system lacks real-time forecasting accuracy." },
    { letter: "C", title: "Champion", status: "Strong", color: "bg-emerald-500", detail: "Priya Sharma providing internal access." },
    { letter: "C", title: "Competition", status: "Identified", color: "bg-blue-500", detail: "Incumbent renewing in 60 days." },
  ];

  const evidence = [
    { title: "Q2 Strategy Call", type: "Recording", date: "May 9", sentiment: "Positive", link: "#" },
    { title: "Technical FAQ Response", type: "Email", date: "May 11", sentiment: "Neutral", link: "#" },
    { title: "ROI Calculation Doc", type: "Document", date: "May 12", sentiment: "Positive", link: "#" },
  ];

  const risks = [
    { title: "Legal Redlines Delay", severity: "High", impact: "Close Date", resolved: false },
    { title: "Competitor Incumbent Pressure", severity: "Medium", impact: "Pricing", resolved: false },
  ];

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'green': return 'bg-emerald-500';
      case 'yellow': return 'bg-amber-500';
      case 'red': return 'bg-rose-500';
      default: return 'bg-slate-300';
    }
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case 'green': return 'On Track';
      case 'yellow': return 'Above Avg';
      case 'red': return 'Stalled';
      default: return 'Pending';
    }
  };

  return (
    <div className="flex flex-col h-full bg-[#f8f9fc] dark:bg-slate-950 overflow-hidden">
      {/* AI Header Banner */}
      <div className="bg-gradient-to-r from-indigo-500/10 via-violet-500/10 to-indigo-500/10 dark:from-indigo-500/20 dark:via-violet-500/20 dark:to-indigo-500/20 border-b border-indigo-100 dark:border-indigo-800/50 p-2.5 flex justify-center items-center gap-2 flex-shrink-0 backdrop-blur-sm">
        <Zap className="w-3.5 h-3.5 text-indigo-500 animate-pulse fill-indigo-500" />
        <span className="text-[11px] font-semibold text-indigo-700 dark:text-indigo-300 tracking-tight">
          AI INSIGHT: This deal has a 72% win probability. Key accelerator: Strong Champion buy-in. <span className="text-amber-600 dark:text-amber-400">Risk: Legal redlines are behind schedule.</span>
        </span>
      </div>

      <ScrollArea className="flex-1">
        <div className="p-4 md:p-8 max-w-[1600px] mx-auto space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
          
          {/* Top Row: Summary Stats & Score Trend */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            
            {/* Deal KPI Header */}
            <Card className="lg:col-span-8 overflow-hidden border-none shadow-[0_8px_30px_rgb(0,0,0,0.04)] bg-white dark:bg-slate-900 rounded-2xl">
              <CardHeader className="pb-4 pt-6 px-8">
                <div className="flex justify-between items-start">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2 mb-2">
                      <Badge variant="secondary" className="bg-emerald-500/10 text-emerald-600 hover:bg-emerald-500/15 border-none text-[10px] uppercase font-black tracking-widest px-2 py-0.5">In Pipeline</Badge>
                      <span className="text-[10px] text-muted-foreground font-bold flex items-center gap-1 uppercase tracking-wider">
                        <Calendar className="w-3 h-3" /> Created {deal?.createdate ? new Date(deal.createdate).toLocaleDateString() : '30 days ago'}
                      </span>
                    </div>
                    <CardTitle className="text-3xl font-black tracking-tight text-slate-900 dark:text-white">
                      {deal?.name || "Acme Corp Enterprise Deal"}
                    </CardTitle>
                    <CardDescription className="flex flex-wrap items-center gap-x-4 gap-y-2 mt-2">
                      <span className="flex items-center gap-1.5 font-bold text-slate-900 dark:text-slate-100 bg-slate-100 dark:bg-slate-800 px-2 py-1 rounded-lg">
                        <DollarSign className="w-4 h-4 text-emerald-500" /> {deal?.amount ? new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(deal.amount) : "$250,000"}
                      </span>
                      <span className="text-slate-500 dark:text-slate-400 font-medium flex items-center gap-1.5">
                        <Clock className="w-4 h-4" /> Close Date: <span className="text-slate-900 dark:text-slate-100 font-bold">{deal?.closeddate ? new Date(deal.closeddate).toLocaleDateString() : "Jun 30, 2026"}</span>
                      </span>
                      <span className="text-slate-500 dark:text-slate-400 font-medium flex items-center gap-1.5">
                        <Users className="w-4 h-4" /> Owner: <span className="text-slate-900 dark:text-slate-100 font-bold">Alex Rivera</span>
                      </span>
                    </CardDescription>
                  </div>
                  <div className="flex gap-2">
                    <Button variant="outline" size="sm" className="h-9 px-4 text-xs font-bold gap-2 rounded-xl border-slate-200 hover:bg-slate-50 dark:border-slate-800 dark:hover:bg-slate-800/50 transition-all">
                      <Share2 className="w-4 h-4" /> Share
                    </Button>
                    <Button size="sm" className="h-9 px-5 text-xs bg-[#444791] hover:bg-[#3b3e7a] text-white gap-2 rounded-xl shadow-lg shadow-indigo-500/20 transition-all hover:scale-105 active:scale-95">
                      <MessageSquare className="w-4 h-4" /> Ask AI
                    </Button>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="px-8 pb-8">
                <div className="grid grid-cols-2 md:grid-cols-4 gap-8 pt-4">
                  <div className="space-y-1.5 p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/40 border border-slate-100 dark:border-slate-800/50">
                    <p className="text-[10px] uppercase text-slate-500 dark:text-slate-400 font-black tracking-widest">Weighted Amount</p>
                    <p className="text-xl font-black text-[#444791] dark:text-indigo-400">$180,000</p>
                  </div>
                  <div className="space-y-1.5 p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/40 border border-slate-100 dark:border-slate-800/50">
                    <p className="text-[10px] uppercase text-slate-500 dark:text-slate-400 font-black tracking-widest">Forecast Category</p>
                    <p className="text-xl font-black text-slate-900 dark:text-white">Commit</p>
                  </div>
                  <div className="space-y-1.5 p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/40 border border-slate-100 dark:border-slate-800/50">
                    <p className="text-[10px] uppercase text-slate-500 dark:text-slate-400 font-black tracking-widest">Probability</p>
                    <p className="text-xl font-black text-slate-900 dark:text-white">72%</p>
                  </div>
                  <div className="space-y-1.5 p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/40 border border-slate-100 dark:border-slate-800/50">
                    <p className="text-[10px] uppercase text-slate-500 dark:text-slate-400 font-black tracking-widest">Days in Stage</p>
                    <div className="flex items-baseline gap-2">
                      <p className="text-xl font-black text-amber-600">8</p>
                      <span className="text-[10px] text-slate-400 font-bold uppercase tracking-tighter">vs 15 avg</span>
                    </div>
                  </div>
                </div>
              </CardContent>
              <div className="bg-slate-50/50 dark:bg-slate-900/80 px-8 py-4 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between">
                <div className="flex items-center gap-6">
                  <div className="flex items-center gap-2 group cursor-help">
                    <div className="w-2.5 h-2.5 rounded-full bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.5)]"></div>
                    <span className="text-[11px] font-black text-slate-600 dark:text-slate-400 uppercase tracking-wider">Tech Validation OK</span>
                  </div>
                  <div className="flex items-center gap-2 group cursor-help">
                    <div className="w-2.5 h-2.5 rounded-full bg-amber-500 shadow-[0_0_8px_rgba(245,158,11,0.5)]"></div>
                    <span className="text-[11px] font-black text-slate-600 dark:text-slate-400 uppercase tracking-wider">Legal Pending</span>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Stakeholders</span>
                  <div className="flex -space-x-3">
                    {availablePeople.slice(0, 4).map((p, i) => (
                      <Avatar key={i} className="h-8 w-8 border-2 border-white dark:border-slate-900 shadow-md transition-transform hover:scale-110 hover:z-30 cursor-pointer">
                        <AvatarImage src={p.avatar || p.profile_pic} />
                        <AvatarFallback className="text-[10px] font-black bg-slate-200 dark:bg-slate-700">{p.name?.charAt(0)}</AvatarFallback>
                      </Avatar>
                    ))}
                    {availablePeople.length > 4 && (
                      <div className="h-8 w-8 rounded-full bg-slate-100 dark:bg-slate-800 border-2 border-white dark:border-slate-900 flex items-center justify-center text-[10px] font-black text-slate-500 shadow-md">
                        +{availablePeople.length - 4}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </Card>

            {/* Win Score Chart */}
            <Card className="lg:col-span-4 border-none shadow-[0_8px_30px_rgb(0,0,0,0.04)] bg-white dark:bg-slate-900 rounded-2xl overflow-hidden group">
              <CardHeader className="pb-0 pt-6 px-6">
                <div className="flex justify-between items-center">
                  <CardTitle className="text-xs font-black uppercase tracking-[0.2em] text-slate-500 flex items-center gap-2">
                    <TrendingUp className="w-4 h-4 text-indigo-500" /> Win Probability
                  </CardTitle>
                  <div className="flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-600">
                    <ArrowUpRight className="w-3.5 h-3.5 font-black" /> 
                    <span className="text-[10px] font-black">+7%</span>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="p-0">
                <div className="h-[180px] w-full pt-6">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={scoreTrendData}>
                      <defs>
                        <linearGradient id="colorScore" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#444791" stopOpacity={0.2}/>
                          <stop offset="95%" stopColor="#444791" stopOpacity={0}/>
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                      <XAxis dataKey="name" hide />
                      <YAxis hide domain={[0, 100]} />
                      <RechartsTooltip 
                        contentStyle={{ 
                          fontSize: '11px', 
                          fontWeight: '800',
                          borderRadius: '12px', 
                          border: 'none', 
                          boxShadow: '0 10px 25px rgba(0,0,0,0.1)',
                          padding: '8px 12px'
                        }}
                        itemStyle={{ color: '#444791' }}
                      />
                      <Area type="monotone" dataKey="score" stroke="#444791" strokeWidth={3} fillOpacity={1} fill="url(#colorScore)" />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
                <div className="px-6 pb-6 flex justify-between items-end mt-2">
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <span className="text-4xl font-black text-slate-900 dark:text-white tracking-tighter">72%</span>
                      <Badge variant="outline" className="text-[9px] font-black h-5 bg-indigo-500/5 text-indigo-600 border-indigo-500/20 px-2 tracking-widest">STABLE</Badge>
                    </div>
                    <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Historical Trend: Positive</p>
                  </div>
                  <p className="text-[10px] text-slate-500 font-medium leading-relaxed max-w-[140px] text-right italic">
                    "Score increased after exec alignment call on May 9."
                  </p>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* New Row: Stage Durations vs Average */}
          <Card className="border-none shadow-[0_8px_30px_rgb(0,0,0,0.04)] bg-white dark:bg-slate-900 rounded-2xl overflow-hidden">
            <CardHeader className="pb-4 pt-6 px-8 border-b border-slate-50 dark:border-slate-800">
               <CardTitle className="text-xs font-black uppercase tracking-[0.2em] text-slate-500 flex items-center gap-2">
                 <Clock className="w-4 h-4 text-indigo-500" /> Stage Velocity: Days in Stage vs. Average
               </CardTitle>
            </CardHeader>
            <CardContent className="px-8 py-6">
              <div className="grid grid-cols-1 md:grid-cols-5 gap-6">
                {stageDurations.map((stage, i) => (
                  <div key={i} className="space-y-3 relative group">
                    <div className="flex justify-between items-end">
                      <span className="text-[11px] font-black text-slate-900 dark:text-slate-100 uppercase tracking-tight">{stage.name}</span>
                      <Badge variant="outline" className={`text-[8px] font-black px-1.5 h-3.5 border-none uppercase ${
                        stage.status === 'green' ? 'bg-emerald-500/10 text-emerald-600' : 
                        stage.status === 'yellow' ? 'bg-amber-500/10 text-amber-600' :
                        stage.status === 'red' ? 'bg-rose-500/10 text-rose-600' : 'bg-slate-100 text-slate-400'
                      }`}>
                        {getStatusText(stage.status)}
                      </Badge>
                    </div>
                    <div className="h-2 w-full bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden flex">
                       <div className={`h-full ${getStatusColor(stage.status)} rounded-full shadow-[0_0_10px_rgba(0,0,0,0.1)]`} style={{ width: `${Math.min((stage.days / (stage.avg || 1)) * 50, 100)}%` }}></div>
                    </div>
                    <div className="flex justify-between items-center">
                       <p className="text-[14px] font-black text-slate-900 dark:text-white">{stage.days}d <span className="text-[10px] text-slate-400 font-bold">ACTUAL</span></p>
                       <p className="text-[10px] font-bold text-slate-400 uppercase tracking-tighter">AVG: {stage.avg}d</p>
                    </div>
                    {i < stageDurations.length - 1 && (
                      <div className="hidden md:block absolute top-1/2 -right-3 -translate-y-1/2">
                        <ChevronRight className="w-4 h-4 text-slate-200" />
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Main Grid Layout */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            
            {/* Left Column (4 cols): Methodology & Milestones */}
            <div className="lg:col-span-4 space-y-8">
              
              {/* MEDDPICC Panel */}
              <Card className="border-none shadow-[0_8px_30px_rgb(0,0,0,0.04)] rounded-2xl overflow-hidden bg-white dark:bg-slate-900">
                <CardHeader className="pb-4 pt-5 px-6 border-b border-slate-50 dark:border-slate-800">
                  <div className="flex justify-between items-center">
                    <CardTitle className="text-xs font-black uppercase tracking-[0.2em] text-slate-500 flex items-center gap-2">
                      <Target className="w-4 h-4 text-indigo-500" /> MEDDPICC Tracker
                    </CardTitle>
                    <div className="flex items-center gap-1">
                      <span className="text-[10px] font-black text-emerald-600 bg-emerald-50 dark:bg-emerald-500/10 px-2 py-0.5 rounded-full">5/8 COMPLETE</span>
                    </div>
                  </div>
                </CardHeader>
                <CardContent className="p-0">
                  <div className="divide-y divide-slate-50 dark:divide-slate-800">
                    {meddpicc.map((item, idx) => (
                      <div key={idx} className="p-4 hover:bg-slate-50/80 dark:hover:bg-slate-800/40 transition-all cursor-pointer group">
                        <div className="flex gap-4">
                          <div className={`w-10 h-10 rounded-xl ${item.color} text-white flex items-center justify-center font-black text-base shrink-0 shadow-lg shadow-${item.color.split('-')[1]}-500/20 group-hover:scale-110 transition-transform`}>
                            {item.letter}
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className="flex justify-between items-center mb-1">
                              <span className="text-xs font-black text-slate-900 dark:text-slate-100 uppercase tracking-tight">{item.title}</span>
                              <Badge variant="outline" className={`text-[9px] font-black px-2 py-0 h-4 border-none ${
                                item.status === 'Complete' || item.status === 'Strong' 
                                  ? 'bg-emerald-500/10 text-emerald-600' 
                                  : 'bg-amber-500/10 text-amber-600'
                              }`}>
                                {item.status.toUpperCase()}
                              </Badge>
                            </div>
                            <p className="text-[11px] text-slate-500 dark:text-slate-400 font-medium leading-normal line-clamp-1 group-hover:line-clamp-none transition-all">
                              {item.detail}
                            </p>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>

              {/* Stage Progress Checklist - Synced with Journey */}
              <Card className="border-none shadow-[0_8px_30px_rgb(0,0,0,0.04)] rounded-2xl bg-white dark:bg-slate-900 overflow-hidden">
                <CardHeader className="pb-4 pt-6 px-6">
                  <CardTitle className="text-xs font-black uppercase tracking-[0.2em] text-slate-500 flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-500" /> Current Stage: {currentStage.name}
                  </CardTitle>
                  <div className="flex items-center gap-3 mt-4">
                    <div className="h-2 flex-1 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                      <div className="h-full bg-emerald-500 rounded-full shadow-[0_0_8px_rgba(16,185,129,0.4)]" style={{ width: `${(currentStage.activities.filter(a => a.status === 'Completed').length / currentStage.activities.length) * 100}%` }}></div>
                    </div>
                    <span className="text-[11px] font-black text-slate-700 dark:text-slate-300">
                      {Math.round((currentStage.activities.filter(a => a.status === 'Completed').length / currentStage.activities.length) * 100)}%
                    </span>
                  </div>
                </CardHeader>
                <CardContent className="px-6 pb-6 space-y-4">
                  {currentStage.activities.map((activity, i) => (
                    <div key={i} className={`flex items-center gap-4 p-3 rounded-xl transition-all ${activity.status === 'Completed' ? 'bg-emerald-500/5' : 'bg-slate-50 dark:bg-slate-800/40 border border-slate-100 dark:border-slate-800/50'}`}>
                      <div className={`w-6 h-6 rounded-full flex items-center justify-center shrink-0 ${activity.status === 'Completed' ? 'bg-emerald-100 dark:bg-emerald-500/20 text-emerald-600' : 'bg-white dark:bg-slate-800 border-2 border-slate-200 dark:border-slate-700 text-slate-300'}`}>
                        {activity.status === 'Completed' ? <CheckCircle2 className="w-4 h-4" /> : <Circle className="w-4 h-4" />}
                      </div>
                      <span className={`text-xs font-bold ${activity.status === 'Completed' ? 'text-slate-700 dark:text-slate-300' : 'text-slate-400'}`}>{activity.description}</span>
                    </div>
                  ))}
                  <Button variant="outline" className="w-full text-[10px] font-black h-9 border-dashed border-2 rounded-xl text-slate-500 hover:text-indigo-600 hover:border-indigo-200 transition-all">
                    <Plus className="w-3.5 h-3.5 mr-2" /> ADD CUSTOM TASK
                  </Button>
                </CardContent>
              </Card>
            </div>

            {/* Center Column (5 cols): AI Summary, Relationship Map, Risks */}
            <div className="lg:col-span-5 space-y-8">
              
              {/* AI Insight / Summary Panel */}
              <Card className="border-none shadow-[0_15px_35px_rgba(68,71,145,0.15)] bg-gradient-to-br from-[#444791] via-[#5b5eb5] to-[#444791] text-white rounded-2xl overflow-hidden relative group">
                <div className="absolute top-0 right-0 p-8 opacity-10 -mr-8 -mt-8 group-hover:rotate-12 transition-transform duration-700">
                   <Zap className="w-40 h-40 fill-white" />
                </div>
                <CardHeader className="pb-3 pt-6 px-8 border-b border-white/10">
                  <CardTitle className="text-xs font-black uppercase tracking-[0.2em] text-indigo-100 flex items-center gap-2">
                    <Zap className="w-4 h-4 fill-white animate-pulse" /> AI Strategic Analysis
                  </CardTitle>
                </CardHeader>
                <CardContent className="px-8 pb-8 pt-6 space-y-6">
                  <div className="relative">
                    <span className="absolute -left-4 top-0 text-4xl font-serif opacity-30">"</span>
                    <p className="text-sm leading-relaxed font-bold text-white/90">
                      This deal is trending positively following the technical win on May 10. Priya Sharma (Champion) is driving internal consensus. <span className="text-indigo-200 underline decoration-indigo-300 underline-offset-4">The critical path</span> now lies with Sophie Clarke (Legal) regarding data sovereignty. Expect sign-off within 10 days if unblocked by Friday.
                    </p>
                  </div>
                  
                  <div className="grid grid-cols-2 gap-4">
                    <div className="bg-white/10 backdrop-blur-md rounded-2xl p-4 border border-white/20 transition-transform hover:scale-[1.02]">
                      <p className="text-[9px] uppercase font-black text-indigo-200 mb-2 tracking-widest">Recommended Action</p>
                      <p className="text-[11px] font-black text-white leading-tight">Schedule 15-min Legal Sync with Sophine</p>
                    </div>
                    <div className="bg-white/10 backdrop-blur-md rounded-2xl p-4 border border-white/20 transition-transform hover:scale-[1.02]">
                      <p className="text-[9px] uppercase font-black text-indigo-200 mb-2 tracking-widest">Diagnostic Alert</p>
                      <p className="text-[11px] font-black text-white leading-tight">Procurement Status field is outdated (14d)</p>
                    </div>
                  </div>
                  
                  <div className="flex gap-3 pt-2">
                    <Button variant="secondary" size="sm" className="h-10 text-[11px] flex-1 bg-white text-[#444791] hover:bg-white/90 font-black border-none rounded-xl shadow-lg transition-all active:scale-95">ACCEPT AI UPDATES</Button>
                    <Button variant="ghost" size="sm" className="h-10 text-[11px] flex-1 text-white hover:bg-white/10 font-black border-white/30 border-2 rounded-xl transition-all">REFINE PLAN</Button>
                  </div>
                </CardContent>
              </Card>

              {/* Relationship Map Mini */}
              <Card className="border-none shadow-[0_8px_30px_rgb(0,0,0,0.04)] rounded-2xl bg-white dark:bg-slate-900 overflow-hidden">
                <CardHeader className="pb-4 pt-6 px-6 flex flex-row items-center justify-between">
                  <CardTitle className="text-xs font-black uppercase tracking-[0.2em] text-slate-500 flex items-center gap-2">
                    <Users className="w-4 h-4 text-indigo-500" /> Stakeholder Map
                  </CardTitle>
                  <Button variant="ghost" size="sm" className="h-8 text-[11px] text-indigo-600 font-black hover:bg-indigo-50 dark:hover:bg-indigo-500/10 px-4 rounded-xl transition-all">
                    VIEW FULL GRAPH <ChevronRight className="w-3.5 h-3.5 ml-1" />
                  </Button>
                </CardHeader>
                <CardContent className="px-6 pb-6">
                  <div className="relative h-[280px] bg-slate-50/50 dark:bg-slate-800/40 rounded-2xl border-2 border-slate-100 dark:border-slate-800 flex items-center justify-center overflow-hidden group">
                    <div className="absolute inset-0 p-8">
                      {/* Champion Node */}
                      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-20 group-hover:scale-105 transition-transform duration-500">
                        <TooltipProvider>
                          <Tooltip>
                            <TooltipTrigger asChild>
                              <div className="flex flex-col items-center">
                                <div className="w-16 h-16 rounded-full border-4 border-emerald-500 p-1 bg-white dark:bg-slate-900 shadow-2xl cursor-pointer hover:shadow-emerald-500/30 transition-all">
                                  <Avatar className="h-full w-full">
                                    <AvatarImage src="https://i.pravatar.cc/80?u=priya" />
                                    <AvatarFallback className="font-black">PS</AvatarFallback>
                                  </Avatar>
                                </div>
                                <Badge className="mt-2 bg-emerald-500 hover:bg-emerald-600 text-[9px] font-black px-2 shadow-lg">CHAMPION</Badge>
                              </div>
                            </TooltipTrigger>
                            <TooltipContent side="top" className="rounded-xl border-none shadow-2xl p-3 bg-white dark:bg-slate-800">
                              <p className="text-xs font-black text-slate-900 dark:text-white">Priya Sharma</p>
                              <p className="text-[10px] font-bold text-slate-500">Head of Sales Enablement</p>
                              <div className="flex items-center gap-1 mt-2">
                                <div className="w-2 h-2 rounded-full bg-emerald-500"></div>
                                <span className="text-[9px] font-black text-emerald-600">HIGH ENGAGEMENT</span>
                              </div>
                            </TooltipContent>
                          </Tooltip>
                        </TooltipProvider>
                      </div>

                      {/* Buyer Node */}
                      <div className="absolute top-[15%] left-[20%] z-10 hover:scale-110 transition-transform">
                         <div className="flex flex-col items-center">
                           <div className="w-12 h-12 rounded-full border-4 border-blue-500 p-0.5 bg-white dark:bg-slate-900 shadow-xl">
                             <Avatar className="h-full w-full">
                               <AvatarImage src="https://i.pravatar.cc/80?u=marcus" />
                               <AvatarFallback className="font-black">MR</AvatarFallback>
                             </Avatar>
                           </div>
                           <Badge className="mt-1 bg-blue-500 hover:bg-blue-600 text-[8px] font-black px-1.5">BUYER</Badge>
                         </div>
                      </div>

                      {/* Legal Node */}
                      <div className="absolute bottom-[20%] right-[20%] z-10 hover:scale-110 transition-transform">
                        <div className="flex flex-col items-center">
                           <div className="w-12 h-12 rounded-full border-4 border-amber-500 p-0.5 bg-white dark:bg-slate-900 shadow-xl">
                             <Avatar className="h-full w-full">
                               <AvatarImage src="https://i.pravatar.cc/80?u=sophie" />
                               <AvatarFallback className="font-black">SC</AvatarFallback>
                             </Avatar>
                           </div>
                           <Badge className="mt-1 bg-amber-500 hover:bg-amber-600 text-[8px] font-black px-1.5">LEGAL</Badge>
                         </div>
                      </div>

                      {/* Connector Lines (SVG) */}
                      <svg className="absolute inset-0 w-full h-full pointer-events-none" style={{ zIndex: 5 }}>
                        <defs>
                          <marker id="arrowhead" markerWidth="10" markerHeight="7" refX="0" refY="3.5" orient="auto">
                            <polygon points="0 0, 10 3.5, 0 7" fill="#cbd5e1" />
                          </marker>
                        </defs>
                        <line x1="28%" y1="25%" x2="45%" y2="45%" stroke="#e2e8f0" strokeWidth="2" strokeDasharray="6 4" className="dark:stroke-slate-700" />
                        <line x1="72%" y1="75%" x2="55%" y2="55%" stroke="#e2e8f0" strokeWidth="2" className="dark:stroke-slate-700" />
                      </svg>
                    </div>
                    <div className="absolute bottom-4 left-6 flex gap-5">
                       <div className="flex items-center gap-2"><div className="w-2.5 h-2.5 rounded-full bg-emerald-500"></div> <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Positive</span></div>
                       <div className="flex items-center gap-2"><div className="w-2.5 h-2.5 rounded-full bg-amber-500"></div> <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Neutral</span></div>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Risks & Obstacles */}
              <Card className="border-none shadow-[0_8px_30px_rgb(0,0,0,0.04)] rounded-2xl bg-white dark:bg-slate-900 overflow-hidden">
                 <CardHeader className="pb-4 pt-6 px-6">
                   <CardTitle className="text-xs font-black uppercase tracking-[0.2em] text-slate-500 flex items-center gap-2">
                     <AlertCircle className="w-4 h-4 text-amber-500" /> High Priority Risks
                   </CardTitle>
                 </CardHeader>
                 <CardContent className="px-6 pb-6 space-y-4">
                   {risks.map((risk, idx) => (
                     <div key={idx} className="flex gap-4 p-4 rounded-2xl border-2 border-slate-50 dark:border-slate-800 bg-slate-50/30 dark:bg-slate-800/20 relative group transition-all hover:border-indigo-100 dark:hover:border-indigo-900/30">
                       <div className={`absolute left-0 top-0 bottom-0 w-1.5 ${risk.severity === 'High' ? 'bg-red-500 shadow-[2px_0_10px_rgba(239,68,68,0.3)]' : 'bg-amber-500 shadow-[2px_0_10px_rgba(245,158,11,0.3)]'}`}></div>
                       <div className="flex-1">
                         <div className="flex justify-between items-start mb-2">
                           <h4 className="text-xs font-black text-slate-900 dark:text-slate-100 uppercase tracking-tight">{risk.title}</h4>
                           <Badge variant="outline" className={`text-[9px] font-black h-5 px-2 rounded-lg ${risk.severity === 'High' ? 'bg-red-500/10 text-red-600 border-none' : 'bg-amber-500/10 text-amber-600 border-none'}`}>{risk.severity.toUpperCase()}</Badge>
                         </div>
                         <p className="text-[10px] text-slate-500 font-bold uppercase tracking-tight">Impact: <span className="text-slate-900 dark:text-slate-200">{risk.impact.toUpperCase()}</span> • Updated 2d ago</p>
                       </div>
                       <Button variant="ghost" size="icon" className="h-10 w-10 rounded-xl hover:bg-emerald-500/10 hover:text-emerald-600 transition-all">
                         <CheckCircle2 className="w-5 h-5" />
                       </Button>
                     </div>
                   ))}
                   <Button variant="outline" className="w-full text-[10px] font-black h-10 border-dashed border-2 rounded-xl text-slate-400 hover:text-indigo-600 hover:border-indigo-200 transition-all">
                     <Plus className="w-3.5 h-3.5 mr-2" /> LOG NEW RISK / BLOCKER
                   </Button>
                 </CardContent>
              </Card>
            </div>

            {/* Right Column (3 cols): Evidence, Readiness, Playbook */}
            <div className="lg:col-span-3 space-y-8">
              
              {/* Evidence Center */}
              <Card className="border-none shadow-[0_8px_30px_rgb(0,0,0,0.04)] rounded-2xl bg-white dark:bg-slate-900 overflow-hidden">
                 <CardHeader className="pb-4 pt-6 px-6 border-b border-slate-50 dark:border-slate-800">
                   <CardTitle className="text-xs font-black uppercase tracking-[0.2em] text-slate-500 flex items-center gap-2">
                     <FileBadge className="w-4 h-4 text-indigo-500" /> Evidence Center
                   </CardTitle>
                 </CardHeader>
                 <CardContent className="p-0">
                    <div className="divide-y divide-slate-50 dark:divide-slate-800">
                      {evidence.map((item, idx) => (
                        <div key={idx} className="p-4 hover:bg-slate-50 dark:hover:bg-slate-800/60 transition-all cursor-pointer group">
                          <div className="flex items-center gap-4">
                             <div className="w-10 h-10 rounded-xl bg-slate-100 dark:bg-slate-800 flex items-center justify-center shrink-0 group-hover:bg-indigo-500/10 group-hover:text-indigo-600 transition-all">
                               {item.type === 'Recording' ? <PlayCircle className="w-5 h-5" /> : <FileText className="w-5 h-5" />}
                             </div>
                             <div className="flex-1 min-w-0">
                               <p className="text-[11px] font-black text-slate-900 dark:text-slate-100 truncate group-hover:text-indigo-600 transition-colors uppercase tracking-tight">{item.title}</p>
                               <div className="flex items-center gap-2 mt-1">
                                 <span className="text-[9px] font-black text-slate-400 uppercase tracking-tighter">{item.date}</span>
                                 <span className="text-[9px] font-black text-slate-400 uppercase tracking-tighter">•</span>
                                 <div className="flex items-center gap-1.5">
                                   <div className={`w-1.5 h-1.5 rounded-full ${item.sentiment === 'Positive' ? 'bg-emerald-500 shadow-[0_0_5px_rgba(16,185,129,0.5)]' : 'bg-slate-400'}`}></div>
                                   <span className={`text-[9px] font-black uppercase tracking-tighter ${item.sentiment === 'Positive' ? 'text-emerald-600' : 'text-slate-500'}`}>{item.sentiment}</span>
                                 </div>
                               </div>
                             </div>
                             <ExternalLink className="w-3.5 h-3.5 text-slate-300 group-hover:text-indigo-500 transition-all" />
                          </div>
                        </div>
                      ))}
                    </div>
                    <div className="p-4 bg-slate-50/50 dark:bg-slate-900/50">
                       <Button variant="ghost" size="sm" className="w-full h-8 text-[10px] font-black text-indigo-600 hover:bg-indigo-50 dark:hover:bg-indigo-500/10 rounded-xl tracking-widest">VIEW ALL DATA SOURCES</Button>
                    </div>
                 </CardContent>
              </Card>

              {/* Commercial & Technical Readiness */}
              <Card className="border-none shadow-[0_8px_30px_rgb(0,0,0,0.04)] rounded-2xl bg-white dark:bg-slate-900 overflow-hidden">
                <CardHeader className="pb-4 pt-6 px-6">
                   <CardTitle className="text-xs font-black uppercase tracking-[0.2em] text-slate-500 flex items-center gap-2">
                     <Shield className="w-4 h-4 text-indigo-500" /> Readiness Check
                   </CardTitle>
                </CardHeader>
                <CardContent className="px-6 pb-6 space-y-6 pt-2">
                   {[
                     { label: "Commercial", icon: <DollarSign className="w-3.5 h-3.5" />, progress: 100, status: "READY", color: "text-emerald-600", desc: "Quote #2841-B approved by Finance." },
                     { label: "Technical", icon: <Zap className="w-3.5 h-3.5" />, progress: 100, status: "PASSED", color: "text-emerald-600", desc: "POC requirements 100% satisfied." },
                     { label: "Legal / Security", icon: <Lock className="w-3.5 h-3.5" />, progress: 45, status: "IN REVIEW", color: "text-amber-600", desc: "MSA in legal queue (Sophine Clarke)." },
                   ].map((item, i) => (
                     <div key={i} className="space-y-2">
                       <div className="flex justify-between items-center">
                          <div className="flex items-center gap-2">
                            <div className="p-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-500">{item.icon}</div>
                            <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest">{item.label}</span>
                          </div>
                          <span className={`text-[10px] font-black tracking-widest ${item.color}`}>{item.status}</span>
                       </div>
                       <div className="h-1.5 w-full bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                         <div className={`h-full ${item.progress === 100 ? 'bg-emerald-500' : 'bg-amber-500'} rounded-full`} style={{ width: `${item.progress}%` }}></div>
                       </div>
                       <p className="text-[10px] font-bold text-slate-400 leading-tight italic">{item.desc}</p>
                     </div>
                   ))}
                </CardContent>
              </Card>

              {/* Playbook Card */}
              <Card className="border-none shadow-[0_20px_40px_rgba(68,71,145,0.2)] bg-[#444791] text-white rounded-2xl overflow-hidden relative group cursor-pointer transition-all hover:-translate-y-1">
                <div className="absolute top-0 right-0 p-2 opacity-10 group-hover:opacity-30 transition-all duration-700">
                  <PlayCircle className="w-24 h-24 -mr-6 -mt-6 rotate-12" />
                </div>
                <CardContent className="p-6 relative z-10">
                   <div className="flex items-center gap-2 mb-4">
                     <Badge variant="outline" className="text-[9px] font-black h-5 bg-white/20 text-white border-none px-2 uppercase tracking-[0.2em]">PLAYBOOK</Badge>
                     <span className="text-[10px] font-black opacity-60 uppercase tracking-widest">Phase: Eval</span>
                   </div>
                   <h4 className="text-lg font-black mb-2 tracking-tight">Enterprise Negotiation</h4>
                   <p className="text-xs font-bold opacity-80 leading-relaxed mb-6">Learn how to counter common objections for multi-year enterprise commits.</p>
                   <Button variant="secondary" size="sm" className="w-full h-10 text-[11px] bg-white text-[#444791] hover:bg-white/90 font-black border-none rounded-xl shadow-xl transition-all active:scale-95">LAUNCH PLAYBOOK</Button>
                </CardContent>
              </Card>

            </div>

          </div>

          {/* Action Footer (Sticky-like) */}
          <div className="sticky bottom-4 z-50 bg-white/80 dark:bg-slate-900/80 backdrop-blur-xl rounded-[2.5rem] p-3 border-2 border-slate-100 dark:border-slate-800 shadow-[0_20px_50px_rgba(0,0,0,0.15)] flex items-center justify-between">
            <div className="flex items-center gap-4 pl-4 flex-1">
              <div className="flex items-center gap-3 px-5 py-2.5 bg-slate-50 dark:bg-slate-800/80 rounded-[2rem] border-2 border-slate-100 dark:border-slate-700 w-full max-w-[500px] shadow-inner transition-all focus-within:border-indigo-300 dark:focus-within:border-indigo-900 group">
                <Search className="w-5 h-5 text-slate-400 group-focus-within:text-indigo-500 transition-colors" />
                <input placeholder="Ask AI about this deal..." className="bg-transparent border-none focus:outline-none text-sm w-full font-bold text-slate-700 dark:text-slate-200 placeholder:text-slate-400" />
              </div>
            </div>
            <div className="flex gap-2 pr-2">
               <div className="hidden md:flex gap-1.5 mr-2">
                 <Button variant="ghost" size="icon" className="h-11 w-11 rounded-full text-slate-500 hover:bg-indigo-50 hover:text-indigo-600 transition-all"><FileText className="w-5 h-5" /></Button>
                 <Button variant="ghost" size="icon" className="h-11 w-11 rounded-full text-slate-500 hover:bg-indigo-50 hover:text-indigo-600 transition-all"><Calendar className="w-5 h-5" /></Button>
                 <Button variant="ghost" size="icon" className="h-11 w-11 rounded-full text-slate-500 hover:bg-indigo-50 hover:text-indigo-600 transition-all"><Users className="w-5 h-5" /></Button>
               </div>
               <Separator orientation="vertical" className="h-8 self-center mx-2 border-slate-200 dark:border-slate-700" />
               <Button size="sm" className="h-11 px-8 text-[11px] font-black bg-[#444791] hover:bg-[#3b3e7a] text-white rounded-[1.5rem] shadow-[0_8px_20px_rgba(68,71,145,0.3)] transition-all hover:scale-105 active:scale-95 uppercase tracking-widest">
                 UPDATE NEXT STEP
               </Button>
            </div>
          </div>
        </div>
      </ScrollArea>
    </div>
  );
};

export default DealSummaryTab;
