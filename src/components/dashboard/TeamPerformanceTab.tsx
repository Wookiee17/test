import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { ScatterChart, Scatter, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, ResponsiveContainer, ReferenceArea, ReferenceLine, Cell } from 'recharts';
import { AlertTriangle, ArrowUpRight, ChevronDown, ChevronRight, AlertCircle, Info, Download, Filter, Search, Calendar, CheckCircle2, User, ChevronUp } from 'lucide-react';

const REPS_DATA = [
  { id: '1', name: 'Sarah Chen', attainment: 112, coverage: 3.1, quota: 500, trend: 'Improving', tenure: '2.5yr', winRate: 41, bias: -12, flag: 'Healthy' },
  { id: '2', name: 'Marcus Webb', attainment: 104, coverage: 3.4, quota: 450, trend: 'Improving', tenure: '3yr', winRate: 38, bias: -8, flag: 'Healthy' },
  { id: '3', name: 'Carlos Reyes', attainment: 91, coverage: 2.8, quota: 550, trend: 'Stable', tenure: '1.5yr', winRate: 35, bias: 5, flag: 'Healthy' },
  { id: '4', name: 'Priya Nair', attainment: 98, coverage: 1.8, quota: 500, trend: 'Declining', tenure: '4yr', winRate: 39, bias: -22, flag: 'Watch — pipeline', flagType: 'pipeline' },
  { id: '5', name: 'James Liu', attainment: 89, coverage: 1.9, quota: 450, trend: 'Declining', tenure: '2yr', winRate: 33, bias: 18, flag: 'Watch — pipeline', flagType: 'pipeline' },
  { id: '6', name: 'Jake Kim', attainment: 84, coverage: 2.2, quota: 500, trend: 'Stable', tenure: '1yr', winRate: 30, bias: 45, flag: 'Watch — bias', flagType: 'forecast' },
  { id: '7', name: 'Mei Tanaka', attainment: 77, coverage: 2.6, quota: 400, trend: 'Improving', tenure: '2yr', winRate: 28, bias: -15, flag: 'Watch', flagType: 'watch' },
  { id: '8', name: 'Aisha Grant', attainment: 73, coverage: 2.4, quota: 450, trend: 'Stable', tenure: '1.5yr', winRate: 26, bias: 10, flag: 'Watch', flagType: 'watch' },
  { id: '9', name: 'Rachel Osei', attainment: 71, coverage: 3.4, quota: 500, trend: 'Improving', tenure: '0.75yr', winRate: 22, bias: -30, flag: 'Watch — execution', flagType: 'execution' },
  { id: '10', name: 'Devon Park', attainment: 68, coverage: 3.1, quota: 450, trend: 'Stable', tenure: '1yr', winRate: 21, bias: -25, flag: 'Watch — execution', flagType: 'execution' },
  { id: '11', name: 'Tyler Wong', attainment: 58, coverage: 1.6, quota: 500, trend: 'Declining', tenure: '1yr', winRate: 19, bias: 90, flag: 'Urgent — structural', flagType: 'structural' },
  { id: '12', name: 'Layla Hassan', attainment: 52, coverage: 1.7, quota: 400, trend: 'Declining', tenure: '0.5yr', winRate: 17, bias: 62, flag: 'Urgent — execution', flagType: 'execution' },
];

const BEHAVIOR_DATA = [
  { name: 'Avg meetings per deal', top: 4.2, bottom: 2.1, avg: 3.0, gap: '2.1×', isLowerBetter: false, max: 5 },
  { name: 'Contacts engaged per deal', top: 3.8, bottom: 1.4, avg: 2.6, gap: '2.7×', isLowerBetter: false, max: 5 },
  { name: 'Positive reply rate', top: 34, bottom: 18, avg: 26, gap: '+16pts', isLowerBetter: false, max: 40, isPercent: true },
  { name: 'Next step freshness (avg days)', top: 2.1, bottom: 7.8, avg: 4.3, gap: '3.7d', isLowerBetter: true, max: 10 },
  { name: 'Methodology completion %', top: 91, bottom: 54, avg: 74, gap: '37pts', isLowerBetter: false, max: 100, isPercent: true },
  { name: 'Days in stage vs benchmark', top: -1.2, bottom: 4.6, avg: 1.8, gap: '5.8d', isLowerBetter: true, max: 6, min: -3 },
];

