import React, { useState } from 'react';
import { 
  ShieldCheck, 
  ChevronRight, 
  X, 
  AlertTriangle, 
  FileText, 
  Mail, 
  Database, 
  Linkedin, 
  Calendar,
  Zap,
  ArrowRight
} from 'lucide-react';
import { cn } from "@/lib/utils";

// --- TYPES ---

interface Evidence {
  type: 'Call Transcript' | 'Email Thread' | 'CRM Log' | 'LinkedIn Signal' | 'Meeting Notes';
  date: string;
  participants: string[];
  detail: string;
  aiInterpretation: string;
}

interface Dimension {
  name: string;
  weight: number;
  score: number;
  description: string;
  evidence: Evidence[];
}

interface DealHealthData {
  id: string;
  company: string;
  value: string;
  closeDate: string;
  stage: string;
  dimensions: Dimension[];
}

// --- MOCK DATA ---

const DEALS: DealHealthData[] = [
  {
    id: "titan",
    company: "Titan Manufacturing",
    value: "$420K",
    closeDate: "Jun 30",
    stage: "Legal Review",
    dimensions: [
      {
        name: "Champion Strength",
        weight: 30,
        score: 48,
        description: "The degree to which an internal advocate is actively selling on your behalf.",
        evidence: [
          {
            type: "Call Transcript",
            date: "Jun 6",
            participants: ["Derek Moss", "Sarah (Rep)"],
            detail: "Derek Moss (VP Sales) is responsive but has not referenced internal discussions. Has not introduced rep to CFO despite two requests.",
            aiInterpretation: "Champion is acting as a gatekeeper rather than a bridge to power."
          },
          {
            type: "Email Thread",
            date: "Jun 2",
            participants: ["Derek Moss"],
            detail: "Derek forwarded one pricing email but prefaced it with 'just sharing, no commitments yet.' Language is passive — not advocating.",
            aiInterpretation: "Lack of commitment in language indicates low personal stake in the deal."
          },
          {
            type: "CRM Log",
            date: "Jun 1",
            participants: ["Sarah (Rep)"],
            detail: "Zero internal meetings logged by champion. No upward escalation recorded in 30 days.",
            aiInterpretation: "Structural risk: Deal remains siloed within a single department."
          }
        ]
      },
      {
        name: "Economic Buyer Access",
        weight: 25,
        score: 32,
        description: "Engagement with the person who controls budget and final sign-off.",
        evidence: [
          {
            type: "CRM Log",
            date: "Jun 10",
            participants: ["David Reyes"],
            detail: "CFO David Reyes has never attended a meeting. 0 touchpoints recorded.",
            aiInterpretation: "Critical risk: The decision-maker is invisible and potentially unaware."
          },
          {
            type: "Call Transcript",
            date: "Jun 6",
            participants: ["Derek Moss"],
            detail: "Rep asked Derek for CFO intro. Derek said 'let me see what I can do.' No follow-up in 9 days.",
            aiInterpretation: "Champion is actively blocking access to the Economic Buyer."
          },
          {
            type: "Email Thread",
            date: "May 28",
            participants: ["David Reyes"],
            detail: "One email sent to CFO directly — no response. No second attempt.",
            aiInterpretation: "Weak follow-up strategy on non-responsive executive stakeholders."
          }
        ]
      },
      {
        name: "Buyer-Initiated Engagement Momentum",
        weight: 20,
        score: 61,
        description: "Whether the buyer is proactively driving the evaluation process.",
        evidence: [
          {
            type: "Calendar Log",
            date: "Jun 12",
            participants: ["Titan Procurement"],
            detail: "Buyer scheduled last two meetings. Response time averaging 6 hours.",
            aiInterpretation: "Operational momentum is healthy despite lack of executive alignment."
          },
          {
            type: "Meeting Notes",
            date: "Jun 6",
            participants: ["Legal Lead"],
            detail: "Procurement lead asked for a legal redline — buyer-initiated action.",
            aiInterpretation: "Technical and administrative teams are leaning into the process."
          }
        ]
      },
      {
        name: "Compelling Event Validity",
        weight: 15,
        score: 55,
        description: "Verifiable external deadline creating genuine urgency.",
        evidence: [
          {
            type: "Call Transcript",
            date: "May 20",
            participants: ["Derek Moss"],
            detail: "Derek mentioned 'Q2 budget cycles' as driver but could not confirm board mandate.",
            aiInterpretation: "Soft urgency: Budget expiry is a weak compelling event compared to business risk."
          }
        ]
      },
      {
        name: "Mutual Action Plan Integrity",
        weight: 10,
        score: 44,
        description: "Co-created path to close with shared ownership and dates.",
        evidence: [
          {
            type: "CRM Log",
            date: "Jun 14",
            participants: ["Sarah (Rep)"],
            detail: "Action plan exists in CRM but was created solely by rep. Buyer has not acknowledged it in writing.",
            aiInterpretation: "One-sided planning: High risk of timeline slippage at month end."
          }
        ]
      }
    ]
  },
  {
    id: "meridian",
    company: "Meridian Health",
    value: "$210K",
    closeDate: "Jul 5",
    stage: "Business Review",
    dimensions: [
      {
        name: "Champion Strength",
        weight: 30,
        score: 82,
        description: "The degree to which an internal advocate is actively selling on your behalf.",
        evidence: [
          {
            type: "Call Transcript",
            date: "Jun 9",
            participants: ["James Park"],
            detail: "James Park (IT Director) volunteered internal budget approval timeline without being asked. Clear insider knowledge sharing.",
            aiInterpretation: "Strong Champion signal: High trust and transparency."
          },
          {
            type: "Email Thread",
            date: "Jun 11",
            participants: ["James Park", "VP Ops"],
            detail: "James proactively introduced rep to VP Operations via email. Unsolicited. Strong advocacy signal.",
            aiInterpretation: "Champion is actively multi-threading the deal for the rep."
          }
        ]
      },
      {
        name: "Economic Buyer Access",
        weight: 25,
        score: 58,
        description: "Engagement with the person who controls budget and final sign-off.",
        evidence: [
          {
            type: "Calendar Log",
            date: "May 28",
            participants: ["CFO"],
            detail: "CFO attended one meeting but did not speak. Passive presence.",
            aiInterpretation: "EB is aware but not yet bought-in or active."
          },
          {
            type: "Email Thread",
            date: "Jun 3",
            participants: ["CFO"],
            detail: "CFO replied to one email with a single line — 'James has my support to evaluate.' Conditional endorsement.",
            aiInterpretation: "EB has delegated trust to the Champion."
          }
        ]
      },
      {
        name: "Buyer-Initiated Engagement Momentum",
        weight: 20,
        score: 88,
        description: "Whether the buyer is proactively driving the evaluation process.",
        evidence: [
          {
            type: "Calendar Log",
            date: "Jun 15",
            participants: ["James Park"],
            detail: "Buyer has scheduled 4 of last 5 meetings. Average response time: 2 hours.",
            aiInterpretation: "Exceptional momentum: The buyer is 'doing the work'."
          }
        ]
      },
      {
        name: "Compelling Event Validity",
        weight: 15,
        score: 79,
        description: "Verifiable external deadline creating genuine urgency.",
        evidence: [
          {
            type: "Call Transcript",
            date: "Jun 9",
            participants: ["James Park"],
            detail: "James confirmed regulatory compliance deadline of Aug 1. Must be implemented before then.",
            aiInterpretation: "Hard compelling event: Fixed regulatory date creates unavoidable urgency."
          }
        ]
      },
      {
        name: "Mutual Action Plan Integrity",
        weight: 10,
        score: 74,
        description: "Co-created path to close with shared ownership and dates.",
        evidence: [
          {
            type: "Email Thread",
            date: "Jun 11",
            participants: ["James Park"],
            detail: "Shared mutual action plan — James replied 'this looks right, let's move.' Written acknowledgment.",
            aiInterpretation: "Alignment is high: MAP is a living document for both sides."
          }
        ]
      }
    ]
  },
  {
    id: "apex",
    company: "Apex Bank",
    value: "$380K",
    closeDate: "Jun 28",
    stage: "Proposal",
    dimensions: [
      {
        name: "Champion Strength",
        weight: 30,
        score: 41,
        description: "The degree to which an internal advocate is actively selling on your behalf.",
        evidence: [
          {
            type: "Call Transcript",
            date: "Jun 3",
            participants: ["IT Lead"],
            detail: "IT Lead is engaged but has explicitly said 'I don't make the final call.' Not a true champion.",
            aiInterpretation: "Technical contact lacks the political capital to drive the deal."
          }
        ]
      },
      {
        name: "Economic Buyer Access",
        weight: 25,
        score: 28,
        description: "Engagement with the person who controls budget and final sign-off.",
        evidence: [
          {
            type: "CRM Log",
            date: "Jun 14",
            participants: ["Marcus Webb"],
            detail: "CFO Marcus Webb has never attended a meeting or replied to any communication. 0 touchpoints.",
            aiInterpretation: "Deal is dead in the water without CFO engagement."
          }
        ]
      },
      {
        name: "Buyer-Initiated Engagement Momentum",
        weight: 20,
        score: 44,
        description: "Whether the buyer is proactively driving the evaluation process.",
        evidence: [
          {
            type: "Email Log",
            date: "Jun 10",
            participants: ["IT Lead"],
            detail: "Buyer response time averaging 31 hours — slowing from 8 hours 30 days ago. Declining trend.",
            aiInterpretation: "Engagement is fading; the deal is cooling off."
          }
        ]
      },
      {
        name: "Compelling Event Validity",
        weight: 15,
        score: 31,
        description: "Verifiable external deadline creating genuine urgency.",
        evidence: [
          {
            type: "Call Transcript",
            date: "Jun 3",
            participants: ["IT Lead"],
            detail: "Rep asked about budget deadline — buyer said 'we'd like to get this done by end of Q2.' Vague.",
            aiInterpretation: "Urgency is rep-manufactured, not buyer-owned."
          }
        ]
      },
      {
        name: "Mutual Action Plan Integrity",
        weight: 10,
        score: 29,
        description: "Co-created path to close with shared ownership and dates.",
        evidence: [
          {
            type: "Call Transcript",
            date: "Jun 3",
            participants: ["IT Lead"],
            detail: "Close date of Jun 28 referenced by rep — buyer said 'we'll try.' Non-committal language.",
            aiInterpretation: "Zero accountability: No shared roadmap to success."
          }
        ]
      }
    ]
  }
];

