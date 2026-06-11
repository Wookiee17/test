import React, { useState, useEffect, useMemo, useRef } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from "@/components/ui/select";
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
import { API_BASE_URL, API_ENDPOINTS } from "@/lib/utils";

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
  representative: string;
  amount: number;
  stage: string;
  probability: number;
  createDate: string;
  closeDate: string;
  lastInteractionText?: string;
  lastInteractionDate?: string;
  activities?: DealActivity[];
}

interface PipelineForecastTabProps {
  deals: any[];
  onAddDeal?: () => void;
}

const DEFAULT_STAGES = [
  { id: "stage-appointment", name: "Appointment Scheduled", label: "Appointment Scheduled", probability: 0.20, color: "#8b5cf6" },
  { id: "stage-qualified", name: "Qualified to Buy", label: "Qualified to Buy", probability: 0.40, color: "#3b82f6" },
  { id: "stage-presentation", name: "Presentation Scheduled", label: "Presentation Scheduled", probability: 0.60, color: "#06b6d4" },
  { id: "stage-decisionmaker", name: "Decision Maker Bought-In", label: "Decision Maker Bought-In", probability: 0.80, color: "#f59e0b" },
  { id: "stage-contract", name: "Contract Sent", label: "Contract Sent", probability: 0.90, color: "#ec4899" },
  { id: "stage-won", name: "Closed Won", label: "Closed Won", probability: 1.00, color: "#10b981" },
  { id: "stage-lost", name: "Closed Lost", label: "Closed Lost", probability: 0.00, color: "#ef4444" }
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

const CustomBarTooltip = ({ active, payload }: any) => {
  if (active && payload && payload.length) {
    const data = payload[0].payload;
    return (
      <div className="bg-popover border border-border p-3 rounded-lg shadow-xl text-xs backdrop-blur-md">
        <div className="font-bold text-foreground mb-1">{data.name}</div>
        <div className="text-foreground/80">
          Pipeline: <span className="font-semibold text-emerald-400">{formatCurrency(data.value)}</span>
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

export default function PipelineForecastTab({ deals, onAddDeal }: PipelineForecastTabProps) {
  const { toast } = useToast();

  // 1. Dynamic Databases Local State
  const [localStages, setLocalStages] = useState<any[]>(() => {
    const saved = localStorage.getItem("aero_forecast_stages_v4");
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        console.error("Failed parsing aero_forecast_stages_v4", e);
      }
    }
    return [];
  });

  const [localDeals, setLocalDeals] = useState<Deal[]>(() => {
    const saved = localStorage.getItem("aero_forecast_deals_v4");
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        console.error("Failed parsing aero_forecast_deals_v4", e);
      }
    }
    return [];
  });

  const [loadingStages, setLoadingStages] = useState(false);
  const [excludedStages, setExcludedStages] = useState<Set<string>>(new Set());

  // Filters State
  const [searchQuery, setSearchQuery] = useState("");
  const [filterOwner, setFilterOwner] = useState("all");
  const [filterCreatePreset, setFilterCreatePreset] = useState("all");
  const [filterCreateStart, setFilterCreateStart] = useState("");
  const [filterCreateEnd, setFilterCreateEnd] = useState("");
  const [filterClosePreset, setFilterClosePreset] = useState("all");
  const [filterCloseStart, setFilterCloseStart] = useState("");
  const [filterCloseEnd, setFilterCloseEnd] = useState("");
  const [showAdvancedFilters, setShowAdvancedFilters] = useState(false);

  // Tab View Controls
  const [activeTab, setActiveTab] = useState<"all" | "open" | "won" | "lost">("open");
  const [currentView, setCurrentView] = useState<"list" | "kanban">("kanban");
  const [currentSortColumn, setCurrentSortColumn] = useState<keyof Deal>("name");
  const [currentSortDirection, setCurrentSortDirection] = useState<"asc" | "desc">("asc");

  // Modals state
  const [selectedDealId, setSelectedDealId] = useState<string | null>(null);
  const [isDealModalOpen, setIsDealModalOpen] = useState(false);
  const [isStagesModalOpen, setIsStagesModalOpen] = useState(false);
  const [migrationSourceStage, setMigrationSourceStage] = useState<string | null>(null);
  const [migrationTargetStage, setMigrationTargetStage] = useState("");
  const [stageToDeleteId, setStageToDeleteId] = useState<string | null>(null);
  const [syncingHubspot, setSyncingHubspot] = useState(false);

  // Hover timeline state
  const [hoveredDealId, setHoveredDealId] = useState<string | null>(null);
  const [hoverActivities, setHoverActivities] = useState<Record<string, any[]>>({});
  const [hoverLoading, setHoverLoading] = useState<Set<string>>(new Set());
  const hoverTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const handleCardMouseEnter = (dealId: string) => {
    if (hoverTimeoutRef.current) clearTimeout(hoverTimeoutRef.current);
    setHoveredDealId(dealId);
    if (hoverActivities[dealId] !== undefined) return; // already cached
    setHoverLoading(prev => new Set(prev).add(dealId));
    fetch(`${API_BASE_URL}/C7D8E9F0/deals/${dealId}/contact-activities?page=1&pageSize=10`, {
      headers: { authToken: localStorage.getItem("authToken") || "" },
    })
      .then(r => r.ok ? r.json() : Promise.reject(r.status))
      .then(data => {
        const items: any[] = data.items || data.data || data.entries || [];
        setHoverActivities(prev => ({ ...prev, [dealId]: items }));
      })
      .catch(() => setHoverActivities(prev => ({ ...prev, [dealId]: [] })))
      .finally(() => setHoverLoading(prev => { const s = new Set(prev); s.delete(dealId); return s; }));
  };

  const handleCardMouseLeave = () => {
    hoverTimeoutRef.current = setTimeout(() => setHoveredDealId(null), 200);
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
    return localStorage.getItem("pipeline_quota_period") || "month";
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
    return localStorage.getItem("pipeline_winrate_period") || "qtd";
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
        localStorage.setItem("aero_forecast_stages_v4", JSON.stringify(finalStages));
        setLoadingStages(false);
      }

      // Always prefer real API deals when available; localStorage is only a fallback
      // for stage-level drag-and-drop overrides applied during this session.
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

        return {
          id: d.id || `deal-${Date.now()}-${idx}`,
          name: d.name || d.dealName || `Deal ${idx + 1}`,
          company: d.company || d.companyName || d.accountName || "",
          representative: d.representative || d.ownerName || d.rep || d.ownerFirstName || "",
          amount: amountVal,
          stage: stageName,
          probability: prob,
          createDate: d.createDate || d.createddate || d.createdDate || new Date().toISOString().split('T')[0],
          closeDate: d.closeDate || d.closedDate || d.closeddate || d.expectedClose || new Date().toISOString().split('T')[0],
          lastInteractionText,
          lastInteractionDate,
          activities,
        };
      };

      if (Array.isArray(deals) && deals.length > 0) {
        // API deals available — map and use them, preserving any stage overrides
        // from drag-and-drop that the user applied this session (stored in localStorage).
        const savedDeals = localStorage.getItem("aero_forecast_deals_v4");
        const stageOverrides: Record<string, string> = {};
        if (savedDeals) {
          try {
            JSON.parse(savedDeals).forEach((d: any) => {
              if (d.id && d.stage) stageOverrides[d.id] = d.stage;
            });
          } catch (_) { /* ignore */ }
        }

        const mappedDeals = deals.map((d: any, idx: number) => {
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
        localStorage.setItem("aero_forecast_deals_v4", JSON.stringify(mappedDeals));
      } else {
        // No API deals — fall back to localStorage, then DEFAULT_DEALS
        const savedDeals = localStorage.getItem("aero_forecast_deals_v4");
        if (savedDeals) {
          try {
            setLocalDeals(JSON.parse(savedDeals));
          } catch (_) {
            setLocalDeals(JSON.parse(JSON.stringify(DEFAULT_DEALS)));
          }
        } else {
          const fallback = JSON.parse(JSON.stringify(DEFAULT_DEALS));
          setLocalDeals(fallback);
          localStorage.setItem("aero_forecast_deals_v4", JSON.stringify(fallback));
        }
      }
    };

    bootstrapData();
  }, [deals]);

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

  const uniqueOwners = useMemo(() => {
    return [...new Set(localDeals.map(d => d.representative).filter(Boolean))].sort();
  }, [localDeals]);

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

  // Compute chart datasets
  const barChartData = useMemo(() => {
    return localStages.map(stage => {
      let valSum = 0;
      localDeals.forEach(deal => {
        if (deal.stage === stage.name) {
          valSum += deal.amount;
        }
      });
      return {
        name: stage.name,
        value: valSum,
        color: stage.color,
        isExcluded: excludedStages.has(stage.name)
      };
    });
  }, [localStages, localDeals, excludedStages]);

  const doughnutChartData = useMemo(() => {
    return localStages
      .filter(stage => !excludedStages.has(stage.name))
      .map(stage => {
        let count = 0;
        localDeals.forEach(deal => {
          if (deal.stage === stage.name) {
            count++;
          }
        });
        return {
          name: stage.name,
          value: count,
          color: stage.color
        };
      })
      .filter(item => item.value > 0);
  }, [localStages, localDeals, excludedStages]);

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
    if (deal && deal.stage !== targetStageName) {
      // Update local state + cache immediately (optimistic)
      setLocalDeals(prev => {
        const next = prev.map(d => {
          if (d.id === dealId) {
            return { ...d, stage: targetStageName, probability: targetStageObj.probability };
          }
          return d;
        });
        localStorage.setItem("aero_forecast_deals_v4", JSON.stringify(next));
        return next;
      });

      // Persist stage change to API
      const authToken = localStorage.getItem("authToken") || "";
      fetch(`${API_BASE_URL}/${API_ENDPOINTS.DEAL_UPDATE}/${dealId}`, {
        method: "PATCH",
        headers: { authToken, "Content-Type": "application/json" },
        body: JSON.stringify({ stage: targetStageName }),
      }).then(res => {
        if (!res.ok) throw new Error(`Stage update failed: ${res.status}`);
        toast({ title: "Stage updated", description: `"${deal.name}" moved to ${targetStageName}` });
      }).catch(() => {
        toast({ title: "Warning", description: "Stage saved locally but API sync failed.", variant: "destructive" });
      });
    }
  };

  const moveDealStage = (dealId: string, direction: number) => {
    const deal = localDeals.find(d => d.id === dealId);
    if (!deal) return;

    const curIdx = localStages.findIndex(s => s.name === deal.stage);
    const targetIdx = curIdx + direction;

    if (targetIdx >= 0 && targetIdx < localStages.length) {
      const nextStage = localStages[targetIdx];
      setLocalDeals(prev => {
        const next = prev.map(d => {
          if (d.id === dealId) {
            return {
              ...d,
              stage: nextStage.name,
              probability: nextStage.probability
            };
          }
          return d;
        });
        localStorage.setItem("aero_forecast_deals_v4", JSON.stringify(next));
        return next;
      });
      toast({
        title: "Success",
        description: `Moved to "${nextStage.name}"`
      });
    }
  };

  // Inline table updates
  const handleInlineStageChange = (dealId: string, newStage: string) => {
    const targetStageObj = localStages.find(s => s.name === newStage);
    if (!targetStageObj) return;

    setLocalDeals(prev => {
      const next = prev.map(d => {
        if (d.id === dealId) {
          return {
            ...d,
            stage: newStage,
            probability: targetStageObj.probability
          };
        }
        return d;
      });
      localStorage.setItem("aero_forecast_deals_v4", JSON.stringify(next));
      return next;
    });
    toast({
      title: "Stage Updated",
      description: `Stage changed to "${newStage}"`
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
        localStorage.setItem("aero_forecast_deals_v4", JSON.stringify(next));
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
        localStorage.setItem("aero_forecast_deals_v4", JSON.stringify(next));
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
        
        setLocalStages(fetched);
        localStorage.setItem("aero_forecast_stages_v4", JSON.stringify(fetched));
        
        // Update probabilities of existing deals matching these stage names
        setLocalDeals(prev => {
          const next = prev.map(deal => {
            const matched = fetched.find(s => s.name.toLowerCase() === deal.stage.toLowerCase());
            if (matched) {
              return {
                ...deal,
                probability: matched.probability
              };
            }
            return deal;
          });
          localStorage.setItem("aero_forecast_deals_v4", JSON.stringify(next));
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
    setApiActivities([]);
    if (dealId) {
      const deal = localDeals.find(d => d.id === dealId);
      if (deal) {
        setSelectedDealId(dealId);
        setFormDealName(deal.name);
        setFormCompany(deal.company);
        setFormRep(deal.representative);
        setFormAmount(String(deal.amount));
        setFormStage(deal.stage);
        setFormCreateDate(deal.createDate || new Date().toISOString().split("T")[0]);
        setFormCloseDate(deal.closeDate || new Date().toISOString().split("T")[0]);
        setModalActivities(JSON.parse(JSON.stringify(deal.activities || [])));

        // Fetch past activities from API
        setApiActivitiesLoading(true);
        fetch(`${API_BASE_URL}/C7D8E9F0/deals/${dealId}/contact-activities?page=1&pageSize=50`, {
          headers: { authToken: localStorage.getItem("authToken") || "" },
        })
          .then(r => r.ok ? r.json() : Promise.reject(r.status))
          .then(data => {
            const raw: any[] = data.items || data.data || data.entries || [];
            setApiActivities(raw);
          })
          .catch(() => setApiActivities([]))
          .finally(() => setApiActivitiesLoading(false));
      }
    } else {
      setSelectedDealId(null);
      setFormDealName("");
      setFormCompany("");
      setFormRep("");
      setFormAmount("");
      setFormStage(localStages[0]?.name || "");
      setFormCreateDate(new Date().toISOString().split("T")[0]);
      setFormCloseDate(new Date().toISOString().split("T")[0]);
      setModalActivities([]);
    }
    setNewActText("");
    setNewActDate(new Date().toISOString().split("T")[0]);
    setNewActType("Call");
    setIsDealModalOpen(true);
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
        localStorage.setItem("aero_forecast_deals_v4", JSON.stringify(next));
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
        localStorage.setItem("aero_forecast_deals_v4", JSON.stringify(next));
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

      localStorage.setItem("aero_forecast_stages_v4", JSON.stringify(resetStages));
      localStorage.setItem("aero_forecast_deals_v4", JSON.stringify(resetDeals));
      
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
      localStorage.setItem("aero_forecast_stages_v4", JSON.stringify(next));
      return next;
    });

    setLocalDeals(prev => {
      const next = prev.map(d => {
        if (d.stage === oldName) {
          return { ...d, stage: newName };
        }
        return d;
      });
      localStorage.setItem("aero_forecast_deals_v4", JSON.stringify(next));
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
      localStorage.setItem("aero_forecast_stages_v4", JSON.stringify(next));
      return next;
    });

    setLocalDeals(prev => {
      const next = prev.map(d => {
        if (d.stage === stage.name) {
          return { ...d, probability: prob };
        }
        return d;
      });
      localStorage.setItem("aero_forecast_deals_v4", JSON.stringify(next));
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
      localStorage.setItem("aero_forecast_stages_v4", JSON.stringify(next));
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
    localStorage.setItem("aero_forecast_stages_v4", JSON.stringify(nextStages));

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
        localStorage.setItem("aero_forecast_stages_v4", JSON.stringify(nextStages));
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
      localStorage.setItem("aero_forecast_deals_v4", JSON.stringify(next));
      return next;
    });

    const nextStages = localStages.filter(s => s.id !== stageToDeleteId);
    setLocalStages(nextStages);
    localStorage.setItem("aero_forecast_stages_v4", JSON.stringify(nextStages));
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
    localStorage.setItem("aero_forecast_stages_v4", JSON.stringify(nextStages));
  };

  const getQuotaPeriodLabel = () => {
    switch (quotaPeriod) {
      case "month": return "Month";
      case "qtd": return "QTD";
      case "ytd": return "YTD";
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
    <div className="flex-1 overflow-y-auto w-full h-full bg-background text-foreground font-sans relative no-scrollbar">
      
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
          <Button size="sm" onClick={() => onAddDeal ? onAddDeal() : openDealModal()} className="bg-gradient-to-r from-indigo-500 to-cyan-500 hover:from-indigo-600 hover:to-cyan-600 text-foreground text-xs font-semibold flex items-center gap-1.5 shadow-[0_4px_14px_rgba(99,102,241,0.3)] border border-indigo-400/20">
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
                <h3 className="text-xl font-extrabold tracking-tight font-display text-foreground">
                  {formatCurrency(metrics.totalPipeline)}
                </h3>
                <div className="flex items-center gap-1 text-[10px] text-emerald-500 font-semibold mt-1">
                  <ArrowUpRight className="w-3 h-3" />
                  <span>Non-excluded deals</span>
                </div>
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
                <h3 className="text-xl font-extrabold tracking-tight font-display text-foreground">
                  {formatCurrency(metrics.weightedForecast)}
                </h3>
                <div className="flex items-center gap-1 text-[10px] text-emerald-500 font-semibold mt-1">
                  <ShieldCheck className="w-3 h-3" />
                  <span>Probability-adjusted</span>
                </div>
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
              
              {/* Quota Settings Popover */}
              <div className="absolute top-3 right-3 z-10">
                <Popover>
                  <PopoverTrigger asChild>
                    <Button variant="ghost" size="icon" className="h-6 w-6 text-muted-foreground hover:bg-white/5 hover:text-white rounded-md">
                      <Settings2 className="w-3.5 h-3.5" />
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className="w-64 bg-card border border-border text-foreground p-4 shadow-2xl backdrop-blur-xl">
                    <h4 className="text-xs font-bold uppercase tracking-wider text-muted-foreground mb-3">Quota Settings</h4>
                    <div className="space-y-3.5">
                      <div className="space-y-1">
                        <label className="text-[9px] uppercase font-bold text-muted-foreground">Period</label>
                        <Select value={quotaPeriod} onValueChange={setQuotaPeriod}>
                          <SelectTrigger className="w-full h-8 bg-muted border-border text-xs text-foreground">
                            <SelectValue placeholder="Select period" />
                          </SelectTrigger>
                          <SelectContent className="bg-popover border-border text-foreground">
                            <SelectItem value="month">Current Month</SelectItem>
                            <SelectItem value="qtd">Quarter-to-Date (QTD)</SelectItem>
                            <SelectItem value="ytd">Year-to-Date (YTD)</SelectItem>
                            <SelectItem value="fiscal">Fiscal Period</SelectItem>
                            <SelectItem value="custom">Custom Date Range</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>

                      {quotaPeriod === "fiscal" && (
                        <div className="space-y-1">
                          <label className="text-[9px] uppercase font-bold text-muted-foreground">Fiscal Quarter</label>
                          <Select value={quotaFiscalPeriod} onValueChange={setQuotaFiscalPeriod}>
                            <SelectTrigger className="w-full h-8 bg-muted border-border text-xs text-foreground">
                              <SelectValue placeholder="Select quarter" />
                            </SelectTrigger>
                            <SelectContent className="bg-popover border-border text-foreground">
                              <SelectItem value="Q1">Q1 (Jan - Mar)</SelectItem>
                              <SelectItem value="Q2">Q2 (Apr - Jun)</SelectItem>
                              <SelectItem value="Q3">Q3 (Jul - Sep)</SelectItem>
                              <SelectItem value="Q4">Q4 (Oct - Dec)</SelectItem>
                            </SelectContent>
                          </Select>
                        </div>
                      )}

                      {quotaPeriod === "custom" && (
                        <div className="grid grid-cols-2 gap-2">
                          <div className="space-y-1">
                            <label className="text-[9px] uppercase font-bold text-muted-foreground">From</label>
                            <Input type="date" value={quotaCustomStart} onChange={(e) => setQuotaCustomStart(e.target.value)} className="h-8 bg-muted border-border text-xs text-foreground" />
                          </div>
                          <div className="space-y-1">
                            <label className="text-[9px] uppercase font-bold text-muted-foreground">To</label>
                            <Input type="date" value={quotaCustomEnd} onChange={(e) => setQuotaCustomEnd(e.target.value)} className="h-8 bg-muted border-border text-xs text-foreground" />
                          </div>
                        </div>
                      )}

                      <div className="space-y-1">
                        <label className="text-[9px] uppercase font-bold text-muted-foreground">Quota Amount ($)</label>
                        <Input 
                          type="number" 
                          value={quotaTarget} 
                          onChange={(e) => setQuotaTarget(Math.max(0, parseInt(e.target.value, 10) || 0))} 
                          className="h-8 bg-muted border-border text-xs text-foreground" 
                        />
                      </div>
                    </div>
                  </PopoverContent>
                </Popover>
              </div>

              <div className="flex items-start justify-between w-full">
                <div className="space-y-1 w-[80%]">
                  <span className="text-[10px] text-muted-foreground font-bold uppercase tracking-wider">Quota Attainment</span>
                  <h3 className="text-xl font-extrabold tracking-tight font-display text-foreground">
                    {metrics.quotaAttainment}%
                  </h3>
                </div>
                <div className="p-2.5 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-400 shrink-0">
                  <Target className="w-4 h-4" />
                </div>
              </div>

              <div className="text-[10px] text-muted-foreground mt-2 leading-normal">
                <div className="font-semibold text-foreground/95">
                  {formatCurrency(metrics.periodClosedWonSum)} of {formatCurrency(quotaTarget)}
                </div>
                <div className="text-[9px] text-muted-foreground mt-0.5">
                  {getQuotaPeriodLabel()} Quota {metrics.quotaGap > 0 ? `(Gap: ${formatCurrency(metrics.quotaGap)})` : `(Surplus: ${formatCurrency(Math.abs(metrics.quotaGap))})`}
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Card 4: Win Rate */}
          <Card className="relative overflow-hidden bg-card/60 backdrop-blur-md border-[rgba(255,255,255,0.08)] hover:border-[rgba(255,255,255,0.15)] hover:shadow-xl hover:-translate-y-0.5 transition-all duration-300">
            <div className="absolute top-0 left-0 w-full h-[3px] bg-gradient-to-r from-amber-500 to-yellow-500" />
            <CardContent className="p-5 flex flex-col justify-between h-full relative">
              
              {/* Win Rate Settings Popover */}
              <div className="absolute top-3 right-3 z-10">
                <Popover>
                  <PopoverTrigger asChild>
                    <Button variant="ghost" size="icon" className="h-6 w-6 text-muted-foreground hover:bg-white/5 hover:text-white rounded-md">
                      <Settings2 className="w-3.5 h-3.5" />
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className="w-64 bg-card border border-border text-foreground p-4 shadow-2xl backdrop-blur-xl">
                    <h4 className="text-xs font-bold uppercase tracking-wider text-muted-foreground mb-3">Win Rate Settings</h4>
                    <div className="space-y-3.5">
                      <div className="space-y-1">
                        <label className="text-[9px] uppercase font-bold text-muted-foreground">Period</label>
                        <Select value={winRatePeriod} onValueChange={setWinRatePeriod}>
                          <SelectTrigger className="w-full h-8 bg-muted border-border text-xs text-foreground">
                            <SelectValue placeholder="Select period" />
                          </SelectTrigger>
                          <SelectContent className="bg-popover border-border text-foreground">
                            <SelectItem value="qtd">Quarter to Date (QTD)</SelectItem>
                            <SelectItem value="last-quarter">Last Quarter</SelectItem>
                            <SelectItem value="ytd">Year to Date (YTD)</SelectItem>
                            <SelectItem value="last-year">Last Year</SelectItem>
                            <SelectItem value="all-time">All Time</SelectItem>
                            <SelectItem value="custom">Custom Date Range</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>

                      {winRatePeriod === "custom" && (
                        <div className="grid grid-cols-2 gap-2">
                          <div className="space-y-1">
                            <label className="text-[9px] uppercase font-bold text-muted-foreground">From</label>
                            <Input type="date" value={winRateCustomStart} onChange={(e) => setWinRateCustomStart(e.target.value)} className="h-8 bg-muted border-border text-xs text-foreground" />
                          </div>
                          <div className="space-y-1">
                            <label className="text-[9px] uppercase font-bold text-muted-foreground">To</label>
                            <Input type="date" value={winRateCustomEnd} onChange={(e) => setWinRateCustomEnd(e.target.value)} className="h-8 bg-muted border-border text-xs text-foreground" />
                          </div>
                        </div>
                      )}
                    </div>
                  </PopoverContent>
                </Popover>
              </div>

              <div className="flex items-start justify-between w-full">
                <div className="space-y-1 w-[80%]">
                  <span className="text-[10px] text-muted-foreground font-bold uppercase tracking-wider">Win Rate</span>
                  <h3 className="text-xl font-extrabold tracking-tight font-display text-foreground">
                    {metrics.winRate}%
                  </h3>
                </div>
                <div className="p-2.5 rounded-xl bg-amber-500/10 border border-amber-500/20 text-amber-400 shrink-0">
                  <Trophy className="w-4 h-4" />
                </div>
              </div>

              <div className="text-[10px] text-muted-foreground mt-2 leading-normal">
                <div className="font-semibold text-foreground/95">
                  {metrics.periodClosedWonCount} Won, {metrics.periodClosedLostCount} Lost
                </div>
                <div className="text-[9px] text-muted-foreground mt-0.5">
                  Of closed deals ({getWinRatePeriodLabel()})
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Card 5: Avg Deal Size */}
          <Card className="relative overflow-hidden bg-card/60 backdrop-blur-md border-[rgba(255,255,255,0.08)] hover:border-[rgba(255,255,255,0.15)] hover:shadow-xl hover:-translate-y-0.5 transition-all duration-300">
            <div className="absolute top-0 left-0 w-full h-[3px] bg-gradient-to-r from-purple-500 to-pink-500" />
            <CardContent className="p-5 flex items-start justify-between">
              <div className="space-y-2">
                <span className="text-[10px] text-muted-foreground font-bold uppercase tracking-wider">Avg Deal Size</span>
                <h3 className="text-xl font-extrabold tracking-tight font-display text-foreground">
                  {formatCurrency(metrics.avgDeal)}
                </h3>
                <div className="flex items-center gap-1 text-[10px] text-muted-foreground font-semibold mt-1">
                  <span>Per active transaction</span>
                </div>
              </div>
              <div className="p-2.5 rounded-xl bg-purple-500/10 border border-purple-500/20 text-purple-400">
                <Hash className="w-4 h-4" />
              </div>
            </CardContent>
          </Card>

        </div>

        {/* Charts Grid */}
        {loadingStages ? (
          <div className="h-[280px] flex items-center justify-center bg-card/40 border border-border/50 rounded-2xl">
            <div className="flex flex-col items-center gap-3">
              <Loader2 className="w-8 h-8 text-indigo-400 animate-spin" />
              <div className="text-muted-foreground text-sm">Loading stages configuration...</div>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            
            {/* Stage Bar Chart */}
            <Card className="lg:col-span-2 bg-[#111827]/40 border-[rgba(255,255,255,0.08)] rounded-2xl p-5 flex flex-col space-y-4 shadow-xl">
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
            <Card className="bg-[#111827]/40 border-[rgba(255,255,255,0.08)] rounded-2xl p-5 flex flex-col space-y-4 shadow-xl">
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
        <Card className="bg-[#111827]/60 border border-border/50 p-4 rounded-xl shadow-lg">
          <div className="flex flex-col space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-3">
              
              {/* Search input */}
              <div className="relative w-full md:w-80">
                <Search className="absolute left-3 top-2.5 h-3.5 w-3.5 text-muted-foreground" />
                <Input
                  placeholder="Search deals, company or representative..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-9 h-9 bg-black/35 border-border text-xs text-foreground placeholder-gray-500 rounded-lg focus:border-indigo-500"
                />
              </div>

              <div className="flex items-center gap-2.5 flex-wrap">
                {/* Rep Owner Filter */}
                <div className="flex items-center gap-1.5">
                  <span className="text-[10px] text-muted-foreground font-medium">Rep:</span>
                  <Select value={filterOwner} onValueChange={setFilterOwner}>
                    <SelectTrigger className="h-9 w-40 bg-black/35 border-border text-xs text-foreground">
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

                {/* Create Date preset */}
                <div className="flex items-center gap-1.5">
                  <span className="text-[10px] text-muted-foreground font-medium">Created:</span>
                  <Select value={filterCreatePreset} onValueChange={setFilterCreatePreset}>
                    <SelectTrigger className="h-9 w-36 bg-black/35 border-border text-xs text-foreground">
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
                </div>

                {/* Close Date preset */}
                <div className="flex items-center gap-1.5">
                  <span className="text-[10px] text-muted-foreground font-medium">Close Date:</span>
                  <Select value={filterClosePreset} onValueChange={setFilterClosePreset}>
                    <SelectTrigger className="h-9 w-36 bg-black/35 border-border text-xs text-foreground">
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
                </div>

                {/* Advanced Filter Collapse Toggle */}
                <Button 
                  variant="ghost" 
                  size="sm" 
                  onClick={() => setShowAdvancedFilters(!showAdvancedFilters)}
                  className={`h-9 border text-xs ${showAdvancedFilters ? "bg-indigo-500/10 border-indigo-500/30 text-indigo-400" : "border-border text-foreground hover:bg-white/5"}`}
                >
                  <SlidersHorizontal className="w-3.5 h-3.5 mr-1" />
                  Advanced
                </Button>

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

            {/* Collapsible advanced date inputs */}
            {showAdvancedFilters && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-3 border-t border-border/50">
                {filterCreatePreset === "custom" && (
                  <div className="grid grid-cols-2 gap-2 bg-muted/30 p-2.5 rounded-lg border border-border/50">
                    <div className="col-span-2 text-[9px] uppercase font-bold text-muted-foreground mb-0.5">Custom Created Date</div>
                    <div className="space-y-1">
                      <label className="text-[9px] text-muted-foreground">Start Date</label>
                      <Input type="date" value={filterCreateStart} onChange={(e) => setFilterCreateStart(e.target.value)} className="h-8 bg-muted border-border text-xs text-foreground" />
                    </div>
                    <div className="space-y-1">
                      <label className="text-[9px] text-muted-foreground">End Date</label>
                      <Input type="date" value={filterCreateEnd} onChange={(e) => setFilterCreateEnd(e.target.value)} className="h-8 bg-muted border-border text-xs text-foreground" />
                    </div>
                  </div>
                )}
                {filterClosePreset === "custom" && (
                  <div className="grid grid-cols-2 gap-2 bg-muted/30 p-2.5 rounded-lg border border-border/50">
                    <div className="col-span-2 text-[9px] uppercase font-bold text-muted-foreground mb-0.5">Custom Expected Close Date</div>
                    <div className="space-y-1">
                      <label className="text-[9px] text-muted-foreground">Start Date</label>
                      <Input type="date" value={filterCloseStart} onChange={(e) => setFilterCloseStart(e.target.value)} className="h-8 bg-muted border-border text-xs text-foreground" />
                    </div>
                    <div className="space-y-1">
                      <label className="text-[9px] text-muted-foreground">End Date</label>
                      <Input type="date" value={filterCloseEnd} onChange={(e) => setFilterCloseEnd(e.target.value)} className="h-8 bg-muted border-border text-xs text-foreground" />
                    </div>
                  </div>
                )}
                {filterCreatePreset !== "custom" && filterClosePreset !== "custom" && (
                  <div className="col-span-2 text-center py-2 text-[11px] text-muted-foreground/70 font-medium">
                    To use custom range filters, set Created or Close Date dropdowns to 'Custom Range'.
                  </div>
                )}
              </div>
            )}

          </div>
        </Card>

        {/* View switcher and Status Filter Tabs row */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 border-b border-border/50 pb-2">
          
          {/* Status Tabs */}
          <div className="flex items-center gap-1.5 bg-black/30 p-1 rounded-xl border border-border/50">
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
          <div className="flex items-center gap-1 bg-black/30 p-1 rounded-xl border border-border/50 shrink-0 self-end md:self-auto">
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
          <div className="bg-[#111827]/40 border border-border/50 rounded-xl shadow-xl overflow-x-auto">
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
                    const initials = (deal.representative || "SC").split(" ").map(n => n[0]).join("").substring(0, 2);
                    const stageObj = localStages.find(s => s.name === deal.stage);
                    const badgeColor = stageObj ? stageObj.color : "#9ca3af";
                    
                    return (
                      <tr key={deal.id} className="border-b border-border/50 hover:bg-white/[0.01] transition-all group">
                        
                        {/* Name Info (with hover interaction tooltip) */}
                        <td className="p-3 font-semibold text-xs text-foreground relative">
                          <div className="flex items-center gap-3">
                            
                            {/* Translucent popup hover tooltip inside relative cell */}
                            <div className="absolute invisible group-hover:visible opacity-0 group-hover:opacity-100 transition-all duration-200 pointer-events-none bg-popover border border-border rounded-xl p-3 shadow-[0_12px_30px_-5px_rgba(0,0,0,0.7)] w-60 z-[100] backdrop-blur-md left-1/3 -top-5 -translate-x-1/2 -translate-y-full whitespace-normal text-[11px] text-left">
                              <div className="font-bold text-foreground border-b border-border/50 pb-1 mb-1.5 flex justify-between items-center">
                                <span>Last Interaction</span>
                                <span className="text-[9px] font-normal text-muted-foreground">{deal.lastInteractionDate ? formatDate(deal.lastInteractionDate) : 'N/A'}</span>
                              </div>
                              <div className="text-foreground/80 line-clamp-3 leading-relaxed">
                                {deal.lastInteractionText || "No activities recorded"}
                              </div>
                            </div>

                            <div 
                              className="w-7 h-7 rounded-full flex items-center justify-center text-[10px] font-bold text-foreground shrink-0 shadow-inner"
                              style={{ background: `linear-gradient(135deg, ${badgeColor} 0%, #080b11 100%)` }}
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
                            className="bg-[#080b11] border border-border text-foreground text-[11px] font-medium rounded px-2 py-1 outline-none focus:border-indigo-500 cursor-pointer"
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
                              className="w-full bg-[#080b11] border border-border text-foreground text-xs font-semibold rounded px-2 py-1.5 pl-5 text-right outline-none focus:border-indigo-500"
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
        {currentView === "kanban" && (
          <div className="grid gap-4 overflow-x-auto w-full pb-4 items-start select-none" style={{ gridTemplateColumns: `repeat(${localStages.filter(s => activeTab === 'all' || getStageState(s.name) === activeTab).length || 1}, minmax(220px, 1fr))` }}>
            {localStages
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
                    className={`flex flex-col bg-[#0b0f1a]/55 border rounded-2xl p-3 min-h-[420px] transition-all duration-300 ${isDragOver ? "border-indigo-500/40 bg-indigo-500/5 shadow-indigo-500/5 shadow-2xl scale-[1.01]" : "border-border/50"}`}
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
                    <div className="flex flex-col gap-3 flex-grow">
                      {colDeals.map(deal => {
                        const initials = (deal.representative || "SC").split(" ").map(n => n[0]).join("").substring(0, 2);
                        
                        return (
                          <div
                            key={deal.id}
                            draggable
                            onDragStart={(e) => handleDragStart(e, deal.id)}
                            onDragEnd={handleDragEnd}
                            className={`bg-card border border-border/40 rounded-xl p-3.5 hover:translate-y-[-2px] hover:border-white/15 hover:shadow-xl hover:bg-teams-hover transition-all duration-200 cursor-grab active:cursor-grabbing relative ${draggedDealId === deal.id ? "opacity-45 border-dashed border-indigo-500" : ""}`}
                            onMouseEnter={() => handleCardMouseEnter(deal.id)}
                            onMouseLeave={handleCardMouseLeave}
                          >
                            {/* API-driven hover timeline popup */}
                            {hoveredDealId === deal.id && (
                              <div className="absolute z-[200] left-1/2 -translate-x-1/2 -top-3 -translate-y-full w-72 bg-popover border border-border rounded-xl shadow-[0_16px_40px_-8px_rgba(0,0,0,0.8)] backdrop-blur-md p-3 pointer-events-none">
                                <div className="flex items-center justify-between mb-2 pb-1.5 border-b border-border/50">
                                  <span className="text-[10px] font-bold text-foreground uppercase tracking-wider">Activity Timeline</span>
                                  <span className="text-[9px] text-muted-foreground">{deal.name}</span>
                                </div>
                                {hoverLoading.has(deal.id) ? (
                                  <div className="space-y-2">
                                    {[1,2,3].map(i => (
                                      <div key={i} className="flex gap-2 items-start animate-pulse">
                                        <div className="w-5 h-5 rounded-full bg-muted shrink-0" />
                                        <div className="flex-1 space-y-1">
                                          <div className="h-2 bg-muted rounded w-1/3" />
                                          <div className="h-2 bg-muted/60 rounded w-4/5" />
                                        </div>
                                      </div>
                                    ))}
                                  </div>
                                ) : (hoverActivities[deal.id] || []).length === 0 ? (
                                  <div className="text-[10px] text-muted-foreground text-center py-3">No activities found</div>
                                ) : (
                                  <div className="space-y-2 max-h-48 overflow-hidden">
                                    {(hoverActivities[deal.id] || []).slice(0, 5).map((act: any, i: number) => {
                                      const typeNum = act.type ?? -1;
                                      const isCall = typeNum === 3;
                                      const isMeeting = typeNum === 4;
                                      const isNote = typeNum === 5 || typeNum === 6;
                                      const label = isCall ? "Call" : isMeeting ? "Meeting" : isNote ? "Note" : "Email";
                                      const dot = isCall ? "bg-blue-500" : isMeeting ? "bg-emerald-500" : isNote ? "bg-purple-500" : "bg-pink-500";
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
                            )}

                            <div className="flex justify-between items-center gap-2 mb-2">
                              <span className="text-[9px] uppercase font-bold text-muted-foreground tracking-wider truncate max-w-[70%]">{deal.company}</span>
                              <div
                                className="w-7 h-7 rounded-full flex items-center justify-center text-[10px] font-bold text-foreground shadow-inner shrink-0"
                                style={{ backgroundColor: stage.color }}
                                title={`Owner: ${deal.representative}`}
                              >
                                {initials}
                              </div>
                            </div>

                            <div className="text-xs font-semibold text-foreground mb-2 leading-tight group-hover:text-indigo-400 transition-colors cursor-pointer" onClick={() => openDealModal(deal.id)}>
                              {deal.name}
                            </div>

                            <div className="flex items-center justify-between border-t border-border/50 pt-2.5 mt-2">
                              <div className="flex flex-col">
                                <span className="text-[8px] uppercase font-bold text-muted-foreground/70">Amount</span>
                                <span className="text-xs font-bold text-foreground">{formatCurrency(deal.amount)}</span>
                              </div>
                              <span className="text-[9px] bg-white/5 text-muted-foreground rounded font-semibold px-1 py-0.5">
                                {Math.round(deal.probability * 100)}%
                              </span>
                            </div>

                            {/* Card Footer Actions */}
                            <div className="flex items-center justify-between border-t border-white/[0.04] pt-2 mt-2 text-[9px] text-muted-foreground/70">
                              <span>📅 {formatDateShort(deal.closeDate)}</span>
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

      {/* DEAL modal details + activity timeline */}
      {isDealModalOpen && (
        <div className="fixed inset-0 z-[1000] flex items-center justify-center bg-background/80 backdrop-blur-sm p-4 overflow-y-auto">
          <div 
            className={`bg-card border border-border rounded-2xl w-full max-w-4xl shadow-2xl flex flex-col overflow-hidden max-h-[90vh]`}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-border px-6 py-4">
              <h3 className="font-bold text-base text-foreground">{selectedDealId ? "Edit Deal Opportunity" : "Create New Deal Opportunity"}</h3>
              <button onClick={() => setIsDealModalOpen(false)} className="text-muted-foreground hover:text-white text-xl font-medium p-1">×</button>
            </div>
            
            <form onSubmit={handleDealFormSubmit} className="flex-grow flex flex-col overflow-y-auto">
              <div className="p-6 grid grid-cols-1 lg:grid-cols-2 gap-6 items-start overflow-y-auto">
                
                {/* Left Form: Details */}
                <div className="space-y-4">
                  <h4 className="text-xs uppercase font-bold tracking-wider text-indigo-400 flex items-center gap-1.5 pb-2 border-b border-border/50">
                    <Briefcase className="w-3.5 h-3.5" />
                    Deal Details
                  </h4>
                  
                  <div className="space-y-1">
                    <label className="text-[10px] uppercase font-bold text-muted-foreground">Deal Name</label>
                    <Input 
                      placeholder="e.g. Enterprise Cloud License" 
                      value={formDealName} 
                      onChange={(e) => setFormDealName(e.target.value)}
                      className="bg-muted/60 border-border text-xs text-foreground" 
                      required 
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-[10px] uppercase font-bold text-muted-foreground">Company</label>
                    <Input 
                      placeholder="e.g. Acme Systems" 
                      value={formCompany} 
                      onChange={(e) => setFormCompany(e.target.value)}
                      className="bg-muted/60 border-border text-xs text-foreground" 
                      required 
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-[10px] uppercase font-bold text-muted-foreground">Representative</label>
                    <Input 
                      placeholder="e.g. Richard Hendricks" 
                      value={formRep} 
                      onChange={(e) => setFormRep(e.target.value)}
                      className="bg-muted/60 border-border text-xs text-foreground" 
                      required 
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-[10px] uppercase font-bold text-muted-foreground">Deal Value ($)</label>
                    <Input 
                      type="number"
                      placeholder="e.g. 120000" 
                      value={formAmount} 
                      onChange={(e) => setFormAmount(e.target.value)}
                      className="bg-muted/60 border-border text-xs text-foreground" 
                      required 
                      min="0"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-[10px] uppercase font-bold text-muted-foreground">Stage</label>
                    <Select value={formStage} onValueChange={setFormStage}>
                      <SelectTrigger className="w-full bg-muted/60 border-border text-xs text-foreground">
                        <SelectValue placeholder="Select Stage" />
                      </SelectTrigger>
                      <SelectContent className="bg-popover border-border text-foreground">
                        {localStages.map(s => (
                          <SelectItem key={s.id} value={s.name}>{s.name} ({Math.round(s.probability * 100)}%)</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-1">
                      <label className="text-[10px] uppercase font-bold text-muted-foreground">Created Date</label>
                      <Input type="date" value={formCreateDate} onChange={(e) => setFormCreateDate(e.target.value)} className="bg-muted/60 border-border text-xs text-foreground" required />
                    </div>
                    <div className="space-y-1">
                      <label className="text-[10px] uppercase font-bold text-muted-foreground">Expected Close</label>
                      <Input type="date" value={formCloseDate} onChange={(e) => setFormCloseDate(e.target.value)} className="bg-muted/60 border-border text-xs text-foreground" required />
                    </div>
                  </div>

                </div>

                {/* Right Form: Activity Logger & History */}
                <div className="space-y-4">
                  <h4 className="text-xs uppercase font-bold tracking-wider text-indigo-400 flex items-center gap-1.5 pb-2 border-b border-b-white/5">
                    <History className="w-3.5 h-3.5" />
                    Activity Timeline & Logger
                  </h4>

                  {/* Activity History Logs list */}
                  <div className="max-h-[220px] overflow-y-auto space-y-2.5 pr-2.5 scrollbar-thin">
                    {apiActivitiesLoading ? (
                      <div className="flex items-center justify-center p-4 text-muted-foreground/70 text-[10px] gap-2">
                        <Loader2 className="w-3.5 h-3.5 animate-spin" /> Loading activities…
                      </div>
                    ) : (modalActivities.length === 0 && apiActivities.length === 0) ? (
                      <div className="flex flex-col items-center justify-center p-6 border border-dashed border-border/50 rounded-xl bg-muted/30 text-center text-muted-foreground/70 text-[10px]">
                        <Activity className="w-5 h-5 opacity-40 mb-1" />
                        No activities logged yet.
                      </div>
                    ) : (
                      <>
                        {/* API activities */}
                        {[...apiActivities]
                          .sort((a, b) => (b.timestamp || 0) > (a.timestamp || 0) ? 1 : -1)
                          .map((act, idx) => {
                            const typeNum = act.type ?? -1;
                            const isCall = typeNum === 3;
                            const isMeeting = typeNum === 4;
                            const isNote = typeNum === 5 || typeNum === 6;
                            const label = isCall ? "Call" : isMeeting ? "Meeting" : isNote ? "Note" : "Email";
                            const icon = isCall ? <Phone className="w-3 h-3 text-blue-400" /> : isMeeting ? <Calendar className="w-3 h-3 text-emerald-400" /> : isNote ? <FileText className="w-3 h-3 text-purple-400" /> : <Mail className="w-3 h-3 text-pink-400" />;
                            const bg = isCall ? "bg-blue-500/10 border-blue-500/25" : isMeeting ? "bg-emerald-500/10 border-emerald-500/25" : isNote ? "bg-purple-500/10 border-purple-500/25" : "bg-pink-500/10 border-pink-500/25";
                            const labelColor = isCall ? "text-blue-400" : isMeeting ? "text-emerald-400" : isNote ? "text-purple-400" : "text-pink-400";
                            const ts = act.timestamp ? new Date(typeof act.timestamp === "number" ? act.timestamp : act.timestamp).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" }) : "";
                            const text = act.subject || act.title || act.preview || "Activity";
                            return (
                              <div key={act.id || act.sourceId || idx} className="flex gap-2.5 items-start bg-muted/20 p-2 rounded-lg border border-border/50">
                                <div className={`w-6 h-6 rounded-full flex items-center justify-center border ${bg} shrink-0`}>{icon}</div>
                                <div className="flex-1 min-w-0">
                                  <div className="flex items-center justify-between gap-2">
                                    <span className={`text-[10px] font-bold ${labelColor}`}>{label}</span>
                                    <span className="text-[9px] text-muted-foreground/70">{ts}</span>
                                  </div>
                                  <p className="text-[10px] text-foreground/80 mt-0.5 leading-normal line-clamp-2">{text}</p>
                                </div>
                              </div>
                            );
                          })}
                        {/* Local activities */}
                        {[...modalActivities]
                        .sort((a, b) => {
                          const dc = b.date.localeCompare(a.date);
                          if (dc !== 0) return dc;
                          return b.id.localeCompare(a.id);
                        })
                        .map(act => {
                          let icon = <FileText className="w-3 h-3 text-purple-400" />;
                          let bgColor = "bg-purple-500/10";
                          let borderColor = "border-purple-500/25";
                          let labelColor = "text-purple-400";

                          if (act.type === "Call") {
                            icon = <Phone className="w-3 h-3 text-blue-400" />;
                            bgColor = "bg-blue-500/10";
                            borderColor = "border-blue-500/25";
                            labelColor = "text-blue-400";
                          } else if (act.type === "Email") {
                            icon = <Mail className="w-3 h-3 text-pink-400" />;
                            bgColor = "bg-pink-500/10";
                            borderColor = "border-pink-500/25";
                            labelColor = "text-pink-400";
                          } else if (act.type === "Meeting") {
                            icon = <Calendar className="w-3 h-3 text-emerald-400" />;
                            bgColor = "bg-emerald-500/10";
                            borderColor = "border-emerald-500/25";
                            labelColor = "text-emerald-400";
                          }

                          return (
                            <div key={act.id} className="flex gap-2.5 items-start bg-muted/20 p-2 rounded-lg border border-border/50 relative group">
                              <div className={`w-6 h-6 rounded-full flex items-center justify-center border ${bgColor} ${borderColor} shrink-0`}>
                                {icon}
                              </div>
                              <div className="flex-1 min-w-0">
                                <div className="flex items-center justify-between gap-2">
                                  <span className={`text-[10px] font-bold ${labelColor}`}>{act.type}</span>
                                  <span className="text-[9px] text-muted-foreground/70">{formatDate(act.date)}</span>
                                </div>
                                <p className="text-[10px] text-foreground/80 mt-0.5 leading-normal truncate-multiline">{act.text}</p>
                              </div>
                              <button 
                                type="button" 
                                onClick={() => deleteActivity(act.id)}
                                className="absolute right-2 top-2 p-0.5 text-muted-foreground/70 hover:text-white bg-black/40 border border-border/50 rounded-md opacity-0 group-hover:opacity-100 transition-opacity"
                              >
                                <X className="w-2.5 h-2.5" />
                              </button>
                            </div>
                          );
                        })}
                      </>
                    )}
                  </div>


                </div>

              </div>

              {/* Form actions */}
              <div className="flex justify-end gap-3 p-4 bg-black/30 border-t border-border">
                <Button type="button" variant="ghost" onClick={() => setIsDealModalOpen(false)} className="text-muted-foreground hover:text-white border border-border">Cancel</Button>
                <Button type="submit" className="bg-gradient-to-r from-indigo-500 to-cyan-500 hover:from-indigo-600 hover:to-cyan-600 text-foreground font-semibold">
                  {selectedDealId ? "Save Changes" : "Add Deal"}
                </Button>
              </div>

            </form>
          </div>
        </div>
      )}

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
                            className="h-8 bg-[#080b11] border-border text-xs text-foreground focus:border-indigo-500" 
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
                              className="h-8 bg-[#080b11] border-border text-xs text-foreground focus:border-indigo-500 w-16 text-right" 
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

            <div className="flex justify-end gap-3 p-4 bg-black/30 border-t border-border">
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

              <div className="flex justify-end gap-3 p-4 bg-black/30 border-t border-border">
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
