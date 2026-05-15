import React, { useState, useMemo } from "react";
import {
  Users,
  AlertTriangle,
  ThumbsUp,
  Minus,
  TrendingDown,
  Mail,
  Phone,
  FileText,
  Info,
  MoreVertical,
  Plus,
  Search,
  X,
  ChevronDown
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuSeparator
} from "@/components/ui/dropdown-menu";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Input } from "@/components/ui/input";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter
} from "@/components/ui/dialog";
import { Stakeholder, StakeholderRole, SentimentStatus } from "./types";
import { DEAL_SCENARIOS, getScenarioIndex } from "./simulationData";

// ─── Types ────────────────────────────────────────────────────────────────────

export interface OrgChartPerson {
  id?: string;
  name?: string;
  email?: string;
  title?: string;
  designation?: string;
  profile_pic?: string;
  avatar?: string;
  linked_in?: string;
  linkedin?: string;
  role?: string;
  persona?: string;
}

interface StakeholderMapTabProps {
  orgPeople?: OrgChartPerson[];   // from suggestedPeopleFromOrg / peopleYouKnow
  companyName?: string;
  dealId?: string;                // used to pick deterministic simulation scenario
}

// ─── Constants ────────────────────────────────────────────────────────────────

const ROLE_TIERS: { title: string; roles: StakeholderRole[] }[] = [
  { title: "Decision Makers", roles: ["Economic Buyer", "Executive Sponsor"] },
  { title: "Influencers", roles: ["Champion", "Technical Evaluator", "Legal/Procurement"] },
  { title: "Execution", roles: ["End User", "Gatekeeper", "Other"] }
];

const ALL_ROLES: StakeholderRole[] = [
  "Economic Buyer", "Executive Sponsor", "Champion",
  "Technical Evaluator", "Legal/Procurement", "End User", "Gatekeeper", "Other"
];

const SENTIMENT_CYCLE: SentimentStatus[] = ["Positive", "Neutral", "Cooling Off", "At Risk"];

// ─── Helpers ─────────────────────────────────────────────────────────────────

function derivedSignals(sentiment: SentimentStatus): string[] {
  switch (sentiment) {
    case "Positive": return [
      "Attended recent meetings and was actively engaged.",
      "Average email response time under 4 hours.",
      "Tone analysis indicates enthusiasm for the solution."
    ];
    case "Cooling Off": return [
      "Response latency has increased significantly over the last 2 weeks.",
      "Missed last scheduled touchpoint.",
      "Recent emails have shorter, more terse replies."
    ];
    case "At Risk": return [
      "No response to the last 2 outreach attempts.",
      "Tone of last interaction was brief and dismissive.",
      "Flagged by AI as disengaged based on conversation signals."
    ];
    default: return ["No notable engagement signals detected yet."];
  }
}

function buildStakeholderFromOrgPerson(p: OrgChartPerson, index: number): Stakeholder {
  const sentiment: SentimentStatus = SENTIMENT_CYCLE[index % SENTIMENT_CYCLE.length];
  const role: StakeholderRole = (["Champion", "Technical Evaluator", "End User", "Gatekeeper", "Legal/Procurement", "Other"] as StakeholderRole[])[index % 6];
  const daysSince = 3 + index * 4;
  const lastDate = new Date();
  lastDate.setDate(lastDate.getDate() - daysSince);

  return {
    id: p.id || `org_${index}`,
    name: p.name || p.email || "Unknown",
    title: p.title || p.designation || p.role || "Stakeholder",
    company: "",
    avatarUrl: p.profile_pic || p.avatar,
    role,
    engagementStatus: sentiment === "Positive" ? "Active" : sentiment === "At Risk" ? "At Risk" : "Neutral",
    sentiment,
    lastInteractionDate: lastDate.toISOString(),
    lastInteractionType: (["Email", "Meeting", "Call"] as const)[index % 3],
    signals: derivedSignals(sentiment),
    recommendedAction: (sentiment === "Cooling Off" || sentiment === "At Risk")
      ? `Re-engage ${p.name?.split(" ")[0] ?? "this stakeholder"} with a personalised touchpoint.`
      : undefined,
  };
}

