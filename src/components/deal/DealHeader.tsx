import { DollarSign, Info, Globe, Network } from "lucide-react";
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

  // Get stage color
  const getStageColor = (stage: string | undefined) => {
    if (!stage) return "bg-gray-100 text-gray-800";

    const stageMap: Record<string, string> = {
      appointmentscheduled: "bg-blue-100 text-blue-800",
      qualifiedtobuy: "bg-indigo-100 text-indigo-800",
      presentationscheduled: "bg-purple-100 text-purple-800",
      decisionmakerboughtin: "bg-pink-100 text-pink-800",
      contractsent: "bg-yellow-100 text-yellow-800",
      closedwon: "bg-green-100 text-green-800",
      closedlost: "bg-red-100 text-red-800",
    };
    return stageMap[stage.toLowerCase()] || "bg-gray-100 text-gray-800";
  };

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
  const stageColor = getStageColor(stage);
  const formattedStage = formatStageName(stage);

  return (
    <div className="h-16 border-b border-teams-divider px-4 flex items-center justify-between bg-teams">
      <div className="flex items-center gap-3">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 bg-teams-icon-hover flex items-center justify-center rounded-md">
            <DollarSign className="w-4 h-4 text-white" />
          </div>
          <div className="flex flex-col">
            <div>
              <h2 className="font-semibold">{formattedTitle}</h2>
            </div>
            <div>
              {stage && (
                <Badge className={`${stageColor} text-xs mt-0.5`}>
                  {formattedStage}
                </Badge>
              )}
            </div>
          </div>
        </div>

        {companyName && (
          <div className="flex items-center gap-2 min-w-0">
            <div className="w-px h-5 bg-teams-divider" />
            <div className="w-6 h-6 rounded flex-shrink-0 overflow-hidden bg-white border border-teams-divider flex items-center justify-center">
              {companyDomain ? (
                <img
                  src={`https://logo.clearbit.com/${companyDomain}?size=80`}
                  alt={`${companyName} logo`}
                  className="w-full h-full object-cover"
                  onError={(e) => {
                    const t = e.currentTarget as HTMLImageElement;
                    t.style.display = "none";
                    const p = t.parentElement as HTMLElement;
                    p.innerHTML = `<span class='text-teams-accent text-xs font-semibold'>${companyName.charAt(0).toUpperCase()}</span>`;
                  }}
                />
              ) : (
                <span className="text-teams-accent text-xs font-semibold">
                  {companyName.charAt(0).toUpperCase()}
                </span>
              )}
            </div>
            <span className="font-semibold text-sm truncate max-w-[120px]">{companyName}</span>
          </div>
        )}
      </div>

      <div className="flex items-center gap-3">
        {companyDomain && (
          <a
            href={`https://${companyDomain}`}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-1 text-xs text-teams-link hover:underline"
            onClick={(e) => e.stopPropagation()}
          >
            <Globe className="w-3 h-3 text-muted-foreground flex-shrink-0" />
            <span className="truncate max-w-[100px]">{companyDomain}</span>
          </a>
        )}
        {companyId && companyDomain && onOrgChartClick && (
          <TooltipProvider>
            <Tooltip>
              <TooltipTrigger asChild>
                <button
                  type="button"
                  onClick={onOrgChartClick}
                  className="flex items-center justify-center h-8 w-8 rounded-md hover:bg-teams-hover teams-transition"
                >
                  <Network className="w-4 h-4 text-teams-accent" />
                </button>
              </TooltipTrigger>
              <TooltipContent>
                <p>View Org Chart</p>
              </TooltipContent>
            </Tooltip>
          </TooltipProvider>
        )}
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
