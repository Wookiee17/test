import React, { useState } from 'react';
import { ChevronDown, ChevronUp, Mail, Video, FileText, Activity, BrainCircuit, TrendingUp, Sparkles, CheckCircle2 } from 'lucide-react';
import '@/styles/cro-command-center.css';

interface SignalSource {
  type: 'meeting' | 'email' | 'log' | 'conversation';
  title: string;
  date: string;
}

interface Signal {
  id: string;
  type: 'BEHAVIORAL' | 'COMPETITIVE' | 'ORGANIZATIONAL' | 'MARKET';
  headline: string;
  insight: string;
  recommendation: string;
  sourceText: string;
  sources: SignalSource[];
}

const ActivityDonut: React.FC<{ pct: number }> = ({ pct }) => {
  const radius = 14;
  const circumference = 2 * Math.PI * radius;
  const displayPct = Math.min(pct, 100);
  const offset = circumference - (displayPct / 100) * circumference;
  const color = pct > 80 ? '#10b981' : pct > 60 ? '#f59e0b' : '#f43f5e';
  const isFilled = pct >= 100;

  return (
    <div className="activity-donut-container">
      <svg viewBox="0 0 36 36" className="activity-donut-svg">
        <circle 
          cx="18" cy="18" r={radius} 
          fill={isFilled ? `${color}20` : "transparent"} 
          stroke="rgba(255,255,255,0.05)" 
          strokeWidth="3" 
        />
        <circle 
          cx="18" cy="18" r={radius} 
          fill={isFilled ? color : "transparent"} 
          stroke={isFilled ? 'transparent' : color} 
          strokeWidth={isFilled ? "0" : "3"} 
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          strokeLinecap="round"
          style={{ transition: 'all 0.5s ease' }}
        />
      </svg>
      <div className="activity-donut-label">
        <span className="text-[10px] font-extrabold leading-[1] text-white">{pct}%</span>
      </div>
    </div>
  );
};

const SegmentDonut: React.FC<{ pct: number; color: string; label: string }> = ({ pct, color, label }) => {
  const radius = 16;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (pct / 100) * circumference;

  return (
    <div className="segment-donut-box">
      <div className="donut-container">
        <svg viewBox="0 0 36 36" className="donut-svg">
          <circle 
            className="donut-ring" 
            cx="18" cy="18" r={radius} 
            fill="transparent" 
            stroke="rgba(255,255,255,0.05)" 
            strokeWidth="3.5" 
          />
          <circle 
            className="donut-segment" 
            cx="18" cy="18" r={radius} 
            fill="transparent" 
            stroke={color} 
            strokeWidth="3.5" 
            strokeDasharray={circumference}
            strokeDashoffset={offset}
            strokeLinecap="round"
            style={{ transition: 'stroke-dashoffset 0.5s ease' }}
          />
        </svg>
        <div className="donut-content">
          <span className="donut-pct" style={{ color }}>{pct}%</span>
        </div>
      </div>
      <span className="donut-label">{label}</span>
    </div>
  );
};