const COACHING_QUEUE = [
  { id: '11', repName: 'Tyler Wong', urgency: 'Urgent', type: 'Structural', icon: '🗺️', signal: 'Pipeline coverage 1.6× — territory has 40% fewer ICP accounts than team average', revenue: 380000, action: 'Reassign 2 enterprise accounts from adjacent territory or increase SDR pod support', link: 'View territory analysis →', lastNote: 'May 8 · No coaching note logged' },
  { id: '12', repName: 'Layla Hassan', urgency: 'Urgent', type: 'Execution', icon: '🔧', signal: 'Single-threaded on 7/9 active deals — avg 1.4 contacts per deal vs team avg 2.6', revenue: 290000, action: 'Coach on multi-threading: executive sponsor access, champion mapping', link: 'View affected deals (7) →', lastNote: 'May 6 · Note: "Discussed Bravo deal — no follow-up action logged"' },
  { id: '10', repName: 'Devon Park', urgency: 'Watch', type: 'Execution', icon: '🔧', signal: '42% of deals stall at Proposal Sent — avg 18 days in stage vs benchmark 8 days', revenue: 240000, action: 'Review proposal quality and pricing conversations — listen to last 3 Gong calls post-demo', link: 'View stalled deals (6) →', lastNote: 'May 10 · Note: "Contoso proposal sent, waiting on procurement"' },
  { id: '6', repName: 'Jake Kim', urgency: 'Watch', type: 'Forecast', icon: '📊', signal: 'Chronic over-caller — $45K positive bias over last 3 periods. Submitted $480K this period.', revenue: 210000, action: 'Pressure-test forecast in Friday call — ask for deal-by-deal close date rationale', link: 'View submission history →', lastNote: 'May 9 · Note: "Jake confident on Meridian and Lighthouse deals closing May"' },
];

const WINNING_PATTERNS = [
  { title: 'Multi-threading works', detail: 'Won deals avg 3.8 contacts vs 1.6 in lost deals' },
  { title: 'Best source: Outbound SDR', detail: '41% of won deals · 2.1× higher win rate than inbound' },
  { title: 'Biggest drop-off: Proposal → Negotiation', detail: '42% of deals die here · Avg time stuck: 14 days' },
  { title: 'Fastest-closing segment: FinTech', detail: '38 days avg · 9pts higher win rate than overall' },
  { title: 'Top lost-deal objection: "Not this quarter"', detail: 'In 38% of lost call transcripts · Spike in May' },
];

const COHORT_TENURE = [
  { band: '<1yr (Ramping)', reps: 3, att: 57, cov: 1.9 },
  { band: '1–2yr', reps: 5, att: 76, cov: 2.6 },
  { band: '2yr+', reps: 4, att: 101, cov: 3.2 },
];

const COHORT_SEGMENT = [
  { band: 'FinTech', reps: 4, att: 91, cov: 2.9 },
  { band: 'SaaS', reps: 4, att: 78, cov: 2.4 },
  { band: 'Healthcare', reps: 4, att: 69, cov: 2.1 },
];

const COHORT_SOURCE = [
  { band: 'Outbound SDR', win: 41, size: '$92K', cycle: '44d' },
  { band: 'Inbound MQL', win: 29, size: '$68K', cycle: '38d' },
  { band: 'Partner referral', win: 38, size: '$115K', cycle: '51d' },
  { band: 'Event / field', win: 22, size: '$54K', cycle: '42d' },
];

const formatCurrency = (val: number) => `$${(val / 1000).toFixed(0)}K`;

const CustomTooltip = ({ active, payload }: any) => {
  if (active && payload && payload.length) {
    const data = payload[0].payload;
    return (
      <div className="bg-card border border-border p-3 rounded shadow-md text-sm">
        <div className="font-bold mb-1">{data.name}</div>
        <div>Attainment: {data.attainment}%</div>
        <div>Coverage: {data.coverage}×</div>
        <div>Quota: ${data.quota}K</div>
        <div>Trend: {data.trend}</div>
      </div>
    );
  }
  return null;
};

