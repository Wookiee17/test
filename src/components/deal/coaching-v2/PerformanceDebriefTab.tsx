import React, { useState } from "react";
import { 
  Target, 
  CheckCircle, 
  XCircle, 
  AlertTriangle, 
  BrainCircuit,
  Repeat,
  Clock,
  Users,
  History,
  Activity,
  TrendingUp,
  TrendingDown
} from "lucide-react";
import { Card, CardHeader, CardTitle, CardContent, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Separator } from "@/components/ui/separator";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

export default function PerformanceDebriefTab({ onTryAgain, onBackToHub, availablePeople = [] }: { onTryAgain: () => void, onBackToHub: () => void, availablePeople?: any[] }) {
  const [selectedSessionId, setSelectedSessionId] = useState("latest");

  const p1Name = availablePeople[0]?.name || availablePeople[0]?.email || "Sarah";
  const p1Role = availablePeople[0]?.title || "CFO";
  const p2Name = availablePeople[1]?.name || availablePeople[1]?.email || "Alex";
  const p2Role = availablePeople[1]?.title || "VP Eng";

  const SESSIONS = [
    {
      id: "latest",
      label: "Latest Session (Today, 10:45 AM)",
      type: "Discovery Call",
      overallScore: 78,
      verdictTitle: "Strong discovery, but weak on closing signals.",
      verdictDesc: "You did an excellent job uncovering technical pain points and quantifying the impact. However, when pressed on budget, you immediately offered a discount instead of defending the value, and you ended the call without a firm next step.",
      dimensions: [
        { name: "Discovery Quality", score: 92, label: "Excellent", desc: "You asked great second-level questions about the underlying business impact." },
        { name: "Active Listening", score: 88, label: "Strong", desc: "You consistently acknowledged what was said before responding." },
        { name: "Objection Handling", score: 74, label: "Developing", desc: "You rushed to defend pricing rather than exploring the concern." },
        { name: "ROI Articulation", score: 85, label: "Strong", desc: "Solid connection between their pain points and our hard metrics." },
        { name: "Executive Presence", score: 62, label: "Needs Work", desc: "You used filler words frequently and yielded control of the agenda." },
        { name: "Closing", score: 45, label: "Needs Work", desc: "You failed to ask for a clear next step at the end of the call." }
      ],
      moments: [
        { type: "success", time: "02:14", text: `When ${p1Name.split(' ')[0]} brought up budget, you beautifully pivoted to the cost of their current manual process.`, icon: <CheckCircle className="w-4 h-4 text-emerald-500" /> },
        { type: "warning", time: "08:45", text: `You spoke for 3 straight minutes describing the platform. ${p2Name.split(' ')[0]} was trying to interrupt.`, icon: <AlertTriangle className="w-4 h-4 text-amber-500" /> },
        { type: "error", time: "14:20", text: "You agreed to send pricing without securing a follow-up meeting first. Critical error.", icon: <XCircle className="w-4 h-4 text-red-500" /> }
      ],
      reactions: [
        { name: `${p1Name} (${p1Role})`, reaction: "Still hesitant on price, but understands the operational value.", verdict: "Neutral" },
        ...(availablePeople.length > 1 ? [{ name: `${p2Name} (${p2Role})`, reaction: "Loved the technical depth. Ready to champion internally.", verdict: "Positive" }] : [])
      ]
    },
    {
      id: "hist-1",
      label: "Historical Session (Oct 15, 2:30 PM)",
      type: "Objection Handling",
      overallScore: 54,
      verdictTitle: "Struggled with pricing objections.",
      verdictDesc: "You were caught off guard when pushed back on the implementation fee. You need to practice your 'Give/Get' negotiation framework.",
      dimensions: [
        { name: "Discovery Quality", score: 65, label: "Developing", desc: "Missed the underlying business driver." },
        { name: "Active Listening", score: 70, label: "Developing", desc: "Interrupted twice during their explanation." },
        { name: "Objection Handling", score: 42, label: "Needs Work", desc: "Caved immediately on price without defending value." },
        { name: "ROI Articulation", score: 55, label: "Needs Work", desc: "Relied on generic industry stats instead of their numbers." },
        { name: "Executive Presence", score: 60, label: "Needs Work", desc: "Sounded nervous when challenged." },
        { name: "Closing", score: 50, label: "Needs Work", desc: "Agreed to send an email instead of booking a meeting." }
      ],
      moments: [
        { type: "error", time: "05:12", text: "You immediately dropped the implementation fee by 50% without asking for anything in return.", icon: <XCircle className="w-4 h-4 text-red-500" /> },
        { type: "warning", time: "11:30", text: "You couldn't explain the difference between our ROI model and the competitor's.", icon: <AlertTriangle className="w-4 h-4 text-amber-500" /> }
      ],
      reactions: [
        { name: `${p1Name} (${p1Role})`, reaction: "Unconvinced on value. Thinks we are a commodity.", verdict: "Negative" },
        ...(availablePeople.length > 1 ? [{ name: `${p2Name} (${p2Role})`, reaction: "Likes the tech, but worried about implementation risk.", verdict: "Neutral" }] : [])
      ]
    }
  ];

  const currentSession = SESSIONS.find(s => s.id === selectedSessionId) || SESSIONS[0];

  return (
    <div className="flex-1 overflow-auto p-4 md:p-6 space-y-6 h-full pb-20 animate-in fade-in duration-300 max-w-6xl mx-auto">
      
      {/* Top Header with Select */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 bg-white dark:bg-card p-4 rounded-xl border shadow-sm">
        <div>
          <h2 className="text-lg font-bold flex items-center gap-2">
            <History className="w-5 h-5 text-indigo-500" /> Session History
          </h2>
          <p className="text-sm text-muted-foreground">Review your past performance debriefs</p>
        </div>
        <div className="w-full sm:w-72">
          <Select value={selectedSessionId} onValueChange={setSelectedSessionId}>
            <SelectTrigger>
              <SelectValue placeholder="Select a session" />
            </SelectTrigger>
            <SelectContent>
              {SESSIONS.map(s => (
                <SelectItem key={s.id} value={s.id}>
                  <div className="flex items-center justify-between w-full pr-4">
                    <span>{s.label}</span>
                    <Badge variant="secondary" className="ml-2 text-[10px]">{s.type}</Badge>
                  </div>
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* Top Section: Overall Score */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        
        {/* The Verdict */}
        <Card className="md:col-span-2 bg-gradient-to-br from-slate-900 to-indigo-950 text-white border-none shadow-md">
          <CardHeader className="pb-2">
            <CardTitle className="text-xl font-bold flex items-center gap-2 text-indigo-200">
              <BrainCircuit className="w-5 h-5" />
              AI Debrief & Verdict
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold leading-tight mb-2">
              "{currentSession.verdictTitle}"
            </p>
            <p className="text-slate-300 text-sm leading-relaxed mb-6">
              {currentSession.verdictDesc}
            </p>
            
            <div className="flex gap-4 mt-6">
              <Button onClick={onTryAgain} className="bg-indigo-600 hover:bg-indigo-500 text-white border-none">
                <Repeat className="w-4 h-4 mr-2" /> Try Again
              </Button>
              <Button variant="outline" onClick={onBackToHub} className="border-slate-700 text-slate-300 hover:bg-slate-800">
                Back to Hub
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* The Score */}
        <Card className="flex flex-col items-center justify-center border-border/50 shadow-sm relative overflow-hidden">
          <div className="absolute top-0 w-full h-2 bg-gradient-to-r from-emerald-400 to-indigo-500"></div>
          <CardHeader className="text-center pb-0">
            <CardTitle className="text-sm font-semibold uppercase tracking-wider text-muted-foreground">Overall Score</CardTitle>
          </CardHeader>
          <CardContent className="flex flex-col items-center justify-center pt-4 pb-6">
            <div className="relative flex items-center justify-center">
              <svg className="w-32 h-32 transform -rotate-90">
                <circle cx="64" cy="64" r="56" fill="transparent" stroke="currentColor" strokeWidth="8" className="text-muted" />
                <circle cx="64" cy="64" r="56" fill="transparent" stroke="currentColor" strokeWidth="8" strokeDasharray={56 * 2 * Math.PI} strokeDashoffset={56 * 2 * Math.PI * (1 - currentSession.overallScore / 100)} className="text-indigo-500 transition-all duration-1000 ease-in-out" />
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <span className="text-4xl font-bold">{currentSession.overallScore}</span>
              </div>
            </div>
            <p className="text-xs text-muted-foreground mt-4">
              {currentSession.overallScore >= 75 ? 'Top 30% of Reps' : 'Bottom 50% of Reps'}
            </p>
          </CardContent>
        </Card>

        {/* Performance Snapshot */}
        <Card className="border-border/50 shadow-sm">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-semibold flex items-center gap-2">
              <Activity className="w-4 h-4 text-emerald-500" />
              Skill Radar
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4 pt-2">
            <div>
              <p className="text-[11px] text-muted-foreground uppercase tracking-wider mb-1 flex items-center justify-between">
                Most Improved <TrendingUp className="w-3 h-3 text-emerald-500" />
              </p>
              <div className="flex items-center gap-2">
                <Badge variant="outline" className="bg-emerald-50 text-emerald-700 border-emerald-200">Discovery Quality</Badge>
                <span className="text-xs font-bold text-emerald-600">+12%</span>
              </div>
            </div>
            <div>
              <p className="text-[11px] text-muted-foreground uppercase tracking-wider mb-1 flex items-center justify-between">
                Needs Attention <TrendingDown className="w-3 h-3 text-amber-500" />
              </p>
              <div className="flex items-center gap-2">
                <Badge variant="outline" className="bg-amber-50 text-amber-700 border-amber-200">Executive Presence</Badge>
                <span className="text-xs font-bold text-amber-600">62/100</span>
              </div>
            </div>
          </CardContent>
        </Card>

      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* Multi-Dimensional Ratings */}
        <Card className="border-border/50 shadow-sm flex flex-col h-[500px]">
          <CardHeader className="pb-3 border-b">
            <CardTitle className="text-sm flex items-center gap-2">
              <Target className="w-4 h-4 text-teams-accent" /> Dimension Scores
            </CardTitle>
            <CardDescription className="text-xs">Breakdown of core competencies</CardDescription>
          </CardHeader>
          <CardContent className="flex-1 overflow-auto p-0">
            <ScrollArea className="h-full">
              <div className="p-4 space-y-4">
                {currentSession.dimensions.map((dim, i) => (
                  <div key={i} className="space-y-2">
                    <div className="flex justify-between items-end">
                      <span className="text-sm font-semibold">{dim.name}</span>
                      <span className={`text-xs font-bold ${
                        dim.score >= 85 ? 'text-emerald-500' :
                        dim.score >= 70 ? 'text-blue-500' :
                        dim.score >= 50 ? 'text-amber-500' : 'text-red-500'
                      }`}>{dim.score}/100</span>
                    </div>
                    <Progress value={dim.score} className={`h-1.5 ${
                      dim.score >= 85 ? '[&>div]:bg-emerald-500' :
                      dim.score >= 70 ? '[&>div]:bg-blue-500' :
                      dim.score >= 50 ? '[&>div]:bg-amber-500' : '[&>div]:bg-red-500'
                    }`} />
                    <p className="text-[11px] text-muted-foreground leading-snug">{dim.desc}</p>
                    {i < currentSession.dimensions.length - 1 && <Separator className="my-2 opacity-50" />}
                  </div>
                ))}
              </div>
            </ScrollArea>
          </CardContent>
        </Card>

        {/* Right Column: Moments & Stakeholders */}
        <div className="space-y-6 flex flex-col h-[500px]">
          
          {/* Moment by Moment */}
          <Card className="border-border/50 shadow-sm flex-1 overflow-hidden flex flex-col">
            <CardHeader className="pb-3 border-b bg-muted/20">
              <CardTitle className="text-sm flex items-center gap-2">
                <Clock className="w-4 h-4 text-blue-500" /> Moment-by-Moment Breakdown
              </CardTitle>
            </CardHeader>
            <CardContent className="flex-1 overflow-auto p-4 space-y-4">
              {currentSession.moments.map((moment, i) => (
                <div key={i} className="flex gap-3 items-start">
                  <div className="mt-0.5">{moment.icon}</div>
                  <div>
                    <Badge variant="outline" className="text-[9px] mb-1">{moment.time}</Badge>
                    <p className="text-sm leading-snug">{moment.text}</p>
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>

          {/* Stakeholder Reactions */}
          <Card className="border-border/50 shadow-sm flex-1 overflow-hidden flex flex-col">
            <CardHeader className="pb-3 border-b bg-muted/20">
              <CardTitle className="text-sm flex items-center gap-2">
                <Users className="w-4 h-4 text-violet-500" /> Stakeholder Reactions
              </CardTitle>
            </CardHeader>
            <CardContent className="flex-1 overflow-auto p-4 space-y-3">
              {currentSession.reactions.map((sh, i) => (
                <div key={i} className="p-3 border rounded-lg bg-card">
                  <div className="flex justify-between items-center mb-1">
                    <span className="text-sm font-semibold">{sh.name}</span>
                    <Badge variant="secondary" className={`text-[10px] ${
                      sh.verdict === 'Positive' ? 'bg-emerald-50 text-emerald-700' : 
                      sh.verdict === 'Neutral' ? 'bg-blue-50 text-blue-700' : 'bg-red-50 text-red-700'
                    }`}>{sh.verdict}</Badge>
                  </div>
                  <p className="text-xs text-muted-foreground">{sh.reaction}</p>
                </div>
              ))}
            </CardContent>
          </Card>

        </div>

      </div>

    </div>
  );
}
