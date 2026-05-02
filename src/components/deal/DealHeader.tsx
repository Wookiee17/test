import { useState } from "react";
import { DollarSign, Info, Network, Globe } from "lucide-react";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";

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
}: DealHeaderProps) {
  const formatTitleCase = (text: string) => {
    if (!text) return "";
    return text
      .split(" ")
      .map((word) => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
      .join(" ");
  };

  // Parse DD/MM/YYYY H:MM:SS AM/PM (API format) or Unix timestamps or ISO strings
  const formatDate = (dateStr: string | null | undefined) => {
    if (!dateStr) return null;
    try {
      // Unix timestamp (seconds or ms)
      const num = Number(dateStr);
      if (!isNaN(num) && num > 0) {
        const d = num < 1e12 ? new Date(num * 1000) : new Date(num);
        if (!isNaN(d.getTime())) {
          const yr = d.getFullYear();
          if (yr >= 1990 && yr <= 2100) {
            return d.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
          }
        }
        return null;
      }

      // Normalize narrow no-break space (\u202F) to regular space
      const cleaned = dateStr.replace(/\u202F/g, " ");

      // DD/MM/YYYY format (API returns this)
      const ddmm = /^(\d{1,2})\/(\d{1,2})\/(\d{4})/.exec(cleaned);
      if (ddmm) {
        const d = new Date(Number(ddmm[3]), Number(ddmm[2]) - 1, Number(ddmm[1]));
        if (!isNaN(d.getTime())) {
          return d.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
        }
      }

      // ISO or other parseable formats
      const d = new Date(cleaned);
      if (!isNaN(d.getTime())) {
        const yr = d.getFullYear();
        if (yr >= 1990 && yr <= 2100) {
          return d.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
        }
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

  const metaItems = [
    formattedAmount    ? { label: "Deal Size",  value: formattedAmount }    : null,
    formattedCreateDate ? { label: "Created",    value: formattedCreateDate } : null,
    formattedCloseDate  ? { label: "Est. Close", value: formattedCloseDate }  : null,
  ].filter(Boolean) as { label: string; value: string }[];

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

  return (
    <div className="border-b border-teams-divider bg-teams">
      {/* Single header row — logo · title · company · dates · [actions] */}
      <div className="px-4 min-h-14 py-1.5 flex items-center gap-3">
        <div className="flex-1 min-w-0 flex items-center gap-3 overflow-x-auto" style={{ scrollbarWidth: "none", msOverflowStyle: "none" }}>
          {/* Logo */}
          <div className="w-8 h-8 bg-teams-icon-hover flex items-center justify-center rounded-md overflow-hidden flex-shrink-0">
            {logoSrc ? (
              <img
                src={logoSrc}
                alt={companyName || "Company"}
                className="w-6 h-6 object-contain"
                onError={handleLogoError}
              />
            ) : (
              <DollarSign className="w-4 h-4 text-white" />
            )}
          </div>

          {/* Deal title + company name + domain */}
          <div className="flex flex-col leading-tight flex-shrink-0">
            {formattedTitle.length > 40 ? (
              <TooltipProvider>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <h2 className="font-semibold whitespace-nowrap cursor-default text-sm">
                      {formattedTitle.slice(0, 40)}…
                    </h2>
                  </TooltipTrigger>
                  <TooltipContent>
                    <p>{formattedTitle}</p>
                  </TooltipContent>
                </Tooltip>
              </TooltipProvider>
            ) : (
              <h2 className="font-semibold whitespace-nowrap text-sm">{formattedTitle}</h2>
            )}
            {(companyName || companyDomain) && (
              <div className="flex items-center gap-2">
                {companyName && (
                  companyId && onCompanyClick ? (
                    <button
                      type="button"
                      onClick={() => onCompanyClick(companyId!, companyName!, companyDomain ?? undefined)}
                      className="text-[11px] text-muted-foreground hover:text-teams-accent hover:underline whitespace-nowrap text-left"
                    >
                      {companyName}
                    </button>
                  ) : (
                    <span className="text-[11px] text-muted-foreground whitespace-nowrap">{companyName}</span>
                  )
                )}
                {companyDomain && (
                  <button
                    onClick={() => { const url = companyDomain.startsWith('http') ? companyDomain : `https://${companyDomain}`; window.open(url, 'company_window', 'noopener,noreferrer,width=1024,height=768'); }}
                    className="flex items-center gap-1 text-[10px] text-muted-foreground hover:text-teams-accent transition-colors whitespace-nowrap"
                    title="Open company website"
                  >
                    <Globe className="w-3 h-3" />
                    {companyDomain}
                  </button>
                )}
              </div>
            )}
          </div>

          {/* Org Chart — in main row, same level as meta items */}
          {companyId && onOrgChartClick && (
            <div className="flex items-center gap-3 flex-shrink-0">
              <div className="w-px h-6 bg-teams-divider" />
              <TooltipProvider>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <button
                      type="button"
                      onClick={onOrgChartClick}
                      className="flex items-center justify-center h-7 w-7 rounded-md hover:bg-teams-hover teams-transition"
                    >
                      <Network className="w-4 h-4 text-teams-accent" />
                    </button>
                  </TooltipTrigger>
                  <TooltipContent>
                    <p>View Org Chart</p>
                  </TooltipContent>
                </Tooltip>
              </TooltipProvider>
            </div>
          )}

          {/* Deal Size · Created · Est. Close */}
          {metaItems.length > 0 && metaItems.map((item, i) => (
            <div key={item.label} className="flex items-center gap-3 flex-shrink-0">
              <div className="w-px h-6 bg-teams-divider" />
              <div className="flex flex-col leading-tight">
                <span className="text-[10px] text-muted-foreground/60 uppercase tracking-wide">{item.label}</span>
                <span className="text-xs text-muted-foreground whitespace-nowrap">{item.value}</span>
              </div>
            </div>
          ))}

          {/* Stage pill */}
          {stage && (
            <div className="flex items-center gap-3 flex-shrink-0">
              <div className="w-px h-6 bg-teams-divider" />
              <span className="text-[11px] px-2 py-0.5 rounded-full bg-teams-icon-hover text-teams-foreground font-medium whitespace-nowrap">
                {formatStage(stage)}
              </span>
            </div>
          )}
        </div>

        {/* Right-side actions */}
        <div className="flex items-center gap-2 flex-shrink-0">
          {crmRedirectUrl && providerId && (
            <button
              onClick={() => window.open(crmRedirectUrl, "_blank", "noopener,noreferrer,width=1200,height=800,left=100,top=100")}
              className="flex items-center justify-center h-7 w-7 rounded-md hover:bg-teams-hover teams-transition"
              title="View in CRM"
            >
              <img
                src={`https://wcst01.blob.core.windows.net/provider/${providerId}.png`}
                alt="CRM"
                className="w-4 h-4 object-contain"
              />
            </button>
          )}
          {onToggleDetails && (
            <button
              onClick={onToggleDetails}
              className="flex items-center justify-center h-7 w-7 rounded-md hover:bg-teams-hover teams-transition"
            >
              <Info className="w-4 h-4 text-muted-foreground" />
            </button>
          )}
        </div>

        {companyName && (
          <div className="flex items-center gap-2 min-w-0">
            <div className="w-px h-8 bg-teams-divider" />
            <div className="flex flex-col min-w-0">
              {companyId && onCompanyClick ? (
                <button
                  type="button"
                  onClick={() => onCompanyClick(companyId, companyName!, companyDomain ?? undefined)}
                  className="font-semibold text-sm truncate max-w-[140px] text-left hover:underline text-teams-link"
                >
                  {companyName}
                </button>
              ) : (
                <span className="font-semibold text-sm truncate max-w-[140px]">{companyName}</span>
              )}
              {companyDomain && (
                <a
                  href={`https://${companyDomain}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-xs text-teams-link hover:underline truncate max-w-[100px]"
                  onClick={(e) => e.stopPropagation()}
                >
                  {companyDomain}
                </a>
              )}
            </div>
            {companyId && onOrgChartClick && (
              <TooltipProvider>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <button
                      type="button"
                      onClick={onOrgChartClick}
                      className="flex items-center justify-center h-8 w-8 rounded-md hover:bg-teams-hover teams-transition flex-shrink-0"
                    >
                      <Network className="w-5 h-6 text-teams-accent" />
                    </button>
                  </TooltipTrigger>
                  <TooltipContent>
                    <p>View Org Chart</p>
                  </TooltipContent>
                </Tooltip>
              </TooltipProvider>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
