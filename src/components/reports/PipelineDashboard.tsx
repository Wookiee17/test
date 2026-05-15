import React, { useState, useMemo } from "react";
import { 
  TrendingDown, 
  AlertTriangle, 
  MessageSquare, 
  ChevronRight, 
  Search, 
  Calendar, 
  Clock, 
  DollarSign, 
  Activity, 
  Users, 
  Zap, 
  CheckCircle2, 
  XCircle,
  AlertCircle,
  Mail,
  PlusCircle,
  RefreshCw,
  MoreHorizontal,
  ArrowRight,
  ShieldCheck,
  Target,
  ChevronDown,
  ChevronUp
} from "lucide-react";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { 
  Dialog, 
  DialogContent, 
  DialogHeader, 
  DialogTitle, 
  DialogDescription,
  DialogFooter
} from "@/components/ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { cn } from "@/lib/utils";

// --- Types ---

type Urgency = "Hot" | "Urgent" | "Cold" | "Later";
type Severity = "critical" | "warning" | "informational";
type FlagType = "stage_velocity" | "activity_cadence" | "stakeholder_coverage" | "crm_completeness";

interface HealthFlag {
  id: string;
  type: FlagType;
  severity: Severity;
  label: string;
  description: string;
}

interface Recommendation {
  id: string;
  label: string;
  description: string;
  primaryAction: "Send Email" | "Schedule Meeting" | "Add Contact" | "Update CRM";
}

interface PipelineDeal {
  id: string;
  name: string;
  company: string;
  amount: string;
  urgency: Urgency;
  urgencyScore: number; // 0-100
  lastActivity: string;
  nextMeeting: string | null;
  rationale: string;
  flags: HealthFlag[];
  recommendations: Recommendation[];
}

// --- Synthetic Data (30+ Use Cases) ---

