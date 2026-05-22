import React, { useState } from 'react';
import { 
  BrainCircuit, 
  ChevronDown, 
  ChevronUp, 
  Sparkles, 
  TrendingUp, 
  CheckCircle2, 
  Clock, 
  AlertCircle, 
  MessageSquare, 
  Users, 
  Mail, 
  Calendar, 
  Briefcase,
  ExternalLink,
  Target
} from 'lucide-react';
import '@/styles/rep-command-center.css';

// --- SUB-COMPONENTS ---

const HealthArcMini: React.FC<{ score: number; color: string }> = ({ score, color }) => {
  const radius = 10;
  const circumference = Math.PI * radius; 
  const offset = circumference - (score / 100) * circumference;
  return (
    <div className="relative w-8 h-5 inline-block align-middle mr-2">
      <svg viewBox="0 0 24 14" className="w-full h-full">
        <path d="M 2 12 A 10 10 0 0 1 22 12" fill="none" stroke="rgba(255,255,255,0.05)" strokeWidth="2.5" />
        <path d="M 2 12 A 10 10 0 0 1 22 12" fill="none" stroke={color} strokeWidth="2.5" strokeDasharray={circumference} strokeDashoffset={offset} strokeLinecap="round" />
      </svg>
      <div className="absolute top-1 left-0 w-full text-center text-[7px] font-bold" style={{ color }}>{score}</div>
    </div>
  );
};

const QuotaMini: React.FC<{ 
  quarterlyPct: number; 
  annualPct: number;
  quarterlyVal: string;
  quarterlyTarget: string;
  annualVal: string;
  annualTarget: string;
}> = ({ quarterlyPct, annualPct, quarterlyVal, quarterlyTarget, annualVal, annualTarget }) => {
  const outerRadius = 30;
  const innerRadius = 22;
  const outerCircumference = 2 * Math.PI * outerRadius;
  const innerCircumference = 2 * Math.PI * innerRadius;
  const outerOffset = outerCircumference - (quarterlyPct / 100) * outerCircumference;
  const innerOffset = innerCircumference - (annualPct / 100) * innerCircumference;
  return (
    <div className="relative w-16 h-16 flex-shrink-0" title={`Quarterly: ${quarterlyPct}% (${quarterlyVal} / ${quarterlyTarget})\nAnnual: ${annualPct}% (${annualVal} / ${annualTarget})`}>
      <svg viewBox="0 0 80 80" className="w-full h-full transform -rotate-90">
        <circle cx="40" cy="40" r={outerRadius} fill="none" stroke="rgba(255,255,255,0.03)" strokeWidth="5" />
        <circle cx="40" cy="40" r={outerRadius} fill="none" stroke="var(--rep-sky, #38bdf8)" strokeWidth="5" strokeDasharray={outerCircumference} strokeDashoffset={outerOffset} strokeLinecap="round" />
        
        <circle cx="40" cy="40" r={innerRadius} fill="none" stroke="rgba(255,255,255,0.03)" strokeWidth="5" />
        <circle cx="40" cy="40" r={innerRadius} fill="none" stroke="var(--rep-indigo, #818cf8)" strokeWidth="5" strokeDasharray={innerCircumference} strokeDashoffset={innerOffset} strokeLinecap="round" />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center -space-y-0.5">
        <span className="text-[10px] font-black mono-font text-sky-400">{quarterlyPct}%</span>
        <span className="text-[8px] font-bold mono-font text-indigo-400">{annualPct}%</span>
      </div>
    </div>
  );
};

