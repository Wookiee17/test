import { BotMessageSquare, User, RefreshCw } from "lucide-react";

interface ContactHeaderProps {
  title: string;
  onToggleDetails?: () => void;
  onRefresh?: () => void;
}

// Utility function to convert text to title case
const toTitleCase = (text: string): string => {
  return text
    .split(' ')
    .map(word => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
    .join(' ');
};

export default function ContactHeader({
  title,
  onToggleDetails,
  onRefresh,
}: ContactHeaderProps) {
  return (
    <div className="h-14 border-b border-teams-divider px-4 flex items-center justify-between bg-teams">
      <div className="flex items-center gap-3">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 bg-teams-icon-hover flex items-center justify-center rounded-md">
            <User className="w-4 h-4 text-white" />
          </div>
          <div className="flex items-center gap-2">
            <h2 className="font-semibold">{toTitleCase(title)}</h2>
          </div>
        </div>
      </div>

      <div className="flex items-center gap-2">
        {onRefresh && (
          <button
            onClick={onRefresh}
            className="flex items-center justify-center h-8 w-8 rounded-md hover:bg-teams-hover teams-transition"
            title="Refresh contact data"
          >
            <RefreshCw className="w-4 h-4 text-teams-icon-hover" />
          </button>
        )}
        {/* {onToggleDetails && (
          <button
            onClick={onToggleDetails}
            className="flex items-center justify-center h-8 w-8 rounded-md hover:bg-teams-hover teams-transition"
          >
            <BotMessageSquare className="w-4 h-4 text-teams-icon-hover" />
          </button>
        )} */}
      </div>
    </div>
  );
}