// Helper to generate dynamic synthetic health details for database deals
export const getSyntheticDealHealth = (
  dealId: string,
  companyName: string,
  value: string,
  stage: string,
  closeDate?: string
): DealHealthData => {
  // Check if it's one of the original mock IDs
  const existing = DEALS.find(d => d.id === dealId);
  if (existing) return existing;

  // Create deterministic scores based on a hash of the dealId
  let hash = 0;
  const idStr = String(dealId || companyName);
  for (let i = 0; i < idStr.length; i++) {
    hash = idStr.charCodeAt(i) + ((hash << 5) - hash);
  }
  const getDeterministicScore = (min: number, max: number, offset: number) => {
    const range = max - min;
    const val = Math.abs((hash + offset) % range);
    return min + val;
  };

  const championScore = getDeterministicScore(45, 90, 1);
  const ebScore = getDeterministicScore(40, 85, 2);
  const momentumScore = getDeterministicScore(50, 95, 3);
  const eventScore = getDeterministicScore(45, 90, 4);
  const mapScore = getDeterministicScore(35, 85, 5);

  const cleanCompanyName = companyName || "Client Company";
  const cleanValue = value || "$150K";
  const cleanStage = stage || "Prospecting";

  return {
    id: dealId,
    company: cleanCompanyName,
    value: cleanValue,
    closeDate: closeDate || "Next 30 Days",
    stage: cleanStage,
    dimensions: [
      {
        name: "Champion Strength",
        weight: 30,
        score: championScore,
        description: "The degree to which an internal advocate is actively selling on your behalf.",
        evidence: [
          {
            type: "Call Transcript",
            date: "2d ago",
            participants: ["Derek Moss", "Sarah (Rep)"],
            detail: `${cleanCompanyName} team is responsive, but next steps require validation from the broader team. The champion is supportive of the proposal.`,
            aiInterpretation: championScore > 75 
              ? "Champion is highly committed, multi-threading the opportunity internally."
              : "Champion is cooperative but acting more as a point of contact than an active seller."
          }
        ]
      },
      {
        name: "Economic Buyer Access",
        weight: 25,
        score: ebScore,
        description: "Engagement with the person who controls budget and final sign-off.",
        evidence: [
          {
            type: "CRM Log",
            date: "3d ago",
            participants: ["David Reyes"],
            detail: `CFO has been briefed on the project. Direct alignment on pricing options is pending the next review meeting.`,
            aiInterpretation: ebScore > 70
              ? "Direct line of communication established with budget owner."
              : "Access to the economic buyer is limited; validation of budget remains critical."
          }
        ]
      },
      {
        name: "Buyer-Initiated Engagement Momentum",
        weight: 20,
        score: momentumScore,
        description: "Whether the buyer is proactively driving the evaluation process.",
        evidence: [
          {
            type: "Email Thread",
            date: "1d ago",
            participants: ["Procurement Lead"],
            detail: `Requested detailed technical documentation. Prompt replies from the customer side indicate active evaluation.`,
            aiInterpretation: momentumScore > 75
              ? "Strong momentum: buyer is actively chasing next steps."
              : "Moderate momentum: communications are responsive but process is standard."
          }
        ]
      },
      {
        name: "Compelling Event Validity",
        weight: 15,
        score: eventScore,
        description: "Verifiable external deadline creating genuine urgency.",
        evidence: [
          {
            type: "Call Transcript",
            date: "5d ago",
            participants: ["Champion"],
            detail: `Target completion set. Alignment with fiscal year-end or vendor contract expiration is currently being leveraged.`,
            aiInterpretation: eventScore > 70
              ? "Verifiable compelling event exists creating genuine urgency."
              : "Urgency is largely vendor-driven and needs stronger alignment with customer goals."
          }
        ]
      },
      {
        name: "Mutual Action Plan Integrity",
        weight: 10,
        score: mapScore,
        description: "Co-created path to close with shared ownership and dates.",
        evidence: [
          {
            type: "Meeting Notes",
            date: "Recent",
            participants: ["Legal Lead", "Rep"],
            detail: `Shared mutual action plan outline. Key milestones are drafted, awaiting official customer sign-off.`,
            aiInterpretation: mapScore > 70
              ? "Shared ownership of implementation milestones."
              : "Mutual action plan drafted but requires customer written commitment."
          }
        ]
      }
    ]
  };
};