export default function TeamPerformanceTab() {
  const [activePeriod, setActivePeriod] = useState('All Quarter');
  const [selectedRep, setSelectedRep] = useState<any>(null);
  const [expandedBehavior, setExpandedBehavior] = useState<string | null>(null);
  const [expandedQueue, setExpandedQueue] = useState<Record<string, boolean>>({ '11': true });
  const [expandedCohort, setExpandedCohort] = useState(false);
  const [sortConfig, setSortConfig] = useState<{ key: string, direction: 'asc' | 'desc' }>({ key: 'attainment', direction: 'desc' });

  const sortedReps = [...REPS_DATA].sort((a, b) => {
    const aValue = (a as any)[sortConfig.key];
    const bValue = (b as any)[sortConfig.key];
    if (aValue < bValue) return sortConfig.direction === 'asc' ? -1 : 1;
    if (aValue > bValue) return sortConfig.direction === 'asc' ? 1 : -1;
    return 0;
  });

  const requestSort = (key: string) => {
    let direction: 'asc' | 'desc' = 'desc';
    if (sortConfig.key === key && sortConfig.direction === 'desc') {
      direction = 'asc';
    }
    setSortConfig({ key, direction });
  };

  const getBubbleColor = (trend: string) => {
    if (trend === 'Improving') return '#16A34A';
    if (trend === 'Declining') return '#DC2626';
    return '#94A3B8';
  };

  const renderBubbleSize = (quota: number) => {
    return (quota - 350) * 2; // Maps 400->100, 500->300, 550->400 size units
  };

  return (
    <div className="flex-1 overflow-y-auto w-full h-full bg-background text-foreground font-sans relative">
      <div className="flex flex-col min-h-full pb-10">
        
        {/* Zone 1: Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between p-6 bg-card border-b gap-4">
          <div className="flex items-center gap-3">
            <select className="bg-muted text-foreground border-transparent font-semibold rounded-md px-3 py-2 outline-none">
              <option>Mid-Market AEs (12)</option>
            </select>
          </div>

          <div className="flex bg-muted p-1 rounded-lg self-start sm:self-auto">
            {['All Quarter', 'Apr', 'May', 'Jun'].map(period => (
              <button
                key={period}
                onClick={() => setActivePeriod(period)}
                className={`px-4 py-1.5 text-sm font-medium rounded-md transition-colors ${
                  activePeriod === period ? 'bg-card shadow-sm text-teams-accent' : 'text-muted-foreground hover:text-foreground'
                }`}
              >
                {period}
              </button>
            ))}
          </div>
          
          <div className="flex items-center gap-4 self-start sm:self-auto">
            <select className="bg-card border text-sm rounded-md px-3 py-2 outline-none">
              <option>All Segments</option>
            </select>
            <select className="bg-card border text-sm rounded-md px-3 py-2 outline-none">
              <option>All Regions</option>
            </select>
            <button className="flex items-center gap-2 bg-muted hover:bg-muted/80 text-muted-foreground font-medium py-2 px-3 rounded-md transition-colors text-sm">
              <Download className="w-4 h-4" /> Export Pack
            </button>
          </div>
        </div>

        {/* Zone 2: Six-Tile Team Health Strip */}
        <div className="p-6 pb-0 grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
          {[
            { label: 'Team Attainment', val: '79%', sub: '↑ +4pts vs last period · Distribution: 2 reps >100%, 6 reps 70–100%, 4 reps <70%' },
            { label: 'On-Track Reps', val: '8 / 12', sub: '≥70% attainment or ≥2.5× coverage. Click to filter leaderboard', clickable: true },
            { label: 'At-Risk Reps', val: '4', sub: '<70% coverage AND declining week-over-week. Click to open coaching queue', color: 'text-amber-500', border: 'border-amber-500/50', clickable: true },
            { label: 'Team Commit', val: '$4.2M', sub: 'vs $5.8M team target · Gap: $1.6M · Manager override: +$310K' },
            { label: 'Team Win Rate', val: '34%', sub: '↓ from 38% last period · Amount-weighted: 31%', color: 'text-rose-500' },
            { label: 'Avg Cycle Length', val: '47 days', sub: '↑ +3d vs team benchmark · Longest stage: Proposal Sent', color: 'text-amber-500' },
          ].map((tile, i) => (
            <Card key={i} className={`flex flex-col ${tile.border || ''} ${tile.clickable ? 'cursor-pointer hover:shadow-md transition-shadow' : ''}`}>
              <CardContent className="p-4 flex flex-col h-full">
                <span className="text-sm text-muted-foreground font-medium mb-1">{tile.label}</span>
                <span className={`text-2xl font-bold ${tile.color || 'text-foreground'}`}>{tile.val}</span>
                <span className="text-xs text-muted-foreground mt-2 leading-relaxed">{tile.sub}</span>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Zone 6: Cohort Strip (Moved up or down based on preference, prompt says Zone 6 but we'll place it before matrix or bottom. Prompt says Stacked vertically: Zone 1, 2, 3, 4, 5, 6. Let's put it here or at bottom) */}
        
        {/* Zone 3: Main Content (Matrix + Leaderboard) */}
        <div className="flex flex-col lg:flex-row gap-6 p-6">
          
          {/* Left Column (55%): Performance Matrix */}
          <Card className="flex-1 lg:w-[55%] hidden md:flex flex-col">
            <CardHeader className="pb-0">
              <CardTitle className="text-lg">Performance Matrix — Attainment vs Coverage</CardTitle>
              <p className="text-sm text-muted-foreground">Bubble size = quota. Color = week-over-week trend.</p>
            </CardHeader>
            <CardContent className="flex-1 min-h-[400px] mt-4 relative">
              <ResponsiveContainer width="100%" height="100%">
                <ScatterChart margin={{ top: 20, right: 20, bottom: 20, left: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="hsl(var(--border))" />
                  
                  {/* Background Quadrants */}
                  <ReferenceArea x1={2.5} x2={5.0} y1={80} y2={130} fill="#DCFCE7" fillOpacity={0.4} />
                  <ReferenceArea x1={2.5} x2={5.0} y1={0} y2={80} fill="#DBEAFE" fillOpacity={0.4} />
                  <ReferenceArea x1={0} x2={2.5} y1={80} y2={130} fill="#FEF9C3" fillOpacity={0.4} />
                  <ReferenceArea x1={0} x2={2.5} y1={0} y2={80} fill="#FEE2E2" fillOpacity={0.4} />
                  
                  <ReferenceLine x={2.5} stroke="hsl(var(--muted-foreground))" strokeDasharray="3 3" />
                  <ReferenceLine y={80} stroke="hsl(var(--muted-foreground))" strokeDasharray="3 3" />

                  <XAxis type="number" dataKey="coverage" name="Coverage" domain={[0, 5]} tickCount={6} tickFormatter={(v) => `${v}×`} tick={{ fontSize: 12, fill: 'hsl(var(--muted-foreground))' }} />
                  <YAxis type="number" dataKey="attainment" name="Attainment" domain={[0, 130]} tickFormatter={(v) => `${v}%`} tick={{ fontSize: 12, fill: 'hsl(var(--muted-foreground))' }} />
                  
                  <RechartsTooltip content={<CustomTooltip />} cursor={{ strokeDasharray: '3 3' }} />
                  
                  <Scatter name="Reps" data={REPS_DATA} onClick={(e) => setSelectedRep(e)}>
                    {REPS_DATA.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={getBubbleColor(entry.trend)} style={{ cursor: 'pointer' }} />
                    ))}
                  </Scatter>
                </ScatterChart>
              </ResponsiveContainer>
              {/* Labels for Quadrants */}
              <div className="absolute top-8 right-8 text-emerald-700/30 font-bold text-2xl uppercase pointer-events-none">Stars</div>
              <div className="absolute top-8 left-16 text-amber-600/30 font-bold text-2xl uppercase pointer-events-none">Vulnerable</div>
              <div className="absolute bottom-16 right-8 text-blue-700/30 font-bold text-2xl uppercase pointer-events-none">Building</div>
              <div className="absolute bottom-16 left-16 text-rose-700/30 font-bold text-2xl uppercase pointer-events-none">Critical</div>
            </CardContent>
          </Card>

          {/* Right Column (45%): Normalized Leaderboard */}
          <Card className="flex-1 lg:w-[45%] flex flex-col overflow-hidden">
            <div className="p-4 border-b flex justify-between items-center bg-muted/20">
              <div>
                <h3 className="font-bold text-lg">Rep Scorecard</h3>
                <p className="text-xs text-muted-foreground mt-0.5">Normalized by territory, tenure, and segment. Not raw ranking.</p>
              </div>
            </div>
            <div className="overflow-x-auto overflow-y-auto flex-1">
              <table className="w-full text-sm text-left whitespace-nowrap">
                <thead className="bg-muted/20 text-muted-foreground border-b sticky top-0 z-10 backdrop-blur">
                  <tr>
                    <th className="px-3 py-3 font-medium cursor-pointer hover:text-foreground" onClick={() => requestSort('name')}>Rep</th>
                    <th className="px-3 py-3 font-medium cursor-pointer hover:text-foreground" onClick={() => requestSort('tenure')}>Tenure</th>
                    <th className="px-3 py-3 font-medium cursor-pointer hover:text-foreground text-right" onClick={() => requestSort('quota')}>Quota</th>
                    <th className="px-3 py-3 font-medium cursor-pointer hover:text-foreground text-right" onClick={() => requestSort('attainment')}>Attainment</th>
                    <th className="px-3 py-3 font-medium cursor-pointer hover:text-foreground text-right" onClick={() => requestSort('coverage')}>Coverage</th>
                    <th className="px-3 py-3 font-medium cursor-pointer hover:text-foreground text-right" onClick={() => requestSort('winRate')}>Win Rate</th>
                    <th className="px-3 py-3 font-medium cursor-pointer hover:text-foreground text-right" onClick={() => requestSort('bias')}>Bias</th>
                    <th className="px-3 py-3 font-medium cursor-pointer hover:text-foreground">Flag</th>
                  </tr>
                </thead>
                <tbody>
                  {sortedReps.map(rep => (
                    <tr key={rep.id} className="border-b hover:bg-muted/50 group cursor-pointer" onClick={() => setSelectedRep(rep)}>
                      <td className="px-3 py-2 font-medium text-foreground">{rep.name}</td>
                      <td className="px-3 py-2 text-muted-foreground">{rep.tenure}</td>
                      <td className="px-3 py-2 text-right">{formatCurrency(rep.quota)}</td>
                      <td className="px-3 py-2 text-right font-medium">{rep.attainment}%</td>
                      <td className="px-3 py-2 text-right font-medium">{rep.coverage}×</td>
                      <td className="px-3 py-2 text-right">{rep.winRate}%</td>
                      <td className={`px-3 py-2 text-right font-medium ${rep.bias > 0 ? 'text-rose-500' : rep.bias < 0 ? 'text-muted-foreground' : 'text-emerald-500'}`}>
                        {rep.bias > 0 ? '+' : ''}{rep.bias === 0 ? '$0' : `$${rep.bias}K`}
                      </td>
                      <td className="px-3 py-2 text-xs">
                        {rep.flag.includes('Healthy') ? <span className="text-emerald-600 font-medium flex items-center gap-1">🟢 Healthy</span> :
                         rep.flag.includes('Urgent') ? <span className="text-rose-600 font-medium flex items-center gap-1">🔴 {rep.flag.replace('Urgent — ', '')}</span> :
                         <span className="text-amber-600 font-medium flex items-center gap-1">🟡 {rep.flag.replace('Watch — ', '')}</span>}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>
        </div>

        {/* Zone 4: Behavioral Signal Comparison */}
        <div className="px-6 pb-6">
          <Card className="overflow-hidden">
            <div className="p-4 border-b flex justify-between items-center bg-muted/20">
              <div>
                <h3 className="font-bold text-lg">What Top Performers Do Differently</h3>
                <p className="text-xs text-muted-foreground mt-0.5">Top Quartile vs Bottom Quartile · This quarter · Hover any row to see rep breakdown</p>
              </div>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left">
                <thead className="bg-muted/20 text-muted-foreground border-b">
                  <tr>
                    <th className="px-4 py-3 font-medium w-1/4">Behavior</th>
                    <th className="px-4 py-3 font-medium text-right w-1/6">Top Quartile</th>
                    <th className="px-4 py-3 font-medium text-right w-1/6">Bottom Quartile</th>
                    <th className="px-4 py-3 font-medium text-right w-1/6">Team Avg</th>
                    <th className="px-4 py-3 font-medium text-right w-1/6">Gap</th>
                    <th className="px-4 py-3 font-medium w-1/4 pl-8">Visual</th>
                  </tr>
                </thead>
                <tbody>
                  {BEHAVIOR_DATA.map((row, idx) => (
                    <React.Fragment key={idx}>
                      <tr 
                        className="border-b hover:bg-muted/50 group cursor-pointer transition-colors"
                        onMouseEnter={() => setExpandedBehavior(row.name)}
                        onMouseLeave={() => setExpandedBehavior(null)}
                      >
                        <td className="px-4 py-3 font-medium text-foreground">{row.name}</td>
                        <td className="px-4 py-3 text-right font-bold text-emerald-600">{row.top}{row.isPercent ? '%' : row.name.includes('days') ? 'd' : ''}</td>
                        <td className="px-4 py-3 text-right font-bold text-rose-600">{row.bottom}{row.isPercent ? '%' : row.name.includes('days') ? 'd' : ''}</td>
                        <td className="px-4 py-3 text-right text-muted-foreground">{row.avg}{row.isPercent ? '%' : row.name.includes('days') ? 'd' : ''}</td>
                        <td className="px-4 py-3 text-right font-medium">{row.gap}</td>
                        <td className="px-4 py-3 pl-8">
                          <div className="w-full h-2 bg-muted rounded-full relative overflow-hidden flex items-center">
                            {/* Simplified Visual Bar */}
                            <div className="absolute h-full bg-emerald-500 opacity-80 rounded-full" 
                                 style={{ left: row.isLowerBetter ? `${(row.top / row.max)*100}%` : '0%', 
                                          width: row.isLowerBetter ? '4px' : `${(row.top / row.max)*100}%` }}></div>
                            <div className="absolute h-full bg-rose-500 opacity-80 rounded-full" 
                                 style={{ left: row.isLowerBetter ? `${(row.bottom / row.max)*100}%` : '0%', 
                                          width: row.isLowerBetter ? '4px' : `${(row.bottom / row.max)*100}%` }}></div>
                            <div className="absolute h-3 w-0.5 bg-slate-900" 
                                 style={{ left: `${(row.avg / row.max)*100}%` }}></div>
                          </div>
                        </td>
                      </tr>
                      {expandedBehavior === row.name && (
                        <tr className="bg-muted/30 border-b">
                          <td colSpan={6} className="px-4 py-3">
                            <div className="flex items-center gap-4 text-xs text-muted-foreground">
                              <span>Top: Sarah (4.5), Marcus (4.1), Carlos (3.9)</span>
                              <span className="flex-1 border-t border-dashed border-border mx-2"></span>
                              <span>Bottom: Layla (1.2), Tyler (1.5), Devon (1.6)</span>
                            </div>
                          </td>
                        </tr>
                      )}
                    </React.Fragment>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>
        </div>

        {/* Zone 5: Coaching Queue & Winning Patterns */}
        <div className="flex flex-col lg:flex-row gap-6 px-6 pb-6">
          
          {/* Left: Coaching Queue */}
          <div className="flex-1 lg:w-[50%] space-y-4">
            <div>
              <h3 className="font-bold text-lg">Coaching Queue</h3>
              <p className="text-sm text-muted-foreground">Ranked by revenue at risk × likelihood of miss.</p>
            </div>
            
            {COACHING_QUEUE.map((item, i) => (
              <Card key={i} className={`border-l-4 ${item.urgency === 'Urgent' ? 'border-l-rose-500' : 'border-l-amber-500'}`}>
                <div className="p-4 cursor-pointer flex justify-between items-center" onClick={() => setExpandedQueue({...expandedQueue, [item.id]: !expandedQueue[item.id]})}>
                  <div className="flex items-center gap-3">
                    <div className="font-bold text-foreground">{item.repName}</div>
                    <div className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded ${
                      item.type === 'Structural' ? 'bg-slate-100 text-slate-700' : 
                      item.type === 'Execution' ? 'bg-blue-50 text-blue-700' :
                      item.type === 'Forecast' ? 'bg-fuchsia-50 text-fuchsia-700' : 'bg-green-50 text-green-700'
                    }`}>
                      {item.icon} {item.type}
                    </div>
                  </div>
                  <div className="flex items-center gap-4">
                    <span className="text-sm font-medium text-foreground">${(item.revenue/1000).toFixed(0)}K at risk</span>
                    {expandedQueue[item.id] ? <ChevronUp className="w-4 h-4 text-muted-foreground" /> : <ChevronDown className="w-4 h-4 text-muted-foreground" />}
                  </div>
                </div>
                
                {expandedQueue[item.id] && (
                  <CardContent className="px-4 pb-4 pt-0 text-sm">
                    <div className="bg-muted/50 p-3 rounded text-foreground mb-3 border border-border">
                      <span className="font-bold text-rose-600 mr-2">Signal:</span>
                      {item.signal}
                    </div>
                    <div className="flex items-start gap-2 mb-3 text-teams-accent">
                      <ArrowUpRight className="w-4 h-4 mt-0.5" />
                      <div>
                        <span className="font-bold block text-foreground">Recommended Action</span>
                        {item.action}
                      </div>
                    </div>
                    <div className="flex items-center justify-between mt-4">
                      <div className="text-xs text-muted-foreground">
                        Last 1:1: {item.lastNote}
                      </div>
                      <div className="flex gap-2">
                        <button className="text-xs font-medium text-muted-foreground hover:text-foreground px-3 py-1.5 border rounded transition-colors bg-card">
                          Log Coaching Note
                        </button>
                        <button className="text-xs font-bold text-white bg-teams-accent hover:bg-teams-accent/90 px-3 py-1.5 rounded transition-colors">
                          Schedule 1:1
                        </button>
                      </div>
                    </div>
                  </CardContent>
                )}
              </Card>
            ))}
          </div>

          {/* Right: Winning Patterns */}
          <div className="flex-1 lg:w-[50%] space-y-4">
            <div>
              <h3 className="font-bold text-lg">What's Driving Wins This Quarter</h3>
              <p className="text-sm text-muted-foreground">Closed won deals · Q2 2026 · Sourced from deal + Gong records</p>
            </div>
            <div className="grid gap-3">
              {WINNING_PATTERNS.map((pattern, i) => (
                <div key={i} className="bg-card border p-4 rounded-lg hover:shadow-sm transition-shadow cursor-pointer flex items-start gap-3">
                  <div className="w-6 h-6 rounded-full bg-emerald-500/10 text-emerald-600 flex items-center justify-center font-bold text-xs shrink-0 mt-0.5">
                    {i + 1}
                  </div>
                  <div>
                    <h4 className="font-bold text-foreground text-sm">{pattern.title}</h4>
                    <p className="text-muted-foreground text-xs mt-1">{pattern.detail}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
          
        </div>

        {/* Zone 6: Cohort Strip */}
        <div className="px-6 pb-6">
          <Card className="overflow-hidden">
            <div 
              className="p-4 border-b flex justify-between items-center bg-muted/20 cursor-pointer"
              onClick={() => setExpandedCohort(!expandedCohort)}
            >
              <h3 className="font-bold text-lg">Performance by Cohort</h3>
              <span className="text-muted-foreground flex items-center gap-1 text-sm font-medium">
                {expandedCohort ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                {expandedCohort ? 'Collapse' : 'Expand'}
              </span>
            </div>
            
            {expandedCohort && (
              <CardContent className="p-0 flex flex-col md:flex-row divide-y md:divide-y-0 md:divide-x border-t">
                {/* Tenure */}
                <div className="flex-1 p-4">
                  <h4 className="text-xs font-bold uppercase text-muted-foreground mb-3">By Tenure Band</h4>
                  <table className="w-full text-sm">
                    <tbody>
                      {COHORT_TENURE.map((row, i) => (
                        <tr key={i} className="border-b last:border-0 border-muted">
                          <td className="py-2 text-foreground">{row.band}</td>
                          <td className="py-2 text-right text-muted-foreground">{row.reps} reps</td>
                          <td className="py-2 text-right font-medium">{row.att}%</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                {/* Segment */}
                <div className="flex-1 p-4">
                  <h4 className="text-xs font-bold uppercase text-muted-foreground mb-3">By Segment</h4>
                  <table className="w-full text-sm">
                    <tbody>
                      {COHORT_SEGMENT.map((row, i) => (
                        <tr key={i} className="border-b last:border-0 border-muted">
                          <td className="py-2 text-foreground">{row.band}</td>
                          <td className="py-2 text-right text-muted-foreground">{row.reps} reps</td>
                          <td className="py-2 text-right font-medium">{row.att}%</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                {/* Source */}
                <div className="flex-1 p-4">
                  <h4 className="text-xs font-bold uppercase text-muted-foreground mb-3">By Source Mix</h4>
                  <table className="w-full text-sm">
                    <tbody>
                      {COHORT_SOURCE.map((row, i) => (
                        <tr key={i} className="border-b last:border-0 border-muted">
                          <td className="py-2 text-foreground">{row.band}</td>
                          <td className="py-2 text-right text-emerald-600">{row.win}%</td>
                          <td className="py-2 text-right text-muted-foreground">{row.size}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </CardContent>
            )}
          </Card>
        </div>

      </div>

      {/* Slide-out Rep Drawer */}
      {selectedRep && (
        <div className="absolute inset-y-0 right-0 w-full max-w-md bg-card shadow-2xl border-l flex flex-col z-50 animate-in slide-in-from-right duration-200">
          <div className="p-6 border-b flex justify-between items-start bg-muted/20">
            <div className="flex items-center gap-4">
              <div className="w-14 h-14 rounded-full bg-teams-accent/10 flex items-center justify-center text-teams-accent font-bold text-xl">
                {selectedRep.name.split(' ').map((n: string) => n[0]).join('')}
              </div>
              <div>
                <h2 className="text-xl font-bold">{selectedRep.name}</h2>
                <p className="text-sm text-muted-foreground">{selectedRep.tenure} tenure · Quota: ${selectedRep.quota}K</p>
              </div>
            </div>
            <button onClick={() => setSelectedRep(null)} className="p-2 hover:bg-muted rounded-full text-muted-foreground">
              <span className="sr-only">Close</span>
              &times;
            </button>
          </div>
          
          <div className="p-6 overflow-y-auto flex-1 space-y-6">
            <div>
              <h3 className="text-sm font-bold uppercase text-muted-foreground mb-3">Performance Overview</h3>
              <div className="grid grid-cols-2 gap-4">
                <div className="bg-muted/30 p-3 rounded border">
                  <div className="text-xs text-muted-foreground mb-1">Attainment</div>
                  <div className={`text-xl font-bold ${selectedRep.attainment >= 100 ? 'text-emerald-500' : selectedRep.attainment >= 70 ? 'text-amber-500' : 'text-rose-500'}`}>
                    {selectedRep.attainment}%
                  </div>
                </div>
                <div className="bg-muted/30 p-3 rounded border">
                  <div className="text-xs text-muted-foreground mb-1">Coverage</div>
                  <div className="text-xl font-bold">{selectedRep.coverage}×</div>
                </div>
              </div>
            </div>

            <div>
              <h3 className="text-sm font-bold uppercase text-muted-foreground mb-3">Top Active Deals</h3>
              <div className="space-y-2">
                <div className="text-sm border p-3 rounded bg-card flex justify-between items-center">
                  <div>
                    <div className="font-bold">GlobalTech Upgrade</div>
                    <div className="text-xs text-muted-foreground">Demo Complete · $120K</div>
                  </div>
                  <span className="text-amber-500 font-bold text-xs bg-amber-500/10 px-2 py-1 rounded">Risk: High</span>
                </div>
                <div className="text-sm border p-3 rounded bg-card flex justify-between items-center">
                  <div>
                    <div className="font-bold">Stark Industries</div>
                    <div className="text-xs text-muted-foreground">Proposal · $85K</div>
                  </div>
                  <span className="text-emerald-500 font-bold text-xs bg-emerald-500/10 px-2 py-1 rounded">Risk: Low</span>
                </div>
              </div>
            </div>
            
            <div className="bg-amber-500/10 border border-amber-500/20 p-4 rounded-lg">
              <h3 className="text-sm font-bold text-amber-700 mb-2 flex items-center gap-2">
                <AlertTriangle className="w-4 h-4" /> Coaching Flag
              </h3>
              <p className="text-sm text-amber-900 leading-relaxed">
                {selectedRep.flag.includes('Watch') || selectedRep.flag.includes('Urgent') ? 
                  "Metrics indicate potential issues. Please review deal freshness and pipeline generation activities." : 
                  "Performance is tracking well. Focus on moving late-stage deals to closure."}
              </p>
            </div>
          </div>
          
          <div className="p-6 border-t bg-muted/10">
            <button className="w-full bg-teams-accent hover:bg-teams-accent/90 text-white font-bold py-3 px-4 rounded-md transition-colors flex justify-center items-center gap-2">
              <Calendar className="w-4 h-4" /> Schedule 1:1 Coaching
            </button>
          </div>
        </div>
      )}
      
      {/* Drawer Backdrop */}
      {selectedRep && (
        <div 
          className="absolute inset-0 bg-background/50 backdrop-blur-sm z-40" 
          onClick={() => setSelectedRep(null)}
        />
      )}
    </div>
  );
}
