import { BotMessageSquare, Building } from "lucide-react";

interface CompanyHeaderProps {
  title: string;
  onToggleDetails?: () => void;
  crmRedirectUrl?: string;
  providerId?: string;
}

export default function CompanyHeader({
  title,
  onToggleDetails,
  crmRedirectUrl,
  providerId,
}: CompanyHeaderProps) {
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

      {crmRedirectUrl && providerId && (
        <div className="flex items-center gap-1">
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
        </div>
      )}

    </div>
  );
}
