import { DollarSign, BarChart2, Info } from "lucide-react";
import { useState } from "react";
import { Badge } from "@/components/ui/badge";
import HubSpotIcon from "@/components/common/HubSpotIcon";
import CrmIframeModal from "@/components/common/CrmIframeModal";

interface DealHeaderProps {
  title: string;
  amount?: string | number;
  stage?: string;
  onToggleDetails?: () => void;
  crmRedirectUrl?: string;
}

export default function DealHeader({
  title,
  amount,
  stage,
  onToggleDetails,
  crmRedirectUrl,
}: DealHeaderProps) {
  const [showCrmModal, setShowCrmModal] = useState(false);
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
      </div>

      <div className="flex items-center gap-3">
        {amount !== undefined && (
          <div className="text-xs font-semibold">{formattedAmount}</div>
        )}
        {crmRedirectUrl && (
          <button
            onClick={() => setShowCrmModal(true)}
            className="flex items-center justify-center h-8 w-8 rounded-md hover:bg-teams-hover teams-transition"
            title="View in HubSpot"
          >
            <HubSpotIcon size={16} className="text-[#ff7a59]" />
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

      {crmRedirectUrl && (
        <CrmIframeModal
          open={showCrmModal}
          onOpenChange={setShowCrmModal}
          url={crmRedirectUrl}
          title="HubSpot - Deal"
        />
      )}
    </div>
  );
}