const RepCommandCenter: React.FC = () => {
  const [expandedStake, setExpandedStake] = useState<string | null>(null);

  const toggleStake = (id: string) => {
    setExpandedStake(expandedStake === id ? null : id);
  };

  return (
    <div className="rep-command-center no-scrollbar">
      {/* 1. HEADER */}
      <header className="rep-header">
        <div className="rep-header-left">
          <h1>Good morning, Sarah.</h1>
        </div>
        <div className="rep-header-center">Q2 2025 — 31 days remaining</div>
        <div className="rep-header-right">
          <div className="ai-pulse">
            <div className="pulse-dot"></div>
            <span>Intelligence refreshed 6 min ago</span>
          </div>
          <div className="w-7 h-7 rounded-full bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center overflow-hidden">
            <img src="https://i.pravatar.cc/100?u=sarah" alt="Sarah" className="w-full h-full object-cover opacity-80" />
          </div>
        </div>
      </header>

      {/* 2. MORNING BRIEFING */}
      <section className="morning-briefing">
        <span className="briefing-label">
          <BrainCircuit className="w-3.5 h-3.5" />
          AI CHIEF OF STAFF BRIEFING
        </span>
        <p className="briefing-text">
          "The quarter is winnable. Your highest-confidence path runs through Apex Bank and Meridian Health. Titan Manufacturing is at risk and needs your attention today — Legal has been stalled 9 days."
        </p>
        <div className="briefing-pills">
          <div className="briefing-pill rose">🔴 2 deals need action today</div>
          <div className="briefing-pill amber">🟡 1 commitment unfollowed</div>
        </div>
      </section>

      {/* 3. PRIORITY ACTION BAR */}
      <section className="priority-action-bar">
        {[
          { urgency: 'rose', badge: 'TODAY', head: 'Titan Mfg commit risk', text: 'ROI model promised on March 14th never sent. Deal close in 12 days.', deal: 'Titan Manufacturing — $420K', btn: 'Draft Follow-Up' },
          { urgency: 'rose', badge: 'TODAY', head: 'Apex Bank sponsor dark', text: 'Marcus Webb has not responded in 8 days. Budget hesitation flagged.', deal: 'Apex Bank — $380K', btn: 'Draft Outreach' },
          { urgency: 'amber', badge: 'THIS WEEK', head: 'Meridian Health risk', text: 'Talking only to IT Director. CFO never in a meeting. Request review.', deal: 'Meridian Health — $210K', btn: 'Pull Map' }
        ].map((action, i) => (
          <div key={i} className="action-tile">
            <div className="flex justify-between items-start mb-2">
              <span className={`urgency-badge ${action.urgency}`}>{action.badge}</span>
              <button className="action-btn-mini">{action.btn}</button>
            </div>
            <h3 className="action-headline">{action.head}</h3>
            <p className="action-text-tile">{action.text}</p>
            <div className="action-meta-tile">
              <span>{action.deal}</span>
            </div>
          </div>
        ))}
      </section>

      {/* MAIN GRID */}
      <main className="rep-main-grid">
        
        {/* LEFT COLUMN */}
        <aside className="rep-left-col">
          <div className="quota-section">
            <span className="section-title">My Number</span>
            <div className="quota-mini-card">
              <div className="flex items-center gap-4 w-full">
                <QuotaMini 
                  quarterlyPct={59} 
                  annualPct={32} 
                  quarterlyVal="$247K" 
                  quarterlyTarget="$420K"
                  annualVal="$512K"
                  annualTarget="$1.6M"
                />
                <div className="flex-1 flex flex-col gap-2 justify-center">
                  <div className="quota-stats-row w-full">
                    <div className="quota-stat-item"><span className="quota-stat-label">Quota (Q)</span><span className="quota-stat-val text-white">$420K</span></div>
                    <div className="quota-stat-item"><span className="quota-stat-label">Won (Q)</span><span className="quota-stat-val text-sky-400">$247K</span></div>
                    <div className="quota-stat-item"><span className="quota-stat-label border-none">Gap (Q)</span><span className="quota-stat-val text-rose-500">$173K</span></div>
                  </div>
                  <div className="quota-stats-row w-full mt-1">
                    <div className="quota-stat-item"><span className="quota-stat-label">Quota (Y)</span><span className="quota-stat-val text-white">$1.6M</span></div>
                    <div className="quota-stat-item"><span className="quota-stat-label">Won (Y)</span><span className="quota-stat-val text-indigo-400">$512K</span></div>
                    <div className="quota-stat-item"><span className="quota-stat-label border-none">Gap (Y)</span><span className="quota-stat-val text-rose-500">$1.1M</span></div>
                  </div>
                </div>
              </div>
              <p className="projection-mini">Land at <span className="text-white">$387K</span>. Apex gets you to <span className="text-emerald-400">$767K</span>.</p>
              <p className="projection-mini mt-1 opacity-80"><span className="text-indigo-300 font-bold">$1.48M</span> away from President's Club ($2.0M).</p>
            </div>
          </div>

          <div className="relationship-section">
            <span className="section-title">Stakeholder Health</span>
            {[
              { dealId: 'titan', deal: 'Titan Mfg', status: 'CFO dark', people: [
                { id: 't1', n: 'Derek M.', t: 'VP Sales', s: '🟢', last: '2d ago', interactions: [
                  { type: 'Email', date: 'Jun 14', note: 'Replied to ROI thread. Requested legal timeline.' },
                  { type: 'Call', date: 'Jun 12', note: 'Technical review call. Confirmed pricing alignment.' }
                ]},
                { id: 't2', n: 'David R.', t: 'CFO', s: '🔴', last: 'Never', interactions: [
                  { type: 'AI Flag', date: 'Jun 15', note: 'No engagement detected in 90 days. Budget blocker risk.' }
                ]}
              ]},
              { dealId: 'apex', deal: 'Apex Bank', status: 'Sponsor silent', people: [
                { id: 'a1', n: 'Marcus W.', t: 'CFO', s: '🔴', last: '8d ago', interactions: [
                  { type: 'Email', date: 'Jun 7', note: 'Sent follow-up on board intro. No response.' },
                  { type: 'Call', date: 'Jun 3', note: 'Solution review. Budget hesitation flagged.' }
                ]},
                { id: 'a2', n: 'IT Lead', t: 'Director', s: '🟡', last: '6d ago', interactions: [
                  { type: 'Email', date: 'Jun 9', note: 'Confirmed technical requirements.' },
                  { type: 'Call', date: 'Jun 6', note: 'Deep dive on security architecture.' }
                ]}
              ]}
            ].map((rel) => (
              <div key={rel.dealId} className="rel-deal-box">
                <h5 className="flex justify-between items-center text-[11px] font-bold text-white mb-2 pb-1 border-bottom border-white/5">
                  {rel.deal}
                  <span className="text-[8px] text-amber-500 uppercase tracking-tighter">⚠️ {rel.status}</span>
                </h5>
                {rel.people.map((p) => {
                  const isExpanded = expandedStake === p.id;
                  return (
                    <div key={p.id} className="stake-row-container">
                      <div className="stake-chip single-row" onClick={() => toggleStake(p.id)}>
                        <div className="flex items-center gap-2">
                          <span className="text-[10px]">{p.s}</span>
                          <span className="text-[11px] font-semibold text-white">{p.n}</span>
                          {isExpanded ? <ChevronUp className="w-2.5 h-2.5 text-gray-400" /> : <ChevronDown className="w-2.5 h-2.5 text-gray-600" />}
                        </div>
                        <span className="text-[9px] text-gray-500">{p.last}</span>
                      </div>
                      {isExpanded && (
                        <div className="stake-activity-expanded">
                          <span className="text-[8px] font-black text-indigo-400 uppercase mb-2 block">Last Interactions</span>
                          {p.interactions.map((int, k) => (
                            <div key={k} className="interaction-log-item mb-2 last:mb-0">
                              <div className="flex justify-between items-center mb-0.5">
                                <span className="text-[9px] font-bold text-white">{int.type}</span>
                                <span className="text-[8px] text-gray-500">{int.date}</span>
                              </div>
                              <p className="text-[10px] text-gray-400 leading-tight">{int.note}</p>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            ))}
          </div>
        </aside>

        {/* MIDDLE COLUMN */}
        <section className="rep-mid-col">
          <div className="heatmap-section">
            <span className="section-title">Active Deal Health</span>
            <div className="mt-2 overflow-hidden rounded-lg border border-white/5 bg-white/[0.01]">
              <table className="rep-table">
                <thead>
                  <tr><th>DEAL</th><th>VALUE</th><th>HEALTH</th><th>LAST</th><th>RISK</th></tr>
                </thead>
                <tbody>
                  {[
                    { name: 'Titan Mfg', val: '$420K', score: 52, last: '9d', risk: 'Legal stalled', color: '#f59e0b' },
                    { name: 'Apex Bank', val: '$380K', score: 48, last: '8d', risk: 'Sponsor dark', color: '#f43f5e' },
                    { name: 'Meridian Health', val: '$210K', score: 79, last: '2d', risk: 'Single-thread', color: '#10b981' },
                    { name: 'First National', val: '$175K', score: 61, last: '4d', risk: 'Pricing objection', color: '#f59e0b' },
                    { name: 'Coastal Med', val: '$95K', score: 88, last: '1d', risk: 'Template help', color: '#10b981' },
                    { name: 'Horizon Log', val: '$140K', score: 34, last: '14d', risk: 'Engagement low', color: '#f43f5e' }
                  ].map((deal, i) => (
                    <tr key={i}>
                      <td className="font-bold text-white">{deal.name}</td>
                      <td className="mono-font">{deal.val}</td>
                      <td><HealthArcMini score={deal.score} color={deal.color} /></td>
                      <td className={deal.last.includes('9') || deal.last.includes('14') ? 'text-rose-400 font-bold' : ''}>{deal.last}</td>
                      <td className="text-[10px] text-amber-400 font-medium">{deal.risk}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div className="coaching-section">
            <span className="section-title">Performance Patterns</span>
            {[
              { type: 'BEHAVIOR', find: "Early discounting", rec: "Hold price until explicitly asked. Use value first." },
              { type: 'PROCESS', find: "Follow-up delay (4h+)", rec: "Send follow-up within 30 min of every call." }
            ].map((coach, i) => (
              <div key={i} className="coach-card">
                <span className="text-[8px] font-black text-indigo-400 block mb-1">{coach.type}</span>
                <div className="coach-finding">{coach.find}</div>
                <div className="coach-rec">💡 {coach.rec}</div>
              </div>
            ))}
          </div>
        </section>

        {/* RIGHT COLUMN */}
        <aside className="rep-right-col">
          <div className="feed-section">
            <span className="section-title">Command Stream</span>
            {[
              { type: 'COMMIT', head: 'Commitment Missed', text: 'ROI model promised to Titan on March 14th.', rec: 'Send model today with personal note.' },
              { type: 'OPP', head: 'Expansion Signal', text: 'Meridian Health added VP Ops to last meeting.', rec: 'Draft executive brief for Michael Scott.' },
              { type: 'RISK', head: 'Deal Stalled', text: 'Horizon Logistics: 14 days no response.', rec: 'Request manager pulse-check outreach.' }
            ].map((sig, i) => (
              <div key={i} className="intelligence-signal">
                <h4 className="signal-headline"><span className="signal-badge">{sig.type}</span>{sig.head}</h4>
                <p className="signal-insight">{sig.text}</p>
                <div className="signal-rec-box"><span className="rec-label">AI Action</span><p className="rec-text">{sig.rec}</p></div>
              </div>
            ))}
          </div>

          <div className="calls-section mt-8">
            <span className="section-title">Recent Call Intel</span>
            {[
              { title: 'Titan Negotiation', ratio: '74/26', note: 'Buyer disengagement risk. Lead with discovery.' },
              { title: 'Meridian Review', ratio: '58/42', note: 'Strong momentum. Bring in CFO now.' }
            ].map((call, i) => (
              <div key={i} className="call-card">
                <div className="call-title">{call.title}</div>
                <div className="text-[9px] text-indigo-400 font-bold mb-2">Ratio: {call.ratio}</div>
                <p className="call-note">"{call.note}"</p>
              </div>
            ))}
          </div>
        </aside>
      </main>

      {/* FOOTER */}
      <footer className="horizon-bar">
        <div className="horizon-col"><span className="horizon-header">Closing This Month</span><div className="h-item"><span>Coastal Med</span><span>Jun 26 • 88%</span></div><div className="h-item"><span>Titan Mfg</span><span>Jun 30 • 52%</span></div></div>
        <div className="horizon-col"><span className="horizon-header">Calls This Week</span><div className="h-item"><span>Meridian (Jun 16)</span><button className="h-btn">Brief</button></div><div className="h-item"><span>First Nat (Jun 18)</span><button className="h-btn">Brief</button></div></div>
        <div className="horizon-col"><span className="horizon-header">Personal Goals</span><div className="h-item"><span>Follow up 30m</span><CheckCircle2 className="w-2.5 h-2.5" /></div><div className="h-item"><span>Multi-thread</span><CheckCircle2 className="w-2.5 h-2.5" /></div></div>
        <div className="horizon-col"><span className="horizon-header">Key Wins (72h)</span><div className="h-item"><span className="text-emerald-400">Global Finance</span><span>$145K</span></div><div className="h-item"><span className="text-emerald-400">St. Jude</span><span>$88K</span></div></div>
      </footer>
    </div>
  );
};

export default RepCommandCenter;
