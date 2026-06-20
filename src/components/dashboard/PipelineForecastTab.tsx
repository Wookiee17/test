import React, { useState, useEffect, useMemo, useRef, useCallback } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogFooter, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { 
  BarChart, 
  Bar, 
  Cell, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip as RechartsTooltip, 
  ResponsiveContainer, 
  PieChart, 
  Pie, 
  Legend 
} from "recharts";
import { 
  TrendingUp, 
  Briefcase, 
  Target, 
  Trophy, 
  Hash, 
  Settings2, 
  Check, 
  ArrowUpRight, 
  ShieldCheck, 
  HelpCircle,
  Loader2,
  Search,
  SlidersHorizontal,
  X,
  Edit3,
  Trash2,
  Plus,
  PlusCircle,
  History,
  Phone,
  Mail,
  Calendar,
  FileText,
  ChevronDown,
  ChevronUp,
  ArrowLeft,
  ArrowRight,
  CircleDot,
  LayoutGrid,
  List,
  Activity,
  Inbox
} from "lucide-react";
import {
  Mail20Regular,
  Chat20Regular,
  CalendarLtr20Regular,
  Call20Regular,
  Note20Regular,
} from "@fluentui/react-icons";
import { API_BASE_URL, API_ENDPOINTS, GoLang_API_BASE_URL } from "@/lib/utils";
import { dealsApi } from "@/api/dealsApi";
import CreateEditDealModal from "@/components/deal/CreateEditDealModal";
import type { Deal as GlobalDeal } from "@/types";
import { getInitials, getAvatarColor } from "@/components/deal/utils/contactCardUtils";

interface DealActivity {
  id: string;
  type: "Call" | "Email" | "Meeting" | "Note";
  text: string;
  date: string;
}

interface Deal {
  id: string;
  name: string;
  company: string;
  companyDomain?: string;
  representative: string;
  ownerUserId?: string;
  amount: number;
  stage: string;
  probability: number;
  createDate: string;
  closeDate: string;
  lastInteractionText?: string;
  lastInteractionDate?: string;
  lastInteractionType?: string;
  activities?: DealActivity[];
}

interface PipelineForecastTabProps {
  onAddDeal?: () => void;
  /** Manager status from the team-members API (Dashboard). When true, the Rep
   *  filter is shown regardless of how many distinct owners the pipeline data has. */
  isTeamManager?: boolean;
}

const DEFAULT_STAGES = [
  { id: "stage-appointment", name: "Appointment Scheduled", label: "Appointment Scheduled", probability: 0.20, color: "#8b5cf6" },
  { id: "stage-qualified", name: "Qualified To Buy", label: "Qualified To Buy", probability: 0.40, color: "#3b82f6" },
  { id: "stage-presentation", name: "Presentation Scheduled", label: "Presentation Scheduled", probability: 0.60, color: "#06b6d4" },
  { id: "stage-decisionmaker", name: "Decision Maker Bought-in", label: "Decision Maker Bought-in", probability: 0.80, color: "#f59e0b" },
  { id: "stage-contract", name: "Contract Sent", label: "Contract Sent", probability: 0.90, color: "#ec4899" },
  { id: "stage-won", name: "Closed Won", label: "Closed Won", probability: 1.00, color: "#10b981" },
  { id: "stage-lost", name: "Closed Lost", label: "Closed Lost", probability: 0.00, color: "#ef4444" },
];

const DEFAULT_DEALS = [
  { 
    id: "deal-1", 
    name: "Acme Corp Enterprise Suite", 
    company: "Acme Corp", 
    representative: "Sarah Connor", 
    amount: 150000, 
    stage: "Closed Won", 
    probability: 1.00, 
    createDate: "2026-01-10",
    closeDate: "2026-05-15",
    lastInteractionText: "Contract signed and countersigned, invoice sent.",
    lastInteractionDate: "2026-05-15",
    activities: [
      { id: "act-1", type: "Note" as const, text: "Contract signed and countersigned, invoice sent.", date: "2026-05-15" }
    ]
  },
  { 
    id: "deal-2", 
    name: "Globex Cloud Migration", 
    company: "Globex Inc", 
    representative: "John Doe", 
    amount: 85000, 
    stage: "Presentation Scheduled", 
    probability: 0.60, 
    createDate: "2026-02-14",
    closeDate: "2026-06-20",
    lastInteractionText: "Delivered customized technical demo to VP of Engineering.",
    lastInteractionDate: "2026-06-02",
    activities: [
      { id: "act-2", type: "Meeting" as const, text: "Delivered customized technical demo to VP of Engineering.", date: "2026-06-02" }
    ]
  },
  { 
    id: "deal-3", 
    name: "Initech Security Audit", 
    company: "Initech", 
    representative: "Alice Smith", 
    amount: 45000, 
    stage: "Contract Sent", 
    probability: 0.90, 
    createDate: "2026-03-01",
    closeDate: "2026-06-10",
    lastInteractionText: "Sent revised contract terms for legal review.",
    lastInteractionDate: "2026-06-08",
    activities: [
      { id: "act-3", type: "Email" as const, text: "Sent revised contract terms for legal review.", date: "2026-06-08" }
    ]
  },
  { 
    id: "deal-4", 
    name: "Umbrella Bio-Tech Cloud Integration", 
    company: "Umbrella Corp", 
    representative: "Albert Wesker", 
    amount: 250000, 
    stage: "Appointment Scheduled", 
    probability: 0.20, 
    createDate: "2026-03-15",
    closeDate: "2026-08-30",
    lastInteractionText: "Initial discovery call scheduled for next Monday.",
    lastInteractionDate: "2026-06-09",
    activities: [
      { id: "act-4", type: "Call" as const, text: "Initial discovery call scheduled for next Monday.", date: "2026-06-09" }
    ]
  },
  { 
    id: "deal-5", 
    name: "Cyberdyne Core AI Upgrade", 
    company: "Cyberdyne Systems", 
    representative: "Sarah Connor", 
    amount: 320000, 
    stage: "Decision Maker Bought-In", 
    probability: 0.80, 
    createDate: "2026-04-05",
    closeDate: "2026-07-05",
    lastInteractionText: "Board approved the proposal; awaiting draft contract.",
    lastInteractionDate: "2026-06-07",
    activities: [
      { id: "act-5", type: "Note" as const, text: "Board approved the proposal; awaiting draft contract.", date: "2026-06-07" }
    ]
  }
];

const getStageColor = (label: string, index: number): string => {
  const lowerLabel = label.toLowerCase();
  if (lowerLabel.includes("appointment")) return "#8b5cf6"; // Purple
  if (lowerLabel.includes("qualified") || lowerLabel.includes("qualification")) return "#3b82f6"; // Blue
  if (lowerLabel.includes("presentation") || lowerLabel.includes("demo")) return "#06b6d4"; // Cyan
  if (lowerLabel.includes("decision") || lowerLabel.includes("maker") || lowerLabel.includes("bought")) return "#f59e0b"; // Amber
  if (lowerLabel.includes("contract") || lowerLabel.includes("proposal") || lowerLabel.includes("negotiat")) return "#ec4899"; // Pink
  if (lowerLabel.includes("won") || lowerLabel.includes("closed won")) return "#10b981"; // Emerald
  if (lowerLabel.includes("lost") || lowerLabel.includes("closed lost")) return "#ef4444"; // Red
  
  const colors = ["#6366f1", "#06b6d4", "#a855f7", "#ec4899", "#f59e0b", "#14b8a6", "#3b82f6", "#10b981"];
  return colors[index % colors.length];
};

const getStageProbability = (probRaw: any, label: string): number => {
  if (probRaw !== undefined && probRaw !== null) {
    const val = typeof probRaw === "number" ? probRaw : parseFloat(String(probRaw).replace(/[^0-9.]/g, ''));
    if (!isNaN(val)) {
      return val > 1.0 ? val / 100 : val;
    }
  }
  
  const lowerLabel = label.toLowerCase();
  if (lowerLabel.includes("appointment")) return 0.20;
  if (lowerLabel.includes("qualified") || lowerLabel.includes("qualification")) return 0.40;
  if (lowerLabel.includes("presentation") || lowerLabel.includes("demo")) return 0.60;
  if (lowerLabel.includes("decision") || lowerLabel.includes("maker") || lowerLabel.includes("bought")) return 0.80;
  if (lowerLabel.includes("contract") || lowerLabel.includes("negotiat")) return 0.90;
  if (lowerLabel.includes("proposal")) return 0.70;
  if (lowerLabel.includes("won") || lowerLabel.includes("closed won")) return 1.00;
  if (lowerLabel.includes("lost") || lowerLabel.includes("closed lost")) return 0.00;
  
  return 0.50;
};

const getQuotaRange = (activePeriod: string, customStart: string, customEnd: string, fiscalPeriod: string) => {
  const today = new Date();
  const year = today.getFullYear();
  let start: Date | null = null;
  let end: Date | null = null;

  switch (activePeriod) {
    case 'month':
      start = new Date(year, today.getMonth(), 1);
      end = new Date(year, today.getMonth() + 1, 0, 23, 59, 59, 999);
      break;
    case 'qtd': {
      const quarter = Math.floor(today.getMonth() / 3);
      const startMonth = quarter * 3;
      start = new Date(year, startMonth, 1);
      end = new Date(year, startMonth + 3, 0, 23, 59, 59, 999);
      break;
    }
    case 'ytd':
      start = new Date(year, 0, 1);
      end = new Date(year, today.getMonth(), today.getDate(), 23, 59, 59, 999);
      break;
    case 'fiscal': {
      let startMonth = 0;
      if (fiscalPeriod === 'Q2') startMonth = 3;
      else if (fiscalPeriod === 'Q3') startMonth = 6;
      else if (fiscalPeriod === 'Q4') startMonth = 9;
      start = new Date(year, startMonth, 1);
      end = new Date(year, startMonth + 3, 0, 23, 59, 59, 999);
      break;
    }
    case 'custom':
      if (customStart) start = new Date(customStart);
      if (customEnd) end = new Date(customEnd);
      break;
  }
  if (start) start.setHours(0, 0, 0, 0);
  return { start, end };
};

const getWinRateRange = (activePeriod: string, customStart: string, customEnd: string) => {
  const today = new Date();
  const year = today.getFullYear();
  let start: Date | null = null;
  let end: Date | null = null;

  switch (activePeriod) {
    case 'qtd': {
      const quarter = Math.floor(today.getMonth() / 3);
      const startMonth = quarter * 3;
      start = new Date(year, startMonth, 1);
      end = today;
      break;
    }
    case 'last-quarter': {
      let qStartMonth = 0;
      let qYear = year;
      const currentQuarter = Math.floor(today.getMonth() / 3);
      if (currentQuarter === 0) {
        qStartMonth = 9;
        qYear = year - 1;
      } else {
        qStartMonth = (currentQuarter - 1) * 3;
      }
      start = new Date(qYear, qStartMonth, 1);
      end = new Date(qYear, qStartMonth + 3, 0, 23, 59, 59, 999);
      break;
    }
    case 'ytd':
      start = new Date(year, 0, 1);
      end = today;
      break;
    case 'last-year':
      start = new Date(year - 1, 0, 1);
      end = new Date(year - 1, 11, 31, 23, 59, 59, 999);
      break;
    case 'custom':
      if (customStart) start = new Date(customStart);
      if (customEnd) end = new Date(customEnd);
      break;
    case 'all-time':
    default:
      break;
  }
  if (start) start.setHours(0, 0, 0, 0);
  if (end && activePeriod !== 'all-time') end.setHours(23, 59, 59, 999);
  return { start, end };
};

const formatCurrency = (val: number) => {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    maximumFractionDigits: 0
  }).format(val);
};

const formatDate = (dateStr: string) => {
  if (!dateStr) return "N/A";
  try {
    const d = new Date(dateStr);
    if (isNaN(d.getTime())) return dateStr;
    return d.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
  } catch (e) {
    return dateStr;
  }
};

const formatDateShort = (dateStr: string) => {
  if (!dateStr) return "N/A";
  try {
    const d = new Date(dateStr);
    if (isNaN(d.getTime())) return dateStr;
    return d.toLocaleDateString("en-US", { month: "short", day: "numeric" });
  } catch (e) {
    return dateStr;
  }
};

const isDateOlderThan30Days = (dateStr: string): boolean => {
  if (!dateStr) return false;
  try {
    const d = new Date(dateStr);
    if (isNaN(d.getTime())) return false;
    return (Date.now() - d.getTime()) > 30 * 24 * 60 * 60 * 1000;
  } catch {
    return false;
  }
};

const CustomBarTooltip = ({ active, payload }: any) => {
  if (active && payload && payload.length) {
    const data = payload[0].payload;
    return (
      <div className="bg-popover border border-border p-3 rounded-lg shadow-xl text-xs backdrop-blur-md">
        <div className="font-bold text-foreground mb-1">{data.name}</div>
        <div className="text-foreground/80">
          Pipeline: <span className="font-semibold text-emerald-400">{formatCurrency(data.value)}</span>
        </div>
        <div className="text-foreground/80">
          Probability: <span className="font-semibold text-violet-400">{Math.round((data.probability ?? 0) * 100)}%</span>
        </div>
        <div className="text-foreground/80">
          Total Deals: <span className="font-semibold text-sky-400">{data.count ?? 0}</span>
        </div>
        {data.isExcluded && (
          <div className="text-[10px] text-amber-500 font-medium mt-1">
            Excluded from pipeline metrics
          </div>
        )}
      </div>
    );
  }
  return null;
};

const CustomPieTooltip = ({ active, payload }: any) => {
  if (active && payload && payload.length) {
    const data = payload[0].payload;
    return (
      <div className="bg-popover border border-border p-3 rounded-lg shadow-xl text-xs backdrop-blur-md">
        <div className="font-bold text-foreground mb-1">{data.name}</div>
        <div className="text-foreground/80 flex items-center gap-1.5">
          <span>Deals:</span>
          <span className="font-bold text-sky-400">{data.value}</span>
        </div>
      </div>
    );
  }
  return null;
};

