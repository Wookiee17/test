import React, { useState, useMemo } from "react";
import { 
  TrendingUp, 
  History, 
  Target, 
  AlertTriangle, 
  Zap, 
  CheckCircle2, 
  ChevronRight, 
  BarChart3, 
  ArrowUpRight, 
  ArrowDownRight, 
  MessageSquare, 
  Send, 
  Filter, 
  Calendar,
  Download,
  Info,
  Clock,
  LayoutGrid,
  FileText,
  SlidersHorizontal,
  PlusCircle,
  MoreHorizontal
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
  BarChart,
  Bar,
  Cell,
  ComposedChart,
  Area
} from "recharts";
import { ScrollArea } from "@/components/ui/scroll-area";
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from "@/components/ui/table";
import { 
  Select, 
  SelectContent, 
  SelectItem, 
  SelectTrigger, 
  SelectValue 
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { Slider } from "@/components/ui/slider";
import { 
  Tooltip, 
  TooltipContent, 
  TooltipProvider, 
  TooltipTrigger 
} from "@/components/ui/tooltip";

interface ForecastTabProps {
  deal?: any;
}

const ForecastTab: React.FC<ForecastTabProps> = ({ deal }) => {
  const [submission, setSubmission] = useState({
    commit: 450000,
    bestCase: 620000,
    upside: 150000,
    rationale: "Pipeline remains strong for Q3. Key enterprise deals in technical validation phase are progressing on schedule. Champion engagement at Acme and Globex is high."
  });

  const [scenario, setScenario] = useState({
    slipRate: 15,
    conversionRate: 65
  });

  // Synthetic Data
  const historyData = [
    { week: "W1", commit: 380000, actual: 0 },
    { week: "W2", commit: 400000, actual: 0 },
    { week: "W3", commit: 410000, actual: 0 },
    { week: "W4", commit: 430000, actual: 0 },
    { week: "W5", commit: 450000, actual: 0 },
  ];

  const varianceData = [
    { name: "Prior Week", value: 430000 },
    { name: "Current Call", value: 450000 },
    { name: "Manager Call", value: 425000 },
  ];

  const contributors = [
    { name: "Acme Corp Expansion", amount: 250000, cat: "Commit", score: 82, confidence: "High" },
    { name: "Globex Digital Transformation", amount: 180000, cat: "Commit", score: 75, confidence: "Med" },
    { name: "Stark Industries Pilot", amount: 120000, cat: "Best Case", score: 64, confidence: "Med" },
    { name: "Wayne Ent Security Upgrade", amount: 70000, cat: "Best Case", score: 58, confidence: "Low" },
    { name: "Umbrella Corp Q3 Renewal", amount: 150000, cat: "Upside", score: 45, confidence: "Low" },
  ];

  const accuracyData = [
    { month: "Jan", accuracy: 92 },
    { month: "Feb", accuracy: 88 },
    { month: "Mar", accuracy: 95 },
    { month: "Apr", accuracy: 91 },
  ];

  return (
    <div className="flex flex-col h-full bg-[#f8f9fc] dark:bg-slate-950 overflow-hidden">
      {/* Top Banner: AI Forecast Intelligence */}
      <div className="bg-gradient-to-r from-indigo-500/10 via-violet-500/10 to-indigo-500/10 border-b border-indigo-100 dark:border-indigo-800/50 p-2.5 flex justify-center items-center gap-2 flex-shrink-0 backdrop-blur-sm">
        <Zap className="w-3.5 h-3.5 text-indigo-500 animate-pulse fill-indigo-500" />
        <span className="text-[11px] font-semibold text-indigo-700 dark:text-indigo-300 tracking-tight">
          AI ALERT: Forecast "Miss Risk" detected. Stark Industries Pilot (Best Case) has seen a 12pt drop in engagement score this week.
        </span>
      </div>

      <ScrollArea className="flex-1">
        <div className="p-4 md:p-8 max-w-[1600px] mx-auto space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
          
          {/* Header KPIs */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <Card className="border-none shadow-[0_8px_30px_rgb(0,0,0,0.04)] bg-white dark:bg-slate-900 rounded-2xl overflow-hidden group transition-all hover:shadow-indigo-500/10">
              <CardContent className="p-6">
                <div className="flex justify-between items-start mb-4">
                  <div className="p-2 rounded-xl bg-indigo-500/10 text-indigo-600">
                    <Target className="w-5 h-5" />
                  </div>
                  <Badge variant="outline" className="text-[10px] font-black border-indigo-500/20 text-indigo-600 bg-indigo-500/5">Q3 PERIOD</Badge>
                </div>
                <p className="text-[10px] uppercase font-black text-slate-500 tracking-widest mb-1">Total Commit</p>
                <div className="flex items-baseline gap-2">
                  <h3 className="text-2xl font-black text-slate-900 dark:text-white">$450,000</h3>
                  <span className="text-[11px] font-bold text-emerald-600 flex items-center gap-0.5">
                    <ArrowUpRight className="w-3 h-3" /> +5%
                  </span>
                </div>
                <div className="mt-4 flex items-center gap-2">
                  <Progress value={75} className="h-1.5 flex-1 bg-slate-100 dark:bg-slate-800" />
                  <span className="text-[10px] font-black text-slate-400">75% OF QUOTA</span>
                </div>
              </CardContent>
            </Card>

            <Card className="border-none shadow-[0_8px_30px_rgb(0,0,0,0.04)] bg-white dark:bg-slate-900 rounded-2xl overflow-hidden group transition-all hover:shadow-indigo-500/10">
              <CardContent className="p-6">
                <div className="flex justify-between items-start mb-4">
                  <div className="p-2 rounded-xl bg-violet-500/10 text-violet-600">
                    <BarChart3 className="w-5 h-5" />
                  </div>
                  <Badge variant="outline" className="text-[10px] font-black border-violet-500/20 text-violet-600 bg-violet-500/5">AGGREGATE</Badge>
                </div>
                <p className="text-[10px] uppercase font-black text-slate-500 tracking-widest mb-1">Best Case</p>
                <div className="flex items-baseline gap-2">
                  <h3 className="text-2xl font-black text-slate-900 dark:text-white">$620,000</h3>
                  <span className="text-[11px] font-bold text-slate-400">+$170k OVER COMMIT</span>
                </div>
                <div className="mt-4 flex items-center gap-4">
                   <div>
                     <p className="text-[9px] font-black text-slate-400 uppercase tracking-tighter">Upside</p>
                     <p className="text-xs font-black text-slate-700 dark:text-slate-300">$150,000</p>
                   </div>
                   <Separator orientation="vertical" className="h-6" />
                   <div>
                     <p className="text-[9px] font-black text-slate-400 uppercase tracking-tighter">Coverage</p>
                     <p className="text-xs font-black text-slate-700 dark:text-slate-300">2.4x Ratio</p>
                   </div>
                </div>
              </CardContent>
            </Card>

            <Card className="border-none shadow-[0_8px_30_rgb(0,0,0,0.04)] bg-white dark:bg-slate-900 rounded-2xl overflow-hidden group transition-all hover:shadow-indigo-500/10">
              <CardContent className="p-6">
                <div className="flex justify-between items-start mb-4">
                  <div className="p-2 rounded-xl bg-emerald-500/10 text-emerald-600">
                    <CheckCircle2 className="w-5 h-5" />
                  </div>
                  <Badge variant="outline" className="text-[10px] font-black border-emerald-500/20 text-emerald-600 bg-emerald-500/5">HISTORICAL</Badge>
                </div>
                <p className="text-[10px] uppercase font-black text-slate-500 tracking-widest mb-1">Forecast Accuracy</p>
                <div className="flex items-baseline gap-2">
                  <h3 className="text-2xl font-black text-slate-900 dark:text-white">91.4%</h3>
                  <span className="text-[11px] font-bold text-emerald-600">+2.1% VS AVG</span>
                </div>
                <div className="h-10 w-full mt-2">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={accuracyData}>
                      <Bar dataKey="accuracy" fill="#10b981" radius={[2, 2, 0, 0]} opacity={0.6} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </CardContent>
            </Card>

            <Card className="border-none shadow-[0_8px_30_rgb(0,0,0,0.04)] bg-white dark:bg-slate-900 rounded-2xl overflow-hidden group transition-all hover:shadow-indigo-500/10">
              <CardContent className="p-6">
                <div className="flex justify-between items-start mb-4">
                  <div className="p-2 rounded-xl bg-amber-500/10 text-amber-600">
                    <AlertTriangle className="w-5 h-5" />
                  </div>
                  <Badge variant="outline" className="text-[10px] font-black border-amber-500/20 text-amber-600 bg-amber-500/5">RISK-ADJUSTED</Badge>
                </div>
                <p className="text-[10px] uppercase font-black text-slate-500 tracking-widest mb-1">Slip-Adjusted Commit</p>
                <div className="flex items-baseline gap-2">
                  <h3 className="text-2xl font-black text-slate-900 dark:text-white">$382,500</h3>
                  <span className="text-[11px] font-bold text-rose-500 flex items-center gap-0.5">
                    <ArrowDownRight className="w-3 h-3" /> -15% SLIP
                  </span>
                </div>
                <p className="text-[10px] text-slate-400 font-bold uppercase tracking-tight mt-4 italic">
                  Based on current close-date confidence scores.
                </p>
              </CardContent>
            </Card>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            
            {/* Left Column: Submission Form */}
            <div className="lg:col-span-4 space-y-8">
              <Card className="border-none shadow-[0_8px_30_rgb(0,0,0,0.04)] bg-white dark:bg-slate-900 rounded-2xl overflow-hidden">
                <CardHeader className="pb-4 pt-6 px-6 border-b border-slate-50 dark:border-slate-800">
                  <CardTitle className="text-xs font-black uppercase tracking-[0.2em] text-slate-500 flex items-center gap-2">
                    <Send className="w-4 h-4 text-indigo-500" /> Submit Forecast
                  </CardTitle>
                </CardHeader>
                <CardContent className="p-6 space-y-6">
                   <div className="space-y-4">
                     <div className="grid grid-cols-2 gap-4">
                       <div className="space-y-2">
                         <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Commit Call</label>
                         <Input 
                            type="text" 
                            value={`$${submission.commit.toLocaleString()}`} 
                            className="h-10 rounded-xl font-bold bg-slate-50 dark:bg-slate-800 border-none"
                            onChange={(e) => setSubmission({...submission, commit: parseInt(e.target.value.replace(/[^0-9]/g, '')) || 0})}
                         />
                       </div>
                       <div className="space-y-2">
                         <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Best Case Call</label>
                         <Input 
                            type="text" 
                            value={`$${submission.bestCase.toLocaleString()}`} 
                            className="h-10 rounded-xl font-bold bg-slate-50 dark:bg-slate-800 border-none"
                            onChange={(e) => setSubmission({...submission, bestCase: parseInt(e.target.value.replace(/[^0-9]/g, '')) || 0})}
                         />
                       </div>
                     </div>
                     <div className="space-y-2">
                       <div className="flex justify-between">
                         <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Rationale Note</label>
                         <Button variant="ghost" className="h-4 p-0 text-[9px] font-black text-indigo-600 hover:bg-transparent uppercase tracking-tighter">
                           <Zap className="w-2.5 h-2.5 mr-1" /> Suggest Narrative
                         </Button>
                       </div>
                       <Textarea 
                          value={submission.rationale}
                          className="min-h-[120px] rounded-2xl bg-slate-50 dark:bg-slate-800 border-none text-xs font-medium leading-relaxed resize-none"
                          placeholder="Why this call? Mention key deals and risks..."
                          onChange={(e) => setSubmission({...submission, rationale: e.target.value})}
                       />
                     </div>
                   </div>
                   
                   <div className="p-4 rounded-2xl bg-indigo-500/5 border border-indigo-500/10 space-y-3">
                      <div className="flex items-center gap-2">
                        <MessageSquare className="w-3.5 h-3.5 text-indigo-500" />
                        <span className="text-[10px] font-black text-indigo-600 uppercase tracking-widest">Manager Feedback</span>
                      </div>
                      <p className="text-[11px] font-medium text-slate-600 dark:text-slate-400 italic">
                        "Alex, Stark Industries looks a bit optimistic given the recent security hold. I've adjusted your roll-up by $25k to reflect this risk."
                      </p>
                      <p className="text-[9px] font-black text-slate-400 uppercase tracking-tighter">
                        — Marcus Reid (VP Sales) • 2 hours ago
                      </p>
                   </div>

                   <Button className="w-full h-11 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl shadow-lg shadow-indigo-500/20 font-black uppercase tracking-widest text-[11px]">
                     SUBMIT FORECAST FOR PERIOD
                   </Button>
                </CardContent>
              </Card>

              {/* Submission History Chart */}
              <Card className="border-none shadow-[0_8px_30_rgb(0,0,0,0.04)] bg-white dark:bg-slate-900 rounded-2xl overflow-hidden">
                <CardHeader className="pb-2 pt-6 px-6">
                  <CardTitle className="text-xs font-black uppercase tracking-[0.2em] text-slate-500 flex items-center gap-2">
                    <History className="w-4 h-4 text-indigo-500" /> Submission History
                  </CardTitle>
                </CardHeader>
                <CardContent className="p-0">
                  <div className="h-[180px] w-full pt-4">
                    <ResponsiveContainer width="100%" height="100%">
                      <ComposedChart data={historyData}>
                        <defs>
                          <linearGradient id="historyColor" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor="#444791" stopOpacity={0.1}/>
                            <stop offset="95%" stopColor="#444791" stopOpacity={0}/>
                          </linearGradient>
                        </defs>
                        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                        <XAxis dataKey="week" hide />
                        <YAxis hide />
                        <RechartsTooltip 
                          contentStyle={{ 
                            fontSize: '11px', 
                            fontWeight: '800',
                            borderRadius: '12px', 
                            border: 'none', 
                            boxShadow: '0 10px 25px rgba(0,0,0,0.1)'
                          }}
                        />
                        <Area type="monotone" dataKey="commit" fill="url(#historyColor)" stroke="#444791" strokeWidth={3} />
                        <Line type="monotone" dataKey="actual" stroke="#10b981" strokeWidth={2} dot={false} strokeDasharray="5 5" />
                      </ComposedChart>
                    </ResponsiveContainer>
                  </div>
                  <div className="p-6 pt-2">
                     <div className="flex justify-between items-center text-[10px] font-black text-slate-400 uppercase tracking-widest">
                        <span>Last Week: $430k</span>
                        <span className="text-emerald-600">+4.6% INCREASE</span>
                     </div>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Middle Column: Contributor Table */}
            <div className="lg:col-span-8 space-y-8">
              
              {/* Contributors Roll-up Table */}
              <Card className="border-none shadow-[0_8px_30_rgb(0,0,0,0.04)] bg-white dark:bg-slate-900 rounded-2xl overflow-hidden">
                <CardHeader className="pb-4 pt-6 px-8 border-b border-slate-50 dark:border-slate-800 flex flex-row items-center justify-between">
                  <div>
                    <CardTitle className="text-xs font-black uppercase tracking-[0.2em] text-slate-500 flex items-center gap-2">
                      <LayoutGrid className="w-4 h-4 text-indigo-500" /> Forecast Contributors
                    </CardTitle>
                    <CardDescription className="text-[10px] font-medium mt-1">Inspecting 5 active deals in current period.</CardDescription>
                  </div>
                  <div className="flex gap-2">
                    <Select defaultValue="all">
                      <SelectTrigger className="h-8 w-[140px] rounded-lg bg-slate-50 dark:bg-slate-800 border-none text-[10px] font-black uppercase tracking-wider">
                        <Filter className="w-3 h-3 mr-2" /> <SelectValue placeholder="All Categories" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="all">ALL CATEGORIES</SelectItem>
                        <SelectItem value="commit">COMMIT ONLY</SelectItem>
                        <SelectItem value="best-case">BEST CASE</SelectItem>
                      </SelectContent>
                    </Select>
                    <Button variant="outline" size="sm" className="h-8 rounded-lg text-[10px] font-black uppercase tracking-wider border-slate-200">
                      <Download className="w-3 h-3 mr-2" /> EXPORT
                    </Button>
                  </div>
                </CardHeader>
                <CardContent className="p-0">
                  <Table>
                    <TableHeader className="bg-slate-50/50 dark:bg-slate-900/50">
                      <TableRow className="border-b border-slate-100 dark:border-slate-800 hover:bg-transparent">
                        <TableHead className="text-[10px] font-black uppercase tracking-widest pl-8 py-4">Opportunity Name</TableHead>
                        <TableHead className="text-[10px] font-black uppercase tracking-widest">Category</TableHead>
                        <TableHead className="text-[10px] font-black uppercase tracking-widest text-right">Amount</TableHead>
                        <TableHead className="text-[10px] font-black uppercase tracking-widest text-center">Score</TableHead>
                        <TableHead className="text-[10px] font-black uppercase tracking-widest">Confidence</TableHead>
                        <TableHead className="text-[10px] font-black uppercase tracking-widest pr-8 text-right">Actions</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {contributors.map((deal, i) => (
                        <TableRow key={i} className="border-b border-slate-50 dark:border-slate-800 hover:bg-slate-50/50 dark:hover:bg-slate-800/30 transition-colors group">
                          <TableCell className="pl-8 py-5">
                            <div className="flex flex-col">
                              <span className="text-xs font-black text-slate-900 dark:text-white uppercase tracking-tight group-hover:text-indigo-600 transition-colors cursor-pointer">{deal.name}</span>
                              <span className="text-[9px] font-bold text-slate-400 mt-0.5">EST. CLOSE: JUN 30, 2026</span>
                            </div>
                          </TableCell>
                          <TableCell>
                            <Badge variant="outline" className={`text-[9px] font-black px-2 py-0.5 border-none uppercase ${
                              deal.cat === 'Commit' ? 'bg-indigo-500/10 text-indigo-600' : 
                              deal.cat === 'Best Case' ? 'bg-violet-500/10 text-violet-600' : 
                              'bg-slate-500/10 text-slate-500'
                            }`}>
                              {deal.cat}
                            </Badge>
                          </TableCell>
                          <TableCell className="text-right font-black text-xs text-slate-900 dark:text-white">
                            ${deal.amount.toLocaleString()}
                          </TableCell>
                          <TableCell className="text-center">
                             <div className="flex items-center justify-center gap-2">
                               <span className={`text-[11px] font-black ${deal.score > 70 ? 'text-emerald-500' : deal.score > 50 ? 'text-amber-500' : 'text-rose-500'}`}>{deal.score}</span>
                               <div className="w-12 h-1 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                                  <div className={`h-full ${deal.score > 70 ? 'bg-emerald-500' : deal.score > 50 ? 'bg-amber-500' : 'bg-rose-500'}`} style={{ width: `${deal.score}%` }}></div>
                               </div>
                             </div>
                          </TableCell>
                          <TableCell>
                             <div className="flex items-center gap-1.5">
                                <div className={`w-1.5 h-1.5 rounded-full ${deal.confidence === 'High' ? 'bg-emerald-500' : deal.confidence === 'Med' ? 'bg-amber-500' : 'bg-slate-300'}`}></div>
                                <span className="text-[10px] font-bold text-slate-500 uppercase">{deal.confidence}</span>
                             </div>
                          </TableCell>
                          <TableCell className="pr-8 text-right">
                             <Button variant="ghost" size="icon" className="h-8 w-8 rounded-lg opacity-0 group-hover:opacity-100 transition-opacity">
                               <MoreHorizontal className="w-4 h-4 text-slate-400" />
                             </Button>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </CardContent>
              </Card>

              {/* Bottom Grid: Variance & Scenario */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                 
                 {/* Variance Bar Chart */}
                 <Card className="border-none shadow-[0_8px_30_rgb(0,0,0,0.04)] bg-white dark:bg-slate-900 rounded-2xl overflow-hidden">
                    <CardHeader className="pb-2 pt-6 px-6">
                      <CardTitle className="text-xs font-black uppercase tracking-[0.2em] text-slate-500 flex items-center gap-2">
                        <TrendingUp className="w-4 h-4 text-indigo-500" /> Variance Analysis
                      </CardTitle>
                    </CardHeader>
                    <CardContent className="p-0">
                       <div className="h-[240px] w-full px-4 pb-4">
                          <ResponsiveContainer width="100%" height="100%">
                             <BarChart data={varianceData} layout="vertical" margin={{ left: 20, right: 60, top: 20, bottom: 20 }}>
                                <CartesianGrid strokeDasharray="3 3" horizontal={true} vertical={false} stroke="#f1f5f9" />
                                <XAxis type="number" hide />
                                <YAxis dataKey="name" type="category" axisLine={false} tickLine={false} tick={{ fontSize: 10, fontWeight: 900, fill: '#64748b' }} />
                                <RechartsTooltip 
                                  cursor={{ fill: 'transparent' }}
                                  contentStyle={{ 
                                    fontSize: '11px', 
                                    fontWeight: '800',
                                    borderRadius: '12px', 
                                    border: 'none', 
                                    boxShadow: '0 10px 25px rgba(0,0,0,0.1)'
                                  }}
                                />
                                <Bar dataKey="value" radius={[0, 8, 8, 0]} barSize={32}>
                                   {varianceData.map((entry, index) => (
                                      <Cell key={`cell-${index}`} fill={index === 1 ? '#444791' : '#cbd5e1'} />
                                   ))}
                                </Bar>
                             </BarChart>
                          </ResponsiveContainer>
                       </div>
                       <div className="px-8 pb-6 flex justify-between items-center text-[10px] font-black">
                          <div className="flex items-center gap-2">
                            <div className="w-2.5 h-2.5 rounded bg-[#444791]"></div>
                            <span className="text-slate-500 uppercase tracking-widest">CURRENT CALL</span>
                          </div>
                          <span className="text-rose-500">-$25,000 BELOW MGR CALL</span>
                       </div>
                    </CardContent>
                 </Card>

                 {/* Scenario Planning (What-if) */}
                 <Card className="border-none shadow-[0_8px_30_rgb(0,0,0,0.04)] bg-white dark:bg-slate-900 rounded-2xl overflow-hidden">
                    <CardHeader className="pb-4 pt-6 px-6 border-b border-slate-50 dark:border-slate-800">
                      <CardTitle className="text-xs font-black uppercase tracking-[0.2em] text-slate-500 flex items-center gap-2">
                        <SlidersHorizontal className="w-4 h-4 text-indigo-500" /> Scenario Modeling
                      </CardTitle>
                    </CardHeader>
                    <CardContent className="p-6 space-y-8">
                       <div className="space-y-6">
                         <div className="space-y-4">
                           <div className="flex justify-between items-center">
                             <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Simulated Slip Rate</label>
                             <span className="text-[11px] font-black text-indigo-600 bg-indigo-50 dark:bg-indigo-500/10 px-2 py-0.5 rounded-lg">{scenario.slipRate}%</span>
                           </div>
                           <Slider 
                              value={[scenario.slipRate]} 
                              max={100} 
                              step={5}
                              onValueChange={(vals) => setScenario({...scenario, slipRate: vals[0]})}
                              className="py-2"
                           />
                         </div>

                         <div className="space-y-4">
                           <div className="flex justify-between items-center">
                             <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Conversion Confidence</label>
                             <span className="text-[11px] font-black text-emerald-600 bg-emerald-50 dark:bg-emerald-500/10 px-2 py-0.5 rounded-lg">{scenario.conversionRate}%</span>
                           </div>
                           <Slider 
                              value={[scenario.conversionRate]} 
                              max={100} 
                              step={5}
                              onValueChange={(vals) => setScenario({...scenario, conversionRate: vals[0]})}
                              className="py-2"
                           />
                         </div>
                       </div>

                       <div className="p-5 rounded-2xl bg-slate-50 dark:bg-slate-800/40 border-2 border-dashed border-slate-200 dark:border-slate-700 space-y-4">
                          <div className="flex justify-between items-center">
                             <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Simulated Payout</span>
                             <span className="text-xl font-black text-slate-900 dark:text-white">$14,250</span>
                          </div>
                          <Separator className="bg-slate-200/50 dark:bg-slate-700/50" />
                          <div className="flex justify-between items-center opacity-60">
                             <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Quota Attainment</span>
                             <span className="text-sm font-black text-slate-900 dark:text-white">108%</span>
                          </div>
                       </div>

                       <Button variant="outline" className="w-full h-10 border-2 border-slate-100 rounded-xl text-[10px] font-black uppercase tracking-widest hover:bg-slate-50 transition-all">
                         LOCK AS BASELINE
                       </Button>
                    </CardContent>
                 </Card>
              </div>

            </div>
          </div>
          
          {/* AI Insights & Alerts Section */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
             <Card className="border-none shadow-[0_8px_30_rgb(0,0,0,0.04)] bg-gradient-to-br from-amber-50 to-white dark:from-amber-950/20 dark:to-slate-900 rounded-2xl overflow-hidden border-l-4 border-amber-500">
               <CardContent className="p-6">
                 <div className="flex items-center gap-2 mb-3">
                   <AlertTriangle className="w-4 h-4 text-amber-500" />
                   <h4 className="text-[10px] font-black uppercase tracking-[0.2em] text-amber-600">Accuracy Warning</h4>
                 </div>
                 <p className="text-[11px] font-bold text-slate-700 dark:text-slate-300 leading-relaxed">
                   Your forecast accuracy tends to drop by <span className="text-amber-600">8%</span> in the final month of the quarter. AI suggests increasing your slip buffer for Stark Industries.
                 </p>
               </CardContent>
             </Card>

             <Card className="border-none shadow-[0_8px_30_rgb(0,0,0,0.04)] bg-gradient-to-br from-indigo-50 to-white dark:from-indigo-950/20 dark:to-slate-900 rounded-2xl overflow-hidden border-l-4 border-indigo-500">
               <CardContent className="p-6">
                 <div className="flex items-center gap-2 mb-3">
                   <Zap className="w-4 h-4 text-indigo-500" />
                   <h4 className="text-[10px] font-black uppercase tracking-[0.2em] text-indigo-600">Upside Opportunity</h4>
                 </div>
                 <p className="text-[11px] font-bold text-slate-700 dark:text-slate-300 leading-relaxed">
                   Wayne Ent Security Upgrade has a <span className="text-indigo-600">high activity score</span>. If you close this by EOM, your quota attainment would hit <span className="font-black underline decoration-indigo-500 underline-offset-2">115%</span>.
                 </p>
               </CardContent>
             </Card>

             <Card className="border-none shadow-[0_8px_30_rgb(0,0,0,0.04)] bg-gradient-to-br from-emerald-50 to-white dark:from-emerald-950/20 dark:to-slate-900 rounded-2xl overflow-hidden border-l-4 border-emerald-500">
               <CardContent className="p-6">
                 <div className="flex items-center gap-2 mb-3">
                   <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                   <h4 className="text-[10px] font-black uppercase tracking-[0.2em] text-emerald-600">Goal Alignment</h4>
                 </div>
                 <p className="text-[11px] font-bold text-slate-700 dark:text-slate-300 leading-relaxed">
                   Your current commit of <span className="text-emerald-600">$450k</span> is 100% aligned with your Q3 targets. Pacing is healthy across all product line items.
                 </p>
               </CardContent>
             </Card>
          </div>

        </div>
      </ScrollArea>
    </div>
  );
};

export default ForecastTab;