const SYNTHETIC_DEALS: PipelineDeal[] = [
  {
    id: "deal-1",
    name: "Enterprise License Renewal",
    company: "Acme Corp",
    amount: "$150,000",
    urgency: "Hot",
    urgencyScore: 98,
    lastActivity: "2 hours ago",
    nextMeeting: "Tomorrow, 10:00 AM",
    rationale: "Contract expires in 14 days and legal review has stalled.",
    flags: [
      { id: "f1", type: "stage_velocity", severity: "critical", label: "Stalled in Legal", description: "Deal has been in Legal Review for 12 days (average 4 days)." },
      { id: "f2", type: "activity_cadence", severity: "informational", label: "High Engagement", description: "15 emails exchanged in the last 48 hours." }
    ],
    recommendations: [
      { id: "r1", label: "Email Sarah Chen", description: "Reach out to the Legal Lead to identify specific blockers.", primaryAction: "Send Email" },
      { id: "r2", label: "Update CRM", description: "Record the new expected close date based on legal delay.", primaryAction: "Update CRM" }
    ]
  },
  {
    id: "deal-2",
    name: "Cloud Infrastructure Expansion",
    company: "Global Tech",
    amount: "$280,000",
    urgency: "Urgent",
    urgencyScore: 85,
    lastActivity: "Yesterday",
    nextMeeting: "May 15th",
    rationale: "Competitor just briefed the CTO; immediate defensive action required.",
    flags: [
      { id: "f3", type: "stakeholder_coverage", severity: "warning", label: "Missing Economic Buyer", description: "No contact identified with 'Executive' or 'Budget' title." },
      { id: "f4", type: "activity_cadence", severity: "critical", label: "Activity Drop", description: "No meetings held in 10 days despite being in 'Selection' stage." }
    ],
    recommendations: [
      { id: "r3", label: "Schedule Meeting", description: "Setup a tech-alignment call with the CTO to address competitor FUD.", primaryAction: "Schedule Meeting" }
    ]
  },
  {
    id: "deal-3",
    name: "Q3 Software Pilot",
    company: "Initech",
    amount: "$45,000",
    urgency: "Cold",
    urgencyScore: 30,
    lastActivity: "8 days ago",
    nextMeeting: null,
    rationale: "No activity in 8 days — at risk of going cold.",
    flags: [
      { id: "f5", type: "activity_cadence", severity: "critical", label: "Ghosting Pattern", description: "Prospect hasn't responded to the last 3 touchpoints." },
      { id: "f6", type: "crm_completeness", severity: "informational", label: "Missing Close Date", description: "No forecasted close date in CRM." }
    ],
    recommendations: [
      { id: "r4", label: "Send Breakup Email", description: "Use the 'Value Re-calibration' template to test for interest.", primaryAction: "Send Email" }
    ]
  },
  {
    id: "deal-4",
    name: "Security Audit Suite",
    company: "CyberShield",
    amount: "$95,000",
    urgency: "Hot",
    urgencyScore: 92,
    lastActivity: "1 hour ago",
    nextMeeting: "Today, 3:00 PM",
    rationale: "Procurement portal login confirmed; final approval imminent.",
    flags: [
      { id: "f7", type: "crm_completeness", severity: "informational", label: "Ready for Close", description: "All mandatory CRM fields populated." }
    ],
    recommendations: [
      { id: "r5", label: "Send Final Doc", description: "Forward the signed MSA to the champion.", primaryAction: "Send Email" }
    ]
  },
  {
    id: "deal-5",
    name: "Platform Migration",
    company: "Skyline Dynamics",
    amount: "$620,000",
    urgency: "Later",
    urgencyScore: 15,
    lastActivity: "3 days ago",
    nextMeeting: "June 2nd",
    rationale: "Implementation window moved to Q4 by executive decision.",
    flags: [
      { id: "f8", type: "stage_velocity", severity: "informational", label: "Long Tail", description: "Projected 180-day cycle is normal for this size." }
    ],
    recommendations: [
      { id: "r6", label: "Add Contact", description: "Identify IT Director to begin technical scoping.", primaryAction: "Add Contact" }
    ]
  },
  {
    id: "deal-6",
    name: "API Integration Tier",
    company: "DevFlow Inc",
    amount: "$22,000",
    urgency: "Urgent",
    urgencyScore: 78,
    lastActivity: "4 hours ago",
    nextMeeting: null,
    rationale: "Champion moved to new role; need to re-validate business case with successor.",
    flags: [
      { id: "f9", type: "stakeholder_coverage", severity: "critical", label: "Lost Champion", description: "Primary contact 'John Doe' is no longer at the company." }
    ],
    recommendations: [
      { id: "r7", label: "Send Email", description: "Intro to the new Engineering Manager.", primaryAction: "Send Email" }
    ]
  },
  {
    id: "deal-7",
    name: "Global CRM Sync",
    company: "OmniCorp",
    amount: "$1.2M",
    urgency: "Hot",
    urgencyScore: 95,
    lastActivity: "30 mins ago",
    nextMeeting: "Tomorrow, 9:00 AM",
    rationale: "Budget approved by CFO; verbal commitment received.",
    flags: [
      { id: "f10", type: "crm_completeness", severity: "warning", label: "Missing Tax ID", description: "Required for invoice generation." }
    ],
    recommendations: [
      { id: "r8", label: "Update CRM", description: "Fill in the billing details for finance.", primaryAction: "Update CRM" }
    ]
  },
  {
    id: "deal-8",
    name: "Mobile App Redesign",
    company: "AppStorey",
    amount: "$88,000",
    urgency: "Cold",
    urgencyScore: 25,
    lastActivity: "12 days ago",
    nextMeeting: null,
    rationale: "Project deprioritized due to internal restructuring.",
    flags: [
      { id: "f11", type: "activity_cadence", severity: "critical", label: "Stagnant", description: "Zero outbound or inbound activity in 12 days." }
    ],
    recommendations: [
      { id: "r9", label: "Schedule Meeting", description: "Coffee chat with product owner to probe for future roadmap.", primaryAction: "Schedule Meeting" }
    ]
  },
  {
    id: "deal-9",
    name: "HR Platform Overhaul",
    company: "PeopleFirst",
    amount: "$110,000",
    urgency: "Urgent",
    urgencyScore: 82,
    lastActivity: "Yesterday",
    nextMeeting: "May 20th",
    rationale: "Missing legal contact; risk of delay in contracting phase.",
    flags: [
      { id: "f12", type: "stakeholder_coverage", severity: "warning", label: "No Legal Contact", description: "Draft contract sent but no recipient identified." }
    ],
    recommendations: [
      { id: "r10", label: "Add Contact", description: "Find the General Counsel on LinkedIn.", primaryAction: "Add Contact" }
    ]
  },
  {
    id: "deal-10",
    name: "Data Warehouse Migration",
    company: "DataLog",
    amount: "$350,000",
    urgency: "Hot",
    urgencyScore: 90,
    lastActivity: "Today",
    nextMeeting: "Today, 1:00 PM",
    rationale: "Technical validation passed; procurement is the last step.",
    flags: [
      { id: "f13", type: "stage_velocity", severity: "informational", label: "Fast Mover", description: "Moving 2x faster than average deal size." }
    ],
    recommendations: [
      { id: "r11", label: "Send Email", description: "Confirm receipt of technical sign-off.", primaryAction: "Send Email" }
    ]
  },
  // Adding more deals to reach 30+
  {
    id: "deal-11",
    name: "Logistics Optimization",
    company: "SwiftShip",
    amount: "$175,000",
    urgency: "Urgent",
    urgencyScore: 75,
    lastActivity: "2 days ago",
    nextMeeting: "May 18th",
    rationale: "Negative sentiment detected in recent email thread.",
    flags: [{ id: "f14", type: "activity_cadence", severity: "warning", label: "Sentiment Alert", description: "AI detected 'concern' and 'delay' in the last 2 emails." }],
    recommendations: [{ id: "r12", label: "Schedule Meeting", description: "Executive check-in to clear roadblocks.", primaryAction: "Schedule Meeting" }]
  },
  {
    id: "deal-12",
    name: "AI Copilot Pilot",
    company: "FutureWorks",
    amount: "$15,000",
    urgency: "Hot",
    urgencyScore: 96,
    lastActivity: "5 mins ago",
    nextMeeting: "Tomorrow",
    rationale: "User adoption hit 90% in pilot group; expansion requested.",
    flags: [{ id: "f15", type: "stage_velocity", severity: "informational", label: "Viral Growth", description: "High internal usage signals strong expansion potential." }],
    recommendations: [{ id: "r13", label: "Update CRM", description: "Upsell to full license tier.", primaryAction: "Update CRM" }]
  },
  {
    id: "deal-13",
    name: "Backup & Recovery",
    company: "SecureData",
    amount: "$65,000",
    urgency: "Cold",
    urgencyScore: 35,
    lastActivity: "7 days ago",
    nextMeeting: null,
    rationale: "Economic buyer not engaged in decision process.",
    flags: [{ id: "f16", type: "stakeholder_coverage", severity: "critical", label: "Bottom-Up Only", description: "No engagement from anyone above Manager level." }],
    recommendations: [{ id: "r14", label: "Send Email", description: "Outreach to VP Infrastructure.", primaryAction: "Send Email" }]
  },
  {
    id: "deal-14",
    name: "Network Security Audit",
    company: "SafeNet",
    amount: "$120,000",
    urgency: "Later",
    urgencyScore: 20,
    lastActivity: "4 days ago",
    nextMeeting: "July 1st",
    rationale: "Budget cycle starts in July; keep warm.",
    flags: [{ id: "f17", type: "crm_completeness", severity: "informational", label: "Future Dated", description: "Cycle aligned with fiscal year start." }],
    recommendations: [{ id: "r15", label: "Add Contact", description: "Map out procurement team.", primaryAction: "Add Contact" }]
  },
  {
    id: "deal-15",
    name: "Workflow Automation",
    company: "AutoMate",
    amount: "$42,000",
    urgency: "Urgent",
    urgencyScore: 81,
    lastActivity: "Yesterday",
    nextMeeting: "Today, 4:00 PM",
    rationale: "Security questionnaire pending; 3 days overdue.",
    flags: [{ id: "f18", type: "stage_velocity", severity: "warning", label: "Security Block", description: "Stuck in InfoSec review longer than average." }],
    recommendations: [{ id: "r16", label: "Update CRM", description: "Log security review status.", primaryAction: "Update CRM" }]
  },
  {
    id: "deal-16",
    name: "Cloud Storage Sync",
    company: "BoxIt",
    amount: "$33,000",
    urgency: "Hot",
    urgencyScore: 88,
    lastActivity: "Today",
    nextMeeting: "Tomorrow",
    rationale: "Contract sent for signature; expect back by EOD.",
    flags: [{ id: "f19", type: "activity_cadence", severity: "informational", label: "Closing Loop", description: "Frequent activity with legal/finance." }],
    recommendations: [{ id: "r17", label: "Send Email", description: "Gentle nudge for signature.", primaryAction: "Send Email" }]
  },
  {
    id: "deal-17",
    name: "Customer Portal Dev",
    company: "WebFront",
    amount: "$190,000",
    urgency: "Urgent",
    urgencyScore: 77,
    lastActivity: "Yesterday",
    nextMeeting: "May 22nd",
    rationale: "Missing technical scoping document.",
    flags: [{ id: "f20", type: "crm_completeness", severity: "critical", label: "Incomplete Scope", description: "Deal cannot progress to Proposal without Scope Doc." }],
    recommendations: [{ id: "r18", label: "Schedule Meeting", description: "Deep dive with engineering leads.", primaryAction: "Schedule Meeting" }]
  },
  {
    id: "deal-18",
    name: "VoIP Migration",
    company: "TalkCo",
    amount: "$55,000",
    urgency: "Cold",
    urgencyScore: 28,
    lastActivity: "15 days ago",
    nextMeeting: null,
    rationale: "Decision deferred to next fiscal year.",
    flags: [{ id: "f21", type: "activity_cadence", severity: "critical", label: "Dormant", description: "No contact for over 2 weeks." }],
    recommendations: [{ id: "r19", label: "Update CRM", description: "Mark as 'Closed-Lost (Timing)'.", primaryAction: "Update CRM" }]
  },
  {
    id: "deal-19",
    name: "Marketing Analytics",
    company: "DataDash",
    amount: "$78,000",
    urgency: "Hot",
    urgencyScore: 91,
    lastActivity: "1 hour ago",
    nextMeeting: "Today",
    rationale: "Final vendor selection confirmed; we are preferred.",
    flags: [{ id: "f22", type: "stage_velocity", severity: "informational", label: "Preferred Vendor", description: "Successfully beat out 2 competitors." }],
    recommendations: [{ id: "r20", label: "Send Email", description: "Request next steps from procurement.", primaryAction: "Send Email" }]
  },
  {
    id: "deal-20",
    name: "IoT Sensor Deployment",
    company: "SmartGrid",
    amount: "$450,000",
    urgency: "Urgent",
    urgencyScore: 84,
    lastActivity: "Yesterday",
    nextMeeting: "May 25th",
    rationale: "Competitor bid is 20% lower; need to justify value premium.",
    flags: [{ id: "f23", type: "activity_cadence", severity: "warning", label: "Pricing Pressure", description: "Multiple questions regarding cost-benefit ratio." }],
    recommendations: [{ id: "r21", label: "Schedule Meeting", description: "Value realization workshop.", primaryAction: "Schedule Meeting" }]
  },
  {
    id: "deal-21",
    name: "Employee Benefits Portal",
    company: "ZenHR",
    amount: "$125,000",
    urgency: "Hot",
    urgencyScore: 94,
    lastActivity: "2 hours ago",
    nextMeeting: "Tomorrow",
    rationale: "Open enrollment starts in 30 days; deal must close this week.",
    flags: [{ id: "f24", type: "stage_velocity", severity: "critical", label: "Hard Deadline", description: "Customer must implement by June 1st." }],
    recommendations: [{ id: "r22", label: "Send Email", description: "Finalize implementation schedule.", primaryAction: "Send Email" }]
  },
  {
    id: "deal-22",
    name: "Database Sharding Proj",
    company: "ScaleUp",
    amount: "$68,000",
    urgency: "Later",
    urgencyScore: 18,
    lastActivity: "6 days ago",
    nextMeeting: "June 15th",
    rationale: "Wait for Q2 earnings before proceeding.",
    flags: [{ id: "f25", type: "crm_completeness", severity: "informational", label: "Earnings Wait", description: "Pending internal financial review." }],
    recommendations: [{ id: "r23", label: "Add Contact", description: "Identify finance stakeholders.", primaryAction: "Add Contact" }]
  },
  {
    id: "deal-23",
    name: "Video Conferencing HW",
    company: "BroadCast",
    amount: "$310,000",
    urgency: "Urgent",
    urgencyScore: 79,
    lastActivity: "Yesterday",
    nextMeeting: "May 28th",
    rationale: "Supply chain concerns raised by hardware lead.",
    flags: [{ id: "f26", type: "stakeholder_coverage", severity: "warning", label: "Missing Ops Lead", description: "Need sign-off from Logistics/Ops." }],
    recommendations: [{ id: "r24", label: "Add Contact", description: "Reach out to Head of Supply Chain.", primaryAction: "Add Contact" }]
  },
  {
    id: "deal-24",
    name: "Cyber Security Audit",
    company: "Hardened",
    amount: "$45,000",
    urgency: "Hot",
    urgencyScore: 97,
    lastActivity: "10 mins ago",
    nextMeeting: "Today",
    rationale: "Active breach detected; customer needs solution NOW.",
    flags: [{ id: "f27", type: "stage_velocity", severity: "critical", label: "Hyper-Urgent", description: "Emergency procurement process triggered." }],
    recommendations: [{ id: "r25", label: "Schedule Meeting", description: "Immediate kick-off call.", primaryAction: "Schedule Meeting" }]
  },
  {
    id: "deal-25",
    name: "Content CDN Expansion",
    company: "StreamIt",
    amount: "$82,000",
    urgency: "Cold",
    urgencyScore: 22,
    lastActivity: "20 days ago",
    nextMeeting: null,
    rationale: "Ghosted since initial demo.",
    flags: [{ id: "f28", type: "activity_cadence", severity: "critical", label: "MIA", description: "No response to 5 follow-up attempts." }],
    recommendations: [{ id: "r26", label: "Update CRM", description: "Move to 'Nurture' stage.", primaryAction: "Update CRM" }]
  },
  {
    id: "deal-26",
    name: "Email Security Gateway",
    company: "SafeInbox",
    amount: "$28,000",
    urgency: "Urgent",
    urgencyScore: 80,
    lastActivity: "Yesterday",
    nextMeeting: "Tomorrow",
    rationale: "Phishing attack last night; renewed interest.",
    flags: [{ id: "f29", type: "activity_cadence", severity: "informational", label: "Re-activated", description: "Prospect initiated contact after 5 days." }],
    recommendations: [{ id: "r27", label: "Send Email", description: "Send incidence response case study.", primaryAction: "Send Email" }]
  },
  {
    id: "deal-27",
    name: "Sales Enablement Platform",
    company: "QuotaCrushers",
    amount: "$140,000",
    urgency: "Hot",
    urgencyScore: 93,
    lastActivity: "1 hour ago",
    nextMeeting: "Today, 5:00 PM",
    rationale: "New CRO starting Monday; wants tool in place day 1.",
    flags: [{ id: "f30", type: "stakeholder_coverage", severity: "informational", label: "Executive Sponsor", description: "New CRO is fully aligned." }],
    recommendations: [{ id: "r28", label: "Update CRM", description: "Forecast 95% probability.", primaryAction: "Update CRM" }]
  },
  {
    id: "deal-28",
    name: "Financial Auditing Soft",
    company: "CleanBooks",
    amount: "$52,000",
    urgency: "Cold",
    urgencyScore: 32,
    lastActivity: "9 days ago",
    nextMeeting: null,
    rationale: "In-house solution built instead.",
    flags: [{ id: "f31", type: "activity_cadence", severity: "critical", label: "Lost to Internal", description: "Internal engineering team won the project." }],
    recommendations: [{ id: "r29", label: "Schedule Meeting", description: "Exit interview with champion.", primaryAction: "Schedule Meeting" }]
  },
  {
    id: "deal-29",
    name: "Supply Chain Analytics",
    company: "FlowState",
    amount: "$210,000",
    urgency: "Urgent",
    urgencyScore: 76,
    lastActivity: "2 days ago",
    nextMeeting: "June 5th",
    rationale: "Legal team raising concerns about data privacy.",
    flags: [{ id: "f32", type: "stage_velocity", severity: "warning", label: "Privacy Review", description: "Stuck in GDPR compliance check." }],
    recommendations: [{ id: "r30", label: "Send Email", description: "Send security whitepaper to legal.", primaryAction: "Send Email" }]
  },
  {
    id: "deal-30",
    name: "E-commerce Optimization",
    company: "ShopStop",
    amount: "$38,000",
    urgency: "Hot",
    urgencyScore: 89,
    lastActivity: "Today",
    nextMeeting: "Tomorrow",
    rationale: "Site down during peak traffic; urgent fix needed.",
    flags: [{ id: "f33", type: "activity_cadence", severity: "informational", label: "High Urgency", description: "Multiple high-priority tickets opened." }],
    recommendations: [{ id: "r31", label: "Send Email", description: "Propose emergency implementation.", primaryAction: "Send Email" }]
  },
  {
    id: "deal-31",
    name: "Custom ERP Build",
    company: "OldGuard Mfg",
    amount: "$850,000",
    urgency: "Later",
    urgencyScore: 12,
    lastActivity: "14 days ago",
    nextMeeting: "August 15th",
    rationale: "Traditional manufacturing; slow decision cycle.",
    flags: [{ id: "f34", type: "stage_velocity", severity: "informational", label: "Legacy Cycle", description: "Normal pace for this industry segment." }],
    recommendations: [{ id: "r32", label: "Schedule Meeting", description: "On-site visit planning.", primaryAction: "Schedule Meeting" }]
  }
];

