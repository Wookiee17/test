import React from "react";
import { Check, Filter, X } from "lucide-react";
import {
  Mail20Regular,
  Chat20Regular,
  CalendarLtr20Regular,
  Call20Regular,
  TaskListSquareLtr20Regular,
  Note20Regular,
} from "@fluentui/react-icons";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { ActivityType, PastActivitiesContact, PastActivitiesFilter } from "@/types";
import { cn } from "@/lib/utils";

const ACTIVITY_TYPES: { type: ActivityType; label: string; icon: React.ReactNode }[] = [
  { type: "email-sent", label: "Emails Sent", icon: <Mail20Regular style={{ fontSize: 14, color: "#EF4444" }} /> },
  { type: "email-received", label: "Emails Received", icon: <Mail20Regular style={{ fontSize: 14, color: "#10B981" }} /> },
  { type: "dm", label: "Direct Messages", icon: <Chat20Regular style={{ fontSize: 14, color: "#444791" }} /> },
  { type: "calls", label: "Calls", icon: <Call20Regular style={{ fontSize: 14, color: "#EC4899" }} /> },
  { type: "meetings", label: "Meetings", icon: <CalendarLtr20Regular style={{ fontSize: 14, color: "#8B5CF6" }} /> },
  { type: "tasks", label: "Tasks", icon: <TaskListSquareLtr20Regular style={{ fontSize: 14, color: "#22C55E" }} /> },
  { type: "notes", label: "Notes", icon: <Note20Regular style={{ fontSize: 14, color: "#0EA5E9" }} /> },
];

interface ActivityFilterDropdownProps {
  contacts: PastActivitiesContact[];
  filter: PastActivitiesFilter;
  onChange: (filter: PastActivitiesFilter) => void;
}

function getInitials(name: string): string {
  if (!name) return "?";
  const parts = name.trim().split(/\s+/);
  if (parts.length === 1) return parts[0].charAt(0).toUpperCase();
  return (parts[0].charAt(0) + parts[parts.length - 1].charAt(0)).toUpperCase();
}

function getAvatarColor(name: string): string {
  const colors = ["bg-blue-500","bg-green-500","bg-yellow-500","bg-red-500","bg-purple-500","bg-pink-500","bg-indigo-500","bg-teal-500"];
  let hash = 0;
  for (let i = 0; i < name.length; i++) {
    hash = name.charCodeAt(i) + ((hash << 5) - hash);
  }
  return colors[Math.abs(hash) % colors.length];
}

export function ActivityFilterDropdown({ contacts, filter, onChange }: ActivityFilterDropdownProps) {
  const isActive = filter.contactIds.length > 0 || filter.activityTypes.length > 0;

  function toggleContact(id: string) {
    const next = filter.contactIds.includes(id)
      ? filter.contactIds.filter((c) => c !== id)
      : [...filter.contactIds, id];
    onChange({ ...filter, contactIds: next });
  }

  function toggleType(type: ActivityType) {
    const next = filter.activityTypes.includes(type)
      ? filter.activityTypes.filter((t) => t !== type)
      : [...filter.activityTypes, type];
    onChange({ ...filter, activityTypes: next });
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          variant="ghost"
          size="sm"
          className={cn(
            "relative h-7 px-2 gap-1 text-xs",
            isActive && "bg-teams-accent/10 text-teams-accent border border-teams-accent/30"
          )}
        >
          <Filter className="w-3 h-3" />
          {isActive && (
            <span className="absolute -top-1 -left-1 w-3.5 h-3.5 bg-green-500 rounded-full flex items-center justify-center overflow-hidden">
              <Check className="w-2 h-2 text-white" strokeWidth={3} />
            </span>
          )}
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-52">
        {/* By Contact */}
        {contacts.length > 0 && (
          <>
            <DropdownMenuLabel className="text-[10px] text-muted-foreground uppercase tracking-wide py-1">
              By Contact
            </DropdownMenuLabel>
            <div className="max-h-64 overflow-y-auto">
              {contacts.map((contact) => {
                const selected = filter.contactIds.includes(contact.id);
                return (
                  <button
                    key={contact.id}
                    className={cn(
                      "w-full flex items-center gap-2 px-2 py-1.5 text-xs rounded-sm hover:bg-muted/50 transition-colors text-left",
                      selected && "bg-teams-accent/10 text-teams-accent"
                    )}
                    onClick={() => toggleContact(contact.id)}
                  >
                    {contact.profile_pic ? (
                      <img
                        src={contact.profile_pic}
                        alt={contact.name}
                        className="w-5 h-5 rounded-full object-cover flex-shrink-0"
                        onError={(e) => {
                          (e.target as HTMLImageElement).style.display = "none";
                        }}
                      />
                    ) : (
                      <div className={`w-5 h-5 rounded-full flex items-center justify-center flex-shrink-0 text-[9px] font-medium text-white ${getAvatarColor(contact.name)}`}>
                        {getInitials(contact.name)}
                      </div>
                    )}
                    <span className="truncate flex-1">{contact.name}</span>
                    {selected && <Check className="w-3 h-3 text-green-500 flex-shrink-0" />}
                  </button>
                );
              })}
            </div>
            <DropdownMenuSeparator />
          </>
        )}

        {/* By Type */}
        <DropdownMenuLabel className="text-[10px] text-muted-foreground uppercase tracking-wide py-1">
          By Type
        </DropdownMenuLabel>
        <div className="flex gap-1 px-2 py-1.5">
          {ACTIVITY_TYPES.map(({ type, label, icon }) => {
            const selected = filter.activityTypes.includes(type);
            return (
              <button
                key={type}
                title={label}
                className={cn(
                  "relative w-8 h-8 rounded-md flex items-center justify-center hover:bg-muted/50 transition-colors",
                  selected && "bg-teams-accent/10 ring-1 ring-teams-accent/40"
                )}
                onClick={() => toggleType(type)}
              >
                {icon}
                {selected && (
                  <span className="absolute -top-1 -right-1 w-3 h-3 bg-green-500 rounded-full flex items-center justify-center">
                    <Check className="w-2 h-2 text-white" />
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {/* Clear filters */}
        {isActive && (
          <>
            <DropdownMenuSeparator />
            <button
              className="w-full flex items-center gap-1.5 px-2 py-1.5 text-xs text-muted-foreground hover:text-foreground hover:bg-muted/50 transition-colors rounded-sm"
              onClick={() => onChange({ contactIds: [], activityTypes: [] })}
            >
              <X className="w-3 h-3" />
              Clear filters
            </button>
          </>
        )}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