// --- COMPONENT ---

export const DealHealthScoreCard: React.FC<{ 
  dealId?: string; 
  dealName?: string;
  dealValue?: string;
  dealStage?: string;
  dealCloseDate?: string;
  onClose?: () => void 
}> = ({ 
  dealId = "titan", 
  dealName, 
  dealValue, 
  dealStage, 
  dealCloseDate, 
  onClose 
}) => {
  const [selectedEvidence, setSelectedEvidence] = useState<Evidence | null>(null);
  
  const deal = React.useMemo(() => {
    return getSyntheticDealHealth(
      dealId,
      dealName || "",
      dealValue || "",
      dealStage || "",
      dealCloseDate || ""
    );
  }, [dealId, dealName, dealValue, dealStage, dealCloseDate]);

  // Calculate composite score
  const rawScore = deal.dimensions.reduce((acc, dim) => acc + (dim.score * dim.weight / 100), 0);
  
  // Scoring Override Rule
  const championScore = deal.dimensions.find(d => d.name === "Champion Strength")?.score || 0;
  const ebScore = deal.dimensions.find(d => d.name === "Economic Buyer Access")?.score || 0;
  const isCapped = championScore < 40 || ebScore < 40;
  const compositeScore = isCapped ? Math.min(60, Math.round(rawScore)) : Math.round(rawScore);

  const getScoreColor = (score: number) => {
    if (score >= 75) return "#10B981"; // Emerald
    if (score >= 50) return "#F59E0B"; // Amber
    return "#F43F5E"; // Rose
  };

  return (
    <div className="deal-health-card-root bg-[#0A0F1E] text-slate-100 min-h-[600px] rounded-2xl border border-[#1F2937] overflow-hidden flex flex-col shadow-2xl relative">
      
      {/* MONOSPACE & SERIF FONT INJECTION */}
      <style dangerouslySetInnerHTML={{ __html: `
        @import url('https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@400;700;800&family=Playfair+Display:wght@700;900&display=swap');
        .mono-font { font-family: 'JetBrains Mono', monospace; }
        .serif-font { font-family: 'Playfair Display', serif; }
        .deal-health-card-root {
          font-family: ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif;
        }
      `}} />

      {/* HEADER / CLOSE BUTTON */}
      {onClose && (
        <div className="absolute top-6 right-6 z-10">
          <button onClick={onClose} className="p-2 hover:bg-white/5 rounded-full transition-colors text-slate-500 hover:text-white">
            <X className="w-5 h-5" />
          </button>
        </div>
      )}

      <div className="flex-1 overflow-y-auto p-8 no-scrollbar">
        
        {/* SCORE OVERVIEW */}
        <div className="flex flex-col lg:flex-row gap-12 items-center mb-12">
          {/* Animated Donut */}
          <div className="relative w-48 h-48 flex-shrink-0">
            <svg viewBox="0 0 100 100" className="w-full h-full transform -rotate-90">
              <circle cx="50" cy="50" r="45" fill="none" stroke="rgba(255,255,255,0.03)" strokeWidth="8" />
              <circle 
                cx="50" cy="50" r="45" fill="none" 
                stroke={getScoreColor(compositeScore)} 
                strokeWidth="8" 
                strokeDasharray="282.7" 
                strokeDashoffset={282.7 - (compositeScore / 100) * 282.7}
                strokeLinecap="round"
                className="transition-all duration-1000 ease-out"
              />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <span className="text-5xl font-black mono-font leading-none">{compositeScore}</span>
              <span className="text-[10px] font-bold uppercase tracking-widest text-slate-500 mt-2">Health Score</span>
            </div>
          </div>

          <div className="flex-1">
            <h1 className="text-4xl serif-font text-white mb-2">{deal.company}</h1>
            <div className="flex flex-wrap items-center gap-6 text-sm">
              <div className="flex flex-col">
                <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500">Value</span>
                <span className="mono-font text-xl text-emerald-400">{deal.value}</span>
              </div>
              <div className="flex flex-col">
                <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500">Close Date</span>
                <span className="mono-font text-xl text-slate-300">{deal.closeDate}</span>
              </div>
              <div className="flex flex-col">
                <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500">Stage</span>
                <span className="mono-font text-xl text-indigo-400 uppercase tracking-tighter">{deal.stage}</span>
              </div>
            </div>

            {isCapped && (
              <div className="mt-6 p-3 bg-rose-500/10 border border-rose-500/20 rounded-xl flex items-center gap-3 animate-pulse">
                <AlertTriangle className="w-5 h-5 text-rose-500" />
                <div className="flex flex-col">
                  <span className="text-[11px] font-bold text-rose-500 uppercase tracking-wider">Score capped — critical dimension below threshold</span>
                  <span className="text-[10px] text-rose-400/80">Champion or Economic Buyer engagement is too low for a higher rating. Real score: {Math.round(rawScore)}</span>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* DIMENSIONS GRID */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {deal.dimensions.map((dim, idx) => (
            <div key={idx} className="bg-[#111827] border border-[#1F2937] p-6 rounded-2xl hover:border-slate-700 transition-all group">
              <div className="flex justify-between items-end mb-2">
                <h3 className="text-sm font-bold serif-font text-slate-200 uppercase tracking-wide">
                  {dim.name} — <span className="text-indigo-400">{dim.weight}%</span>
                </h3>
                <span className="mono-font text-lg font-bold" style={{ color: getScoreColor(dim.score) }}>{dim.score}</span>
              </div>
              
              <div className="h-1 bg-white/5 rounded-full overflow-hidden mb-3">
                <div 
                  className="h-full transition-all duration-1000" 
                  style={{ width: `${dim.score}%`, backgroundColor: getScoreColor(dim.score) }} 
                />
              </div>

              <p className="text-xs text-slate-400 mb-6 leading-relaxed">
                {dim.description}
              </p>

              <div className="space-y-2">
                {dim.evidence.map((ev, i) => (
                  <button 
                    key={i}
                    onClick={() => setSelectedEvidence(ev)}
                    className="w-full flex items-center justify-between p-3 rounded-xl bg-white/[0.02] border border-white/5 hover:bg-white/[0.05] hover:border-slate-600 transition-all text-left"
                  >
                    <div className="flex items-center gap-3">
                      <div className="p-1.5 rounded-md bg-slate-800 text-slate-400">
                        {ev.type === 'Call Transcript' && <Zap className="w-3 h-3" />}
                        {ev.type === 'Email Thread' && <Mail className="w-3 h-3" />}
                        {ev.type === 'CRM Log' && <Database className="w-3 h-3" />}
                        {ev.type === 'LinkedIn Signal' && <Linkedin className="w-3 h-3" />}
                        {ev.type === 'Meeting Notes' && <FileText className="w-3 h-3" />}
                      </div>
                      <div className="flex flex-col">
                        <span className="text-[10px] font-bold text-slate-300 uppercase tracking-tighter">{ev.type}</span>
                        <span className="text-[11px] text-slate-500">{ev.date}</span>
                      </div>
                    </div>
                    <ChevronRight className="w-4 h-4 text-slate-700 group-hover:text-slate-400" />
                  </button>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* EVIDENCE DRAWER */}
      {selectedEvidence && (
        <div className="fixed inset-0 z-[60] flex items-center justify-end pointer-events-none">
          <div 
            className="absolute inset-0 bg-black/60 backdrop-blur-sm pointer-events-auto"
            onClick={() => setSelectedEvidence(null)}
          />
          <div className="w-[450px] h-full bg-[#0F172A] border-l border-[#1F2937] p-10 flex flex-col pointer-events-auto relative shadow-[-20px_0_40px_rgba(0,0,0,0.5)] animate-in slide-in-from-right duration-300">
            <button 
              onClick={() => setSelectedEvidence(null)}
              className="absolute top-6 right-6 p-2 hover:bg-white/5 rounded-full transition-colors text-slate-500 hover:text-white"
            >
              <X className="w-6 h-6" />
            </button>

            <div className="mb-10">
              <span className="text-xs font-black uppercase tracking-[0.3em] text-indigo-500 block mb-4">Evidence Detail</span>
              <h2 className="serif-font text-3xl text-white mb-2">{selectedEvidence.type}</h2>
              <div className="flex items-center gap-2 text-slate-400 text-sm">
                <Calendar className="w-4 h-4" />
                <span className="mono-font">{selectedEvidence.date}</span>
              </div>
            </div>

            <div className="space-y-8 flex-1 overflow-y-auto no-scrollbar">
              <div>
                <span className="text-[10px] font-bold uppercase tracking-widest text-slate-500 block mb-3">Participants</span>
                <div className="flex flex-wrap gap-2">
                  {selectedEvidence.participants.map((p, i) => (
                    <span key={i} className="px-3 py-1 rounded-md bg-slate-800 text-[11px] text-slate-300 border border-slate-700">{p}</span>
                  ))}
                </div>
              </div>

              <div>
                <span className="text-[10px] font-bold uppercase tracking-widest text-slate-500 block mb-3">Narrative & Context</span>
                <p className="text-sm text-slate-300 leading-relaxed bg-white/[0.02] p-5 rounded-2xl border border-white/5">
                  "{selectedEvidence.detail}"
                </p>
              </div>

              <div>
                <span className="text-[10px] font-bold uppercase tracking-widest text-indigo-500 flex items-center gap-2 mb-3">
                  <Zap className="w-3 h-3 fill-indigo-500" />
                  AI Interpretation
                </span>
                <p className="text-sm font-bold text-white italic leading-relaxed pl-4 border-l-2 border-indigo-500">
                  {selectedEvidence.aiInterpretation}
                </p>
              </div>
            </div>

            <div className="mt-10 pt-6 border-t border-[#1F2937]">
              <button className="w-full py-4 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl font-bold transition-all shadow-lg shadow-indigo-600/20 flex items-center justify-center gap-2 group">
                Review Source Recording
                <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
