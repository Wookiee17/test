import React, { useState, useMemo } from 'react';
import { BarChart, Bar, XAxis, YAxis, Tooltip as RechartsTooltip, ResponsiveContainer, Cell, ReferenceLine, CartesianGrid } from 'recharts';
import { CheckCircle2, AlertTriangle, ArrowUpRight, ChevronDown, ChevronUp, AlertCircle, Info } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

const INITIAL_DEALS = [
  { id: '1', name: 'Acme Corp', stage: 'Negotiation', amount: 120000, closeDate: 'May 31', risk: 4, lastTouchDays: 1, inCommit: true },
  { id: '2', name: 'DataSync Co', stage: 'Negotiation', amount: 65000, closeDate: 'May 28', risk: 5, lastTouchDays: 0, inCommit: true },
  { id: '3', name: 'Bravo Industries', stage: 'Proposal Sent', amount: 95000, closeDate: 'Jun 15', risk: 2, lastTouchDays: 8, inCommit: true },
  { id: '4', name: 'Contoso Ltd', stage: 'Demo Complete', amount: 80000, closeDate: 'Jun 30', risk: 4, lastTouchDays: 2, inCommit: true },
  { id: '5', name: 'Echo Systems', stage: 'Proposal Sent', amount: 55000, closeDate: 'Jun 20', risk: 3, lastTouchDays: 5, inCommit: false, category: 'Best Case' },
  { id: '6', name: 'Frontier AI', stage: 'Demo Complete', amount: 45000, closeDate: 'Jun 28', risk: 2, lastTouchDays: 11, inCommit: false, category: 'Upside' },
  { id: '7', name: 'Graystone Corp', stage: 'Qualification', amount: 40000, closeDate: 'Jun 30', risk: 1, lastTouchDays: 14, inCommit: false, category: 'Upside' },
];

const WATERFALL_DATA = [
  { name: 'Open Pipeline', value: 1176000, color: 'var(--muted)', category: 'All' },
  { name: 'Weighted Pipeline', value: 694400, color: '#3B82F6', category: 'All' },
  { name: 'Commit', value: 480000, color: '#1E40AF', category: 'Commit' },
  { name: 'Best Case', value: 612000, color: '#0D9488', category: 'Best Case' },
  { name: 'Upside', value: 784000, color: '#99F6E4', category: 'Upside' },
];

const SUBMISSION_HISTORY = [
  { period: "Q3 '25", submitted: 440000, actual: 430000, status: 'Within 3%', statusColor: 'text-emerald-500', isUnder: false, details: '3 deals slipped, 1 deal pulled forward, net -$10K vs submitted.' },
  { period: "Q4 '25", submitted: 520000, actual: 612000, status: 'Under-called by $92K', statusColor: 'text-amber-500', isUnder: true, details: '1 large deal unexpectedly closed in late Dec.' },
  { period: "Q1 '26", submitted: 380000, actual: 340000, status: 'Over-called by $40K', statusColor: 'text-amber-500', isUnder: false, details: '1 deal slipped into Q2, resulting in miss.' },
  { period: "Q2 '26", submitted: 480000, actual: null, status: 'In progress', statusColor: 'text-teams-accent', isUnder: false, details: 'Currently tracking.' },
];

const DIFF_DATA = [
  { type: 'Moved into Commit', deal: 'Contoso Ltd moved from Best Case → Commit', impact: 80000 },
  { type: 'Amount increased', deal: 'Acme Corp expanded from $100K → $120K', impact: 20000 },
  { type: 'Slipped out', deal: 'Helix Group slipped from Commit → Best Case (close date pushed to Jul 15)', impact: -55000 },
];

const formatCurrency = (val: number) => `$${val.toLocaleString()}`;

