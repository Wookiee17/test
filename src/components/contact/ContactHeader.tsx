import { User, RefreshCw, Headset, Users, Loader2 } from "lucide-react";
import { useEffect } from "react";

// Custom SVG component for the toggle button
const ToggleButton = ({ isCollapsed }: { isCollapsed?: boolean }) => {
  return (
    <svg
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className="text-teams-icon-hover" // Using theme color
    >
      <rect
        x="4"
        y="4"
        width="16"
        height="16"
        rx="4"
        stroke="currentColor"
        strokeWidth="2"
        fill="transparent"
      />
      {isCollapsed ? (
        // Expanded state - shows one vertical line
        <line
          x1="12"
          y1="7"
          x2="12"
          y2="17"
          stroke="currentColor"
          strokeWidth="2"
        />
      ) : (
        // Collapsed state - shows two vertical lines
        <>
          <line
            x1="8"
            y1="7"
            x2="8"
            y2="17"
            stroke="currentColor"
            strokeWidth="2"
          />
          <line
            x1="16"
            y1="7"
            x2="16"
            y2="17"
            stroke="currentColor"
            strokeWidth="2"
          />
        </>
      )}
    </svg>
  );
};

interface ContactHeaderProps {
  title: string | null;
  onToggleDetails?: () => void;
  onRefresh?: () => void;
  isContactListCollapsed?: boolean;
  onToggleContactList?: () => void;
  showRolePlayIcon?: boolean;
  onAddToOrgChart?: () => void;
  isAddToOrgChartDisabled?: boolean;
  onAddToOrgChartDisabledClick?: () => void;
  isAddingToOrg?: boolean;
  isCheckingOrgChart?: boolean;
  isInMyOrgChart?: boolean;
  crmRedirectUrl?: string;
  providerId?: string;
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
  isContactListCollapsed,
  onToggleContactList,
  showRolePlayIcon = false,
  onAddToOrgChart,
  isAddToOrgChartDisabled = false,
  onAddToOrgChartDisabledClick,
  isAddingToOrg = false,
  isCheckingOrgChart = false,
  isInMyOrgChart = false,
  crmRedirectUrl,
  providerId,
}: ContactHeaderProps) {
  // Log the values using useEffect to avoid rendering issues
  useEffect(() => {
    console.log('ContactHeader - showRolePlayIcon:', showRolePlayIcon);
    console.log('ContactHeader - onToggleDetails exists:', !!onToggleDetails);
  }, [showRolePlayIcon, onToggleDetails]);
  return (
    <div className="h-14 border-b border-teams-divider px-4 flex items-center justify-between bg-teams">
      <div className="flex items-center gap-3">
        {/* Toggle button on the left side */}
        {onToggleContactList && (
          <button
            onClick={onToggleContactList}
            className="flex items-center justify-center h-8 w-8 rounded-md hover:bg-teams-hover teams-transition"
            title={isContactListCollapsed ? "Expand contact list" : "Collapse contact list"}
          >
            <ToggleButton isCollapsed={isContactListCollapsed} />
          </button>
        )}
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 bg-teams-icon-hover flex items-center justify-center rounded-md">
            <User className="w-4 h-4 text-white" />
          </div>
          <div className="flex items-center gap-2">
            <h2 className="font-semibold">{(title || "").trim() ? toTitleCase((title || "").trim()) : "no name"}</h2>
          </div>
        </div>
      </div>

      <div className="flex items-center gap-2">
        {/* Add to My Org Chart button/badge */}
        {onAddToOrgChart && (
          isInMyOrgChart ? (
            <span
              className="flex items-center gap-1 h-8 px-2 rounded-md text-xs font-medium"
              style={{ backgroundColor: 'rgba(85, 88, 182, 0.15)', color: '#5558b6' }}
              title="Already in My Org Chart"
            >
              <Users className="w-3 h-3" />
              <span className="hidden sm:inline">Added to My Org Chart</span>
            </span>
          ) : (
            <span
              onClick={() => {
                if (isAddingToOrg || isAddToOrgChartDisabled) {
                  onAddToOrgChartDisabledClick?.();
                }
              }}
              className="inline-flex"
              title={isAddToOrgChartDisabled ? "Add email to fetch company" : "Add to My Org Chart"}
            >
              <button
                onClick={(e) => {
                  if (isAddingToOrg || isCheckingOrgChart || isAddToOrgChartDisabled) {
                    e.preventDefault();
                    e.stopPropagation();
                    return;
                  }
                  onAddToOrgChart();
                }}
                disabled={isAddingToOrg || isCheckingOrgChart || isAddToOrgChartDisabled}
                className="flex items-center gap-1 h-8 px-2 rounded-md hover:bg-teams-hover teams-transition text-xs text-teams-icon-hover disabled:opacity-50"
              >
                {(isAddingToOrg || isCheckingOrgChart) ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <Users className="w-4 h-4" />
                )}
                <span className="hidden sm:inline">{isAddingToOrg ? 'Adding...' : 'Add to My Org Chart'}</span>
              </button>
            </span>
          )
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
        {onRefresh && (
          <button
            onClick={onRefresh}
            className="flex items-center justify-center h-8 w-8 rounded-md hover:bg-teams-hover teams-transition"
            title="Refresh contact data"
          >
            <RefreshCw className="w-4 h-4 text-teams-icon-hover" />
          </button>
        )}
        {onToggleDetails && showRolePlayIcon && (
          <button
            onClick={(e) => {
              e.preventDefault();
              onToggleDetails();
              console.log('Headset button clicked, toggling details panel');
            }}
            className="flex items-center justify-center h-8 w-8 rounded-md hover:bg-teams-hover teams-transition"
            title="Open coach panel"
          >
            <Headset className="w-4 h-4 text-teams-icon-hover" />
          </button>
        )}
      </div>

    </div>
  );
}
