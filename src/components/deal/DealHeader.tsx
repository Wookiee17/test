import { useState } from "react";
import { DollarSign, Info, Network } from "lucide-react";
import { Badge } from "@/components/ui/badge";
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
}: DealHeaderProps) {
  // Convert title to title case
  const formatTitleCase = (text: string) => {
    if (!text) return "";
    return text
      .split(" ")
      .map((word) => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
      .join(" ");
  };

  // Format currency
  const formatCurrency = (amount: string | number | undefined) => {
    if (amount === undefined) return "";
    const numericAmount = typeof amount === "string" ? parseFloat(amount) : amount;
    if (isNaN(numericAmount)) return "";
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(numericAmount);
  };

  // All stages use the same brand color
  const getStageColor = () => "bg-[#444791] text-white";

  // Format stage name
  const formatStageName = (stage: string | undefined) => {
    if (!stage) return "";
    return stage
      .replace(/([A-Z])/g, " $1")
      .split(/(?=[A-Z])/)
      .join(" ")
      .split(/\s+/)
      .map((word) => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
      .join(" ");
  };

  const formattedTitle = formatTitleCase(title);
  const formattedAmount = formatCurrency(amount);
  const stageColor = getStageColor();
  const formattedStage = formatStageName(stage);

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
    <div className="h-16 border-b border-teams-divider px-4 flex items-center justify-between bg-teams">
      <div className="flex items-center gap-3">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-teams-icon-hover flex items-center justify-center rounded-md overflow-hidden flex-shrink-0">
            {logoSrc ? (
              <img
                src={logoSrc}
                alt={companyName || "Company"}
                className="w-8 h-8 object-contain"
                onError={handleLogoError}
              />
            ) : (
              <DollarSign className="w-4 h-4 text-white" />
            )}
          </div>
          <div className="flex flex-col">
            <div>
              <h2 className="font-semibold">{formattedTitle}</h2>
            </div>
            <div>
              {stage && (
                <Badge className={`${stageColor} hover:bg-[#444791] text-xs mt-0.5 cursor-default`}>
                  {formattedStage}
                </Badge>
              )}
            </div>
          </div>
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

      <div className="flex items-center gap-3">
        {amount !== undefined && (
          <div className="text-xs font-semibold">{formattedAmount}</div>
        )}
        {crmRedirectUrl && providerId && (
          <button
            onClick={() => window.open(crmRedirectUrl, "_blank", "noopener,noreferrer,width=1200,height=800,left=100,top=100")}
            className="flex items-center justify-center h-8 w-8 rounded-md hover:bg-teams-hover teams-transition"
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
            className="flex items-center justify-center h-8 px-3 rounded-md hover:bg-teams-hover teams-transition"
          >
            <Info className="w-5 h-5 text-muted-foreground" />
          </button>
        )}
      </div>
    </div>
  );
}