// ─── Stakeholder Card ─────────────────────────────────────────────────────────

const SENTIMENT_CONFIG: Record<SentimentStatus, { label: string; badgeClass: string; bar: string }> = {
  "Positive":    { label: "Positive",    badgeClass: "bg-emerald-50 border-emerald-200 text-emerald-700", bar: "bg-emerald-400" },
  "Neutral":     { label: "Neutral",     badgeClass: "bg-slate-50 border-slate-200 text-slate-700",       bar: "bg-slate-300"  },
  "Cooling Off": { label: "Cooling Off", badgeClass: "bg-amber-50 border-amber-200 text-amber-700",       bar: "bg-amber-400"  },
  "At Risk":     { label: "At Risk",     badgeClass: "bg-red-50 border-red-200 text-red-700",             bar: "bg-red-400"    },
  "Unknown":     { label: "Unknown",     badgeClass: "bg-slate-50 border-slate-200 text-slate-500",       bar: "bg-slate-200"  },
};

function SentimentIcon({ sentiment, className = "w-3 h-3" }: { sentiment: SentimentStatus; className?: string }) {
  switch (sentiment) {
    case "Positive":    return <ThumbsUp className={`${className} text-emerald-500`} />;
    case "Neutral":     return <Minus className={`${className} text-slate-500`} />;
    case "Cooling Off": return <TrendingDown className={`${className} text-amber-500`} />;
    case "At Risk":     return <AlertTriangle className={`${className} text-red-500`} />;
    default:            return <Info className={`${className} text-slate-400`} />;
  }
}

function InteractionIcon({ type }: { type: string }) {
  switch (type) {
    case "Email":   return <Mail className="w-3 h-3" />;
    case "Meeting": return <Users className="w-3 h-3" />;
    case "Call":    return <Phone className="w-3 h-3" />;
    default:        return <FileText className="w-3 h-3" />;
  }
}

interface StakeholderCardProps {
  stakeholder: Stakeholder;
  onRoleChange: (id: string, role: StakeholderRole) => void;
  onRemove: (id: string) => void;
}

