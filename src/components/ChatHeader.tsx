import React from "react";
import { MoreHorizontal, Phone, Video, Users, Pencil, Info } from 'lucide-react';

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
    <div className="h-14 border-b border-teams-divider px-4 flex items-center justify-between">
      <div className="flex items-center gap-3">
        <div className="teams-avatar w-8 h-8 bg-purple-600">
          <span>{initials}</span>
        </div>
        <div>
          <div className="flex items-center gap-2">
            <h2 className="font-semibold">{chatName}</h2>
            <Pencil className="w-4 h-4 text-muted-foreground cursor-pointer hover:text-foreground teams-transition" />
          </div>
          {participants && (
            <div className="text-xs text-muted-foreground">
              {participants.join(', ')}
            </div>
          )}
        </div>
      </div>
      
      <div className="flex items-center gap-1">
        <button className="flex items-center justify-center h-8 px-3 rounded-md hover:bg-teams-hover teams-transition">
          <Phone className="w-5 h-5 text-muted-foreground" />
        </button>
        <button className="flex items-center justify-center h-8 px-3 rounded-md hover:bg-teams-hover teams-transition">
          <Video className="w-5 h-5 text-muted-foreground" />
        </button>
        <div className="flex items-center h-8 px-1 rounded-md hover:bg-teams-hover cursor-pointer teams-transition">
          <span className="text-sm font-medium text-muted-foreground">4</span>
          <Users className="w-5 h-5 text-muted-foreground ml-1" />
        </div>
        <button 
          onClick={onToggleDetails} 
          className="flex items-center justify-center h-8 px-3 rounded-md hover:bg-teams-hover teams-transition"
        >
          <Info className="w-5 h-5 text-muted-foreground" />
        </button>
        <button className="flex items-center justify-center h-8 px-3 rounded-md hover:bg-teams-hover teams-transition">
          <MoreHorizontal className="w-5 h-5 text-muted-foreground" />
        </button>
      </div>
    </div>
  );
};

export default ChatHeader;
