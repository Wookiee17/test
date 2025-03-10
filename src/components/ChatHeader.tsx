import React from "react";
import { MoreHorizontal, Info, BotMessageSquare } from 'lucide-react';

interface ChatHeaderProps {
  chatName: string | null;
  participants?: string[];
  onToggleDetails?: () => void;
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

const ChatHeader = ({ chatName, participants, onToggleDetails }: ChatHeaderProps) => {
  const initials = getInitials(chatName);

  return (
    <div className="h-14 border-b border-teams-divider px-4 flex items-center justify-between bg-teams">
      <div className="flex items-center gap-3">
        <div className="teams-avatar w-8 h-8 bg-primary/80 flex items-center justify-center rounded-md">
          <span className="text-sm font-medium text-white">{initials}</span>
        </div>
        <div>
          <div className="flex items-center gap-2">
            <h2 className="font-semibold">{chatName}</h2>
          </div>
          {participants && (
            <div className="text-xs text-muted-foreground">
              {participants.join(', ')}
            </div>
          )}
        </div>
      </div>
      
      <div className="flex items-center gap-1">
        <button 
          onClick={onToggleDetails} 
          className="flex items-center justify-center h-8 px-3 rounded-md hover:bg-teams-hover teams-transition"
        >
          <BotMessageSquare className="w-5 h-5 text-muted-foreground" />
        </button>
        {/* <button className="flex items-center justify-center h-8 px-3 rounded-md hover:bg-teams-hover teams-transition">
          <MoreHorizontal className="w-5 h-5 text-muted-foreground" />
        </button> */}
      </div>
    </div>
  );
};

export default ChatHeader;