function StakeholderCard({ stakeholder, onRoleChange, onRemove }: StakeholderCardProps) {
  const cfg = SENTIMENT_CONFIG[stakeholder.sentiment] ?? SENTIMENT_CONFIG["Unknown"];
  const daysSince = stakeholder.lastInteractionDate
    ? Math.floor((Date.now() - new Date(stakeholder.lastInteractionDate).getTime()) / 86_400_000)
    : null;

  return (
    <div className="group relative bg-background border rounded-lg overflow-hidden hover:border-indigo-200 hover:shadow-sm transition-all">
      {/* engagement bar */}
      <div className={`h-0.5 w-full ${cfg.bar}`} />

      <div className="p-2.5">
        {/* Header row */}
        <div className="flex items-start justify-between gap-1 mb-2">
          <div className="flex items-center gap-1.5 min-w-0">
            <Avatar className="h-7 w-7 border border-slate-100 flex-shrink-0">
              <AvatarImage src={stakeholder.avatarUrl} />
              <AvatarFallback className="bg-indigo-50 text-indigo-700 text-[10px] font-semibold">
                {stakeholder.name.charAt(0)}
              </AvatarFallback>
            </Avatar>
            <div className="min-w-0">
              <p className="font-semibold text-[11px] leading-tight truncate">{stakeholder.name}</p>
              <p className="text-[10px] text-muted-foreground truncate max-w-[120px]">{stakeholder.title}</p>
            </div>
          </div>

          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="icon" className="h-5 w-5 flex-shrink-0 text-slate-400 opacity-0 group-hover:opacity-100 transition-opacity">
                <MoreVertical className="h-3 w-3" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-44">
              <DropdownMenuSeparator />
              <p className="px-2 py-1 text-[10px] font-bold uppercase text-muted-foreground">Change Role</p>
              {ALL_ROLES.map(r => (
                <DropdownMenuItem key={r} className="text-xs" onClick={() => onRoleChange(stakeholder.id, r)}>
                  {r === stakeholder.role ? "✓ " : ""}{r}
                </DropdownMenuItem>
              ))}
              <DropdownMenuSeparator />
              <DropdownMenuItem className="text-xs text-red-600 focus:text-red-600" onClick={() => onRemove(stakeholder.id)}>
                Remove from map
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>

        {/* Role + Sentiment row */}
        <div className="flex items-center gap-1 flex-wrap mb-1.5">
          <Badge variant="secondary" className="text-[9px] uppercase font-bold tracking-wide bg-slate-100 text-slate-600 h-4 px-1.5 leading-none">
            {stakeholder.role}
          </Badge>

          <TooltipProvider delayDuration={0}>
            <Tooltip>
              <TooltipTrigger asChild>
                <Badge variant="outline" className={`cursor-help ${cfg.badgeClass} text-[9px] font-semibold h-4 px-1.5 flex items-center gap-0.5 leading-none`}>
                  <SentimentIcon sentiment={stakeholder.sentiment} />
                  {cfg.label}
                </Badge>
              </TooltipTrigger>
              <TooltipContent side="top" className="w-56 p-0 overflow-hidden shadow-xl">
                <div className="bg-slate-900 px-2.5 py-1.5">
                  <p className="font-semibold text-[11px] text-white flex items-center gap-1.5">
                    <SentimentIcon sentiment={stakeholder.sentiment} /> AI Engagement Signals
                  </p>
                </div>
                <div className="p-2 bg-white space-y-1">
                  {stakeholder.signals.map((s, i) => (
                    <p key={i} className="text-[11px] text-slate-700 leading-snug">• {s}</p>
                  ))}
                </div>
              </TooltipContent>
            </Tooltip>
          </TooltipProvider>
        </div>

        {/* Recommended action */}
        {stakeholder.recommendedAction && (
          <div className="bg-amber-50 border border-amber-100 rounded px-1.5 py-1 mb-1.5">
            <p className="text-[10px] text-amber-800 leading-snug">
              <span className="font-bold">Next: </span>{stakeholder.recommendedAction}
            </p>
          </div>
        )}

        {/* Footer */}
        <div className="flex items-center justify-between text-[10px] text-muted-foreground pt-1.5 border-t border-slate-100">
          {stakeholder.lastInteractionDate ? (
            <>
              <span className="flex items-center gap-0.5">
                <InteractionIcon type={stakeholder.lastInteractionType} />
                {stakeholder.lastInteractionType}
              </span>
              <span>{daysSince === 0 ? "Today" : `${daysSince}d ago`}</span>
            </>
          ) : (
            <span className="italic">No interactions yet</span>
          )}
        </div>
      </div>
    </div>
  );
}

// ─── Add Stakeholder Dialog ───────────────────────────────────────────────────

interface AddStakeholderDialogProps {
  open: boolean;
  onClose: () => void;
  orgPeople: OrgChartPerson[];
  existing: Stakeholder[];
  onAdd: (stakeholder: Stakeholder) => void;
}

