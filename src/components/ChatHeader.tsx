import React from "react";
import { MoreHorizontal, Info, BotMessageSquare } from 'lucide-react';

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

interface ChatHeaderProps {
  chatName: string | null;
  participants?: string[];
  subtitle?: React.ReactNode;
  onToggleDetails?: () => void;
  onToggleMeetingList?: () => void;
  isMeetingListCollapsed?: boolean;
  rightContent?: React.ReactNode;
  icon?: React.ReactNode;
}

const getInitials = (name: string | null): string => {
  if (!name) return "";
  return name
    .split(" ")
    .map(word => word[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);
};

const ChatHeader = ({ chatName, participants, subtitle, onToggleDetails, onToggleMeetingList, isMeetingListCollapsed, rightContent, icon }: ChatHeaderProps) => {
  const initials = getInitials(chatName);

  return (
    <div className="h-14 border-b border-teams-divider px-4 flex items-center justify-between bg-teams">
      <div className="flex items-center gap-3">
        {/* Toggle button for meeting list */}
        {onToggleMeetingList && (
          <button
            onClick={onToggleMeetingList}
            className="flex items-center justify-center h-8 w-8 rounded-md hover:bg-teams-hover teams-transition"
            title={isMeetingListCollapsed ? "Expand meeting list" : "Collapse meeting list"}
          >
            <ToggleButton isCollapsed={isMeetingListCollapsed} />
          </button>
        )}
        {icon ? (
          <div className="w-8 h-8 flex items-center justify-center rounded-md overflow-hidden bg-white border border-teams-divider">
            {icon}
          </div>
        ) : (
          <div className="teams-avatar w-8 h-8 bg-primary/80 flex items-center justify-center rounded-md">
            <span className="text-xs font-medium text-white">{initials}</span>
          </div>
        )}
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <h2 className="font-semibold truncate">{chatName}</h2>
          </div>
          {subtitle && (
            <div className="mt-0.5">{subtitle}</div>
          )}
          {!subtitle && participants && (
            <div className="text-xs text-muted-foreground">
              {participants.join(', ')}
            </div>
          )}
        </div>
      </div>

      <div className="flex items-center gap-1">
        {rightContent ? (
          rightContent
        ) : onToggleDetails ? (
          <button
            onClick={onToggleDetails}
            className="flex items-center justify-center h-8 px-3 rounded-md hover:bg-teams-hover teams-transition"
          >
            {/* <Info className="w-5 h-5 text-muted-foreground" /> */}
          </button>
        ) : null}
      </div>
    </div>
  );
};

export default ChatHeader;