export default function ForecastCommitTab() {
  const [activePeriod, setActivePeriod] = useState('All Quarter');
  const [activeFilter, setActiveFilter] = useState<string | null>(null);
  const [toggledDeals, setToggledDeals] = useState<Record<string, boolean>>(
    INITIAL_DEALS.filter(d => d.inCommit).reduce((acc, d) => ({ ...acc, [d.id]: true }), {})
  );
  const [isDiffExpanded, setIsDiffExpanded] = useState(false);
  const [expandedHistoryRow, setExpandedHistoryRow] = useState<string | null>(null);
  const [isSubmitModalOpen, setIsSubmitModalOpen] = useState(false);
  const [adjustedCommitOverride, setAdjustedCommitOverride] = useState<number | null>(null);
  
  const commitDeals = INITIAL_DEALS.filter(d => d.inCommit);
  const adjustedCommit = useMemo(() => {
    return commitDeals.reduce((sum, deal) => sum + (toggledDeals[deal.id] ? deal.amount : 0), 0);
  }, [toggledDeals, commitDeals]);
  
  const displayedCommit = adjustedCommitOverride !== null ? adjustedCommitOverride : 480000;
  
  const renderRiskDots = (score: number) => {
    return (
      <div className="flex gap-0.5">
        {[1, 2, 3, 4, 5].map(i => (
          <div key={i} className={`w-2 h-2 rounded-full ${i <= score ? 'bg-primary' : 'bg-muted'}`} />
        ))}
      </div>
    );
  };

  const filteredDeals = INITIAL_DEALS.filter(deal => {
    if (!activeFilter) return true;
    if (activeFilter === 'Commit') return deal.inCommit;
    if (activeFilter === 'Best Case') return deal.inCommit || deal.category === 'Best Case';
    if (activeFilter === 'Upside') return true;
    return true;
  });

  const missingFromCommit = 480000 - adjustedCommit;
  const isBravoSlipped = !toggledDeals['3']; // Bravo Industries ID
  
  return (
    <div className="flex-1 overflow-y-auto w-full h-full bg-background text-foreground font-sans">
      <div className="flex flex-col min-h-full">
        {/* Zone 1: Header */}
        <div className="flex items-center justify-between p-6 bg-card border-b">
          <div className="flex bg-muted p-1 rounded-lg">
            {['Apr', 'May', 'Jun', 'All Quarter'].map(period => (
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
          
          <div className="flex items-center gap-4">
            <select className="bg-card border text-sm rounded-md px-3 py-2 outline-none">
              <option>All Pipelines</option>
            </select>
            <div className="flex flex-col items-end">
              <button 
                onClick={() => setIsSubmitModalOpen(true)}
                className="bg-teams-accent hover:bg-teams-accent/90 text-white font-bold py-2 px-4 rounded-md transition-colors"
              >
                Submit Forecast
              </button>
              <span className="text-xs text-muted-foreground mt-1">Last submitted May 9 · 6 days ago</span>
            </div>
          </div>
        </div>

        {/* Zone 4: Diff Strip */}
        <div className="bg-card border-b">
          <button 
            onClick={() => setIsDiffExpanded(!isDiffExpanded)}
            className="w-full flex items-center justify-between p-3 px-6 text-sm font-medium hover:bg-muted/50 transition-colors"
          >
            <span className="flex items-center gap-2">
              <AlertCircle className="w-4 h-4 text-teams-accent" />
              What changed since your last submission
            </span>
            <span className="text-muted-foreground flex items-center gap-1">
              {isDiffExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
              {isDiffExpanded ? 'Collapse' : 'Expand'}
            </span>
          </button>
          
          {isDiffExpanded && (
            <div className="p-6 pt-0 bg-muted/30 border-t">
              <div className="space-y-3 mt-4">
                {DIFF_DATA.map((diff, i) => (
                  <div key={i} className="flex items-center justify-between text-sm">
                    <div className="flex items-center gap-3">
                      <span className={`w-5 h-5 rounded-full flex items-center justify-center text-xs font-bold ${diff.impact > 0 ? 'bg-emerald-500/20 text-emerald-500' : 'bg-rose-500/20 text-rose-500'}`}>
                        {diff.impact > 0 ? '+' : '-'}
                      </span>
                      <span className="text-muted-foreground">{diff.deal}</span>
                    </div>
                    <span className={`font-medium ${diff.impact > 0 ? 'text-emerald-500' : 'text-rose-500'}`}>
                      {diff.impact > 0 ? '+' : ''}{formatCurrency(diff.impact)}
                    </span>
                  </div>
                ))}
              </div>
              <div className="mt-4 pt-3 border-t flex justify-end text-sm font-bold">
                Net: <span className="text-emerald-500 ml-2">+$45,000</span>
              </div>
            </div>
          )}
        </div>

        {/* Zone 2: Six-Tile Number Strip */}
        <div className="p-6 pb-0 grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
          {[
            { label: 'Commit', val: formatCurrency(displayedCommit), sub: '↑ +$45K from May 9 submission' },
            { label: 'Best Case', val: '$612,000', sub: '$132K above commit' },
            { label: 'Upside', val: '$784,000', sub: 'If all open deals close' },
            { label: 'Quota', val: '$600,000', sub: '30% attained ($180K closed won)' },
            { label: 'Coverage', val: '2.8×', sub: 'Pipeline vs remaining quota', color: 'text-amber-500' },
            { label: 'Gap to Close', val: '$420,000', sub: '$60K/week needed · 7 weeks left', color: 'text-rose-500' },
          ].map((tile, i) => (
            <Card key={i} className="flex flex-col">
              <CardContent className="p-4 flex flex-col h-full">
                <span className="text-sm text-muted-foreground font-medium mb-1">{tile.label}</span>
                <span className={`text-2xl font-bold ${tile.color || 'text-foreground'}`}>{tile.val}</span>
                <span className="text-xs text-muted-foreground mt-2">{tile.sub}</span>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Zone 3: Main Content */}
        <div className="flex flex-col lg:flex-row gap-6 p-6">
          
          {/* Left Column (65%) */}
          <div className="flex-1 lg:w-[65%] space-y-6">
            
            {/* Section A: Contributor Waterfall */}
            <Card className="hidden md:block">
              <CardHeader className="pb-2">
                <CardTitle className="text-lg">Pipeline Contributor Waterfall</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="h-64 w-full cursor-pointer mt-4">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={WATERFALL_DATA} margin={{ top: 20, right: 30, left: 20, bottom: 5 }} onClick={(data) => {
                      if (data && data.activePayload) {
                        setActiveFilter(data.activePayload[0].payload.category);
                      } else {
                        setActiveFilter(null);
                      }
                    }}>
                      <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="hsl(var(--border))" />
                      <XAxis dataKey="name" tick={{ fontSize: 12, fill: 'hsl(var(--muted-foreground))' }} axisLine={false} tickLine={false} />
                      <YAxis tickFormatter={(val) => `$${val/1000}K`} tick={{ fontSize: 12, fill: 'hsl(var(--muted-foreground))' }} axisLine={false} tickLine={false} />
                      <RechartsTooltip cursor={{fill: 'var(--muted)'}} formatter={(value: number) => formatCurrency(value)} contentStyle={{ backgroundColor: 'hsl(var(--card))', borderColor: 'hsl(var(--border))' }} />
                      <ReferenceLine y={600000} stroke="hsl(var(--destructive))" strokeDasharray="3 3" label={{ position: 'top', value: 'Quota', fill: 'hsl(var(--destructive))', fontSize: 12 }} />
                      <Bar dataKey="value" radius={[4, 4, 0, 0]}>
                        {WATERFALL_DATA.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={entry.color.startsWith('var') ? `hsl(${entry.color})` : entry.color} />
                        ))}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                </div>
                {activeFilter && (
                  <div className="mt-2 text-sm text-teams-accent flex justify-between items-center">
                    <span>Filtering table by: {activeFilter}</span>
                    <button onClick={() => setActiveFilter(null)} className="text-muted-foreground hover:text-foreground underline">Clear filter</button>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Section B: Deal Contributors Table */}
            <Card className="overflow-hidden">
              <div className="p-4 border-b flex justify-between items-center bg-muted/20">
                <h3 className="font-bold text-lg">Deal Contributors</h3>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-sm text-left">
                  <thead className="bg-muted/20 text-muted-foreground border-b">
                    <tr>
                      <th className="px-4 py-3 font-medium">Deal</th>
                      <th className="px-4 py-3 font-medium">Stage</th>
                      <th className="px-4 py-3 font-medium text-right">Amount</th>
                      <th className="px-4 py-3 font-medium">Close Date</th>
                      <th className="px-4 py-3 font-medium">Risk</th>
                      <th className="px-4 py-3 font-medium">Last Touch</th>
                      <th className="px-4 py-3 font-medium">In Commit</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredDeals.map(deal => (
                      <tr key={deal.id} className="border-b hover:bg-muted/50 group">
                        <td className="px-4 py-3 font-medium flex items-center justify-between">
                          {deal.name}
                          <ArrowUpRight className="w-4 h-4 text-teams-accent opacity-0 group-hover:opacity-100 cursor-pointer" />
                        </td>
                        <td className="px-4 py-3 text-muted-foreground">{deal.stage}</td>
                        <td className="px-4 py-3 text-right font-medium">{formatCurrency(deal.amount)}</td>
                        <td className="px-4 py-3 text-muted-foreground">{deal.closeDate}</td>
                        <td className="px-4 py-3">
                          <div className="flex items-center gap-2">
                            {renderRiskDots(deal.risk)}
                            {deal.risk <= 2 && <AlertTriangle className="w-3 h-3 text-rose-500" />}
                          </div>
                        </td>
                        <td className={`px-4 py-3 ${deal.lastTouchDays > 7 ? 'text-amber-500 font-medium bg-amber-500/10' : 'text-muted-foreground'}`}>
                          {deal.lastTouchDays === 0 ? 'Today' : `${deal.lastTouchDays} days ago`}
                        </td>
                        <td className="px-4 py-3">
                          {deal.inCommit ? (
                            <span className="inline-flex items-center gap-1 text-emerald-500 bg-emerald-500/10 px-2 py-1 rounded text-xs font-medium">
                              <CheckCircle2 className="w-3 h-3" /> Yes
                            </span>
                          ) : (
                            <span className="text-muted-foreground text-xs">{deal.category}</span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </Card>

            {/* Section C: Scenario Simulator */}
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-lg">What if deals slip?</CardTitle>
                <p className="text-sm text-muted-foreground">Toggle deals off to simulate impact on your commit</p>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-3 mb-6">
                  {commitDeals.map(deal => (
                    <div key={deal.id} className="flex items-center justify-between p-2 rounded hover:bg-muted/50 border border-transparent hover:border-border">
                      <div className="flex items-center gap-3">
                        <label className="relative inline-flex items-center cursor-pointer">
                          <input 
                            type="checkbox" 
                            className="sr-only peer" 
                            checked={toggledDeals[deal.id]}
                            onChange={(e) => setToggledDeals({...toggledDeals, [deal.id]: e.target.checked})}
                          />
                          <div className="w-9 h-5 bg-muted peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-teams-accent"></div>
                        </label>
                        <span className={`text-sm font-medium ${!toggledDeals[deal.id] ? 'text-muted-foreground line-through' : 'text-foreground'}`}>{deal.name}</span>
                      </div>
                      <span className={`text-sm ${!toggledDeals[deal.id] ? 'text-muted-foreground' : 'font-medium'}`}>{formatCurrency(deal.amount)}</span>
                    </div>
                  ))}
                </div>
                
                <div className="bg-muted/30 p-4 rounded-lg border">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-muted-foreground font-medium">Adjusted Commit:</span>
                    <span className="text-xl font-bold">{formatCurrency(adjustedCommit)}</span>
                  </div>
                  <div className="flex items-center justify-between mb-4">
                    <span className="text-muted-foreground font-medium">New Gap:</span>
                    <span className="text-rose-500 font-bold">{formatCurrency(600000 - adjustedCommit)}</span>
                  </div>
                  <div className="p-3 bg-teams-accent/10 text-teams-accent text-sm rounded border border-teams-accent/20 flex items-start gap-2">
                    <Info className="w-4 h-4 mt-0.5 shrink-0" />
                    {isBravoSlipped ? 
                      "If Bravo slips, your defensible commit is $385K. Recommend submitting $400K." : 
                      missingFromCommit > 0 ? 
                      `If selected deals slip, your commit drops to ${formatCurrency(adjustedCommit)}. Consider moving Upside deals to Commit.` :
                      "Your current commit is defensible based on historical win rates."
                    }
                  </div>
                </div>
              </CardContent>
            </Card>
            
          </div>

          {/* Right Column (35%) */}
          <div className="flex-1 lg:w-[35%] space-y-6">
            
            {/* Section F: Manager Feedback */}
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-lg">Manager Feedback</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex items-start gap-3 mb-4 mt-2">
                  <div className="w-10 h-10 rounded-full bg-primary/10 text-primary font-bold flex items-center justify-center shrink-0">
                    AS
                  </div>
                  <div>
                    <div className="flex items-baseline gap-2">
                      <span className="font-bold text-sm">Ankur Sawal</span>
                      <span className="text-xs text-muted-foreground">May 11, 2:34 PM</span>
                    </div>
                    <p className="text-sm text-foreground/90 mt-1">
                      Looks conservative to me. Push Acme to close this week and I think you're at $530K. Let's discuss on Friday call.
                    </p>
                  </div>
                </div>
                
                {adjustedCommitOverride !== 530000 && (
                  <div className="bg-primary/10 border border-primary/20 p-3 rounded-lg text-sm mb-4 flex items-center justify-between">
                    <div>
                      <span className="font-bold block mb-0.5">Manager Override</span>
                      Ankur adjusted your call to $530,000 (+$50K override)
                    </div>
                  </div>
                )}
                
                <div className="flex gap-2">
                  <button className="flex-1 bg-card border hover:bg-muted/50 font-medium py-2 rounded text-sm transition-colors">
                    Reply to Ankur
                  </button>
                  {adjustedCommitOverride !== 530000 && (
                    <button 
                      onClick={() => setAdjustedCommitOverride(530000)}
                      className="flex-1 bg-primary hover:bg-primary/90 text-primary-foreground font-medium py-2 rounded text-sm transition-colors"
                    >
                      Accept Adjusted Call
                    </button>
                  )}
                </div>
              </CardContent>
            </Card>

            {/* Section D: Track Record */}
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-lg">Your Track Record</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4 mt-2">
                  <div className="flex justify-between items-center pb-4 border-b">
                    <span className="text-sm font-medium text-muted-foreground">Forecast Accuracy</span>
                    <div className="text-right">
                      <div className="font-bold flex items-center justify-end gap-1 text-emerald-500">
                        87% <ArrowUpRight className="w-3 h-3" />
                      </div>
                      <div className="text-xs text-muted-foreground">Team median: 82%</div>
                    </div>
                  </div>
                  <div className="flex justify-between items-center pb-4 border-b">
                    <span className="text-sm font-medium text-muted-foreground">Forecast Bias</span>
                    <div className="text-right flex flex-col items-end">
                      <div className="font-bold">−$12K</div>
                      <div className="text-xs text-muted-foreground mt-1">You tend to under-call slightly</div>
                      <div className="w-24 h-1.5 bg-muted rounded-full mt-1.5 relative overflow-hidden">
                        <div className="absolute top-0 bottom-0 left-1/2 w-4 bg-teams-accent -ml-4 rounded-full"></div>
                        <div className="absolute top-0 bottom-0 left-1/2 w-[1px] bg-muted-foreground/50"></div>
                      </div>
                    </div>
                  </div>
                  <div className="flex justify-between items-center pb-4 border-b">
                    <span className="text-sm font-medium text-muted-foreground">Slip Rate</span>
                    <div className="text-right">
                      <div className="font-bold text-amber-500">23%</div>
                      <div className="text-xs text-muted-foreground">Avg 14 days late when deals do slip</div>
                    </div>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm font-medium text-muted-foreground">Submissions</span>
                    <div className="text-right">
                      <div className="font-bold flex items-center justify-end gap-1">
                        On time 3/3 this year <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                      </div>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Section E: Submission History */}
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-lg">Submission History</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="relative border-l-2 ml-3 mt-4 space-y-6">
                  {SUBMISSION_HISTORY.map((hist, i) => (
                    <div key={i} className="relative pl-6">
                      <div className={`absolute -left-[9px] top-1 w-4 h-4 rounded-full border-2 border-background ${hist.actual === null ? 'bg-teams-accent' : 'bg-muted-foreground'}`}></div>
                      <div 
                        className="cursor-pointer group"
                        onClick={() => setExpandedHistoryRow(expandedHistoryRow === hist.period ? null : hist.period)}
                      >
                        <div className="flex justify-between items-start">
                          <div className="font-medium text-sm group-hover:text-teams-accent transition-colors">{hist.period}</div>
                          <div className="text-right text-sm">
                            <div className="font-bold">{formatCurrency(hist.submitted)}</div>
                            <div className={`text-xs ${hist.statusColor}`}>{hist.status}</div>
                          </div>
                        </div>
                        
                        {expandedHistoryRow === hist.period && (
                          <div className="mt-2 text-xs text-muted-foreground bg-muted/50 p-2 rounded border">
                            {hist.details}
                          </div>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
            
          </div>
        </div>
      </div>

      {/* Modal Overlay */}
      {isSubmitModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-background/80 backdrop-blur-sm px-4">
          <div className="bg-card rounded-lg shadow-xl w-full max-w-md overflow-hidden border">
            <div className="px-6 py-4 border-b">
              <h3 className="font-bold text-lg">Submit Forecast</h3>
            </div>
            <div className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-medium text-foreground mb-1">Commit Amount</label>
                <div className="relative">
                  <span className="absolute left-3 top-2.5 text-muted-foreground">$</span>
                  <input 
                    type="number" 
                    className="w-full pl-8 pr-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-teams-accent bg-background"
                    defaultValue={displayedCommit}
                  />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-foreground mb-1">Rationale / Notes</label>
                <textarea 
                  className="w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-teams-accent min-h-[100px] bg-background"
                  placeholder="Explain your changes or risks..."
                ></textarea>
              </div>
            </div>
            <div className="px-6 py-4 bg-muted/30 border-t flex justify-end gap-3">
              <button 
                onClick={() => setIsSubmitModalOpen(false)}
                className="px-4 py-2 text-sm font-medium hover:bg-muted rounded-md transition-colors border"
              >
                Cancel
              </button>
              <button 
                onClick={() => {
                  setIsSubmitModalOpen(false);
                  alert('Forecast submitted successfully.');
                }}
                className="px-4 py-2 text-sm font-bold text-white bg-teams-accent hover:bg-teams-accent/90 rounded-md transition-colors"
              >
                Confirm Submission
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