function AddStakeholderDialog({ open, onClose, orgPeople, existing, onAdd }: AddStakeholderDialogProps) {
  const [search, setSearch] = useState("");
  const [selected, setSelected] = useState<OrgChartPerson | null>(null);
  const [role, setRole] = useState<StakeholderRole>("Champion");

  const existingIds = new Set(existing.map(s => s.id));

  const filtered = useMemo(() => {
    const q = search.toLowerCase();
    return orgPeople.filter(p => {
      const alreadyAdded = p.id && existingIds.has(p.id);
      const nameMatch = (p.name || "").toLowerCase().includes(q);
      const titleMatch = (p.title || p.designation || "").toLowerCase().includes(q);
      return !alreadyAdded && (nameMatch || titleMatch || !q);
    });
  }, [orgPeople, search, existingIds]);

  const handleAdd = () => {
    if (!selected) return;
    const newStakeholder: Stakeholder = {
      id: selected.id || `manual_${Date.now()}`,
      name: selected.name || selected.email || "Unknown",
      title: selected.title || selected.designation || selected.role || "Stakeholder",
      company: "",
      avatarUrl: selected.profile_pic || selected.avatar,
      role,
      engagementStatus: "Not Contacted",
      sentiment: "Unknown",
      lastInteractionDate: "",
      lastInteractionType: "Note",
      signals: ["Manually added. No AI signals yet — interactions will be analysed as they occur."],
    };
    onAdd(newStakeholder);
    setSelected(null);
    setSearch("");
    setRole("Champion");
    onClose();
  };

  return (
    <Dialog open={open} onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="max-w-md p-0 overflow-hidden">
        <DialogHeader className="px-4 pt-4 pb-3 border-b">
          <DialogTitle className="text-sm font-semibold flex items-center gap-2">
            <Users className="w-4 h-4 text-indigo-500" /> Add Stakeholder
          </DialogTitle>
        </DialogHeader>

        <div className="px-4 pt-3 pb-1">
          {/* Role picker */}
          <div className="mb-3">
            <label className="text-[11px] font-bold uppercase text-muted-foreground mb-1 block">Buying Committee Role</label>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="outline" size="sm" className="w-full justify-between h-8 text-xs">
                  {role} <ChevronDown className="w-3 h-3 ml-1" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent className="w-full">
                {ALL_ROLES.map(r => (
                  <DropdownMenuItem key={r} className="text-xs" onClick={() => setRole(r)}>{r}</DropdownMenuItem>
                ))}
              </DropdownMenuContent>
            </DropdownMenu>
          </div>

          {/* Search people */}
          <div className="mb-2">
            <label className="text-[11px] font-bold uppercase text-muted-foreground mb-1 block">Select from org chart</label>
            <div className="relative">
              <Search className="absolute left-2.5 top-2 h-3.5 w-3.5 text-muted-foreground" />
              <Input
                className="pl-8 h-8 text-xs"
                placeholder="Search by name or title…"
                value={search}
                onChange={e => setSearch(e.target.value)}
              />
            </div>
          </div>
        </div>

        {/* People list */}
        <ScrollArea className="max-h-56 px-4 pb-1">
          {filtered.length === 0 ? (
            <p className="text-xs text-muted-foreground text-center py-6">No contacts found</p>
          ) : (
            <div className="space-y-1 pb-2">
              {filtered.map((p, i) => {
                const isSelected = selected?.id === p.id || (!selected?.id && selected === p);
                return (
                  <button
                    key={p.id || i}
                    className={`w-full flex items-center gap-2 px-2 py-1.5 rounded-md text-left transition-colors text-xs ${
                      isSelected ? "bg-indigo-50 border border-indigo-200" : "hover:bg-muted/50"
                    }`}
                    onClick={() => setSelected(isSelected ? null : p)}
                  >
                    <Avatar className="h-6 w-6 flex-shrink-0">
                      <AvatarImage src={p.profile_pic || p.avatar} />
                      <AvatarFallback className="text-[9px] bg-indigo-50 text-indigo-700">
                        {(p.name || "?").charAt(0)}
                      </AvatarFallback>
                    </Avatar>
                    <div className="min-w-0 flex-1">
                      <p className="font-medium truncate">{p.name || p.email}</p>
                      <p className="text-[10px] text-muted-foreground truncate">{p.title || p.designation}</p>
                    </div>
                    {isSelected && <div className="w-2 h-2 rounded-full bg-indigo-500 flex-shrink-0" />}
                  </button>
                );
              })}
            </div>
          )}
        </ScrollArea>

        <DialogFooter className="px-4 py-3 border-t gap-2 flex-row justify-end">
          <Button variant="outline" size="sm" className="h-7 text-xs" onClick={onClose}>Cancel</Button>
          <Button
            size="sm"
            className="h-7 text-xs bg-indigo-600 hover:bg-indigo-700 text-white"
            disabled={!selected}
            onClick={handleAdd}
          >
            Add to Buying Committee
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

// ─── Main Component ───────────────────────────────────────────────────────────

export const StakeholderMapTab: React.FC<StakeholderMapTabProps> = ({
  orgPeople = [],
  companyName = "",
  dealId,
}) => {
  const [stakeholders, setStakeholders] = useState<Stakeholder[]>(() => {
    if (orgPeople.length > 0) {
      // Real org chart people — map them into stakeholders
      return orgPeople.slice(0, 8).map((p, i) => buildStakeholderFromOrgPerson(p, i));
    }
    // No real people — use simulation scenario deterministic to dealId
    const idx = getScenarioIndex(dealId);
    const scenario = DEAL_SCENARIOS[idx];
    return scenario.stakeholders.map(s => ({ ...s, company: companyName }));
  });
  const [addOpen, setAddOpen] = useState(false);

  const hasEconomicBuyer = stakeholders.some(s => s.role === "Economic Buyer");
  const isEmpty = stakeholders.length === 0;

  const handleRoleChange = (id: string, newRole: StakeholderRole) => {
    setStakeholders(prev => prev.map(s => s.id === id ? { ...s, role: newRole } : s));
  };

  const handleRemove = (id: string) => {
    setStakeholders(prev => prev.filter(s => s.id !== id));
  };

  const handleAdd = (s: Stakeholder) => {
    setStakeholders(prev => [...prev, s]);
  };

  return (
    <div className="flex flex-col h-full">
      {/* Compact header bar */}
      <div className="px-4 py-2 border-b bg-background flex items-center justify-between gap-3 flex-shrink-0">
        <div className="flex items-center gap-2 min-w-0 flex-wrap">
          <span className="flex items-center gap-1.5 font-semibold text-sm whitespace-nowrap">
            <Users className="w-4 h-4 text-indigo-500" />
            Buying Committee
          </span>
          <span className="text-xs text-muted-foreground hidden sm:inline">AI-powered engagement coverage</span>
          {!hasEconomicBuyer && stakeholders.length > 0 && (
            <span className="inline-flex items-center gap-1 bg-red-50 border border-red-200 rounded px-1.5 py-0.5 text-[10px] text-red-700 font-medium">
              <AlertTriangle className="w-2.5 h-2.5" /> Missing Economic Buyer
            </span>
          )}
        </div>
        <Button
          variant="outline"
          size="sm"
          className="h-7 text-xs flex-shrink-0"
          onClick={() => setAddOpen(true)}
          disabled={orgPeople.length === 0}
        >
          <Plus className="w-3 h-3 mr-1" /> Add Stakeholder
        </Button>
      </div>

      <ScrollArea className="flex-1">
        <div className="p-4 max-w-7xl mx-auto w-full">
          {isEmpty ? (
            <div className="flex flex-col items-center justify-center py-16 text-center">
              <Users className="w-10 h-10 text-slate-300 mb-3" />
              <p className="text-sm font-medium text-muted-foreground">No stakeholders mapped yet</p>
              <p className="text-xs text-muted-foreground mt-1 max-w-xs">
                {orgPeople.length > 0
                  ? "Click \"Add Stakeholder\" to pull contacts from the org chart."
                  : "Org chart contacts will appear here once loaded from the CRM."}
              </p>
              {orgPeople.length > 0 && (
                <Button size="sm" className="mt-4 h-7 text-xs" onClick={() => setAddOpen(true)}>
                  <Plus className="w-3 h-3 mr-1" /> Add First Stakeholder
                </Button>
              )}
            </div>
          ) : (
            <div className="space-y-5">
              {ROLE_TIERS.map(tier => {
                const tierStakeholders = stakeholders.filter(s => tier.roles.includes(s.role));
                if (tierStakeholders.length === 0) return null;
                return (
                  <div key={tier.title}>
                    <h3 className="text-[10px] font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5 mb-2">
                      {tier.title}
                      <Badge variant="secondary" className="rounded-full px-1.5 py-0 text-[9px] min-w-[16px] text-center">
                        {tierStakeholders.length}
                      </Badge>
                    </h3>
                    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-2.5">
                      {tierStakeholders.map(s => (
                        <StakeholderCard
                          key={s.id}
                          stakeholder={s}
                          onRoleChange={handleRoleChange}
                          onRemove={handleRemove}
                        />
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </ScrollArea>

      <AddStakeholderDialog
        open={addOpen}
        onClose={() => setAddOpen(false)}
        orgPeople={orgPeople}
        existing={stakeholders}
        onAdd={handleAdd}
      />
    </div>
  );
};
