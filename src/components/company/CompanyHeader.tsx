import { BotMessageSquare, Building } from "lucide-react";

interface CompanyHeaderProps {
  title: string;
  onToggleDetails?: () => void;
}

export default function CompanyHeader({
  title,
  onToggleDetails,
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
            <h2 className="font-semibold">{formattedTitle}</h2>
          </div>
        </div>
      </div>

      {/* <div className="flex items-center gap-1">
        <button
          onClick={onToggleDetails}
          className="flex items-center justify-center h-8 px-3 rounded-md hover:bg-teams-hover teams-transition"
        >
          <BotMessageSquare className="w-5 h-5 text-muted-foreground" />
        </button>
      </div> */}
    </div>
  );
}