// --- Components ---

const UrgencyBadge = ({ urgency }: { urgency: Urgency }) => {
  const styles = {
    Hot: "bg-red-500/10 text-red-500 border-red-500/20",
    Urgent: "bg-orange-500/10 text-orange-500 border-orange-500/20",
    Cold: "bg-blue-500/10 text-blue-500 border-blue-500/20",
    Later: "bg-gray-500/10 text-gray-500 border-gray-500/20",
  };

  return (
    <Badge variant="outline" className={cn("font-bold text-[10px] uppercase tracking-wider px-2 py-0.5", styles[urgency])}>
      {urgency}
    </Badge>
  );
};

const SeverityIcon = ({ severity }: { severity: Severity }) => {
  switch (severity) {
    case "critical": return <XCircle className="w-4 h-4 text-red-500" />;
    case "warning": return <AlertTriangle className="w-4 h-4 text-orange-500" />;
    case "informational": return <AlertCircle className="w-4 h-4 text-blue-400" />;
  }
};

const DiagnosticPanel = ({ deal, onClose, onOverride }: { deal: PipelineDeal; onClose: () => void; onOverride: (urgency: Urgency, reason: string) => void }) => {
  const [showOverride, setShowOverride] = useState(false);
  const [overrideUrgency, setOverrideUrgency] = useState<Urgency>(deal.urgency);
  const [overrideReason, setOverrideReason] = useState("");

  return (
    <Dialog open={true} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl bg-teams-surface border-teams-border text-teams-foreground backdrop-blur-2xl shadow-[0_0_50px_rgba(0,0,0,0.5)]">
        <DialogHeader>
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center gap-3">
              <UrgencyBadge urgency={deal.urgency} />
              <span className="text-xs text-teams-muted font-mono">{deal.id}</span>
            </div>
            <Button 
              variant="outline" 
              size="sm" 
              className="h-7 text-[10px] border-white/10 hover:bg-white/5 gap-1.5"
              onClick={() => setShowOverride(!showOverride)}
            >
              <RefreshCw className="w-3 h-3" />
              Override Urgency
            </Button>
          </div>
          <DialogTitle className="text-2xl font-black bg-gradient-to-r from-white to-gray-400 bg-clip-text text-transparent">{deal.name}</DialogTitle>
          <DialogDescription className="text-teams-muted">
            {deal.company} • {deal.amount} • AI Diagnostic View
          </DialogDescription>
        </DialogHeader>

        {showOverride ? (
          <div className="space-y-4 my-6 p-4 rounded-xl bg-white/5 border border-white/10 animate-in slide-in-from-top-2 duration-300">
            <h4 className="text-sm font-bold text-white">Manual Urgency Override</h4>
            <div className="space-y-2">
              <label className="text-[10px] font-bold text-teams-muted uppercase">Select New Urgency</label>
              <div className="flex gap-2">
                {(["Hot", "Urgent", "Cold", "Later"] as const).map((u) => (
                  <button
                    key={u}
                    onClick={() => setOverrideUrgency(u)}
                    className={cn(
                      "px-3 py-1.5 text-xs font-bold rounded-md border transition-all",
                      overrideUrgency === u 
                        ? "bg-teams-accent border-teams-accent text-white" 
                        : "bg-white/5 border-white/10 text-teams-muted hover:text-white"
                    )}
                  >
                    {u}
                  </button>
                ))}
              </div>
            </div>
            <div className="space-y-2">
              <label className="text-[10px] font-bold text-teams-muted uppercase">Reason for Change</label>
              <textarea 
                className="w-full h-20 bg-white/5 border border-white/10 rounded-lg p-3 text-xs text-white focus:outline-none focus:border-teams-accent transition-all resize-none"
                placeholder="Why are you overriding the AI classification? (e.g., Spoke to champion, internal timeline shifted...)"
                value={overrideReason}
                onChange={(e) => setOverrideReason(e.target.value)}
              />
            </div>
            <div className="flex justify-end gap-2">
              <Button variant="ghost" size="sm" className="text-teams-muted" onClick={() => setShowOverride(false)}>Cancel</Button>
              <Button 
                size="sm" 
                className="bg-teams-accent text-white" 
                disabled={!overrideReason}
                onClick={() => {
                  onOverride(overrideUrgency, overrideReason);
                  setShowOverride(false);
                }}
              >
                Submit Override
              </Button>
            </div>
          </div>
        ) : (
          <div className="space-y-6 my-4">
            {/* Health Flags */}
            <div>
              <h4 className="text-sm font-bold mb-3 flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-teams-accent" />
                Health Flags ({deal.flags.length})
              </h4>
              <div className="grid gap-3">
                {deal.flags.map((flag) => (
                  <div key={flag.id} className="flex items-start gap-3 p-3 rounded-lg bg-white/5 border border-white/10 hover:bg-white/10 transition-colors">
                    <div className="mt-0.5">
                      <SeverityIcon severity={flag.severity} />
                    </div>
                    <div className="flex-1">
                      <div className="text-sm font-bold flex items-center gap-2">
                        {flag.label}
                        <Badge variant="outline" className="text-[9px] h-4 px-1 uppercase opacity-60">
                          {flag.type.replace('_', ' ')}
                        </Badge>
                      </div>
                      <div className="text-xs text-teams-muted mt-1 leading-relaxed">{flag.description}</div>
                    </div>
                    <Button variant="ghost" size="sm" className="h-7 text-[10px] text-teams-muted hover:text-white">
                      Mark Addressed
                    </Button>
                  </div>
                ))}
                {deal.flags.length === 0 && (
                  <div className="flex items-center gap-3 p-4 rounded-lg bg-green-500/5 border border-green-500/20">
                    <CheckCircle2 className="w-5 h-5 text-green-500" />
                    <div className="text-sm font-bold text-green-500">Deal is on track. No risk signals detected.</div>
                  </div>
                )}
              </div>
            </div>

            {/* Recommendations */}
            <div>
              <h4 className="text-sm font-bold mb-3 flex items-center gap-2">
                <Zap className="w-4 h-4 text-yellow-400" />
                Next Best Actions
              </h4>
              <div className="grid gap-3">
                {deal.recommendations.map((rec) => (
                  <div key={rec.id} className="p-4 rounded-xl bg-gradient-to-br from-teams-accent/10 to-purple-500/10 border border-teams-accent/20 hover:border-teams-accent/40 transition-all">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-sm font-black text-white">{rec.label}</span>
                      <Badge className="bg-teams-accent text-white text-[9px] h-4">RECOMMENDED</Badge>
                    </div>
                    <p className="text-xs text-teams-muted mb-4">{rec.description}</p>
                    <div className="flex items-center gap-2">
                      <Button size="sm" className="bg-teams-accent hover:bg-teams-accent/80 text-white gap-2 font-bold text-xs h-8">
                        {rec.primaryAction === "Send Email" && <Mail className="w-3.5 h-3.5" />}
                        {rec.primaryAction === "Schedule Meeting" && <Calendar className="w-3.5 h-3.5" />}
                        {rec.primaryAction === "Add Contact" && <PlusCircle className="w-3.5 h-3.5" />}
                        {rec.primaryAction === "Update CRM" && <RefreshCw className="w-3.5 h-3.5" />}
                        {rec.primaryAction}
                      </Button>
                      <Button variant="ghost" size="sm" className="text-teams-muted hover:text-white font-bold text-xs h-8">
                        Done
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        <DialogFooter className="border-t border-white/10 pt-4">
          <Button variant="outline" className="border-white/10 text-teams-muted" onClick={onClose}>
            Close
          </Button>
          <Button className="bg-white/10 border border-white/10 hover:bg-white/20 text-white font-bold text-xs h-9">
            Open Deal in HubSpot
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default function PipelineDashboard({ userId }: { userId?: string }) {
  const [searchQuery, setSearchQuery] = useState("");
  const [activeUrgency, setActiveUrgency] = useState<Urgency | "All">("All");
  const [selectedDeal, setSelectedDeal] = useState<PipelineDeal | null>(null);
  const [deals, setDeals] = useState<PipelineDeal[]>(SYNTHETIC_DEALS);
  const [expandedDeals, setExpandedDeals] = useState<Set<string>>(new Set());

  const toggleExpand = (id: string) => {
    const next = new Set(expandedDeals);
    if (next.has(id)) next.delete(id);
    else next.add(id);
    setExpandedDeals(next);
  };

  const filteredDeals = useMemo(() => {
    return deals.filter(deal => {
      const matchesSearch = 
        deal.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        deal.company.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesUrgency = activeUrgency === "All" || deal.urgency === activeUrgency;
      return matchesSearch && matchesUrgency;
    }).sort((a, b) => b.urgencyScore - a.urgencyScore);
  }, [searchQuery, activeUrgency, deals]);

  const stats = useMemo(() => {
    return {
      total: deals.length,
      hot: deals.filter(d => d.urgency === "Hot").length,
      urgent: deals.filter(d => d.urgency === "Urgent").length,
      amount: deals.reduce((acc, d) => acc + parseInt(d.amount.replace(/[^0-9]/g, '')), 0)
    };
  }, [deals]);

  const handleOverride = (urgency: Urgency, reason: string) => {
    if (!selectedDeal) return;
    
    // Simulate updating the model
    console.log(`Overriding deal ${selectedDeal.id} to ${urgency} for reason: ${reason}`);
    
    setDeals(prev => prev.map(d => 
      d.id === selectedDeal.id 
        ? { 
            ...d, 
            urgency, 
            urgencyScore: urgency === "Hot" ? 95 : urgency === "Urgent" ? 80 : urgency === "Cold" ? 30 : 15,
            rationale: `Manual Override: ${reason}`
          } 
        : d
    ));
    
    setSelectedDeal(null);
  };

  return (
    <div className="space-y-6 pb-20 animate-in fade-in duration-700">
      {/* Header Section */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <Target className="w-5 h-5 text-teams-accent" />
            <h2 className="text-2xl font-black tracking-tight text-white">Pipeline Priority</h2>
            {userId && (
              <Badge variant="outline" className="ml-2 border-teams-accent/40 text-teams-accent bg-teams-accent/5">
                Viewing Team Member View
              </Badge>
            )}
          </div>
          <div className="flex items-center gap-3">
            <p className="text-sm text-teams-muted">AI-ranked opportunities based on urgency and risk signals.</p>
            <div className="h-4 w-[1px] bg-white/10 hidden md:block" />
            <p className="text-[10px] font-bold text-teams-accent uppercase tracking-tighter flex items-center gap-1.5">
              <Clock className="w-3 h-3" />
              Priority Updated: Today, 8:45 AM
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="relative group">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-teams-muted group-focus-within:text-teams-accent transition-colors" />
            <Input 
              placeholder="Search deals or companies..." 
              className="pl-10 w-[260px] bg-white/5 border-white/10 focus:border-teams-accent transition-all h-10 text-xs"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
          
          <div className="flex items-center bg-white/5 p-1 rounded-lg border border-white/10 h-10">
            {(["All", "Hot", "Urgent", "Cold", "Later"] as const).map((u) => (
              <button
                key={u}
                onClick={() => setActiveUrgency(u)}
                className={cn(
                  "px-3 py-1.5 text-xs font-bold rounded-md transition-all",
                  activeUrgency === u 
                    ? "bg-teams-accent text-white shadow-lg" 
                    : "text-teams-muted hover:text-white"
                )}
              >
                {u}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Stats Quick View */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        {[
          { label: "Total Pipeline", value: stats.total, sub: "Deals in focus", icon: Activity, color: "text-blue-400" },
          { label: "Hot Deals", value: stats.hot, sub: "Requires today action", icon: Zap, color: "text-red-500" },
          { label: "Urgent Signals", value: stats.urgent, sub: "Risk flags detected", icon: AlertTriangle, color: "text-orange-500" },
          { label: "Total Value", value: `$${(stats.amount / 1000000).toFixed(1)}M`, sub: "Forecasted revenue", icon: DollarSign, color: "text-green-500" },
        ].map((stat, i) => (
          <Card key={i} className="bg-white/5 border-white/10 hover:bg-white/[0.08] transition-all group overflow-hidden border-b-2 border-b-transparent hover:border-b-teams-accent">
            <CardContent className="p-4 flex items-center justify-between relative">
              <div className="space-y-1">
                <p className="text-[10px] font-bold text-teams-muted uppercase tracking-widest">{stat.label}</p>
                <div className="text-2xl font-black text-white">{stat.value}</div>
                <p className="text-[10px] text-teams-muted">{stat.sub}</p>
              </div>
              <div className={cn("p-3 rounded-xl bg-white/5 group-hover:scale-110 transition-transform", stat.color)}>
                <stat.icon className="w-5 h-5" />
              </div>
              <div className="absolute -bottom-6 -right-6 w-16 h-16 bg-white/5 rounded-full blur-2xl group-hover:bg-teams-accent/10 transition-all" />
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Deals List */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        {filteredDeals.map((deal) => {
          const isExpanded = expandedDeals.has(deal.id);
          
          return (
            <Collapsible
              key={deal.id}
              open={isExpanded}
              onOpenChange={() => toggleExpand(deal.id)}
            >
              <Card 
                className={cn(
                  "group relative overflow-hidden transition-all duration-500 border-white/10 hover:border-white/20 hover:shadow-[0_20px_50px_rgba(0,0,0,0.3)]",
                  !isExpanded && "hover:-translate-y-1.5",
                  deal.urgency === "Hot" ? "bg-gradient-to-br from-red-500/10 via-teams-surface/80 to-teams-surface border-red-500/40" : "bg-teams-surface/60 backdrop-blur-md",
                  isExpanded && "ring-2 ring-teams-accent/50 border-teams-accent/40"
                )}
              >
                {/* Urgency Progress Bar */}
                <div className="absolute top-0 left-0 w-full h-1 bg-white/5">
                  <div 
                    className={cn(
                      "h-full transition-all duration-1000 ease-out",
                      deal.urgency === "Hot" ? "bg-red-500 shadow-[0_0_10px_rgba(239,68,68,0.5)]" : 
                      deal.urgency === "Urgent" ? "bg-orange-500 shadow-[0_0_10px_rgba(249,115,22,0.5)]" : 
                      deal.urgency === "Cold" ? "bg-blue-500" : "bg-gray-500"
                    )}
                    style={{ width: `${deal.urgencyScore}%` }}
                  />
                </div>

                <CardHeader className="flex flex-row items-start justify-between pb-2 space-y-0 cursor-pointer" onClick={() => toggleExpand(deal.id)}>
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <h3 className="font-black text-lg text-white group-hover:text-teams-accent transition-colors leading-tight">{deal.name}</h3>
                      {deal.urgency === "Hot" && (
                        <div className="animate-pulse bg-red-500/20 p-1 rounded-full">
                          <Zap className="w-3 h-3 text-red-500 fill-red-500" />
                        </div>
                      )}
                    </div>
                    <p className="text-sm font-bold text-teams-muted">{deal.company}</p>
                  </div>
                  <div className="flex flex-col items-end gap-1">
                    <div className="flex items-center gap-2">
                      <UrgencyBadge urgency={deal.urgency} />
                      <div className="p-1 rounded-full hover:bg-white/10 transition-colors">
                        {isExpanded ? <ChevronUp className="w-4 h-4 text-teams-muted" /> : <ChevronDown className="w-4 h-4 text-teams-muted" />}
                      </div>
                    </div>
                    <span className="text-lg font-mono font-black text-white">{deal.amount}</span>
                  </div>
                </CardHeader>

                <CardContent className="space-y-4 pt-2">
                  {/* Rationale */}
                  <div className="p-3 rounded-lg bg-white/5 border border-white/10 relative overflow-hidden cursor-pointer" onClick={() => toggleExpand(deal.id)}>
                    <div className="absolute top-0 left-0 w-1 h-full bg-teams-accent/40" />
                    <div className="flex items-start gap-2">
                      <MessageSquare className="w-4 h-4 text-teams-accent mt-0.5" />
                      <p className="text-xs leading-relaxed italic text-teams-foreground/90 font-medium">{deal.rationale}</p>
                    </div>
                  </div>

                  {/* Activity Info */}
                  <div className="grid grid-cols-2 gap-4 py-3 border-y border-white/5">
                    <div className="flex items-center gap-2">
                      <div className="p-1.5 rounded-md bg-white/5">
                        <Activity className="w-3.5 h-3.5 text-teams-muted" />
                      </div>
                      <div className="flex flex-col">
                        <span className="text-[9px] font-bold text-teams-muted uppercase tracking-wider">Last Activity</span>
                        <span className="text-[11px] text-white font-black">{deal.lastActivity}</span>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <div className="p-1.5 rounded-md bg-white/5">
                        <Calendar className="w-3.5 h-3.5 text-teams-muted" />
                      </div>
                      <div className="flex flex-col">
                        <span className="text-[9px] font-bold text-teams-muted uppercase tracking-wider">Next Meeting</span>
                        <span className={cn("text-[11px] font-black", deal.nextMeeting ? "text-teams-accent" : "text-teams-muted italic")}>
                          {deal.nextMeeting || "Unscheduled"}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Action Section */}
                  <div className="flex items-center justify-between gap-4 pt-2">
                    <div className="flex items-center gap-2">
                      <div className="flex -space-x-1.5">
                        {deal.flags.slice(0, 3).map((flag) => (
                          <div key={flag.id} title={flag.label} className="p-1 rounded-full bg-teams-surface border border-white/10 ring-2 ring-teams-surface">
                            <SeverityIcon severity={flag.severity} />
                          </div>
                        ))}
                      </div>
                      <span className="text-[10px] font-bold text-teams-muted ml-1 uppercase tracking-tighter">
                        {deal.flags.length} Signal{deal.flags.length !== 1 ? 's' : ''}
                      </span>
                    </div>
                    
                    <div className="flex items-center gap-2">
                      <CollapsibleTrigger asChild>
                        <Button 
                          variant="ghost" 
                          size="sm" 
                          className="h-8 text-[11px] font-bold text-teams-muted hover:text-white hover:bg-white/5 px-2"
                        >
                          {isExpanded ? "Hide Details" : "Quick View"}
                        </Button>
                      </CollapsibleTrigger>
                      <Button 
                        size="sm" 
                        className={cn(
                          "h-8 text-[11px] font-bold gap-1.5 shadow-lg",
                          deal.urgency === "Hot" ? "bg-red-500 hover:bg-red-600 text-white" : "bg-teams-accent hover:bg-teams-accent/80 text-white"
                        )}
                        onClick={(e) => {
                          e.stopPropagation();
                          setSelectedDeal(deal);
                        }}
                      >
                        Diagnostic <ArrowRight className="w-3 h-3" />
                      </Button>
                    </div>
                  </div>

                  <CollapsibleContent className="space-y-6 pt-4 animate-in slide-in-from-top-4 duration-300">
                    <div className="h-px w-full bg-white/5" />
                    
                    {/* Health Flags Inline */}
                    <div className="space-y-3">
                      <h4 className="text-[10px] font-bold text-teams-muted uppercase tracking-widest flex items-center gap-2">
                        <ShieldCheck className="w-3 h-3 text-teams-accent" />
                        Health Assessment
                      </h4>
                      <div className="grid gap-2">
                        {deal.flags.map((flag) => (
                          <div key={flag.id} className="flex items-start gap-3 p-2.5 rounded-lg bg-white/5 border border-white/10">
                            <SeverityIcon severity={flag.severity} />
                            <div className="flex-1">
                              <div className="text-xs font-bold text-white flex items-center justify-between">
                                {flag.label}
                                <span className="text-[9px] text-teams-muted uppercase">{flag.type.replace('_', ' ')}</span>
                              </div>
                              <div className="text-[11px] text-teams-muted mt-0.5 leading-relaxed">{flag.description}</div>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Recommendations Inline */}
                    <div className="space-y-3">
                      <h4 className="text-[10px] font-bold text-teams-muted uppercase tracking-widest flex items-center gap-2">
                        <Zap className="w-3 h-3 text-yellow-400" />
                        Next Best Actions
                      </h4>
                      <div className="grid gap-2">
                        {deal.recommendations.map((rec) => (
                          <div key={rec.id} className="p-3 rounded-lg bg-gradient-to-r from-teams-accent/10 to-purple-500/10 border border-teams-accent/20">
                            <div className="text-xs font-black text-white mb-1">{rec.label}</div>
                            <p className="text-[11px] text-teams-muted mb-3">{rec.description}</p>
                            <Button size="sm" className="h-7 text-[10px] bg-teams-accent hover:bg-teams-accent/80 text-white font-bold px-3">
                              {rec.primaryAction}
                            </Button>
                          </div>
                        ))}
                      </div>
                    </div>
                  </CollapsibleContent>
                </CardContent>

                {/* Premium Overlay/Background details for Hot deals */}
                {deal.urgency === "Hot" && (
                  <div className="absolute -bottom-10 -right-10 w-32 h-32 bg-red-500/10 rounded-full blur-3xl opacity-50" />
                )}
              </Card>
            </Collapsible>
          );
        })}

        {filteredDeals.length === 0 && (
          <div className="col-span-full py-20 flex flex-col items-center justify-center text-center space-y-4">
            <div className="p-6 rounded-full bg-white/5 border border-white/10 shadow-inner">
              <Search className="w-10 h-10 text-teams-muted opacity-50" />
            </div>
            <div>
              <h4 className="text-xl font-black text-white">No opportunities found</h4>
              <p className="text-sm text-teams-muted max-w-xs mx-auto">Try broadening your search or switching filters to see more deals.</p>
            </div>
            <Button 
              variant="outline" 
              className="border-white/10 hover:bg-white/5 text-teams-accent font-bold" 
              onClick={() => { setSearchQuery(""); setActiveUrgency("All"); }}
            >
              Reset All Filters
            </Button>
          </div>
        )}
      </div>

      {/* Selected Deal Diagnostic Modal */}
      {selectedDeal && (
        <DiagnosticPanel 
          deal={selectedDeal} 
          onClose={() => setSelectedDeal(null)} 
          onOverride={handleOverride}
        />
      )}
    </div>
  );
}
