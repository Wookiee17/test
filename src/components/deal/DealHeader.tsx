import { useState } from "react";
import { DollarSign, Info, Network, Globe, User, Activity, AlertCircle, Clock } from "lucide-react";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { cn } from "@/lib/utils";

interface DealHeaderProps {
  title: string;
  amount?: string | number;
  stage?: string;
  onToggleDetails?: () => void;
  crmRedirectUrl?: string;
  providerId?: string;
  companyName?: string | null;
  companyDomain?: string | null;
  companyId?: string | null;
  onOrgChartClick?: () => void;
  onCompanyClick?: (companyId: string, companyName: string, companyWebsite?: string) => void;
  createDate?: string | null;
  closeDate?: string | null;
  // New fields
  ownerName?: string | null;
  healthScore?: number | null;
  daysOpen?: number | null;
  lastActivityDate?: string | null;
  riskLevel?: 'Low' | 'Medium' | 'High' | 'Critical' | null;
}

export default function DealHeader({
  title,
  amount,
  stage,
  onToggleDetails,
  crmRedirectUrl,
  providerId,
  companyName,
  companyDomain,
  companyId,
  onOrgChartClick,
  onCompanyClick,
  createDate,
  closeDate,
  ownerName,
  healthScore,
  daysOpen,
  lastActivityDate,
  riskLevel,
}: DealHeaderProps) {
  const formatTitleCase = (text: string) => {
    if (!text) return "";
    return text
      .split(" ")
      .map((word) => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
      .join(" ");
  };

  const formatDate = (dateStr: string | null | undefined) => {
    if (!dateStr) return null;
    try {
      const num = Number(dateStr);
      if (!isNaN(num) && num > 0) {
        const d = num < 1e12 ? new Date(num * 1000) : new Date(num);
        if (!isNaN(d.getTime())) {
          return d.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
        }
      }
      const cleaned = dateStr.replace(/\u202F/g, " ");
      const ddmm = /^(\d{1,2})\/(\d{1,2})\/(\d{4})/.exec(cleaned);
      if (ddmm) {
        const d = new Date(Number(ddmm[3]), Number(ddmm[2]) - 1, Number(ddmm[1]));
        if (!isNaN(d.getTime())) {
          return d.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
        }
      }
      const d = new Date(cleaned);
      if (!isNaN(d.getTime())) {
        return d.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
      }
      return null;
    } catch {
      return null;
    }
  };

  const formatCurrency = (val: string | number | undefined) => {
    if (val === undefined || val === null || val === "") return null;
    const n = typeof val === "string" ? parseFloat(val) : val;
    if (isNaN(n)) return null;
    return new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", minimumFractionDigits: 0, maximumFractionDigits: 0 }).format(n);
  };

  const formatStage = (s: string) =>
    s.replace(/([a-z])([A-Z])/g, "$1 $2")
     .replace(/[_\-]/g, " ")
     .replace(/\b\w/g, c => c.toUpperCase())
     .trim();

  const formattedTitle = formatTitleCase(title);
  const formattedAmount = formatCurrency(amount);
  const formattedCreateDate = formatDate(createDate);
  const formattedCloseDate = formatDate(closeDate);
  const formattedLastActivity = formatDate(lastActivityDate);

  const [logoSrc, setLogoSrc] = useState<string | null>(
    companyDomain ? `https://logo.clearbit.com/${companyDomain}` : null
  );
  
  const handleLogoError = () => {
    if (companyDomain && logoSrc && logoSrc.includes("clearbit")) {
      setLogoSrc(`https://www.google.com/s2/favicons?domain=${companyDomain}&sz=128`);
    } else {
      setLogoSrc(null);
    }
  };

  const getRiskColor = (level: string | null | undefined) => {
    switch (level?.toLowerCase()) {
      case 'low': return 'text-green-500 bg-green-500/10 border-green-500/20';
      case 'medium': return 'text-yellow-500 bg-yellow-500/10 border-yellow-500/20';
      case 'high': return 'text-orange-500 bg-orange-500/10 border-orange-500/20';
      case 'critical': return 'text-red-500 bg-red-500/10 border-red-500/20';
      default: return 'text-muted-foreground bg-muted/10 border-muted/20';
    }
  };

  const getHealthColor = (score: number | null | undefined) => {
    if (score === null || score === undefined) return 'text-muted-foreground';
    if (score >= 80) return 'text-green-500';
    if (score >= 60) return 'text-yellow-500';
    if (score >= 40) return 'text-orange-500';
    return 'text-red-500';
  };

  return (
    <div className="border-b border-teams-divider bg-[#121212]">
      <div className="px-5 py-3 flex items-center gap-4">
        {/* Company Logo */}
        <div className="w-10 h-10 bg-[#4C6EF5] flex items-center justify-center rounded-[8px] overflow-hidden flex-shrink-0 shadow-lg shadow-blue-500/10">
          {logoSrc ? (
            <img
              src={logoSrc}
              alt={companyName || "Company"}
              className="w-7 h-7 object-contain brightness-110"
              onError={handleLogoError}
            />
          ) : (
            <DollarSign className="w-4 h-4 text-white" />
          )}
        </div>

        {/* Title & Company Info - Two rows, tight but visible */}
        <div className="flex flex-col min-w-0 flex-shrink-0 justify-center">
          <h2 className="text-[14px] font-bold text-white tracking-tight leading-tight truncate">
            {formattedTitle}
          </h2>
          <div className="flex items-center gap-2 mt-1">
            {(companyName || companyDomain) ? (
              <>
                {companyName && (
                  <span className="text-[11px] text-white/70 font-medium whitespace-nowrap">
                    {companyName}
                  </span>
                )}
                {companyDomain && (
                  <div className="flex items-center gap-1 text-[10px] text-white/40 hover:text-teams-accent transition-colors">
                    <Globe className="w-2.5 h-2.5" />
                    <span>{companyDomain}</span>
                  </div>
                )}
                {/* Org Chart Icon - Show if we have any company context */}
                {onOrgChartClick && (
                  <TooltipProvider>
                    <Tooltip>
                      <TooltipTrigger asChild>
                        <button
                          type="button"
                          onClick={onOrgChartClick}
                          className="flex items-center justify-center h-4 w-4 rounded bg-teams-accent/20 hover:bg-teams-accent/30 text-teams-accent transition-all duration-200"
                        >
                          <Network className="w-2.5 h-2.5" />
                        </button>
                      </TooltipTrigger>
                      <TooltipContent>
                        <p className="text-[10px]">View Strategic Org Chart</p>
                      </TooltipContent>
                    </Tooltip>
                  </TooltipProvider>
                )}
              </>
            ) : (
              <span className="text-[10px] text-white/30 italic">No company context</span>
            )}
          </div>
        </div>

        {/* Separator */}
        <div className="w-px h-8 bg-teams-divider/30" />

        {/* Main Stats Group - Tightened */}
        <div className="flex items-center gap-4">
          <div className="flex flex-col">
            <span className="text-[8px] font-bold text-muted-foreground/30 uppercase tracking-[0.05em]">Size</span>
            <span className="text-[12px] font-semibold text-white/90">{formattedAmount || "$0"}</span>
          </div>

          <div className="w-px h-6 bg-teams-divider/20" />

          <div className="flex flex-col">
            <span className="text-[8px] font-bold text-muted-foreground/30 uppercase tracking-[0.05em]">Created</span>
            <span className="text-[12px] font-medium text-white/70">{formattedCreateDate || "—"}</span>
          </div>

          <div className="w-px h-6 bg-teams-divider/20" />

          <div className="flex flex-col">
            <span className="text-[8px] font-bold text-muted-foreground/30 uppercase tracking-[0.05em]">Close</span>
            <span className="text-[12px] font-medium text-white/70">{formattedCloseDate || "—"}</span>
          </div>

          <div className="w-px h-6 bg-teams-divider/20" />

          <div className="flex flex-col">
            <span className="text-[8px] font-bold text-muted-foreground/30 uppercase tracking-[0.05em]">Owner</span>
            <div className="flex items-center gap-1 mt-0.5">
              <User className="w-2.5 h-2.5 text-teams-accent/60" />
              <span className="text-[11px] font-medium text-white/70 whitespace-nowrap">{ownerName?.split(' ')[0] || "Unassigned"}</span>
            </div>
          </div>
        </div>

        {/* Intelligence Stats - Tightened */}
        <div className="flex items-center gap-4">
          <div className="w-px h-8 bg-teams-divider/30" />

          <div className="flex flex-col">
            <span className="text-[8px] font-bold text-muted-foreground/30 uppercase tracking-[0.05em]">Health</span>
            <div className="flex items-center gap-1 mt-0.5">
              <Activity className={cn("w-2.5 h-2.5", getHealthColor(healthScore))} />
              <span className={cn("text-[11px] font-bold", getHealthColor(healthScore))}>
                {healthScore || "—"}%
              </span>
            </div>
          </div>

          <div className="w-px h-6 bg-teams-divider/20" />

          <div className="flex flex-col">
            <span className="text-[8px] font-bold text-muted-foreground/30 uppercase tracking-[0.05em]">Risk</span>
            <div className={cn(
              "mt-0.5 px-1 rounded border-[0.5px] text-[8px] font-bold uppercase tracking-wider",
              getRiskColor(riskLevel)
            )}>
              {riskLevel || "Low"}
            </div>
          </div>

          <div className="w-px h-6 bg-teams-divider/20" />

          <div className="flex flex-col">
            <span className="text-[8px] font-bold text-muted-foreground/30 uppercase tracking-[0.05em]">Open</span>
            <span className="text-[11px] font-medium text-white/70">{daysOpen || 0}d</span>
          </div>

          <div className="w-px h-6 bg-teams-divider/20" />

          <div className="flex flex-col">
            <span className="text-[8px] font-bold text-muted-foreground/30 uppercase tracking-[0.05em]">Activity</span>
            <span className="text-[11px] font-medium text-white/70">{formattedLastActivity || "—"}</span>
          </div>
        </div>

        {/* Right Side - Stage & Actions */}
        <div className="flex-1 flex justify-end items-center gap-3">
          {stage && (
            <div className="px-3 py-1 rounded-full bg-[#4C6EF5]/15 border border-[#4C6EF5]/20 text-[#4C6EF5] font-bold text-[10px] tracking-wide whitespace-nowrap">
              {formatStage(stage)}
            </div>
          )}

          <div className="flex items-center gap-1.5">
            {crmRedirectUrl && providerId && (
              <button
                onClick={() => window.open(crmRedirectUrl, "_blank", "noopener,noreferrer")}
                className="flex items-center justify-center h-7 w-7 rounded-md bg-white/5 hover:bg-white/10 border border-white/5 transition-all"
              >
                <img
                  src={`https://wcst01.blob.core.windows.net/provider/${providerId}.png`}
                  alt="CRM"
                  className="w-3.5 h-3.5 object-contain grayscale opacity-50 hover:opacity-100 transition-all"
                />
              </button>
            )}
            {onToggleDetails && (
              <button
                onClick={onToggleDetails}
                className="flex items-center justify-center h-7 w-7 rounded-md bg-white/5 hover:bg-white/10 border border-white/5 transition-all"
              >
                <Info className="w-3.5 h-3.5 text-muted-foreground/60" />
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