export default function PipelineForecastTab({ onAddDeal, isTeamManager }: PipelineForecastTabProps) {
  const { toast } = useToast();

  // Logged-in user — used to flag deals owned by a different team member.
  const currentUserId = localStorage.getItem("userId") ?? "";

  // True until the (paginated) kanban deals API has fully resolved — gates the
  // skeletons for both the charts and the kanban board so neither renders with
  // partial/stale data.
  const [dealsLoading, setDealsLoading] = useState(true);

  // Raw 64AC602D API response — used directly for chart computation so charts always
  // reflect the live API data regardless of localDeals / bootstrapData timing.
  const [kanbanApiData, setKanbanApiData] = useState<import("@/api/dealsApi").KanbanResponse | null>(null);

  // E5C1F0D2 pipeline summary — drives Total Pipeline card
  const [pipelineSummary, setPipelineSummary] = useState<{ totalPipelineValue: number; dealCount: number; currency: string } | null>(null);
  // 118CE1D4 win rate
  const [winRateData, setWinRateData] = useState<{ winRatePercentage: number; wonDealCount: number; lostDealCount: number; totalClosedDeals: number; noData: boolean } | null>(null);
  // B3F9A1C7 average deal size
  const [avgDealData, setAvgDealData] = useState<{ avgDealSize: number; activeDealCount: number; currency: string; noData: boolean } | null>(null);
  // 2F4B8E1A quota attainment
  const [quotaAttainmentData, setQuotaAttainmentData] = useState<{ attainmentPercentage: number; closedWonAmount: number; quotaTarget: number; periodType?: number; periodFrom?: string; periodTo?: string } | null>(null);
  // F6C3D1A9 weighted forecast
  const [weightedForecastData, setWeightedForecastData] = useState<{ weightedForecastValue: number; closedWonValue: number; currency: string; dealCount: number; noData: boolean } | null>(null);

  // Fetches all four metric cards. `qs` is the filter query string built from the
  // toolbar filters (see cardQueryString memo) so the cards stay in sync with the board.
  const refreshCardData = useCallback((qs: string = "") => {
    const authToken = localStorage.getItem("authToken") ?? "";
    const suffix = qs ? `?${qs}` : "";
    // Reset to null so every card shows its loading skeleton while the data refreshes.
    setPipelineSummary(null);
    setWinRateData(null);
    setAvgDealData(null);
    setQuotaAttainmentData(null);
    setWeightedForecastData(null);
    fetch(`${API_BASE_URL}/${API_ENDPOINTS.DEAL_PIPELINE_SUMMARY}${suffix}`, { headers: { authToken, accept: "application/json" } })
      .then(r => r.ok ? r.json() : Promise.reject()).then(data => setPipelineSummary(data)).catch(() => {});
    fetch(`${API_BASE_URL}/${API_ENDPOINTS.DEAL_WIN_RATE}${suffix}`, { headers: { authToken, accept: "application/json" } })
      .then(r => r.ok ? r.json() : Promise.reject()).then(data => setWinRateData(data)).catch(() => {});
    fetch(`${API_BASE_URL}/${API_ENDPOINTS.DEAL_AVG_SIZE}${suffix}`, { headers: { authToken, accept: "application/json" } })
      .then(r => r.ok ? r.json() : Promise.reject()).then(data => setAvgDealData(data)).catch(() => {});
    fetch(`${API_BASE_URL}/${API_ENDPOINTS.DEAL_QUOTA_ATTAINMENT}${suffix}`, { headers: { authToken, accept: "application/json" } })
      .then(r => r.ok ? r.json() : Promise.reject()).then(data => setQuotaAttainmentData(data)).catch(() => {});
    fetch(`${API_BASE_URL}/${API_ENDPOINTS.DEAL_WEIGHTED_FORECAST}${suffix}`, { headers: { authToken, accept: "application/json" } })
      .then(r => r.ok ? r.json() : Promise.reject()).then(data => setWeightedForecastData(data)).catch(() => {});
  }, []);

  // Fetch deals from kanban API and map directly to localDeals — bypasses bootstrapData's
  // mapApiDeal stage-matching which can misplace deals when stage keys are inconsistent.
  const [ownDeals] = useState<any[]>([]); // kept empty so bootstrapData uses localStorage fallback
  useEffect(() => {
    setDealsLoading(true);
    // Clear stale deal cache from previous API (368E0B86) so bootstrapData
    // doesn't restore wrong data while the kanban API loads.
    localStorage.removeItem("aero_forecast_deals_v5");

    const STAGE_NORM: Record<string, string> = {
      appointmentscheduled: "Appointment Scheduled",
      qualifiedtobuy: "Qualified To Buy",
      presentationscheduled: "Presentation Scheduled",
      decisionmakerboughtin: "Decision Maker Bought-in",
      "decision maker bought-in": "Decision Maker Bought-in",
      contractsent: "Contract Sent",
      closedwon: "Closed Won",
      closedlost: "Closed Lost",
    };
    // Probability per canonical stage name (mirrors DEFAULT_STAGES)
    const STAGE_PROB: Record<string, number> = {
      "Appointment Scheduled": 0.20,
      "Qualified To Buy": 0.40,
      "Presentation Scheduled": 0.60,
      "Decision Maker Bought-in": 0.80,
      "Contract Sent": 0.90,
      "Closed Won": 1.00,
      "Closed Lost": 0.00,
    };
    // Normalizes API date strings to YYYY-MM-DD (the format the filters expect).
    // The pipeline API sends "DD/MM/YYYY h:mm:ss AM" with a narrow no-break
    // space ( ) before AM/PM, which new Date() cannot parse — handle that
    // day/month/year shape explicitly, then fall back to native parsing for
    // ISO/other formats.
    const toDateOnly = (s: string | null | undefined): string => {
      if (!s) return "";
      const str = String(s).replace(/[  ]/g, " ").trim();
      const m = str.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})/);
      if (m) {
        const day = m[1].padStart(2, "0");
        const month = m[2].padStart(2, "0");
        return `${m[3]}-${month}-${day}`;
      }
      const d = new Date(str);
      if (!isNaN(d.getTime())) return d.toISOString().split("T")[0];
      return "";
    };
    dealsApi.getKanban()
      .then(data => {
        // Preserve any stage overrides from drag-and-drop in this session
        const stageOverrides: Record<string, string> = {};
        try {
          const saved = localStorage.getItem("aero_forecast_deals_v5");
          if (saved) JSON.parse(saved).forEach((d: any) => { if (d.id && d.stage) stageOverrides[d.id] = d.stage; });
        } catch (_) {}

        const seen = new Set<string>();
        const mapped: Deal[] = [];
        Object.values(data.stages).forEach((stage) => {
          stage.deals.forEach((d) => {
            if (seen.has(d.id)) return;
            seen.add(d.id);
            const raw = d.stage || stage.stageName || "";
            const normalizedStage = stageOverrides[d.id] || STAGE_NORM[raw.toLowerCase()] || raw;
            // Prefer the real CRM probability from the kanban API; fall back to the
            // canonical map (then 0.20) only for custom stages that send null/blank.
            const apiProb = stage.probability != null && stage.probability !== "" ? parseFloat(stage.probability) : NaN;
            const prob = !isNaN(apiProb) ? apiProb : (STAGE_PROB[normalizedStage] ?? 0.20);
            mapped.push({
              id: d.id,
              name: d.name,
              company: d.companyName || d.name,
              companyDomain: d.companyDomain || "",
              representative: d.ownerName || "",
              ownerUserId: d.ownerUserId || "",
              amount: d.amount ?? 0,
              stage: normalizedStage,
              probability: prob,
              // Real create date from the API; if absent, left empty so the
              // deal only shows under "All Time" — never faked as today.
              createDate: toDateOnly(d.createDate),
              closeDate: toDateOnly(d.closedDate),
              lastInteractionText: d.lastInteractionSummary || "",
              lastInteractionDate: d.lastInteractionDate || "",
              lastInteractionType: d.lastInteractionType || "",
              activities: [],
            });
          });
        });
        setLocalDeals(mapped);
        setKanbanApiData(data);
        localStorage.setItem("aero_forecast_deals_v5", JSON.stringify(mapped));
      })
      .catch(() => {})
      .finally(() => setDealsLoading(false));
  }, []);

  // 1. Dynamic Databases Local State — always use DEFAULT_STAGES as canonical columns
  const [localStages, setLocalStages] = useState<any[]>(() =>
    DEFAULT_STAGES.map((s, idx) => ({ ...s, displayOrder: idx }))
  );

  const [localDeals, setLocalDeals] = useState<Deal[]>(() => {
    const saved = localStorage.getItem("aero_forecast_deals_v5");
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        console.error("Failed parsing aero_forecast_deals_v5", e);
      }
    }
    return [];
  });

  const [loadingStages, setLoadingStages] = useState(false);
  const [excludedStages, setExcludedStages] = useState<Set<string>>(new Set(["Closed Won", "Closed Lost"]));

  // Filters State
  const [searchQuery, setSearchQuery] = useState("");
  const [filterOwner, setFilterOwner] = useState("all");
  const [filterCreatePreset, setFilterCreatePreset] = useState("all");
  const [filterCreateStart, setFilterCreateStart] = useState("");
  const [filterCreateEnd, setFilterCreateEnd] = useState("");
  const [filterClosePreset, setFilterClosePreset] = useState("all");
  const [filterCloseStart, setFilterCloseStart] = useState("");
  const [filterCloseEnd, setFilterCloseEnd] = useState("");

  // Custom date-range picker modal (opened when "Custom Range" is chosen for
  // either the Created or Close Date filter).
  const [dateModalOpen, setDateModalOpen] = useState(false);
  const [dateModalType, setDateModalType] = useState<"create" | "close">("create");
  const [draftStart, setDraftStart] = useState("");
  const [draftEnd, setDraftEnd] = useState("");

  const openDateModal = (type: "create" | "close") => {
    setDateModalType(type);
    if (type === "create") {
      setDraftStart(filterCreateStart);
      setDraftEnd(filterCreateEnd);
    } else {
      setDraftStart(filterCloseStart);
      setDraftEnd(filterCloseEnd);
    }
    setDateModalOpen(true);
  };

  const handleCreatePresetChange = (val: string) => {
    setFilterCreatePreset(val);
    if (val === "custom") openDateModal("create");
  };

  const handleClosePresetChange = (val: string) => {
    setFilterClosePreset(val);
    if (val === "custom") openDateModal("close");
  };

  const applyDateRange = () => {
    if (dateModalType === "create") {
      setFilterCreateStart(draftStart);
      setFilterCreateEnd(draftEnd);
    } else {
      setFilterCloseStart(draftStart);
      setFilterCloseEnd(draftEnd);
    }
    setDateModalOpen(false);
  };

  // Closing without applying: if no range was ever committed, revert the
  // dropdown back to "All Time" so it never shows "Custom Range" with no dates.
  const cancelDateRange = () => {
    if (dateModalType === "create") {
      if (!filterCreateStart && !filterCreateEnd) setFilterCreatePreset("all");
    } else {
      if (!filterCloseStart && !filterCloseEnd) setFilterClosePreset("all");
    }
    setDateModalOpen(false);
  };

  // Tab View Controls
  const [activeTab, setActiveTab] = useState<"all" | "open" | "won" | "lost">("open");
  const [currentView, setCurrentView] = useState<"list" | "kanban">("kanban");
  const [currentSortColumn, setCurrentSortColumn] = useState<keyof Deal>("name");
  const [currentSortDirection, setCurrentSortDirection] = useState<"asc" | "desc">("asc");

  // Modals state
  const [selectedDealId, setSelectedDealId] = useState<string | null>(null);
  const [isDealModalOpen, setIsDealModalOpen] = useState(false);
  const [dealForModal, setDealForModal] = useState<GlobalDeal | null>(null);
  const [isStagesModalOpen, setIsStagesModalOpen] = useState(false);
  const [migrationSourceStage, setMigrationSourceStage] = useState<string | null>(null);
  const [migrationTargetStage, setMigrationTargetStage] = useState("");
  const [stageToDeleteId, setStageToDeleteId] = useState<string | null>(null);
  const [syncingHubspot, setSyncingHubspot] = useState(false);

  // Hover timeline state
  const [hoveredDealId, setHoveredDealId] = useState<string | null>(null);
  const [hoverRect, setHoverRect] = useState<DOMRect | null>(null);
  const [hoverActivities, setHoverActivities] = useState<Record<string, any[]>>({});
  const [hoverLoading, setHoverLoading] = useState<Set<string>>(new Set());
  const hoverTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const handleCardMouseEnter = (dealId: string, e: React.MouseEvent<HTMLDivElement>) => {
    if (hoverTimeoutRef.current) clearTimeout(hoverTimeoutRef.current);
    setHoveredDealId(dealId);
    setHoverRect((e.currentTarget as HTMLDivElement).getBoundingClientRect());
    if (hoverActivities[dealId] !== undefined) return;
    setHoverLoading(prev => new Set(prev).add(dealId));

    const authToken = localStorage.getItem("authToken") || "";
    const deal = localDeals.find(d => d.id === dealId);
    const domain = deal?.companyDomain || "";

    const fetchActivities = (contactIds: string[]) => {
      if (contactIds.length === 0) {
        setHoverActivities(prev => ({ ...prev, [dealId]: [] }));
        setHoverLoading(prev => { const s = new Set(prev); s.delete(dealId); return s; });
        return;
      }
      // Fetch activities for up to 3 contacts in parallel
      Promise.all(
        contactIds.slice(0, 3).map(cid =>
          fetch(`${API_BASE_URL}/B2C3D4E5/contacts/${cid}/activities?page=1&pageSize=10`, {
            headers: { authToken },
          })
            .then(r => r.ok ? r.json() : Promise.reject())
            .then(data => data.items || data.data || data.entries || [])
            .catch(() => [])
        )
      ).then(results => {
        const merged = results.flat().sort((a: any, b: any) => (b.timestamp || 0) > (a.timestamp || 0) ? 1 : -1);
        setHoverActivities(prev => ({ ...prev, [dealId]: merged }));
      }).finally(() => setHoverLoading(prev => { const s = new Set(prev); s.delete(dealId); return s; }));
    };

    if (domain) {
      // Step 1: Fetch People You Know for the company domain
      fetch(`${GoLang_API_BASE_URL}/43EDAF7F?domain=${encodeURIComponent(domain)}&x-client=saleslife`, {
        headers: { authToken },
      })
        .then(r => r.ok ? r.json() : Promise.reject())
        .then(data => {
          const contacts: any[] = data?.data?.contacts || [];
          const contactIds = contacts.filter(c => c.id).map((c: any) => c.id);
          fetchActivities(contactIds);
        })
        .catch(() => fetchActivities([]));
    } else {
      fetchActivities([]);
    }
  };

  const handleCardMouseLeave = () => {
    hoverTimeoutRef.current = setTimeout(() => { setHoveredDealId(null); setHoverRect(null); }, 200);
  };

  // Deal Form State
  const [formDealName, setFormDealName] = useState("");
  const [formCompany, setFormCompany] = useState("");
  const [formRep, setFormRep] = useState("");
  const [formAmount, setFormAmount] = useState("");
  const [formStage, setFormStage] = useState("");
  const [formCreateDate, setFormCreateDate] = useState("");
  const [formCloseDate, setFormCloseDate] = useState("");
  const [modalActivities, setModalActivities] = useState<DealActivity[]>([]);
  const [newActType, setNewActType] = useState<DealActivity["type"]>("Call");
  const [newActDate, setNewActDate] = useState("");
  const [newActText, setNewActText] = useState("");
  const [apiActivities, setApiActivities] = useState<any[]>([]);
  const [apiActivitiesLoading, setApiActivitiesLoading] = useState(false);

  // Custom Stages Editor State
  const [newStageName, setNewStageName] = useState("");
  const [newStageProb, setNewStageProb] = useState("");
  const [newStageColor, setNewStageColor] = useState("#8b5cf6");

  // Quota configuration states
  const [quotaTarget, setQuotaTarget] = useState<number>(() => {
    const val = localStorage.getItem("pipeline_quota_target");
    const parsed = val ? parseInt(val, 10) : 500000;
    return isNaN(parsed) ? 500000 : parsed;
  });
  const [quotaPeriod, setQuotaPeriod] = useState<string>(() => {
    return "ytd";
  });
  const [quotaCustomStart, setQuotaCustomStart] = useState<string>(() => {
    return localStorage.getItem("pipeline_quota_custom_start") || "";
  });
  const [quotaCustomEnd, setQuotaCustomEnd] = useState<string>(() => {
    return localStorage.getItem("pipeline_quota_custom_end") || "";
  });
  const [quotaFiscalPeriod, setQuotaFiscalPeriod] = useState<string>(() => {
    return localStorage.getItem("pipeline_quota_fiscal_period") || "Q1";
  });

  // Win Rate configuration states
  const [winRatePeriod, setWinRatePeriod] = useState<string>(() => {
    return "all";
  });
  const [winRateCustomStart, setWinRateCustomStart] = useState<string>(() => {
    return localStorage.getItem("pipeline_winrate_custom_start") || "";
  });
  const [winRateCustomEnd, setWinRateCustomEnd] = useState<string>(() => {
    return localStorage.getItem("pipeline_winrate_custom_end") || "";
  });

  // Persist configurations
  useEffect(() => {
    localStorage.setItem("pipeline_quota_target", String(quotaTarget));
  }, [quotaTarget]);

  useEffect(() => {
    localStorage.setItem("pipeline_quota_period", quotaPeriod);
  }, [quotaPeriod]);

  useEffect(() => {
    localStorage.setItem("pipeline_quota_custom_start", quotaCustomStart);
  }, [quotaCustomStart]);

  useEffect(() => {
    localStorage.setItem("pipeline_quota_custom_end", quotaCustomEnd);
  }, [quotaCustomEnd]);

  useEffect(() => {
    localStorage.setItem("pipeline_quota_fiscal_period", quotaFiscalPeriod);
  }, [quotaFiscalPeriod]);

  useEffect(() => {
    localStorage.setItem("pipeline_winrate_period", winRatePeriod);
  }, [winRatePeriod]);

  useEffect(() => {
    localStorage.setItem("pipeline_winrate_custom_start", winRateCustomStart);
  }, [winRateCustomStart]);

  useEffect(() => {
    localStorage.setItem("pipeline_winrate_custom_end", winRateCustomEnd);
  }, [winRateCustomEnd]);

  // Load and Map Stages & Deals
  useEffect(() => {
    const bootstrapData = async () => {
      let finalStages = [...localStages];
      
      if (finalStages.length === 0) {
        setLoadingStages(true);
        const headers = { authToken: localStorage.getItem("authToken") || "" };
        try {
          const res = await fetch(`${API_BASE_URL}/D4E8F2A6`, { headers });
          const data = res.ok ? await res.json() : [];
          if (Array.isArray(data) && data.length > 0) {
            const activeStages = data.filter((s: any) => s.isActive !== false);
            finalStages = activeStages.map((s: any, idx: number) => {
              const label = s.label || s.name || "";
              return {
                id: s.crmStageId || s.id || `stage-${idx}`,
                name: label,
                label: label,
                probability: getStageProbability(s.probability, label),
                color: getStageColor(label, idx),
                displayOrder: s.displayOrder ?? idx
              };
            });
            finalStages.sort((a, b) => a.displayOrder - b.displayOrder);
          } else {
            finalStages = DEFAULT_STAGES.map((s, idx) => ({ ...s, displayOrder: idx }));
          }
        } catch (err) {
          console.error("Error fetching stages:", err);
          finalStages = DEFAULT_STAGES.map((s, idx) => ({ ...s, displayOrder: idx }));
        }
        setLocalStages(finalStages);
        localStorage.setItem("aero_forecast_stages_v5", JSON.stringify(finalStages));
        setLoadingStages(false);
      }

      // Always prefer real API deals when available; localStorage is only a fallback
      // for stage-level drag-and-drop overrides applied during this session.
      const toDateOnly = (s: string | null | undefined) => (s ? s.split('T')[0] : '');

      const mapApiDeal = (d: any, idx: number): Deal => {
        let amountVal = 0;
        if (d.amount !== undefined && d.amount !== null) {
          amountVal = typeof d.amount === "number" ? d.amount : parseFloat(String(d.amount).replace(/[^0-9.]/g, ''));
        } else if (d.value !== undefined && d.value !== null) {
          amountVal = typeof d.value === "number" ? d.value : parseFloat(String(d.value).replace(/[^0-9.]/g, ''));
        }
        if (isNaN(amountVal)) amountVal = 0;

        const matchedStage = finalStages.find(s =>
          (s.name || "").toLowerCase() === (d.stage || "").toLowerCase() ||
          (s.id || "").toLowerCase() === (d.stage || "").toLowerCase()
        );
        // If the deal's stage doesn't match any known pipeline stage, place it in
        // the first available stage so it still appears on the board.
        const stageName = matchedStage ? matchedStage.name : (finalStages[0]?.name || "Appointment Scheduled");
        const prob = matchedStage ? matchedStage.probability : (finalStages[0]?.probability ?? 0.20);

        const activities = d.activities ? [...d.activities] : [];
        const lastInteractionText = d.lastInteractionText || d.lastInteraction || "";
        const lastInteractionDate = d.lastInteractionDate || d.lastActivity || "";

        const companyName =
          d.Companies?.[0]?.CompanyName ||
          d.companies?.[0]?.companyName ||
          d.company || d.companyName || d.accountName || "";

        return {
          id: d.id || `deal-${Date.now()}-${idx}`,
          name: d.name || d.dealName || `Deal ${idx + 1}`,
          company: companyName,
          companyDomain: d.companyDomain || d.domain || d.Companies?.[0]?.CompanyDomain || d.companies?.[0]?.companyDomain || "",
          representative: d.ownerName || d.representative || d.rep || d.ownerFirstName || "",
          amount: amountVal,
          stage: stageName,
          probability: prob,
          createDate: toDateOnly(d.createdate || d.createDate || d.createddate || d.createdDate) || new Date().toISOString().split('T')[0],
          closeDate: toDateOnly(d.closeddate || d.closedDate || d.closeDate || d.expectedClose) || new Date().toISOString().split('T')[0],
          lastInteractionText,
          lastInteractionDate,
          activities,
        };
      };

      if (Array.isArray(ownDeals) && ownDeals.length > 0) {
        // API deals available — map and use them, preserving any stage overrides
        // from drag-and-drop that the user applied this session (stored in localStorage).
        const savedDeals = localStorage.getItem("aero_forecast_deals_v5");
        const stageOverrides: Record<string, string> = {};
        if (savedDeals) {
          try {
            JSON.parse(savedDeals).forEach((d: any) => {
              if (d.id && d.stage) stageOverrides[d.id] = d.stage;
            });
          } catch (_) { /* ignore */ }
        }

        const mappedDeals = ownDeals.map((d: any, idx: number) => {
          const mapped = mapApiDeal(d, idx);
          // Preserve stage override if user dragged this deal this session
          if (stageOverrides[mapped.id]) {
            const overrideStage = finalStages.find(s => s.name === stageOverrides[mapped.id]);
            if (overrideStage) {
              mapped.stage = overrideStage.name;
              mapped.probability = overrideStage.probability;
            }
          }
          return mapped;
        });

        setLocalDeals(mappedDeals);
        localStorage.setItem("aero_forecast_deals_v5", JSON.stringify(mappedDeals));
      } else {
        // No API deals — fall back to localStorage, then DEFAULT_DEALS
        const savedDeals = localStorage.getItem("aero_forecast_deals_v5");
        if (savedDeals) {
          try {
            setLocalDeals(JSON.parse(savedDeals));
          } catch (_) {
            setLocalDeals(JSON.parse(JSON.stringify(DEFAULT_DEALS)));
          }
        } else {
          const fallback = JSON.parse(JSON.stringify(DEFAULT_DEALS));
          setLocalDeals(fallback);
          localStorage.setItem("aero_forecast_deals_v5", JSON.stringify(fallback));
        }
      }
    };

    bootstrapData();
  }, [ownDeals]);

  const getProbabilityForStage = (stageName: string) => {
    const stage = localStages.find(s => s.name === stageName);
    return stage ? stage.probability : 0.5;
  };

  const getStageState = (stageName: string) => {
    const stage = localStages.find(s => s.name === stageName);
    if (!stage) return 'open';
    if (stage.probability === 1.0) return 'won';
    if (stage.probability === 0.0) return 'lost';
    return 'open';
  };

  // Date Presets checking
  const parseLocalDate = (dateStr: string) => {
    if (!dateStr) return null;
    const parts = dateStr.split('-');
    if (parts.length !== 3) return new Date(dateStr);
    return new Date(parseInt(parts[0], 10), parseInt(parts[1], 10) - 1, parseInt(parts[2], 10));
  };

  const checkDatePreset = (dateStr: string, preset: string) => {
    if (preset === 'all') return true;
    if (!dateStr) return false;

    const date = parseLocalDate(dateStr);
    if (!date) return false;
    date.setHours(0, 0, 0, 0);

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const yesterday = new Date(today);
    yesterday.setDate(today.getDate() - 1);

    const getStartOfWeek = (d: Date) => {
      const day = d.getDay();
      const diff = d.getDate() - day; // Start from Sunday
      const start = new Date(d);
      start.setDate(diff);
      start.setHours(0, 0, 0, 0);
      return start;
    };

    const getEndOfWeek = (d: Date) => {
      const start = getStartOfWeek(d);
      const end = new Date(start);
      end.setDate(start.getDate() + 6);
      end.setHours(23, 59, 59, 999);
      return end;
    };

    switch (preset) {
      case 'today':
        return date.getTime() === today.getTime();
      case 'yesterday':
        return date.getTime() === yesterday.getTime();
      case 'this-week': {
        const start = getStartOfWeek(today);
        const end = getEndOfWeek(today);
        return date >= start && date <= end;
      }
      case 'last-week': {
        const lastWeekSunday = new Date(today);
        lastWeekSunday.setDate(today.getDate() - today.getDay() - 7);
        const start = getStartOfWeek(lastWeekSunday);
        const end = getEndOfWeek(lastWeekSunday);
        return date >= start && date <= end;
      }
      case 'this-month':
        return date.getFullYear() === today.getFullYear() && date.getMonth() === today.getMonth();
      case 'last-month': {
        const lastMonth = new Date(today.getFullYear(), today.getMonth() - 1, 1);
        return date.getFullYear() === lastMonth.getFullYear() && date.getMonth() === lastMonth.getMonth();
      }
      case 'this-quarter': {
        const quarter = Math.floor(today.getMonth() / 3);
        const startMonth = quarter * 3;
        const start = new Date(today.getFullYear(), startMonth, 1);
        const end = new Date(today.getFullYear(), startMonth + 3, 0, 23, 59, 59, 999);
        return date >= start && date <= end;
      }
      case 'last-quarter': {
        const quarter = Math.floor(today.getMonth() / 3);
        let startMonth = (quarter - 1) * 3;
        let year = today.getFullYear();
        if (startMonth < 0) {
          startMonth = 9; // Q4
          year = year - 1;
        }
        const start = new Date(year, startMonth, 1);
        const end = new Date(year, startMonth + 3, 0, 23, 59, 59, 999);
        return date >= start && date <= end;
      }
      case 'this-year':
        return date.getFullYear() === today.getFullYear();
      case 'last-year':
        return date.getFullYear() === today.getFullYear() - 1;
      default:
        return true;
    }
  };

  // Converts a date preset into concrete { start, end } YYYY-MM-DD bounds, reusing the
  // same boundary math as checkDatePreset so the metric-card API calls agree exactly with
  // the client-side filtered list. Returns null for "all" (param omitted). Every preset is
  // sent to the API as closeDateRange=custom + dates, avoiding preset-name mismatches.
  const presetToDateRange = (preset: string, customStart: string, customEnd: string): { start: string; end: string } | null => {
    if (preset === 'all') return null;
    if (preset === 'custom') return { start: customStart, end: customEnd };

    const ymd = (d: Date) =>
      `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const startOfWeek = (d: Date) => {
      const s = new Date(d);
      s.setDate(d.getDate() - d.getDay()); // Sunday
      s.setHours(0, 0, 0, 0);
      return s;
    };

    switch (preset) {
      case 'today':
        return { start: ymd(today), end: ymd(today) };
      case 'yesterday': {
        const y = new Date(today);
        y.setDate(today.getDate() - 1);
        return { start: ymd(y), end: ymd(y) };
      }
      case 'this-week': {
        const s = startOfWeek(today);
        const e = new Date(s);
        e.setDate(s.getDate() + 6);
        return { start: ymd(s), end: ymd(e) };
      }
      case 'last-week': {
        const ref = new Date(today);
        ref.setDate(today.getDate() - 7);
        const s = startOfWeek(ref);
        const e = new Date(s);
        e.setDate(s.getDate() + 6);
        return { start: ymd(s), end: ymd(e) };
      }
      case 'this-month': {
        const s = new Date(today.getFullYear(), today.getMonth(), 1);
        const e = new Date(today.getFullYear(), today.getMonth() + 1, 0);
        return { start: ymd(s), end: ymd(e) };
      }
      case 'last-month': {
        const s = new Date(today.getFullYear(), today.getMonth() - 1, 1);
        const e = new Date(today.getFullYear(), today.getMonth(), 0);
        return { start: ymd(s), end: ymd(e) };
      }
      case 'this-quarter': {
        const startMonth = Math.floor(today.getMonth() / 3) * 3;
        const s = new Date(today.getFullYear(), startMonth, 1);
        const e = new Date(today.getFullYear(), startMonth + 3, 0);
        return { start: ymd(s), end: ymd(e) };
      }
      case 'last-quarter': {
        let startMonth = (Math.floor(today.getMonth() / 3) - 1) * 3;
        let year = today.getFullYear();
        if (startMonth < 0) { startMonth = 9; year -= 1; }
        const s = new Date(year, startMonth, 1);
        const e = new Date(year, startMonth + 3, 0);
        return { start: ymd(s), end: ymd(e) };
      }
      case 'this-year':
        return { start: `${today.getFullYear()}-01-01`, end: `${today.getFullYear()}-12-31` };
      case 'last-year':
        return { start: `${today.getFullYear() - 1}-01-01`, end: `${today.getFullYear() - 1}-12-31` };
      default:
        return null;
    }
  };

  // 2. Compute Filtered Deals
  const filteredDeals = useMemo(() => {
    return localDeals.filter(deal => {
      // Tab Category filter
      const state = getStageState(deal.stage);
      if (activeTab === "open" && state !== "open") return false;
      if (activeTab === "won" && state !== "won") return false;
      if (activeTab === "lost" && state !== "lost") return false;

      // Search Query
      if (searchQuery.trim() !== "") {
        const query = searchQuery.toLowerCase();
        const nameMatch = (deal.name || "").toLowerCase().includes(query);
        const companyMatch = (deal.company || "").toLowerCase().includes(query);
        const repMatch = (deal.representative || "").toLowerCase().includes(query);
        if (!nameMatch && !companyMatch && !repMatch) return false;
      }

      // Owner filter
      if (filterOwner !== "all" && deal.representative !== filterOwner) return false;

      // Create Date filter
      if (filterCreatePreset === "custom") {
        if (deal.createDate) {
          if (filterCreateStart && deal.createDate < filterCreateStart) return false;
          if (filterCreateEnd && deal.createDate > filterCreateEnd) return false;
        }
      } else {
        if (!checkDatePreset(deal.createDate, filterCreatePreset)) return false;
      }

      // Close Date filter
      if (filterClosePreset === "custom") {
        if (deal.closeDate) {
          if (filterCloseStart && deal.closeDate < filterCloseStart) return false;
          if (filterCloseEnd && deal.closeDate > filterCloseEnd) return false;
        }
      } else {
        if (!checkDatePreset(deal.closeDate, filterClosePreset)) return false;
      }

      return true;
    });
  }, [localDeals, searchQuery, filterOwner, filterCreatePreset, filterCreateStart, filterCreateEnd, filterClosePreset, filterCloseStart, filterCloseEnd, activeTab, localStages]);

  // Deals filtered by everything EXCEPT the open/won/lost tab — drives the
  // Revenue Forecast bar chart and Deals Allocation doughnut so both react to
  // the search box, owner, Created, and Close Date filters. The tab is omitted
  // on purpose: the charts are a per-stage breakdown of the full pipeline, so
  // toggling Open/Won/Lost should not collapse the stage columns.
  const chartFilteredDeals = useMemo(() => {
    return localDeals.filter(deal => {
      // Search query
      if (searchQuery.trim() !== "") {
        const query = searchQuery.toLowerCase();
        const nameMatch = (deal.name || "").toLowerCase().includes(query);
        const companyMatch = (deal.company || "").toLowerCase().includes(query);
        const repMatch = (deal.representative || "").toLowerCase().includes(query);
        if (!nameMatch && !companyMatch && !repMatch) return false;
      }

      // Owner filter
      if (filterOwner !== "all" && deal.representative !== filterOwner) return false;

      // Create Date filter
      if (filterCreatePreset === "custom") {
        if (deal.createDate) {
          if (filterCreateStart && deal.createDate < filterCreateStart) return false;
          if (filterCreateEnd && deal.createDate > filterCreateEnd) return false;
        }
      } else {
        if (!checkDatePreset(deal.createDate, filterCreatePreset)) return false;
      }

      // Close Date filter
      if (filterClosePreset === "custom") {
        if (deal.closeDate) {
          if (filterCloseStart && deal.closeDate < filterCloseStart) return false;
          if (filterCloseEnd && deal.closeDate > filterCloseEnd) return false;
        }
      } else {
        if (!checkDatePreset(deal.closeDate, filterClosePreset)) return false;
      }

      return true;
    });
  }, [localDeals, searchQuery, filterOwner, filterCreatePreset, filterCreateStart, filterCreateEnd, filterClosePreset, filterCloseStart, filterCloseEnd]);

  const uniqueOwners = useMemo(() => {
    return [...new Set(localDeals.map(d => d.representative).filter(Boolean))].sort();
  }, [localDeals]);

  // Builds the filter query string forwarded to the four metric-card endpoints so the
  // cards reflect the active toolbar filters. The Open/Won/Lost tab is intentionally NOT
  // included (view-only, mirrors how the charts ignore it).
  const cardQueryString = useMemo(() => {
    const params = new URLSearchParams();

    // Stages — included = all stages not toggled off. localStages[].id is already the
    // API's expected identifier (stage-qualified, crmStageId for CRM stages, etc.).
    localStages
      .filter(s => !excludedStages.has(s.name))
      .forEach(s => { if (s.id) params.append("stages", s.id); });

    const closeRange = presetToDateRange(filterClosePreset, filterCloseStart, filterCloseEnd);
    if (closeRange) {
      params.set("closeDateRange", "custom");
      if (closeRange.start) params.set("closeStartDate", closeRange.start);
      if (closeRange.end) params.set("closeEndDate", closeRange.end);
    }

    const createRange = presetToDateRange(filterCreatePreset, filterCreateStart, filterCreateEnd);
    if (createRange) {
      params.set("createDateRange", "custom");
      if (createRange.start) params.set("createStartDate", createRange.start);
      if (createRange.end) params.set("createEndDate", createRange.end);
    }

    if (searchQuery.trim()) params.set("search", searchQuery.trim());

    // Rep filter holds a display name; the API wants the owner's GUID.
    if (filterOwner !== "all") {
      const ownerId = localDeals.find(d => d.representative === filterOwner)?.ownerUserId;
      if (ownerId) params.append("repUserIds", ownerId);
    }

    return params.toString();
  }, [localStages, excludedStages, filterClosePreset, filterCloseStart, filterCloseEnd, filterCreatePreset, filterCreateStart, filterCreateEnd, searchQuery, filterOwner, localDeals]);

  // Refetch the metric cards whenever the filters change (debounced so typing in the
  // search box doesn't fire a request per keystroke). Covers the initial load too.
  useEffect(() => {
    const t = setTimeout(() => refreshCardData(cardQueryString), 400);
    return () => clearTimeout(t);
  }, [cardQueryString, refreshCardData]);

  // isManager: prefer the reliable team-members signal from Dashboard (isTeamManager).
  // Falls back to inferring from kanbanApiData (>1 distinct ownerUserId) only when the
  // prop isn't provided — the inference is fragile (a manager whose visible pipeline
  // happens to have a single owner, or deals with empty ownerUserId, would be missed).
  const isManager = useMemo(() => {
    if (isTeamManager !== undefined) return isTeamManager;
    if (!kanbanApiData) return false;
    const seen = new Set<string>();
    Object.values(kanbanApiData.stages).forEach((stage) => {
      stage.deals.forEach((d) => { if (d.ownerUserId) seen.add(d.ownerUserId); });
    });
    return seen.size > 1;
  }, [isTeamManager, kanbanApiData]);

  // Sort Filtered Deals
  const sortedDeals = useMemo(() => {
    const sorted = [...filteredDeals];
    sorted.sort((a, b) => {
      let valA = a[currentSortColumn];
      let valB = b[currentSortColumn];

      if (valA === undefined) return 1;
      if (valB === undefined) return -1;

      if (typeof valA === "string") {
        valA = valA.toLowerCase();
        valB = (valB as string).toLowerCase();
      }

      if (valA < valB) return currentSortDirection === "asc" ? -1 : 1;
      if (valA > valB) return currentSortDirection === "asc" ? 1 : -1;
      return 0;
    });
    return sorted;
  }, [filteredDeals, currentSortColumn, currentSortDirection]);

  // Compute metrics
  const metrics = useMemo(() => {
    let totalPipeline = 0;
    let weightedForecast = 0;
    let activeDealsCount = 0;

    localDeals.forEach(deal => {
      const isExcluded = excludedStages.has(deal.stage);
      if (!isExcluded) {
        totalPipeline += deal.amount;
        weightedForecast += (deal.amount * deal.probability);
        activeDealsCount++;
      }
    });

    const avgDeal = activeDealsCount > 0 ? Math.round(totalPipeline / activeDealsCount) : 0;

    // Quota Attainment
    const quotaRange = getQuotaRange(quotaPeriod, quotaCustomStart, quotaCustomEnd, quotaFiscalPeriod);
    let periodClosedWonSum = 0;

    localDeals.forEach(deal => {
      const isWon = getStageState(deal.stage) === "won";
      if (isWon) {
        let dateMatch = true;
        if (quotaRange.start || quotaRange.end) {
          const dealDate = deal.closeDate ? parseLocalDate(deal.closeDate) : null;
          if (dealDate && !isNaN(dealDate.getTime())) {
            if (quotaRange.start && dealDate < quotaRange.start) dateMatch = false;
            if (quotaRange.end && dealDate > quotaRange.end) dateMatch = false;
          } else {
            dateMatch = false;
          }
        }
        if (dateMatch) {
          periodClosedWonSum += deal.amount;
        }
      }
    });

    const quotaAttainment = quotaTarget > 0 ? Math.round((periodClosedWonSum / quotaTarget) * 100) : 0;
    const quotaGap = quotaTarget - periodClosedWonSum;

    // Win Rate
    const winRateRange = getWinRateRange(winRatePeriod, winRateCustomStart, winRateCustomEnd);
    let periodClosedWonCount = 0;
    let periodClosedLostCount = 0;

    localDeals.forEach(deal => {
      const state = getStageState(deal.stage);
      if (state === "won" || state === "lost") {
        let dateMatch = true;
        if (winRateRange.start || winRateRange.end) {
          const dealDate = deal.closeDate ? parseLocalDate(deal.closeDate) : null;
          if (dealDate && !isNaN(dealDate.getTime())) {
            if (winRateRange.start && dealDate < winRateRange.start) dateMatch = false;
            if (winRateRange.end && dealDate > winRateRange.end) dateMatch = false;
          } else {
            dateMatch = false;
          }
        }
        if (dateMatch) {
          if (state === "won") periodClosedWonCount++;
          else periodClosedLostCount++;
        }
      }
    });

    const winRateTotal = periodClosedWonCount + periodClosedLostCount;
    const winRate = winRateTotal > 0 ? Math.round((periodClosedWonCount / winRateTotal) * 100) : 0;

    return {
      totalPipeline,
      weightedForecast,
      avgDeal,
      periodClosedWonSum,
      quotaAttainment,
      quotaGap,
      winRate,
      periodClosedWonCount,
      periodClosedLostCount
    };
  }, [
    localDeals,
    excludedStages,
    quotaPeriod,
    quotaTarget,
    quotaCustomStart,
    quotaCustomEnd,
    quotaFiscalPeriod,
    winRatePeriod,
    winRateCustomStart,
    winRateCustomEnd,
    localStages
  ]);

  // Compute chart datasets from the filter-aware deal list so the Revenue
  // Forecast bar chart and Deals Allocation doughnut update whenever the
  // search / owner / Created / Close Date filters change.
  const barChartData = useMemo(() => {
    return localStages.map(stage => {
      let valSum = 0;
      let count = 0;
      let probability = stage.probability ?? 0;
      chartFilteredDeals.forEach(deal => {
        if (deal.stage === stage.name) {
          valSum += deal.amount;
          probability = deal.probability; // real CRM probability for this stage
          count++;
        }
      });
      return { name: stage.name, value: valSum, count, probability, color: stage.color, isExcluded: excludedStages.has(stage.name) };
    });
  }, [chartFilteredDeals, localStages, excludedStages]);

  const doughnutChartData = useMemo(() => {
    return localStages
      .filter(stage => !excludedStages.has(stage.name))
      .map(stage => {
        let count = 0;
        chartFilteredDeals.forEach(deal => { if (deal.stage === stage.name) count++; });
        return { name: stage.name, value: count, color: stage.color };
      })
      .filter(item => item.value > 0);
  }, [chartFilteredDeals, localStages, excludedStages]);

  const toggleStageExclusion = (stageName: string) => {
    setExcludedStages(prev => {
      const next = new Set(prev);
      if (next.has(stageName)) {
        next.delete(stageName);
      } else {
        next.add(stageName);
      }
      return next;
    });
  };

  // Drag and Drop (HTML5) Handlers
  const [draggedDealId, setDraggedDealId] = useState<string | null>(null);
  const [activeDragStage, setActiveDragStage] = useState<string | null>(null);

  const handleDragStart = (e: React.DragEvent, dealId: string) => {
    setDraggedDealId(dealId);
    e.dataTransfer.effectAllowed = "move";
    e.dataTransfer.setData("text/plain", dealId);
  };

  const handleDragEnd = () => {
    setDraggedDealId(null);
    setActiveDragStage(null);
  };

  const handleDragOver = (e: React.DragEvent, stageName: string) => {
    e.preventDefault();
    setActiveDragStage(stageName);
  };

  const handleDragLeave = () => {
    setActiveDragStage(null);
  };

  const handleDrop = (e: React.DragEvent, targetStageName: string) => {
    e.preventDefault();
    setActiveDragStage(null);
    const dealId = e.dataTransfer.getData("text/plain") || draggedDealId;
    if (!dealId) return;

    const targetStageObj = localStages.find(s => s.name === targetStageName);
    if (!targetStageObj) return;

    const deal = localDeals.find(d => d.id === dealId);
    if (!deal || deal.stage === targetStageName) return;

    const authToken = localStorage.getItem("authToken") || "";
    fetch(`${API_BASE_URL}/${API_ENDPOINTS.DEAL_UPDATE}/${dealId}`, {
      method: "PATCH",
      headers: { authToken, "Content-Type": "application/json" },
      body: JSON.stringify({ stage: targetStageName }),
    }).then(res => {
      if (!res.ok) throw new Error(`${res.status}`);
      setLocalDeals(prev => prev.map(d => d.id === dealId ? { ...d, stage: targetStageName, probability: targetStageObj.probability } : d));
      toast({ title: "Stage updated", description: `"${deal.name}" moved to ${targetStageName}` });
      refreshCardData(cardQueryString);
    }).catch(() => {
      toast({ title: "Failed to update stage", variant: "destructive" });
    });
  };

  const moveDealStage = (dealId: string, direction: number) => {
    const deal = localDeals.find(d => d.id === dealId);
    if (!deal) return;

    const curIdx = localStages.findIndex(s => s.name === deal.stage);
    const targetIdx = curIdx + direction;
    if (targetIdx < 0 || targetIdx >= localStages.length) return;

    const nextStage = localStages[targetIdx];
    const authToken = localStorage.getItem("authToken") || "";
    fetch(`${API_BASE_URL}/${API_ENDPOINTS.DEAL_UPDATE}/${dealId}`, {
      method: "PATCH",
      headers: { authToken, "Content-Type": "application/json" },
      body: JSON.stringify({ stage: nextStage.name }),
    }).then(res => {
      if (!res.ok) throw new Error(`${res.status}`);
      setLocalDeals(prev => prev.map(d => d.id === dealId ? { ...d, stage: nextStage.name, probability: nextStage.probability } : d));
      toast({ title: "Stage updated", description: `Moved to "${nextStage.name}"` });
      refreshCardData(cardQueryString);
    }).catch(() => {
      toast({ title: "Failed to update stage", variant: "destructive" });
    });
  };

  // Inline table updates
  const handleInlineStageChange = (dealId: string, newStage: string) => {
    const targetStageObj = localStages.find(s => s.name === newStage);
    if (!targetStageObj) return;

    const authToken = localStorage.getItem("authToken") || "";
    fetch(`${API_BASE_URL}/${API_ENDPOINTS.DEAL_UPDATE}/${dealId}`, {
      method: "PATCH",
      headers: { authToken, "Content-Type": "application/json" },
      body: JSON.stringify({ stage: newStage }),
    }).then(res => {
      if (!res.ok) throw new Error(`${res.status}`);
      setLocalDeals(prev => prev.map(d => d.id === dealId ? { ...d, stage: newStage, probability: targetStageObj.probability } : d));
      toast({ title: "Stage updated", description: `Stage changed to "${newStage}"` });
    }).catch(() => {
      toast({ title: "Failed to update stage", variant: "destructive" });
    });
  };

  const handleInlineAmountChange = (dealId: string, displayVal: string) => {
    const numericVal = parseFloat(displayVal.replace(/[^0-9.-]+/g, ""));
    if (!isNaN(numericVal) && numericVal >= 0) {
      setLocalDeals(prev => {
        const next = prev.map(d => {
          if (d.id === dealId) {
            return {
              ...d,
              amount: numericVal
            };
          }
          return d;
        });
        localStorage.setItem("aero_forecast_deals_v5", JSON.stringify(next));
        return next;
      });
      toast({
        title: "Value Updated",
        description: `Deal amount updated to ${formatCurrency(numericVal)}`
      });
    } else {
      toast({
        title: "Invalid Amount",
        description: "Please enter a valid positive number",
        variant: "destructive"
      });
    }
  };

  // Delete Deal
  const handleDeleteDeal = (dealId: string) => {
    const deal = localDeals.find(d => d.id === dealId);
    if (!deal) return;

    if (window.confirm(`Are you sure you want to delete the deal: "${deal.name}"?`)) {
      setLocalDeals(prev => {
        const next = prev.filter(d => d.id !== dealId);
        localStorage.setItem("aero_forecast_deals_v5", JSON.stringify(next));
        return next;
      });
      toast({
        title: "Deal Deleted",
        description: `"${deal.name}" was deleted.`
      });
    }
  };

  const pullHubspotStages = async () => {
    setSyncingHubspot(true);
    const headers = { authToken: localStorage.getItem("authToken") || "" };
    try {
      const res = await fetch(`${API_BASE_URL}/D4E8F2A6`, { headers });
      const data = res.ok ? await res.json() : [];
      if (Array.isArray(data) && data.length > 0) {
        const activeStages = data.filter((s: any) => s.isActive !== false);
        const fetched = activeStages.map((s: any, idx: number) => {
          const label = s.label || s.name || "";
          return {
            id: s.crmStageId || s.id || `stage-${idx}`,
            name: label,
            label: label,
            probability: getStageProbability(s.probability, label),
            color: getStageColor(label, idx),
            displayOrder: s.displayOrder ?? idx
          };
        });
        fetched.sort((a, b) => a.displayOrder - b.displayOrder);
        
        // Stages are always driven by DEFAULT_STAGES — do not override localStages from the API.
        // Update deal probabilities using DEFAULT_STAGES probabilities.
        setLocalDeals(prev => {
          const next = prev.map(deal => {
            const matched = DEFAULT_STAGES.find(s => s.name.toLowerCase() === deal.stage.toLowerCase());
            if (matched) {
              return { ...deal, probability: matched.probability };
            }
            return deal;
          });
          localStorage.setItem("aero_forecast_deals_v5", JSON.stringify(next));
          return next;
        });

        toast({
          title: "HubSpot Stages Synced",
          description: `Successfully loaded ${fetched.length} stages from HubSpot CRM.`
        });
      } else {
        toast({
          title: "Sync Failed",
          description: "HubSpot API returned no stages or was empty.",
          variant: "destructive"
        });
      }
    } catch (err) {
      console.error("Error syncing HubSpot stages:", err);
      toast({
        title: "Sync Error",
        description: "Failed to connect to HubSpot stages API.",
        variant: "destructive"
      });
    } finally {
      setSyncingHubspot(false);
    }
  };

  const openStagesModal = () => {
    setIsStagesModalOpen(true);
  };

  // Modals management
  const openDealModal = (dealId: string | null = null) => {
    if (dealId) {
      const deal = localDeals.find(d => d.id === dealId);
      if (deal) {
        setSelectedDealId(dealId);
        setDealForModal({
          id: deal.id,
          name: deal.name,
          description: "",
          amount: String(deal.amount),
          stage: deal.stage,
          iswon: "",
          createdate: deal.createDate || "",
          pipeline: "",
          closeddate: deal.closeDate || "",
          ownerid: "",
          crmdealid: "",
          companies: deal.company ? [{ companyName: deal.company, companyDomain: deal.companyDomain || "", companyId: "" }] : [],
        } as GlobalDeal);
      }
    } else {
      setSelectedDealId(null);
      setDealForModal(null);
    }
    setIsDealModalOpen(true);
  };

  const handleDealModalSuccess = (updated: GlobalDeal) => {
    if (selectedDealId) {
      setLocalDeals(prev => prev.map(d => {
        if (d.id !== updated.id) return d;
        return {
          ...d,
          name: updated.name,
          stage: updated.stage,
          amount: parseFloat(String(updated.amount)) || d.amount,
          probability: getProbabilityForStage(updated.stage),
          closeDate: (updated as any).closedDate || updated.closeddate || d.closeDate,
          company: updated.companies?.[0]?.companyName || d.company,
        };
      }));
    }
    setIsDealModalOpen(false);
    setDealForModal(null);
    setSelectedDealId(null);
  };

  const addActivity = () => {
    if (!newActText.trim()) {
      toast({ title: "Incomplete activity", description: "Please enter a description.", variant: "destructive" });
      return;
    }
    const newAct: DealActivity = {
      id: "act-" + Date.now() + "-" + Math.random().toString(36).substr(2, 4),
      type: newActType,
      text: newActText.trim(),
      date: newActDate
    };
    setModalActivities(prev => [...prev, newAct]);
    setNewActText("");
    toast({ title: "Activity recorded", description: `${newActType} activity logged successfully.` });
  };

  const deleteActivity = (id: string) => {
    setModalActivities(prev => prev.filter(a => a.id !== id));
    toast({ title: "Activity removed" });
  };

  const handleDealFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formDealName.trim() || !formCompany.trim() || !formRep.trim() || !formAmount.trim()) {
      toast({ title: "Validation Error", description: "All fields are required", variant: "destructive" });
      return;
    }

    const numericAmount = parseFloat(formAmount);
    if (isNaN(numericAmount) || numericAmount < 0) {
      toast({ title: "Validation Error", description: "Amount must be a valid number", variant: "destructive" });
      return;
    }

    let computedText = "";
    let computedDate = "";
    if (modalActivities.length > 0) {
      const sortedActs = [...modalActivities].sort((a, b) => {
        const dCompare = b.date.localeCompare(a.date);
        if (dCompare !== 0) return dCompare;
        return b.id.localeCompare(a.id);
      });
      computedText = sortedActs[0].text;
      computedDate = sortedActs[0].date;
    }

    if (selectedDealId) {
      // Edit
      setLocalDeals(prev => {
        const next = prev.map(d => {
          if (d.id === selectedDealId) {
            return {
              ...d,
              name: formDealName.trim(),
              company: formCompany.trim(),
              representative: formRep.trim(),
              amount: numericAmount,
              stage: formStage,
              probability: getProbabilityForStage(formStage),
              createDate: formCreateDate,
              closeDate: formCloseDate,
              activities: modalActivities,
              lastInteractionText: computedText,
              lastInteractionDate: computedDate
            };
          }
          return d;
        });
        localStorage.setItem("aero_forecast_deals_v5", JSON.stringify(next));
        return next;
      });
      toast({ title: "Success", description: "Opportunity changes saved" });
    } else {
      // Create
      const newDeal: Deal = {
        id: "deal-" + Date.now(),
        name: formDealName.trim(),
        company: formCompany.trim(),
        representative: formRep.trim(),
        amount: numericAmount,
        stage: formStage,
        probability: getProbabilityForStage(formStage),
        createDate: formCreateDate,
        closeDate: formCloseDate,
        activities: modalActivities,
        lastInteractionText: computedText,
        lastInteractionDate: computedDate
      };
      setLocalDeals(prev => {
        const next = [...prev, newDeal];
        localStorage.setItem("aero_forecast_deals_v5", JSON.stringify(next));
        return next;
      });
      toast({ title: "Success", description: `Deal "${newDeal.name}" added to forecast` });
    }

    setIsDealModalOpen(false);
  };

  // Reset Database
  const resetDatabase = () => {
    if (window.confirm("Are you sure you want to reset the database and pipeline stages to default HubSpot settings?")) {
      const resetStages = DEFAULT_STAGES.map((s, idx) => ({ ...s, name: s.label, displayOrder: idx }));
      const resetDeals = JSON.parse(JSON.stringify(DEFAULT_DEALS));
      
      resetDeals.forEach((deal: any) => {
        if (!deal.activities) {
          deal.activities = [];
          if (deal.lastInteractionText) {
            deal.activities.push({
              id: 'act-' + Math.random().toString(36).substr(2, 9),
              type: 'Note',
              text: deal.lastInteractionText,
              date: deal.lastInteractionDate || new Date().toISOString().split('T')[0]
            });
          }
        }
      });

      setLocalStages(resetStages);
      setLocalDeals(resetDeals);
      setExcludedStages(new Set());
      setQuotaPeriod("month");
      setQuotaTarget(500000);

      localStorage.setItem("aero_forecast_stages_v5", JSON.stringify(resetStages));
      localStorage.setItem("aero_forecast_deals_v5", JSON.stringify(resetDeals));
      
      toast({ title: "Database Reset", description: "Database has been reset to defaults." });
    }
  };

  // Stage modifications
  const handleStageRename = (stageId: string, newName: string) => {
    newName = newName.trim();
    if (!newName) {
      toast({ title: "Error", description: "Stage name cannot be empty", variant: "destructive" });
      return;
    }

    const stage = localStages.find(s => s.id === stageId);
    if (!stage) return;
    const oldName = stage.name;

    setLocalStages(prev => {
      const next = prev.map(s => {
        if (s.id === stageId) {
          return { ...s, name: newName, label: newName };
        }
        return s;
      });
      localStorage.setItem("aero_forecast_stages_v5", JSON.stringify(next));
      return next;
    });

    setLocalDeals(prev => {
      const next = prev.map(d => {
        if (d.stage === oldName) {
          return { ...d, stage: newName };
        }
        return d;
      });
      localStorage.setItem("aero_forecast_deals_v5", JSON.stringify(next));
      return next;
    });

    if (excludedStages.has(oldName)) {
      setExcludedStages(prev => {
        const next = new Set(prev);
        next.delete(oldName);
        next.add(newName);
        return next;
      });
    }

    toast({ title: "Success", description: `Stage renamed to "${newName}"` });
  };

  const handleStageProbabilityChange = (stageId: string, newProbPercent: string) => {
    const percent = parseFloat(newProbPercent);
    const prob = percent / 100;
    if (isNaN(prob) || prob < 0 || prob > 1) {
      toast({ title: "Error", description: "Probability must be between 0% and 100%", variant: "destructive" });
      return;
    }

    const stage = localStages.find(s => s.id === stageId);
    if (!stage) return;

    setLocalStages(prev => {
      const next = prev.map(s => {
        if (s.id === stageId) {
          return { ...s, probability: prob };
        }
        return s;
      });
      localStorage.setItem("aero_forecast_stages_v5", JSON.stringify(next));
      return next;
    });

    setLocalDeals(prev => {
      const next = prev.map(d => {
        if (d.stage === stage.name) {
          return { ...d, probability: prob };
        }
        return d;
      });
      localStorage.setItem("aero_forecast_deals_v5", JSON.stringify(next));
      return next;
    });

    toast({ title: "Success", description: `Probability updated to ${newProbPercent}%` });
  };

  const handleStageColorChange = (stageId: string, newColor: string) => {
    setLocalStages(prev => {
      const next = prev.map(s => {
        if (s.id === stageId) {
          return { ...s, color: newColor };
        }
        return s;
      });
      localStorage.setItem("aero_forecast_stages_v5", JSON.stringify(next));
      return next;
    });
  };

  const handleAddStage = (e: React.FormEvent) => {
    e.preventDefault();
    const name = newStageName.trim();
    const percent = parseFloat(newStageProb);
    const prob = percent / 100;

    if (!name) {
      toast({ title: "Error", description: "Stage name is required", variant: "destructive" });
      return;
    }
    if (isNaN(prob) || prob < 0 || prob > 1) {
      toast({ title: "Error", description: "Probability must be between 0 and 100", variant: "destructive" });
      return;
    }
    if (localStages.some(s => s.name.toLowerCase() === name.toLowerCase())) {
      toast({ title: "Error", description: "Stage already exists", variant: "destructive" });
      return;
    }

    const newStage = {
      id: "stage-" + Date.now(),
      name,
      label: name,
      probability: prob,
      color: newStageColor,
      displayOrder: localStages.length
    };

    const nextStages = [...localStages, newStage];
    setLocalStages(nextStages);
    localStorage.setItem("aero_forecast_stages_v5", JSON.stringify(nextStages));

    setNewStageName("");
    setNewStageProb("");
    setNewStageColor("#8b5cf6");
    toast({ title: "Success", description: `Stage "${name}" added successfully.` });
  };

  const handleDeleteStage = (stageId: string) => {
    if (localStages.length <= 1) {
      toast({ title: "Error", description: "You must keep at least one pipeline stage", variant: "destructive" });
      return;
    }

    const stage = localStages.find(s => s.id === stageId);
    if (!stage) return;

    const affected = localDeals.filter(d => d.stage === stage.name);
    if (affected.length > 0) {
      setStageToDeleteId(stageId);
      setMigrationSourceStage(stage.name);
      const targets = localStages.filter(s => s.id !== stageId);
      setMigrationTargetStage(targets[0]?.name || "");
    } else {
      if (window.confirm(`Are you sure you want to delete the stage "${stage.name}"?`)) {
        const nextStages = localStages.filter(s => s.id !== stageId);
        setLocalStages(nextStages);
        localStorage.setItem("aero_forecast_stages_v5", JSON.stringify(nextStages));
        setExcludedStages(prev => {
          const next = new Set(prev);
          next.delete(stage.name);
          return next;
        });
        toast({ title: "Stage deleted" });
      }
    }
  };

  const handleMigrationSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!stageToDeleteId || !migrationSourceStage || !migrationTargetStage) return;

    const sourceStage = localStages.find(s => s.id === stageToDeleteId);
    const targetStageObj = localStages.find(s => s.name === migrationTargetStage);
    if (!sourceStage || !targetStageObj) return;

    setLocalDeals(prev => {
      const next = prev.map(d => {
        if (d.stage === sourceStage.name) {
          return {
            ...d,
            stage: targetStageObj.name,
            probability: targetStageObj.probability
          };
        }
        return d;
      });
      localStorage.setItem("aero_forecast_deals_v5", JSON.stringify(next));
      return next;
    });

    const nextStages = localStages.filter(s => s.id !== stageToDeleteId);
    setLocalStages(nextStages);
    localStorage.setItem("aero_forecast_stages_v5", JSON.stringify(nextStages));
    setExcludedStages(prev => {
      const next = new Set(prev);
      next.delete(sourceStage.name);
      return next;
    });

    toast({ title: "Migration Successful", description: `Stage deleted. Deals migrated to "${migrationTargetStage}"` });
    setStageToDeleteId(null);
    setMigrationSourceStage(null);
  };

  const moveStageOrder = (index: number, direction: number) => {
    const targetIndex = index + direction;
    if (targetIndex < 0 || targetIndex >= localStages.length) return;

    const nextStages = [...localStages];
    const temp = nextStages[index];
    nextStages[index] = nextStages[targetIndex];
    nextStages[targetIndex] = temp;

    // re-assign display orders
    nextStages.forEach((s, idx) => {
      s.displayOrder = idx;
    });

    setLocalStages(nextStages);
    localStorage.setItem("aero_forecast_stages_v5", JSON.stringify(nextStages));
  };

  const getQuotaPeriodLabel = () => {
    switch (quotaPeriod) {
      case "month": return "Month";
      case "qtd": return "QTD";
      case "ytd": return "Annual";
      case "fiscal": return quotaFiscalPeriod;
      case "custom": return "Custom";
      default: return "Period";
    }
  };

  const getWinRatePeriodLabel = () => {
    switch (winRatePeriod) {
      case "qtd": return "QTD";
      case "last-quarter": return "Last Quarter";
      case "ytd": return "YTD";
      case "last-year": return "Last Year";
      case "custom": return "Custom";
      case "all-time": return "All Time";
      default: return "Period";
    }
  };

  return (
    <div className="flex-1 min-w-0 overflow-y-auto w-full h-full bg-background text-foreground font-sans relative no-scrollbar">

      {/* Fixed hover timeline popup — commented out */}
      {false && hoveredDealId && hoverRect && (() => {
        const POPUP_W = 288;
        const POPUP_H = 260;
        const margin = 8;
        // Horizontal: center on card, clamp within viewport
        const rawLeft = hoverRect.left + hoverRect.width / 2 - POPUP_W / 2;
        const left = Math.max(margin, Math.min(rawLeft, window.innerWidth - POPUP_W - margin));
        // Vertical: prefer above card, flip below if not enough space
        const spaceAbove = hoverRect.top - margin;
        const showBelow = spaceAbove < POPUP_H;
        const top = showBelow ? hoverRect.bottom + margin : hoverRect.top - margin;
        const transform = showBelow ? 'none' : 'translateY(-100%)';
        return (
        <div
          className="fixed z-[9999] w-72 bg-popover border border-border rounded-xl shadow-[0_16px_40px_-8px_rgba(0,0,0,0.85)] backdrop-blur-md p-3 pointer-events-none"
          style={{ left, top, transform }}
        >
          <div className="flex items-center justify-between mb-2 pb-1.5 border-b border-border/50">
            <span className="text-[10px] font-bold text-foreground uppercase tracking-wider">Activity Timeline</span>
            <span className="text-[9px] text-muted-foreground truncate max-w-[120px]">{localDeals.find(d => d.id === hoveredDealId)?.name}</span>
          </div>
          {hoverLoading.has(hoveredDealId) ? (
            <div className="space-y-2.5">
              {[1,2,3].map(i => (
                <div key={i} className="flex gap-2 items-start animate-pulse">
                  <div className="w-5 h-5 rounded-full bg-muted shrink-0" />
                  <div className="flex-1 space-y-1.5">
                    <div className="h-2 bg-muted rounded w-1/3" />
                    <div className="h-2 bg-muted/60 rounded w-4/5" />
                  </div>
                </div>
              ))}
            </div>
          ) : (hoverActivities[hoveredDealId] || []).length === 0 ? (
            <div className="text-[10px] text-muted-foreground text-center py-3">No activities found</div>
          ) : (
            <div className="space-y-2 max-h-52 overflow-hidden">
              {(hoverActivities[hoveredDealId] || []).slice(0, 6).map((act: any, i: number) => {
                const typeNum = act.type ?? -1;
                const isCall = typeNum === 3;
                const isMeeting = typeNum === 4;
                const isNote = typeNum === 5 || typeNum === 6;
                const label = isCall ? "Call" : isMeeting ? "Meeting" : isNote ? "Note" : "Email";
                const dot = isCall ? "bg-blue-400" : isMeeting ? "bg-emerald-400" : isNote ? "bg-purple-400" : "bg-pink-400";
                const text = act.subject || act.title || act.preview || "Activity";
                const ts = act.timestamp ? new Date(typeof act.timestamp === "number" ? act.timestamp : act.timestamp).toLocaleDateString("en-US", { month: "short", day: "numeric" }) : "";
                return (
                  <div key={act.id || i} className="flex gap-2 items-start">
                    <div className={`w-1.5 h-1.5 rounded-full mt-1.5 shrink-0 ${dot}`} />
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-1.5">
                        <span className="text-[9px] font-semibold text-muted-foreground">{label}</span>
                        {ts && <span className="text-[9px] text-muted-foreground/60">{ts}</span>}
                      </div>
                      <p className="text-[10px] text-foreground/80 truncate">{text}</p>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
        );
      })()}

      {/* Top Banner and Quick Database Actions */}
      <div className="flex justify-between items-center px-6 pt-6 pb-2">
        <div>
          <h2 className="text-xl font-bold tracking-wide text-foreground">Sales Pipeline & Forecast</h2>
          <p className="text-xs text-muted-foreground">Track interactive opportunities, configure stages, and evaluate target attainment.</p>
        </div>
        <div className="flex items-center gap-3">
          {/* <Button variant="ghost" size="sm" onClick={resetDatabase} className="text-rose-400 hover:text-rose-300 hover:bg-rose-500/10 border border-rose-500/20 text-xs">
            Reset Database
          </Button>
          <Button size="sm" onClick={() => openStagesModal()} className="bg-muted hover:bg-teams-hover text-foreground border border-border text-xs flex items-center gap-1.5">
            <Settings2 className="w-3.5 h-3.5" />
            Manage Stages
          </Button>
          <Button
            size="sm"
            onClick={pullHubspotStages}
            disabled={syncingHubspot}
            className="bg-muted hover:bg-teams-hover text-foreground border border-border text-xs flex items-center gap-1.5"
          >
            {syncingHubspot ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin text-indigo-400" />
            ) : (
              <Activity className="w-3.5 h-3.5 text-indigo-400" />
            )}
            Hubspot Stages
          </Button> */}
          <Button size="sm" onClick={() => onAddDeal ? onAddDeal() : openDealModal()} className="text-foreground text-xs font-semibold flex items-center gap-1.5 border border-[#5557a3]" style={{ backgroundColor: '#444791' }}>
            <Plus className="w-4 h-4" />
            Add Deal
          </Button>
        </div>
      </div>

      <div className="flex flex-col min-h-full pb-10 p-6 space-y-6">
        
        {/* KPI Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-5">
          
          {/* Card 1: Total Pipeline */}
          <Card className="relative overflow-hidden bg-card/60 backdrop-blur-md border-[rgba(255,255,255,0.08)] hover:border-[rgba(255,255,255,0.15)] hover:shadow-xl hover:-translate-y-0.5 transition-all duration-300">
            <div className="absolute top-0 left-0 w-full h-[3px] bg-gradient-to-r from-indigo-500 to-cyan-500" />
            <CardContent className="p-5 flex items-start justify-between">
              <div className="space-y-2">
                <span className="text-[10px] text-muted-foreground font-bold uppercase tracking-wider">Total Pipeline</span>
                {pipelineSummary === null ? (
                  <>
                    <Skeleton className="h-7 w-36 rounded" />
                    <Skeleton className="h-3 w-28 rounded mt-1" />
                  </>
                ) : (
                  <>
                    <h3 className="text-xl font-extrabold tracking-tight font-display text-foreground">
                      {formatCurrency(pipelineSummary.totalPipelineValue)}
                    </h3>
                    <div className="flex items-center gap-1 text-[10px] text-emerald-500 font-semibold mt-1">
                      <ArrowUpRight className="w-3 h-3" />
                      <span>Non-excluded deals</span>
                    </div>
                  </>
                )}
              </div>
              <div className="p-2.5 rounded-xl bg-indigo-500/10 border border-indigo-500/20 text-indigo-400">
                <TrendingUp className="w-4 h-4" />
              </div>
            </CardContent>
          </Card>

          {/* Card 2: Weighted Forecast */}
          <Card className="relative overflow-hidden bg-card/60 backdrop-blur-md border-[rgba(255,255,255,0.08)] hover:border-[rgba(255,255,255,0.15)] hover:shadow-xl hover:-translate-y-0.5 transition-all duration-300">
            <div className="absolute top-0 left-0 w-full h-[3px] bg-gradient-to-r from-emerald-500 to-blue-500" />
            <CardContent className="p-5 flex items-start justify-between">
              <div className="space-y-2">
                <span className="text-[10px] text-muted-foreground font-bold uppercase tracking-wider">Weighted Forecast</span>
                {weightedForecastData === null ? (
                  <>
                    <Skeleton className="h-7 w-36 rounded" />
                    <Skeleton className="h-3 w-28 rounded mt-1" />
                  </>
                ) : (
                  <>
                    <h3 className="text-xl font-extrabold tracking-tight font-display text-foreground">
                      {formatCurrency(weightedForecastData.weightedForecastValue)}
                    </h3>
                    <div className="flex items-center gap-1 text-[10px] text-emerald-500 font-semibold mt-1">
                      <ShieldCheck className="w-3 h-3" />
                      <span>Probability-adjusted</span>
                    </div>
                  </>
                )}
              </div>
              <div className="p-2.5 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400">
                <Briefcase className="w-4 h-4" />
              </div>
            </CardContent>
          </Card>

          {/* Card 3: Quota Attainment */}
          <Card className="relative overflow-hidden bg-card/60 backdrop-blur-md border-[rgba(255,255,255,0.08)] hover:border-[rgba(255,255,255,0.15)] hover:shadow-xl hover:-translate-y-0.5 transition-all duration-300">
            <div className="absolute top-0 left-0 w-full h-[3px] bg-gradient-to-r from-rose-500 to-amber-500" />
            <CardContent className="p-5 flex flex-col justify-between h-full relative">
              
              {/* Quota Settings Popover — commented out */}

              <div className="flex items-start justify-between w-full">
                <div className="space-y-1 w-[80%]">
                  <span className="text-[10px] text-muted-foreground font-bold uppercase tracking-wider">Quota Attainment</span>
                  {quotaAttainmentData === null ? (
                    <Skeleton className="h-7 w-20 rounded mt-1" />
                  ) : (
                    <h3 className="text-xl font-extrabold tracking-tight font-display text-foreground">
                      {quotaAttainmentData.attainmentPercentage}%
                    </h3>
                  )}
                </div>
                <div className="p-2.5 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-400 shrink-0">
                  <Target className="w-4 h-4" />
                </div>
              </div>

              {quotaAttainmentData === null ? (
                <div className="mt-2 space-y-1.5">
                  <Skeleton className="h-3 w-36 rounded" />
                  <Skeleton className="h-3 w-28 rounded" />
                </div>
              ) : (
                <div className="text-[10px] text-muted-foreground mt-2 leading-normal">
                  <div className="font-semibold text-foreground/95">
                    {formatCurrency(quotaAttainmentData.closedWonAmount)} of {formatCurrency(quotaAttainmentData.quotaTarget)}
                  </div>
                  {(() => {
                    const gap = quotaAttainmentData.quotaTarget - quotaAttainmentData.closedWonAmount;
                    const gapLabel = gap > 0 ? `Gap: ${formatCurrency(gap)}` : `Surplus: ${formatCurrency(Math.abs(gap))}`;
                    const periodLabels: Record<number, string> = { 0: "Weekly", 1: "Monthly", 2: "Quarterly", 3: "Yearly" };
                    const periodLabel = quotaAttainmentData.periodType != null ? periodLabels[quotaAttainmentData.periodType] : undefined;
                    if (quotaAttainmentData.periodFrom && quotaAttainmentData.periodTo) {
                      const fmt = (iso: string) => new Date(iso).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
                      return (
                        <>
                          <div className="text-[9px] text-muted-foreground mt-0.5">{gapLabel}</div>
                          {periodLabel && <div className="text-[9px] text-muted-foreground mt-0.5">{periodLabel}</div>}
                          <div className="text-[9px] text-muted-foreground mt-0.5">{fmt(quotaAttainmentData.periodFrom)} – {fmt(quotaAttainmentData.periodTo)}</div>
                        </>
                      );
                    }
                    return <div className="text-[9px] text-muted-foreground mt-0.5">Annual Quota ({gapLabel}) YTD</div>;
                  })()}
                </div>
              )}
            </CardContent>
          </Card>

          {/* Card 4: Win Rate */}
          <Card className="relative overflow-hidden bg-card/60 backdrop-blur-md border-[rgba(255,255,255,0.08)] hover:border-[rgba(255,255,255,0.15)] hover:shadow-xl hover:-translate-y-0.5 transition-all duration-300">
            <div className="absolute top-0 left-0 w-full h-[3px] bg-gradient-to-r from-amber-500 to-yellow-500" />
            <CardContent className="p-5 flex flex-col justify-between h-full relative">
              
              {/* Win Rate Settings Popover — commented out */}

              <div className="flex items-start justify-between w-full">
                <div className="space-y-1 w-[80%]">
                  <span className="text-[10px] text-muted-foreground font-bold uppercase tracking-wider">Win Rate</span>
                  {winRateData === null ? (
                    <Skeleton className="h-7 w-20 rounded mt-1" />
                  ) : (
                    <h3 className="text-xl font-extrabold tracking-tight font-display text-foreground">
                      {winRateData.winRatePercentage}%
                    </h3>
                  )}
                </div>
                <div className="p-2.5 rounded-xl bg-amber-500/10 border border-amber-500/20 text-amber-400 shrink-0">
                  <Trophy className="w-4 h-4" />
                </div>
              </div>

              {winRateData === null ? (
                <div className="mt-2 space-y-1.5">
                  <Skeleton className="h-3 w-28 rounded" />
                  <Skeleton className="h-3 w-24 rounded" />
                </div>
              ) : (
                <div className="text-[10px] text-muted-foreground mt-2 leading-normal">
                  <div className="font-semibold text-foreground/95">
                    {`${winRateData.wonDealCount} Won, ${winRateData.lostDealCount} Lost`}
                  </div>
                  <div className="text-[9px] text-muted-foreground mt-0.5">
                    Of closed deals (Period)
                  </div>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Card 5: Avg Deal Size */}
          <Card className="relative overflow-hidden bg-card/60 backdrop-blur-md border-[rgba(255,255,255,0.08)] hover:border-[rgba(255,255,255,0.15)] hover:shadow-xl hover:-translate-y-0.5 transition-all duration-300">
            <div className="absolute top-0 left-0 w-full h-[3px] bg-gradient-to-r from-purple-500 to-pink-500" />
            <CardContent className="p-5 flex items-start justify-between">
              <div className="space-y-2">
                <span className="text-[10px] text-muted-foreground font-bold uppercase tracking-wider">Avg Deal Size</span>
                {avgDealData === null ? (
                  <>
                    <Skeleton className="h-7 w-28 rounded" />
                    <Skeleton className="h-3 w-24 rounded mt-1" />
                  </>
                ) : (
                  <>
                    <h3 className="text-xl font-extrabold tracking-tight font-display text-foreground">
                      {formatCurrency(avgDealData.avgDealSize)}
                    </h3>
                    <div className="flex items-center gap-1 text-[10px] text-muted-foreground font-semibold mt-1">
                      <span>{avgDealData.activeDealCount} active deals</span>
                    </div>
                  </>
                )}
              </div>
              <div className="p-2.5 rounded-xl bg-purple-500/10 border border-purple-500/20 text-purple-400">
                <Hash className="w-4 h-4" />
              </div>
            </CardContent>
          </Card>

        </div>

        {/* Charts Grid */}
        {(loadingStages || dealsLoading) ? (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Bar chart skeleton */}
            <Card className="lg:col-span-2 bg-teams-hover border border-border/40 rounded-2xl p-5 flex flex-col space-y-4 shadow-xl">
              <div className="flex items-center justify-between">
                <Skeleton className="h-4 w-48 rounded" />
                <Skeleton className="h-3 w-24 rounded" />
              </div>
              <div className="flex flex-wrap gap-2">
                {[1,2,3,4,5,6,7].map(i => <Skeleton key={i} className="h-6 w-24 rounded-full" />)}
              </div>
              <div className="h-[240px] flex items-end gap-3 pt-4 px-2">
                {[60, 90, 45, 120, 75, 30, 20].map((h, i) => (
                  <Skeleton key={i} className="flex-1 rounded-t" style={{ height: `${h}%` }} />
                ))}
              </div>
            </Card>
            {/* Donut skeleton */}
            <Card className="bg-teams-hover border border-border/40 rounded-2xl p-5 flex flex-col space-y-4 shadow-xl">
              <Skeleton className="h-4 w-32 rounded" />
              <div className="flex-1 flex items-center justify-center">
                <Skeleton className="w-36 h-36 rounded-full" />
              </div>
              <div className="space-y-2">
                <Skeleton className="h-3 w-full rounded" />
                <Skeleton className="h-3 w-4/5 rounded" />
              </div>
            </Card>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            
            {/* Stage Bar Chart */}
            <Card className="lg:col-span-2 bg-teams-hover border border-border/40 rounded-2xl p-5 flex flex-col space-y-4 shadow-xl">
              <div className="flex flex-col space-y-3">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-bold text-foreground tracking-wide">Revenue Forecast by Sales Stage</h3>
                  <div className="flex items-center gap-1 text-[9px] text-muted-foreground cursor-help" title="Click on stages or pills to toggle inclusion in pipeline metrics.">
                    <HelpCircle className="w-3.5 h-3.5 text-muted-foreground/70" />
                    <span>Click bars to filter</span>
                  </div>
                </div>

                {/* Stage Toggles */}
                <div className="flex flex-wrap gap-2">
                  {localStages.map((stage) => {
                    const isExcluded = excludedStages.has(stage.name);
                    return (
                      <button
                        key={stage.id}
                        onClick={() => toggleStageExclusion(stage.name)}
                        className={`text-[11px] px-2.5 py-1 rounded-full border transition-all duration-200 flex items-center gap-1.5 font-medium ${
                          isExcluded 
                            ? "bg-white/[0.02] border-border text-muted-foreground/70 line-through" 
                            : "bg-white/5 hover:bg-white/10 text-foreground border-border/50"
                        }`}
                        style={{ borderLeftColor: isExcluded ? undefined : stage.color, borderLeftWidth: isExcluded ? undefined : '3px' }}
                      >
                        {!isExcluded && <span className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: stage.color }} />}
                        {stage.name}
                        <span className="text-[9px] text-muted-foreground">({Math.round(stage.probability * 100)}%)</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Bar Chart Canvas */}
              <div className="h-[240px] w-full pt-2">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={barChartData} margin={{ top: 10, right: 10, left: -10, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(255,255,255,0.05)" />
                    <XAxis 
                      dataKey="name" 
                      tick={{ fontSize: 9, fill: '#9ca3af' }} 
                      axisLine={false}
                      tickLine={false}
                    />
                    <YAxis 
                      tick={{ fontSize: 9, fill: '#9ca3af' }}
                      axisLine={false}
                      tickLine={false}
                      tickFormatter={(v) => v >= 1000 ? `$${v/1000}k` : `$${v}`}
                    />
                    <RechartsTooltip content={<CustomBarTooltip />} cursor={{ fill: 'rgba(255,255,255,0.03)' }} />
                    <Bar 
                      dataKey="value" 
                      radius={[4, 4, 0, 0]}
                      onClick={(data) => toggleStageExclusion(data.name)}
                      className="cursor-pointer"
                    >
                      {barChartData.map((entry, index) => (
                        <Cell 
                          key={`cell-${index}`} 
                          fill={entry.isExcluded ? "rgba(156, 163, 175, 0.15)" : entry.color}
                          stroke={entry.isExcluded ? "rgba(156, 163, 175, 0.25)" : entry.color}
                          strokeWidth={1}
                        />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </Card>

            {/* Doughnut Allocation Chart */}
            <Card className="bg-teams-hover border border-border/40 rounded-2xl p-5 flex flex-col space-y-4 shadow-xl">
              <h3 className="text-sm font-bold text-foreground tracking-wide">Deals Allocation</h3>
              
              <div className="h-[240px] w-full relative flex items-center justify-center">
                {doughnutChartData.length === 0 ? (
                  <div className="text-center p-6 text-muted-foreground/70 text-xs">
                    No active deals in selected stages.
                  </div>
                ) : (
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={doughnutChartData}
                        cx="50%"
                        cy="50%"
                        innerRadius={55}
                        outerRadius={75}
                        paddingAngle={3}
                        dataKey="value"
                      >
                        {doughnutChartData.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={entry.color} stroke="none" />
                        ))}
                      </Pie>
                      <RechartsTooltip content={<CustomPieTooltip />} />
                      <Legend 
                        verticalAlign="bottom" 
                        height={36} 
                        iconType="circle"
                        iconSize={6}
                        content={({ payload }) => (
                          <ul className="flex flex-wrap justify-center gap-x-3 gap-y-1 text-[9px] text-muted-foreground">
                            {payload?.map((entry: any, index: number) => (
                              <li key={`item-${index}`} className="flex items-center gap-1">
                                <span className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: entry.color }} />
                                <span>{entry.value}: {entry.payload.value}</span>
                              </li>
                            ))}
                          </ul>
                        )}
                      />
                    </PieChart>
                  </ResponsiveContainer>
                )}
              </div>
            </Card>

          </div>
        )}

        {/* Deals Management Filter & Search panel */}
        <Card className="bg-teams-hover border border-border/40 p-4 rounded-xl shadow-lg">
          <div className="flex flex-col space-y-3">
            <div className="flex flex-wrap items-center gap-3">
              
              {/* Search input */}
              <div className="relative w-full md:w-80">
                <Search className="absolute left-3 top-2.5 h-3.5 w-3.5 text-muted-foreground" />
                <Input
                  placeholder="Search deals, company or representative..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-9 h-9 bg-muted/50 border-border text-xs text-foreground placeholder-gray-500 rounded-lg focus:border-indigo-500"
                />
              </div>

              <div className="flex items-center gap-2.5 flex-wrap">
                {/* Rep Owner Filter — only shown for managers after API loads (no flash) */}
                {isManager && (
                  <div className="flex items-center gap-1.5">
                    <span className="text-[10px] text-muted-foreground font-medium">Rep:</span>
                    <Select value={filterOwner} onValueChange={setFilterOwner}>
                      <SelectTrigger className="h-9 w-40 bg-muted/50 border-border text-xs text-foreground">
                        <SelectValue placeholder="All Reps" />
                      </SelectTrigger>
                      <SelectContent className="bg-popover border-border text-foreground">
                        <SelectItem value="all">All Representatives</SelectItem>
                        {uniqueOwners.map((owner) => (
                          <SelectItem key={owner} value={owner}>{owner}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                )}

                {/* Create Date preset */}
                <div className="flex items-center gap-1.5">
                  <span className="text-[10px] text-muted-foreground font-medium">Created:</span>
                  <Select value={filterCreatePreset} onValueChange={handleCreatePresetChange}>
                    <SelectTrigger className="h-9 w-36 bg-muted/50 border-border text-xs text-foreground">
                      <SelectValue placeholder="Created Preset" />
                    </SelectTrigger>
                    <SelectContent className="bg-popover border-border text-foreground">
                      <SelectItem value="all">All Time</SelectItem>
                      <SelectItem value="today">Today</SelectItem>
                      <SelectItem value="yesterday">Yesterday</SelectItem>
                      <SelectItem value="this-week">This Week</SelectItem>
                      <SelectItem value="last-week">Last Week</SelectItem>
                      <SelectItem value="this-month">This Month</SelectItem>
                      <SelectItem value="last-month">Last Month</SelectItem>
                      <SelectItem value="this-quarter">This Quarter</SelectItem>
                      <SelectItem value="last-quarter">Last Quarter</SelectItem>
                      <SelectItem value="this-year">This Year</SelectItem>
                      <SelectItem value="last-year">Last Year</SelectItem>
                      <SelectItem value="custom">Custom Range</SelectItem>
                    </SelectContent>
                  </Select>
                  {filterCreatePreset === "custom" && (
                    <button
                      onClick={() => openDateModal("create")}
                      className="text-[10px] text-indigo-400 hover:text-indigo-300 underline whitespace-nowrap"
                    >
                      {filterCreateStart || filterCreateEnd
                        ? `${filterCreateStart || "…"} → ${filterCreateEnd || "…"}`
                        : "Pick dates"}
                    </button>
                  )}
                </div>

                {/* Close Date preset */}
                <div className="flex items-center gap-1.5">
                  <span className="text-[10px] text-muted-foreground font-medium">Close Date:</span>
                  <Select value={filterClosePreset} onValueChange={handleClosePresetChange}>
                    <SelectTrigger className="h-9 w-36 bg-muted/50 border-border text-xs text-foreground">
                      <SelectValue placeholder="Close Preset" />
                    </SelectTrigger>
                    <SelectContent className="bg-popover border-border text-foreground">
                      <SelectItem value="all">All Time</SelectItem>
                      <SelectItem value="today">Today</SelectItem>
                      <SelectItem value="yesterday">Yesterday</SelectItem>
                      <SelectItem value="this-week">This Week</SelectItem>
                      <SelectItem value="last-week">Last Week</SelectItem>
                      <SelectItem value="this-month">This Month</SelectItem>
                      <SelectItem value="last-month">Last Month</SelectItem>
                      <SelectItem value="this-quarter">This Quarter</SelectItem>
                      <SelectItem value="last-quarter">Last Quarter</SelectItem>
                      <SelectItem value="this-year">This Year</SelectItem>
                      <SelectItem value="last-year">Last Year</SelectItem>
                      <SelectItem value="custom">Custom Range</SelectItem>
                    </SelectContent>
                  </Select>
                  {filterClosePreset === "custom" && (
                    <button
                      onClick={() => openDateModal("close")}
                      className="text-[10px] text-indigo-400 hover:text-indigo-300 underline whitespace-nowrap"
                    >
                      {filterCloseStart || filterCloseEnd
                        ? `${filterCloseStart || "…"} → ${filterCloseEnd || "…"}`
                        : "Pick dates"}
                    </button>
                  )}
                </div>

                {/* Advanced Filter Collapse Toggle — hidden */}
                {/* <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setShowAdvancedFilters(!showAdvancedFilters)}
                  className={`h-9 border text-xs ${showAdvancedFilters ? "bg-indigo-500/10 border-indigo-500/30 text-indigo-400" : "border-border text-foreground hover:bg-white/5"}`}
                >
                  <SlidersHorizontal className="w-3.5 h-3.5 mr-1" />
                  Advanced
                </Button> */}

                {/* Reset Filters */}
                <Button 
                  variant="ghost" 
                  size="sm"
                  onClick={() => {
                    setSearchQuery("");
                    setFilterOwner("all");
                    setFilterCreatePreset("all");
                    setFilterCreateStart("");
                    setFilterCreateEnd("");
                    setFilterClosePreset("all");
                    setFilterCloseStart("");
                    setFilterCloseEnd("");
                    toast({ title: "Filters Reset" });
                  }}
                  className="h-9 border border-border text-muted-foreground hover:text-white text-xs hover:bg-white/5"
                >
                  Reset
                </Button>
              </div>

            </div>

          </div>
        </Card>

        {/* Custom date-range picker modal */}
        <Dialog open={dateModalOpen} onOpenChange={(open) => { if (!open) cancelDateRange(); }}>
          <DialogContent className="sm:max-w-[420px] bg-popover border-border text-foreground">
            <DialogHeader>
              <DialogTitle>
                {dateModalType === "create" ? "Custom Created Date Range" : "Custom Close Date Range"}
              </DialogTitle>
              <DialogDescription className="text-xs text-muted-foreground">
                Pick a start and/or end date. Deals outside the range are hidden.
              </DialogDescription>
            </DialogHeader>
            <div className="grid grid-cols-2 gap-3 py-2">
              <div className="space-y-1.5">
                <label className="text-[11px] text-muted-foreground font-medium">Start Date</label>
                <Input
                  type="date"
                  value={draftStart}
                  max={draftEnd || undefined}
                  onChange={(e) => setDraftStart(e.target.value)}
                  className="h-9 bg-muted border-border text-xs text-foreground"
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-[11px] text-muted-foreground font-medium">End Date</label>
                <Input
                  type="date"
                  value={draftEnd}
                  min={draftStart || undefined}
                  onChange={(e) => setDraftEnd(e.target.value)}
                  className="h-9 bg-muted border-border text-xs text-foreground"
                />
              </div>
            </div>
            <DialogFooter className="gap-2 sm:gap-2">
              {(draftStart || draftEnd) && (
                <Button
                  variant="ghost"
                  onClick={() => { setDraftStart(""); setDraftEnd(""); }}
                  className="h-9 text-xs text-muted-foreground hover:text-white mr-auto"
                >
                  Clear
                </Button>
              )}
              <Button variant="ghost" onClick={cancelDateRange} className="h-9 text-xs border border-border">
                Cancel
              </Button>
              <Button onClick={applyDateRange} className="h-9 text-xs bg-[#444791] hover:bg-[#444791]/90 text-white">
                Apply
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        {/* View switcher and Status Filter Tabs row */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 border-b border-border/50 pb-2">
          
          {/* Status Tabs */}
          <div className="flex items-center gap-1.5 bg-muted/40 p-1 rounded-xl border border-border/50">
            <button
              onClick={() => setActiveTab("all")}
              className={`text-xs px-3.5 py-1.5 rounded-lg font-medium transition-all ${activeTab === "all" ? "bg-indigo-500/10 text-indigo-400 shadow-sm" : "text-muted-foreground hover:text-white"}`}
            >
              All Pipeline
            </button>
            <button
              onClick={() => setActiveTab("open")}
              className={`text-xs px-3.5 py-1.5 rounded-lg font-medium transition-all ${activeTab === "open" ? "bg-indigo-500/10 text-indigo-400 shadow-sm" : "text-muted-foreground hover:text-white"}`}
            >
              Open Pipeline
            </button>
            <button
              onClick={() => setActiveTab("won")}
              className={`text-xs px-3.5 py-1.5 rounded-lg font-medium transition-all ${activeTab === "won" ? "bg-emerald-500/10 text-emerald-400 shadow-sm" : "text-muted-foreground hover:text-white"}`}
            >
              Won
            </button>
            <button
              onClick={() => setActiveTab("lost")}
              className={`text-xs px-3.5 py-1.5 rounded-lg font-medium transition-all ${activeTab === "lost" ? "bg-rose-500/10 text-rose-400 shadow-sm" : "text-muted-foreground hover:text-white"}`}
            >
              Lost
            </button>
          </div>

          {/* List vs Kanban toggler */}
          <div className="flex items-center gap-1 bg-muted/40 p-1 rounded-xl border border-border/50 shrink-0 self-end md:self-auto">
            <button
              onClick={() => setCurrentView("kanban")}
              className={`h-7 w-9 flex items-center justify-center rounded-lg transition-all ${currentView === "kanban" ? "bg-white/10 text-foreground shadow-sm" : "text-muted-foreground hover:text-white"}`}
              title="Kanban Board View"
            >
              <LayoutGrid className="w-4 h-4" />
            </button>
            <button
              onClick={() => setCurrentView("list")}
              className={`h-7 w-9 flex items-center justify-center rounded-lg transition-all ${currentView === "list" ? "bg-white/10 text-foreground shadow-sm" : "text-muted-foreground hover:text-white"}`}
              title="List Table View"
            >
              <List className="w-4 h-4" />
            </button>
          </div>

        </div>

        {/* 3. Render List View Table */}
        {currentView === "list" && (
          <div className="bg-teams-hover border border-border/40 rounded-xl shadow-xl overflow-x-auto">
            <table className="w-full border-collapse text-left min-w-[700px]">
              <thead>
                <tr className="border-b border-border/50 bg-white/[0.02] text-[10px] text-muted-foreground uppercase tracking-wider font-bold">
                  <th 
                    className="p-3 cursor-pointer hover:bg-white/[0.03] hover:text-white transition-colors"
                    onClick={() => {
                      setCurrentSortColumn("name");
                      setCurrentSortDirection(currentSortDirection === "asc" ? "desc" : "asc");
                    }}
                  >
                    Opportunity Name
                  </th>
                  <th 
                    className="p-3 cursor-pointer hover:bg-white/[0.03] hover:text-white transition-colors"
                    onClick={() => {
                      setCurrentSortColumn("representative");
                      setCurrentSortDirection(currentSortDirection === "asc" ? "desc" : "asc");
                    }}
                  >
                    Representative
                  </th>
                  <th 
                    className="p-3 cursor-pointer hover:bg-white/[0.03] hover:text-white transition-colors"
                    onClick={() => {
                      setCurrentSortColumn("closeDate");
                      setCurrentSortDirection(currentSortDirection === "asc" ? "desc" : "asc");
                    }}
                  >
                    Expected Close
                  </th>
                  <th 
                    className="p-3 cursor-pointer hover:bg-white/[0.03] hover:text-white transition-colors"
                    onClick={() => {
                      setCurrentSortColumn("stage");
                      setCurrentSortDirection(currentSortDirection === "asc" ? "desc" : "asc");
                    }}
                  >
                    Stage
                  </th>
                  <th 
                    className="p-3 cursor-pointer hover:bg-white/[0.03] hover:text-white transition-colors"
                    onClick={() => {
                      setCurrentSortColumn("probability");
                      setCurrentSortDirection(currentSortDirection === "asc" ? "desc" : "asc");
                    }}
                  >
                    Win Probability
                  </th>
                  <th 
                    className="p-3 cursor-pointer hover:bg-white/[0.03] hover:text-white transition-colors text-right"
                    onClick={() => {
                      setCurrentSortColumn("amount");
                      setCurrentSortDirection(currentSortDirection === "asc" ? "desc" : "asc");
                    }}
                  >
                    Amount Value
                  </th>
                  <th className="p-3 w-20 text-center">Actions</th>
                </tr>
              </thead>
              <tbody>
                {sortedDeals.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="text-center p-10 text-muted-foreground/70">
                      <Inbox className="w-8 h-8 mx-auto mb-2 opacity-40" />
                      <p className="text-xs">No opportunities matching search or filters</p>
                    </td>
                  </tr>
                ) : (
                  sortedDeals.map((deal) => {
                    const initials = getInitials(deal.representative || "SC");
                    const stageObj = localStages.find(s => s.name === deal.stage);
                    const badgeColor = stageObj ? stageObj.color : "#9ca3af";

                    return (
                      <tr key={deal.id} className="border-b border-border/50 hover:bg-white/[0.01] transition-all group">

                        {/* Name Info (with hover interaction tooltip) */}
                        <td className="p-3 font-semibold text-xs text-foreground relative">
                          <div className="flex items-center gap-3">


                            <div
                              className={`w-7 h-7 rounded-full flex items-center justify-center text-[10px] font-bold text-white shrink-0 ${getAvatarColor(deal.representative || "SC")}`}
                            >
                              {initials}
                            </div>
                            <div>
                              <div className="text-white hover:text-indigo-400 cursor-pointer text-xs" onClick={() => openDealModal(deal.id)}>
                                {deal.name}
                              </div>
                              <div className="text-[10px] text-muted-foreground font-normal mt-0.5">{deal.company}</div>
                            </div>
                          </div>
                        </td>

                        <td className="p-3 text-xs text-foreground/80">{deal.representative}</td>
                        
                        <td className="p-3 text-xs text-muted-foreground">{formatDate(deal.closeDate)}</td>
                        
                        <td className="p-3">
                          <select 
                            value={deal.stage} 
                            onChange={(e) => handleInlineStageChange(deal.id, e.target.value)}
                            className="bg-muted border border-border text-foreground text-[11px] font-medium rounded px-2 py-1 outline-none focus:border-indigo-500 cursor-pointer"
                          >
                            {localStages.map(s => (
                              <option key={s.id} value={s.name}>{s.name}</option>
                            ))}
                          </select>
                        </td>

                        <td className="p-3">
                          <span 
                            className="text-[10px] font-bold px-2.5 py-0.5 rounded-full inline-flex items-center gap-1 border"
                            style={{ 
                              backgroundColor: badgeColor + "1a", // 10% opacity hex
                              borderColor: badgeColor + "3b", // 23% opacity hex
                              color: badgeColor
                            }}
                          >
                            <span className="w-1 h-1 rounded-full animate-pulse" style={{ backgroundColor: badgeColor }} />
                            {Math.round(deal.probability * 100)}%
                          </span>
                        </td>

                        <td className="p-3">
                          <div className="relative inline-block w-32 ml-auto text-right">
                            <span className="absolute left-2 top-1.5 text-xs text-muted-foreground font-bold pointer-events-none">$</span>
                            <input 
                              type="text" 
                              defaultValue={Math.round(deal.amount).toLocaleString()}
                              onBlur={(e) => handleInlineAmountChange(deal.id, e.target.value)}
                              onKeyDown={(e) => { if (e.key === "Enter") e.currentTarget.blur(); }}
                              className="w-full bg-muted border border-border text-foreground text-xs font-semibold rounded px-2 py-1.5 pl-5 text-right outline-none focus:border-indigo-500"
                            />
                          </div>
                        </td>

                        <td className="p-3 text-center">
                          <div className="flex justify-center gap-1">
                            <button onClick={() => openDealModal(deal.id)} className="p-1.5 text-muted-foreground hover:text-white rounded hover:bg-white/5 transition-all">
                              <Edit3 className="w-3.5 h-3.5" />
                            </button>
                            <button onClick={() => handleDeleteDeal(deal.id)} className="p-1.5 text-muted-foreground hover:text-rose-400 rounded hover:bg-rose-500/10 transition-all">
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </td>

                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        )}

        {/* 4. Render Kanban Board Lanes */}
        {currentView === "kanban" && dealsLoading && (
          <div className="flex gap-3 overflow-x-auto w-full min-w-0 pb-3 pr-4 items-start select-none" style={{ scrollbarWidth: "thin" }}>
            {[1,2,3,4,5].map(col => (
              <div key={col} className="flex flex-col border border-border/40 rounded-2xl p-3 shrink-0 w-[260px] bg-teams gap-3">
                <div className="flex justify-between items-center pb-2.5 border-b border-border/50">
                  <Skeleton className="h-3.5 w-28 rounded" />
                  <Skeleton className="h-5 w-7 rounded-full" />
                </div>
                {[1,2,3].map(card => (
                  <div key={card} className="bg-teams-hover border border-border/40 rounded-xl p-2.5 space-y-2.5">
                    <div className="flex justify-between items-center">
                      <Skeleton className="h-2.5 w-20 rounded" />
                      <Skeleton className="w-7 h-7 rounded-full" />
                    </div>
                    <Skeleton className="h-3 w-36 rounded" />
                    <div className="flex justify-between items-center pt-2 border-t border-border/30">
                      <div className="space-y-1">
                        <Skeleton className="h-2 w-10 rounded" />
                        <Skeleton className="h-3.5 w-20 rounded" />
                      </div>
                      <Skeleton className="h-4 w-8 rounded" />
                    </div>
                    <div className="flex justify-between items-center pt-1 border-t border-border/20">
                      <Skeleton className="h-2.5 w-14 rounded" />
                      <div className="flex gap-1">
                        <Skeleton className="w-5 h-5 rounded" />
                        <Skeleton className="w-5 h-5 rounded" />
                        <Skeleton className="w-5 h-5 rounded" />
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ))}
          </div>
        )}
        {currentView === "kanban" && !dealsLoading && (
          <div className="flex gap-3 overflow-x-auto w-full min-w-0 pb-3 pr-4 items-start select-none scrollbar-thin scrollbar-thumb-white/10 hover:scrollbar-thumb-white/20 scrollbar-track-transparent" style={{ scrollbarWidth: "thin", scrollbarColor: "rgba(255,255,255,0.12) transparent" }}>
            {localStages
              .filter(stage => !excludedStages.has(stage.name))
              .filter(stage => activeTab === "all" || getStageState(stage.name) === activeTab)
              .map(stage => {
                const colDeals = sortedDeals.filter(d => d.stage === stage.name);
                const isDragOver = activeDragStage === stage.name;

                return (
                  <div 
                    key={stage.id} 
                    onDragOver={(e) => handleDragOver(e, stage.name)}
                    onDragLeave={handleDragLeave}
                    onDrop={(e) => handleDrop(e, stage.name)}
                    className={`flex flex-col border rounded-2xl p-3 transition-all duration-300 shrink-0 w-[260px] ${isDragOver ? "bg-[#444791]/10 border-[#444791]/40 shadow-2xl scale-[1.01]" : "bg-teams border-border/40"}`}
                  >
                    
                    {/* Lane Header */}
                    <div className="flex justify-between items-center border-b border-border/50 pb-2.5 mb-3">
                      <div className="flex items-center gap-1.5 overflow-hidden">
                        <CircleDot className="w-3.5 h-3.5 shrink-0" style={{ color: stage.color }} />
                        <span className="text-xs font-bold text-foreground truncate" title={stage.name}>
                          {stage.name}
                        </span>
                      </div>
                      <span className="text-[10px] font-bold bg-white/5 px-2 py-0.5 rounded-full text-muted-foreground shrink-0">
                        {colDeals.length}
                      </span>
                    </div>

                    {/* Cards Wrapper */}
                    <div className="flex flex-col gap-2 h-[510px] overflow-y-auto scrollbar-thin scrollbar-thumb-muted-foreground/20 hover:scrollbar-thumb-muted-foreground/30 pr-0.5">
                      {colDeals.map(deal => {
                        const initials = getInitials(deal.representative || "SC");

                        return (
                          <div
                            key={deal.id}
                            draggable
                            onDragStart={(e) => handleDragStart(e, deal.id)}
                            onDragEnd={handleDragEnd}
                            className={`group bg-teams-hover border border-border/40 rounded-xl p-2.5 hover:translate-y-[-2px] hover:border-white/15 hover:shadow-xl hover:bg-teams-hover transition-all duration-200 cursor-grab active:cursor-grabbing relative ${draggedDealId === deal.id ? "opacity-45 border-dashed border-indigo-500" : ""}`}
                          >

                            <div className="flex justify-between items-center gap-2 mb-1.5">
                              <span className="text-[9px] uppercase font-bold text-muted-foreground tracking-wider truncate max-w-[70%]">{deal.company}</span>
                              <div
                                className={`w-7 h-7 rounded-full flex items-center justify-center text-[10px] font-bold text-white shrink-0 ${getAvatarColor(deal.representative || "SC")}`}
                                title={`Owner: ${deal.representative}`}
                              >
                                {initials}
                              </div>
                            </div>

                            <div className="text-xs font-semibold text-foreground mb-1.5 leading-tight line-clamp-2 group-hover:text-indigo-400 transition-colors cursor-pointer" onClick={() => openDealModal(deal.id)}>
                              {deal.name}
                            </div>

                            {/* Pill flagging a deal owned by another team member */}
                            {isManager && deal.representative && deal.ownerUserId && deal.ownerUserId !== currentUserId && (
                              <div className="mb-1.5">
                                <span className="inline-flex items-center text-[10px] font-medium px-2 py-0.5 rounded-full border border-border/60 text-gray-700 bg-white">
                                  {deal.representative}
                                </span>
                              </div>
                            )}

                            <div className="flex items-center justify-between border-t border-border/50 pt-2.5 mt-2">
                              <div className="flex flex-col">
                                <span className="text-[8px] uppercase font-bold text-muted-foreground/70">Amount</span>
                                <span className="text-xs font-bold text-foreground">{formatCurrency(deal.amount)}</span>
                              </div>
                              <span className="text-[9px] bg-white/5 text-muted-foreground rounded font-semibold px-1 py-0.5">
                                {Math.round(deal.probability * 100)}%
                              </span>
                            </div>

                            {/* Last Interaction tooltip — SAL-686 */}
                            {deal.lastInteractionDate && (
                              <div className="absolute inset-x-0 bottom-full mb-1.5 invisible group-hover:visible opacity-0 group-hover:opacity-100 transition-all duration-200 pointer-events-none z-50">
                                <div className="bg-background/95 border border-border/50 rounded-lg p-2.5 shadow-xl backdrop-blur-sm">
                                  <p className="text-[9px] uppercase tracking-wider text-muted-foreground/60 font-bold mb-1.5">Last Activity</p>
                                  <div className="flex items-start gap-1.5">
                                    {(() => {
                                      const n = (deal.lastInteractionType || "").toLowerCase().replace(/\s+/g, "");
                                      const iconStyle = { fontSize: 14, marginTop: 1, flexShrink: 0 } as React.CSSProperties;
                                      if (n === "meeting" || n === "calendarevent" || n === "event") return <CalendarLtr20Regular style={{ ...iconStyle, color: "#8B5CF6" }} />;
                                      if (n === "call") return <Call20Regular style={{ ...iconStyle, color: "#EC4899" }} />;
                                      if (n === "email" || n === "emaillog") return <Mail20Regular style={{ ...iconStyle, color: "#EF4444" }} />;
                                      if (n === "note") return <Note20Regular style={{ ...iconStyle, color: "#0EA5E9" }} />;
                                      return <Chat20Regular style={{ ...iconStyle, color: "#444791" }} />;
                                    })()}
                                    <div className="flex-1 min-w-0">
                                      <div className="flex items-center justify-between gap-1 mb-0.5">
                                        <span className="text-[9px] uppercase tracking-wider text-muted-foreground font-bold capitalize">
                                          {deal.lastInteractionType || "Interaction"}
                                        </span>
                                        <span className="text-[9px] text-muted-foreground/50 shrink-0">
                                          {formatDateShort(deal.lastInteractionDate)}
                                        </span>
                                      </div>
                                      <p className="text-[9px] text-foreground/80 leading-relaxed line-clamp-2">
                                        {deal.lastInteractionText || "—"}
                                      </p>
                                    </div>
                                  </div>
                                </div>
                              </div>
                            )}

                            {/* Card Footer Actions */}
                            <div className="flex items-center justify-between border-t border-white/[0.04] pt-2 mt-2 text-[9px] text-muted-foreground/70">
                              <span className={isDateOlderThan30Days(deal.closeDate) ? "bg-red-500/20 text-red-400 rounded px-1.5 py-0.5" : ""}>📅 {formatDateShort(deal.closeDate)}</span>
                              <div className="flex gap-0.5">
                                <button onClick={() => openDealModal(deal.id)} className="p-1 hover:text-white rounded hover:bg-white/5" title="Edit Opportunity">
                                  <Edit3 className="w-3 h-3" />
                                </button>
                                <button onClick={() => moveDealStage(deal.id, -1)} className="p-1 hover:text-white rounded hover:bg-white/5" title="Move Left">
                                  <ArrowLeft className="w-3 h-3" />
                                </button>
                                <button onClick={() => moveDealStage(deal.id, 1)} className="p-1 hover:text-white rounded hover:bg-white/5" title="Move Right">
                                  <ArrowRight className="w-3 h-3" />
                                </button>
                              </div>
                            </div>

                          </div>
                        );
                      })}

                      {colDeals.length === 0 && (
                        <div className="flex-1 flex flex-col items-center justify-center border border-dashed border-border/50 rounded-xl p-4 text-center text-gray-600 text-[10px]">
                          Drag deals here
                        </div>
                      )}
                    </div>

                  </div>
                );
              })}
          </div>
        )}

        {/* Footnote Indicator */}
        <div className="text-[10px] text-muted-foreground/70 flex items-center gap-1.5 pt-2 border-t border-border/50">
          <span className="text-amber-500/80 font-bold text-[9px] border border-amber-500/30 rounded px-1 py-0.5 bg-amber-500/5">¹</span>
          <span>Win probabilities are synchronized with HubSpot CRM active stages configurations.</span>
        </div>
        
      </div>

      {/* 5. Modals Implementations */}

      {/* DEAL modal */}
      <CreateEditDealModal
        mode={dealForModal ? "edit" : "create"}
        deal={dealForModal}
        open={isDealModalOpen}
        onClose={() => { setIsDealModalOpen(false); setDealForModal(null); setSelectedDealId(null); }}
        onSuccess={handleDealModalSuccess}
      />

      {/* STAGES configuration modal */}
      {isStagesModalOpen && (
        <div className="fixed inset-0 z-[1000] flex items-center justify-center bg-background/80 backdrop-blur-sm p-4 overflow-y-auto">
          <div 
            className="bg-card border border-border rounded-2xl w-full max-w-2xl shadow-2xl flex flex-col overflow-hidden max-h-[90vh]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-border px-6 py-4">
              <h3 className="font-bold text-base text-foreground">Manage Pipeline Stages</h3>
              <button onClick={() => setIsStagesModalOpen(false)} className="text-muted-foreground hover:text-white text-xl font-medium p-1">×</button>
            </div>

            <div className="p-6 overflow-y-auto space-y-6">
              
              {/* Stages List manager */}
              <div className="border border-border rounded-xl overflow-hidden bg-muted/30">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-white/[0.02] border-b border-border text-[10px] font-bold text-muted-foreground uppercase tracking-wider">
                      <th className="p-2.5">Stage Name</th>
                      <th className="p-2.5 w-28">Probability</th>
                      <th className="p-2.5 w-20 text-center">Color</th>
                      <th className="p-2.5 w-24 text-center">Reorder</th>
                      <th className="p-2.5 w-16 text-center">Delete</th>
                    </tr>
                  </thead>
                  <tbody>
                    {localStages.map((stage, idx) => (
                      <tr key={stage.id} className="border-b border-border/50 hover:bg-white/[0.01]">
                        <td className="p-2">
                          <Input 
                            value={stage.name} 
                            onChange={(e) => handleStageRename(stage.id, e.target.value)}
                            className="h-8 bg-muted border-border text-xs text-foreground focus:border-indigo-500" 
                          />
                        </td>
                        <td className="p-2">
                          <div className="flex items-center gap-1">
                            <Input 
                              type="number"
                              min="0"
                              max="100"
                              value={Math.round(stage.probability * 100)} 
                              onChange={(e) => handleStageProbabilityChange(stage.id, e.target.value)}
                              className="h-8 bg-muted border-border text-xs text-foreground focus:border-indigo-500 w-16 text-right" 
                            />
                            <span className="text-muted-foreground text-xs">%</span>
                          </div>
                        </td>
                        <td className="p-2 text-center">
                          <input 
                            type="color" 
                            value={stage.color}
                            onChange={(e) => handleStageColorChange(stage.id, e.target.value)}
                            className="w-10 h-7 p-0.5 rounded border border-border bg-transparent cursor-pointer" 
                          />
                        </td>
                        <td className="p-2 text-center">
                          <div className="flex items-center justify-center gap-0.5">
                            <button onClick={() => moveStageOrder(idx, -1)} disabled={idx === 0} className="p-1 text-muted-foreground/70 hover:text-white disabled:opacity-30 rounded hover:bg-white/5">
                              <ChevronUp className="w-3.5 h-3.5" />
                            </button>
                            <button onClick={() => moveStageOrder(idx, 1)} disabled={idx === localStages.length - 1} className="p-1 text-muted-foreground/70 hover:text-white disabled:opacity-30 rounded hover:bg-white/5">
                              <ChevronDown className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </td>
                        <td className="p-2 text-center">
                          <button onClick={() => handleDeleteStage(stage.id)} className="p-1.5 text-muted-foreground hover:text-rose-400 rounded hover:bg-rose-500/10">
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Add Stage Form */}
              <div className="border-t border-border/50 pt-4">
                <h4 className="text-xs font-semibold text-foreground mb-3">Add Custom Stage</h4>
                <form onSubmit={handleAddStage} className="grid grid-cols-1 md:grid-cols-4 gap-3 items-end">
                  <div className="space-y-1">
                    <label className="text-[9px] uppercase font-bold text-muted-foreground">Stage Name</label>
                    <Input 
                      placeholder="e.g. Contract Negotiating" 
                      value={newStageName} 
                      onChange={(e) => setNewStageName(e.target.value)}
                      className="h-8 bg-muted/60 border-border text-xs text-foreground" 
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[9px] uppercase font-bold text-muted-foreground">Probability (%)</label>
                    <Input 
                      type="number"
                      placeholder="50" 
                      value={newStageProb} 
                      onChange={(e) => setNewStageProb(e.target.value)}
                      className="h-8 bg-muted/60 border-border text-xs text-foreground" 
                      min="0"
                      max="100"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[9px] uppercase font-bold text-muted-foreground">Color</label>
                    <input 
                      type="color" 
                      value={newStageColor}
                      onChange={(e) => setNewStageColor(e.target.value)}
                      className="w-full h-8 p-0.5 rounded border border-border bg-transparent cursor-pointer" 
                    />
                  </div>
                  <Button type="submit" className="h-8 bg-indigo-500 hover:bg-indigo-600 text-foreground font-semibold text-xs flex items-center justify-center gap-1">
                    <Plus className="w-3.5 h-3.5" /> Add
                  </Button>
                </form>
              </div>

            </div>

            <div className="flex justify-end gap-3 p-4 bg-muted/40 border-t border-border">
              <Button onClick={() => setIsStagesModalOpen(false)} className="bg-white/5 hover:bg-white/10 border border-border text-foreground font-semibold text-xs">
                Close Settings
              </Button>
            </div>

          </div>
        </div>
      )}

      {/* STAGE MIGRATION helper modal */}
      {migrationSourceStage && (
        <div className="fixed inset-0 z-[2000] flex items-center justify-center bg-background/90 backdrop-blur-md p-4">
          <div 
            className="bg-card border border-rose-500/20 rounded-2xl w-full max-w-md shadow-2xl flex flex-col overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-border px-6 py-4 bg-rose-500/10">
              <h3 className="font-bold text-base text-rose-400">Deals Migration Required</h3>
              <button onClick={() => setMigrationSourceStage(null)} className="text-muted-foreground hover:text-white text-xl font-medium p-1">×</button>
            </div>

            <form onSubmit={handleMigrationSubmit}>
              <div className="p-6 space-y-4">
                <p className="text-xs text-foreground/80 leading-relaxed">
                  The stage <strong className="text-white font-bold">"{migrationSourceStage}"</strong> cannot be deleted because it contains <strong className="text-indigo-400 font-bold">{localDeals.filter(d => d.stage === migrationSourceStage).length}</strong> active deal(s).
                </p>
                <p className="text-xs text-muted-foreground leading-relaxed">
                  Please select an active target stage to migrate these deals to:
                </p>

                <div className="space-y-1">
                  <label className="text-[10px] uppercase font-bold text-muted-foreground">Migrate To</label>
                  <Select value={migrationTargetStage} onValueChange={setMigrationTargetStage}>
                    <SelectTrigger className="w-full bg-muted/60 border-border text-xs text-foreground">
                      <SelectValue placeholder="Select target stage" />
                    </SelectTrigger>
                    <SelectContent className="bg-popover border-border text-foreground">
                      {localStages
                        .filter(s => s.name !== migrationSourceStage)
                        .map(s => (
                          <SelectItem key={s.id} value={s.name}>{s.name}</SelectItem>
                        ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="flex justify-end gap-3 p-4 bg-muted/40 border-t border-border">
                <Button type="button" variant="ghost" onClick={() => setMigrationSourceStage(null)} className="text-muted-foreground hover:text-white border border-border">Cancel</Button>
                <Button type="submit" className="bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-600 hover:to-teal-600 text-foreground font-bold text-xs shadow-lg shadow-emerald-500/15">
                  Migrate & Delete
                </Button>
              </div>
            </form>

          </div>
        </div>
      )}

    </div>
  );
}
