import { BotMessageSquare, Building } from "lucide-react";
import { useState } from "react";
import HubSpotIcon from "@/components/common/HubSpotIcon";
import CrmIframeModal from "@/components/common/CrmIframeModal";

interface CompanyHeaderProps {
  title: string;
  onToggleDetails?: () => void;
  crmRedirectUrl?: string;
}

export default function CompanyHeader({
  title,
  onToggleDetails,
  crmRedirectUrl,
}: CompanyHeaderProps) {
  const [showCrmModal, setShowCrmModal] = useState(false);
  // Convert title to title case
  const formatTitleCase = (text: string) => {
    if (!text) return '';
    return text
      .split(' ')
      .map(word => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
      .join(' ');
  };

  const formattedTitle = formatTitleCase(title);

  return (
    <div className="h-14 border-b border-teams-divider px-4 flex items-center justify-between bg-teams">
      <div className="flex items-center gap-3">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 bg-teams-icon-hover flex items-center justify-center rounded-md">
            <Building className="w-4 h-4 text-white" />
          </div>
          <div className="flex items-center gap-2">
            <h2 className="font-semibold">{title}</h2>
          </div>
        </div>
      </div>

      {crmRedirectUrl && (
        <div className="flex items-center gap-1">
          <button
            onClick={() => setShowCrmModal(true)}
            className="flex items-center justify-center h-8 w-8 rounded-md hover:bg-teams-hover teams-transition"
            title="View in HubSpot"
          >
            <HubSpotIcon size={16} className="text-[#ff7a59]" />
          </button>
        </div>
      )}

      {crmRedirectUrl && (
        <CrmIframeModal
          open={showCrmModal}
          onOpenChange={setShowCrmModal}
          url={crmRedirectUrl}
          title="HubSpot - Company"
        />
      )}
    </div>
  );
}