const CROCommandCenter: React.FC = () => {
  const [expandedSignals, setExpandedSignals] = useState<Set<string>>(new Set());

  const toggleSignal = (id: string) => {
    const newExpanded = new Set(expandedSignals);
    if (newExpanded.has(id)) {
      newExpanded.delete(id);
    } else {
      newExpanded.add(id);
    }
    setExpandedSignals(newExpanded);
  };

  const signals: Signal[] = [
    {
      id: 'signal-1',
      type: 'BEHAVIORAL',
      headline: "Executive participation up 24% in healthcare",
      insight: "Deals with C-suite involvement in first 30 days are closing at 2.1x the rate of rep-only deals.",
      recommendation: "Instruct Derek to move the Meridian Health steering committee forward by 10 days.",
      sourceText: "22 meeting transcripts, 8 email threads",
      sources: [
        { type: 'meeting', title: 'Meridian Health: Q2 Steering Committee', date: 'May 14, 2025' },
        { type: 'email', title: 'RE: Coastal Medical - Executive Alignment', date: 'May 14, 2025' },
        { type: 'meeting', title: 'St. Jude: Budget Approval Sync', date: 'May 13, 2025' },
        { type: 'meeting', title: 'Coastal Medical: IT Strategy Review', date: 'May 13, 2025' },
        { type: 'email', title: 'Update on Meridian Health expansion', date: 'May 12, 2025' },
        { type: 'meeting', title: 'Kaiser Permanente: Architecture Deep Dive', date: 'May 12, 2025' },
        { type: 'email', title: 'Follow-up: Board deck for St. Jude', date: 'May 11, 2025' },
        { type: 'meeting', title: 'Executive Briefing: HealthFirst Corp', date: 'May 10, 2025' },
      ]
    },
    {
      id: 'signal-2',
      type: 'COMPETITIVE',
      headline: "Pricing pressure spiking in banking",
      insight: "Competitor mentions increased 15% WoW. Primary competitor: Salesforce and Momentum.io appearing in 4 deals.",
      recommendation: "Deploy the 'Momentum Killer' battlecard to the Banking East team immediately.",
      sourceText: "11 call transcripts, 3 deal rooms",
      sources: [
        { type: 'meeting', title: 'Apex Bank: Pricing Negotiation', date: 'May 14, 2025' },
        { type: 'log', title: 'First National: Competitor comparison uploaded', date: 'May 14, 2025' },
        { type: 'meeting', title: 'Global Finance: Discovery Call', date: 'May 13, 2025' },
        { type: 'email', title: 'RE: Apex Bank - Momentum.io comparison', date: 'May 12, 2025' },
        { type: 'meeting', title: 'Chase Expansion: Competitor Review', date: 'May 11, 2025' },
      ]
    },
    {
      id: 'signal-3',
      type: 'ORGANIZATIONAL',
      headline: "Legal approval cycle adding 12 days",
      insight: "Three Q2 deals are currently in legal review beyond the 7-day SLA. Pattern suggests process bottleneck.",
      recommendation: "Request an emergency triage call with General Counsel to clear the Q2 queue.",
      sourceText: "CRM timestamps, contract logs",
      sources: [
        { type: 'log', title: 'Titan Mfg: Contract v4 legal review delay', date: 'May 14, 2025' },
        { type: 'log', title: 'Apex Bank: Legal review started (Day 8)', date: 'May 13, 2025' },
        { type: 'log', title: 'Healthcare Plus: Final review pending', date: 'May 12, 2025' },
        { type: 'meeting', title: 'Internal Legal Review Sync', date: 'May 10, 2025' },
      ]
    },
    {
      id: 'signal-4',
      type: 'MARKET',
      headline: "Healthcare procurement urgency accelerating",
      insight: "Regulatory deadline pressure is compressing buying cycles in healthcare by estimated 3 weeks.",
      recommendation: "Pull in the 'Close Date' for all healthcare deals in the $100K+ bucket.",
      sourceText: "Industry signals + 6 customer conversations",
      sources: [
        { type: 'conversation', title: 'Meridian Health: Budget cycle update', date: 'May 14, 2025' },
        { type: 'meeting', title: 'Kaiser: Regulatory Compliance Review', date: 'May 13, 2025' },
        { type: 'conversation', title: 'Coastal Medical: Q3 rollout discussion', date: 'May 12, 2025' },
        { type: 'log', title: 'Market Alert: Healthcare regulatory shift', date: 'May 10, 2025' },
      ]
    }
  ];

  return (
    <div className="cro-command-center">
      {/* 1. MINIMAL HEADER BAR (Only AI Pulse) */}
      <header className="cro-header">
        <div className="header-right w-full flex justify-end">
          <div className="ai-pulse">
            <div className="pulse-dot"></div>
            <span>Intelligence refreshed 4 min ago</span>
          </div>
        </div>
      </header>

      {/* 2. AI RECOMMENDATIONS WRAPPER */}
      <section className="ai-recommendations-wrapper">
        <div className="section-header px-6 py-3">
          <div className="flex items-center gap-2">
            <BrainCircuit className="w-4 h-4 text-indigo-400" />
            <span className="section-title">AI Key Action Recommendations</span>
          </div>
        </div>
        
        <div className="priority-action-bar">
          <div className="action-card">
            <div className="flex justify-between items-start">
              <span className="urgency-badge urgency-today">Today</span>
              <div className="flex items-center gap-1.5 text-rose-500 font-bold text-[9px] uppercase tracking-wider">
                <BrainCircuit className="w-3 h-3" />
                AI Priority
              </div>
            </div>
            <h3 className="action-headline">Titan Manufacturing Q2 commit at risk</h3>
            <p className="action-ask top-ask">
              Call CFO David Reyes directly. Frame around cost avoidance, not ROI. Legal has been stalled 9 days.
            </p>
            <div className="action-meta">
              <div className="meta-row">
                <span className="meta-label">Owner</span>
                <span className="meta-value">Derek Moss (VP Sales)</span>
              </div>
              <div className="meta-row">
                <span className="meta-label">Stakes</span>
                <span className="meta-value rose">$420K — largest uncommitted</span>
              </div>
            </div>
          </div>

          <div className="action-card">
            <div className="flex justify-between items-start">
              <span className="urgency-badge urgency-week">This Week</span>
              <div className="flex items-center gap-1.5 text-amber-500 font-bold text-[9px] uppercase tracking-wider">
                <BrainCircuit className="w-3 h-3" />
                AI Priority
              </div>
            </div>
            <h3 className="action-headline">Apex Bank exec sponsor went dark</h3>
            <p className="action-ask top-ask">
              Reach out to Marcus Webb at board level. Sarah needs an air cover intro before Thursday's renewal call.
            </p>
            <div className="action-meta">
              <div className="meta-row">
                <span className="meta-label">Owner</span>
                <span className="meta-value">Sarah Chen (AE)</span>
              </div>
              <div className="meta-row">
                <span className="meta-label">Stakes</span>
                <span className="meta-value">$380K — Jun 28 close in jeopardy</span>
              </div>
            </div>
          </div>

          <div className="action-card">
            <div className="flex justify-between items-start">
              <span className="urgency-badge urgency-week">This Week</span>
              <div className="flex items-center gap-1.5 text-emerald-500 font-bold text-[9px] uppercase tracking-wider">
                <BrainCircuit className="w-3 h-3" />
                AI Priority
              </div>
            </div>
            <h3 className="action-headline">Healthcare vertical momentum — double down</h3>
            <p className="action-ask top-ask">
              Approve Priya's request for two additional BDRs in healthcare. Pipeline velocity is 14% above average.
            </p>
            <div className="action-meta">
              <div className="meta-row">
                <span className="meta-label">Owner</span>
                <span className="meta-value">Priya Nair (Segment Lead)</span>
              </div>
              <div className="meta-row">
                <span className="meta-label">Stakes</span>
                <span className="meta-value text-emerald-500">+$1.2M expansion identified</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 3 & 4. MAIN CONTENT GRID */}
      <main className="cro-main-content">
        <div className="center-content">
          {/* CENTER LEFT - FORECAST CONFIDENCE STACK */}
          <div className="center-left">
            <div className="confidence-section">
              <div className="section-header">
                <div className="flex flex-col gap-0.5">
                  <span className="section-title">Forecast Confidence Stack</span>
                  <span className="text-[10px] font-bold text-gray-500 uppercase tracking-wider">Q2 2025 — 47 days remaining</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="flex flex-col items-end leading-tight">
                    <span className="text-[10px] font-bold text-emerald-500 tracking-tight">2.3x Coverage</span>
                    <span className="text-[8px] font-medium text-gray-500 uppercase tracking-wider">vs 2.1x Hist.</span>
                  </div>
                  <div className="w-5 h-5 rounded-full bg-emerald-500/10 flex items-center justify-center">
                    <TrendingUp className="w-3 h-3 text-emerald-500" />
                  </div>
                </div>
              </div>
              <div className="snapshot-grid mt-3">
                <div className="snapshot-card border-l-2 border-emerald-500">
                  <div className="snapshot-label">Closed Won</div>
                  <div className="snapshot-value emerald">$4.2M</div>
                  <div className="snapshot-target">Target: $3.8M</div>
                </div>
                <div className="snapshot-card border-l-2 border-amber-500">
                  <div className="snapshot-label">Committed</div>
                  <div className="snapshot-value amber">$8.4M</div>
                  <div className="snapshot-target">Target: $11.2M</div>
                </div>
                <div className="snapshot-card border-l-2 border-amber-500">
                  <div className="snapshot-label">Best Case</div>
                  <div className="snapshot-value amber">$10.1M</div>
                  <div className="snapshot-target">Target: $11.2M</div>
                </div>
                <div className="snapshot-card border-l-2 border-rose-500">
                  <div className="snapshot-label">Gap to Target</div>
                  <div className="snapshot-value rose">$2.8M</div>
                  <div className="snapshot-target">To $11.2M Target</div>
                </div>
              </div>
            </div>

            <div className="segment-section">
              <span className="section-title">Segment Breakdown</span>
              <div className="segment-donut-row mt-4">
                {[
                  { label: 'Healthcare', pct: 91, color: '#10b981' }, // Green
                  { label: 'Banking', pct: 61, color: '#f59e0b' },    // Amber
                  { label: 'Manufacturing', pct: 44, color: '#f43f5e' }, // Red
                  { label: 'Fin. Services', pct: 78, color: '#10b981' } // Green
                ].map(seg => (
                  <SegmentDonut key={seg.label} {...seg} />
                ))}
              </div>
            </div>

            <div className="at-risk-deals">
              <span className="section-title">At-Risk Deal List</span>
              <div className="mt-3 overflow-hidden rounded-lg border border-white/5 bg-white/[0.01]">
                <table className="deals-table">
                  <thead>
                    <tr>
                      <th>DEAL</th>
                      <th>VALUE</th>
                      <th>CLOSE</th>
                      <th>RISK</th>
                      <th>OWNER</th>
                    </tr>
                  </thead>
                  <tbody>
                    {[
                      { deal: 'Titan Mfg', val: '$420K', close: 'Jun 30', risk: 'Legal stall — 9d', owner: 'Derek M.', color: '#f43f5e', flag: true },
                      { deal: 'Apex Bank', val: '$380K', close: 'Jun 28', risk: 'Sponsor silent', owner: 'Sarah C.', color: '#f59e0b', flag: true },
                      { deal: 'Meridian Health', val: '$210K', close: 'Jul 5', risk: 'Pricing objection', owner: 'Tom B.', color: '#6b7280', flag: false },
                      { deal: 'First National', val: '$175K', close: 'Jun 25', risk: 'Multi-thread weak', owner: 'Amy K.', color: '#6b7280', flag: false }
                    ].map((d, i) => (
                      <tr key={i}>
                        <td className="font-bold">
                          {d.deal}
                          {d.flag && <span className="cro-flag">CRO</span>}
                        </td>
                        <td>{d.val}</td>
                        <td>{d.close}</td>
                        <td className="text-[11px]">
                          <span className="risk-dot" style={{ backgroundColor: d.color }}></span>
                          {d.risk}
                        </td>
                        <td>{d.owner}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>

          {/* CENTER RIGHT - TEAM HEALTH GRID */}
          <div className="center-right">
            <span className="section-title">Team Health Grid</span>
            <div className="team-insight top-insight">
              <div className="flex items-center gap-2 mb-1">
                <BrainCircuit className="w-3.5 h-3.5" />
                <span className="text-[9px] font-bold uppercase tracking-wider">Strategic Recommendation</span>
              </div>
              Priya Nair is outperforming all peers by 40% on pipeline creation. Amy Kwon's activity decline correlates with three consecutive losses — recommend 1:1 this week.
            </div>
            
            <div className="team-grid">
              {[
                { name: 'Sarah Chen', territory: 'Banking East', pipe: '2.1x', activity: 92, win: '34%', status: 'ON TRACK' },
                { name: 'Derek Moss', territory: 'Manufacturing', pipe: '1.4x', activity: 71, win: '28%', status: 'AT RISK' },
                { name: 'Tom Bradley', territory: 'Mid-Market', pipe: '1.8x', activity: 85, win: '31%', status: 'ON TRACK' },
                { name: 'Amy Kwon', territory: 'Fin. Services', pipe: '1.2x', activity: 68, win: '24%', status: 'NEEDS ATTENTION' },
                { name: 'Priya Nair', territory: 'Healthcare', pipe: '3.1x', activity: 110, win: '41%', status: 'ON TRACK' },
                { name: 'Marcus Lee', territory: 'Banking West', pipe: '1.6x', activity: 79, win: '29%', status: 'AT RISK' }
              ].map((rep, i) => (
                <div key={i} className="rep-card">
                  <div className="rep-header">
                    <div className="rep-info">
                      <h4>{rep.name}</h4>
                      <span>{rep.territory}</span>
                    </div>
                    <span className={`rep-status ${
                      rep.status === 'ON TRACK' ? 'status-track' : 
                      rep.status === 'AT RISK' ? 'status-risk' : 'status-attention'
                    }`}>{rep.status}</span>
                  </div>
                  <div className="rep-metrics">
                    <div className="metric-box">
                      <span className="metric-label">Pipe/Quota</span>
                      <span className="metric-value">{rep.pipe}</span>
                    </div>
                    <div className="metric-box">
                      <span className="metric-label">Win Rate</span>
                      <span className="metric-value">{rep.win}</span>
                    </div>
                    <div className="metric-box flex justify-center items-center">
                      <ActivityDonut pct={rep.activity} />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* 5. RIGHT RAIL - INTEGRATED COMMAND STREAM */}
        <aside className="right-rail">
          <div className="command-stream-container">
            {/* Executive Briefing (Integrated) */}
            <div className="briefing-content">
              <span className="section-title mb-4 block">Executive Briefing</span>
              <div className="flex items-center gap-2 mb-2 text-indigo-400">
                <BrainCircuit className="w-4 h-4" />
                <span className="text-[10px] font-bold uppercase tracking-[0.1em]">AI Strategic Brief</span>
              </div>
              <p className="text-[14px] leading-relaxed text-white/90 font-medium italic mb-6">
                "The quarter is winnable but requires two things: unblocking Titan and Apex Bank in the next 72 hours, and capitalizing on healthcare momentum before the window closes."
              </p>
            </div>

            {/* Intelligence Feed (Continuous) */}
            <div className="feed-items">
              {signals.map((signal) => {
                const isExpanded = expandedSignals.has(signal.id);
                return (
                  <div key={signal.id} className="intelligence-signal px-0">
                    <h4 className="signal-headline">
                      <span className="signal-badge">{signal.type}</span>
                      {signal.headline}
                    </h4>
                    <p className="signal-insight">{signal.insight}</p>
                    
                    <div className="signal-recommendation">
                      <div className="flex items-center gap-1.5 mb-1">
                        <Sparkles className="w-3 h-3 text-indigo-400" />
                        <span className="text-[9px] font-extrabold uppercase tracking-widest text-indigo-400/80">AI Recommended Action</span>
                      </div>
                      <p className="text-[11px] font-semibold text-white/90 leading-snug">
                        {signal.recommendation}
                      </p>
                    </div>

                    <button 
                      onClick={() => toggleSignal(signal.id)}
                      className="signal-source-btn group mt-2"
                    >
                      <div className="flex items-center gap-2">
                        <span className="signal-source">{signal.sourceText}</span>
                        {isExpanded ? <ChevronUp className="w-3 h-3 text-indigo-400" /> : <ChevronDown className="w-3 h-3 text-gray-600 group-hover:text-indigo-400" />}
                      </div>
                    </button>

                    {isExpanded && (
                      <div className="signal-expanded-sources">
                        {signal.sources.map((src, idx) => (
                          <div key={idx} className="source-item">
                            <div className="source-icon-wrap">
                              {src.type === 'meeting' && <Video className="w-3 h-3" />}
                              {src.type === 'email' && <Mail className="w-3 h-3" />}
                              {src.type === 'log' && <FileText className="w-3 h-3" />}
                              {src.type === 'conversation' && <Activity className="w-3 h-3" />}
                            </div>
                            <div className="source-details">
                              <span className="source-title">{src.title}</span>
                              <span className="source-date">{src.date}</span>
                            </div>
                          </div>
                        ))}
                        <div className="source-count-footer">
                          Showing latest {signal.sources.length} of {signal.sourceText.split(' ')[0]} sources
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </aside>
      </main>

      {/* 6. HORIZON BAR (Tightened & 4 Columns) */}
      <footer className="horizon-bar">
        <div className="horizon-column">
          <span className="horizon-header">Closing This Week</span>
          <div className="horizon-items">
            <div className="horizon-item">
              <span className="item-left">Apex Bank</span>
              <span className="item-right">$380K</span>
            </div>
            <div className="horizon-item">
              <span className="item-left">First National</span>
              <span className="item-right">$175K</span>
            </div>
            <div className="horizon-item">
              <span className="item-left">Coastal Med</span>
              <span className="item-right">$95K</span>
            </div>
          </div>
        </div>

        <div className="horizon-column">
          <span className="horizon-header">Immediate Action</span>
          <div className="horizon-items">
            <div className="horizon-item">
              <span className="item-left">Titan Mfg legal escalation</span>
            </div>
            <div className="horizon-item">
              <span className="item-left">Healthcare BDR approval</span>
            </div>
            <div className="horizon-item">
              <span className="item-left">Amy Kwon 1:1 coaching</span>
            </div>
          </div>
        </div>

        <div className="horizon-column">
          <span className="horizon-header">Upcoming High Stakes</span>
          <div className="horizon-items">
            <div className="horizon-item">
              <span className="item-left">Q2 Board Forecast Call</span>
              <span className="item-right">Jul 3</span>
            </div>
            <div className="horizon-item">
              <span className="item-left">Healthcare QBR — Priya</span>
              <span className="item-right">Jul 7</span>
            </div>
            <div className="horizon-item">
              <span className="item-left">Sales Hiring Review</span>
              <span className="item-right">Jul 10</span>
            </div>
          </div>
        </div>

        <div className="horizon-column">
          <span className="horizon-header flex items-center gap-1.5">
            <CheckCircle2 className="w-3 h-3 text-emerald-500" />
            Key Wins (Last 72h)
          </span>
          <div className="horizon-items">
            <div className="horizon-item">
              <span className="item-left text-emerald-400">Meridian Health</span>
              <span className="item-right font-bold text-white">$210K</span>
            </div>
            <div className="horizon-item">
              <span className="item-left text-emerald-400">Global Finance</span>
              <span className="item-right font-bold text-white">$145K</span>
            </div>
            <div className="horizon-item">
              <span className="item-left text-emerald-400">St. Jude expansion</span>
              <span className="item-right font-bold text-white">$88K</span>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default CROCommandCenter;
