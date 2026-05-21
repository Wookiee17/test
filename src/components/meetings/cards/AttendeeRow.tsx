import { Mail, Pencil } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { getInitials, getAvatarColor } from "@/components/deal/utils/contactCardUtils";
import type { MeetingAttendeeModel } from "@/types";

interface AttendeeRowProps {
  attendee: MeetingAttendeeModel;
  onClick?: (attendee: MeetingAttendeeModel) => void;
  onEdit?: (attendee: MeetingAttendeeModel) => void;
  isCurrentUser?: boolean;
  keyHint?: string;
}

export function AttendeeRow({ attendee, onClick, onEdit, isCurrentUser, keyHint }: AttendeeRowProps) {
  const initials = getInitials(attendee.attendeeName);
  const avatarColor = getAvatarColor(attendee.attendeeName);
  const isOrganizer = attendee.attendeeRole?.toLowerCase() === "organizer";
  // Pill is per-attendee-link (per event), driven by attendeeType on the
  // attendee row — never inferred from the contact record. See SAL-435 FR-023.
  const isOtherAttendee = attendee.attendeeType === "other" || attendee.otherAttendee === true;

  const displayName = attendee.attendeeName?.trim() ? attendee.attendeeName : "no name";

  const handleClick = () => onClick?.(attendee);
  const handleKey = (e: React.KeyboardEvent) => {
    if (e.key === "Enter") onClick?.(attendee);
  };

  const canEdit = !isCurrentUser && !!attendee.contactId && !!onEdit;

  return (
    <div
      key={keyHint ? `${keyHint}-${attendee.attendeeId}` : attendee.attendeeId}
      className={cn(
        "flex items-center gap-3 p-3 rounded-lg bg-muted border border-input hover:border-teams-icon-DEFAULT transition-colors group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
        onClick && "cursor-pointer"
      )}
      onClick={onClick ? handleClick : undefined}
      tabIndex={onClick ? 0 : -1}
      onKeyDown={onClick ? handleKey : undefined}
    >
      <div className={cn("w-10 h-10 rounded-full flex items-center justify-center text-white font-medium shadow-sm shrink-0", avatarColor)}>
        {initials}
      </div>
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-1 flex-wrap">
          <p className="text-xs font-medium leading-none group-hover:text-teams-icon-DEFAULT transition-colors truncate">
            {displayName}
          </p>
          {isOrganizer && (
            <span className="text-xs bg-teams-icon-DEFAULT/10 text-teams-icon-DEFAULT px-2 py-0.5 rounded-full">
              Organizer
            </span>
          )}
          {isOtherAttendee && (
            <Badge className="h-5 text-[10px] px-1.5 py-0 bg-blue-100 text-blue-700 border border-blue-200 font-normal pointer-events-none">
              Other
            </Badge>
          )}
        </div>
        {attendee.attendeeEmail && (
          <div className="flex items-center gap-1 text-xs text-muted-foreground mt-0.5">
            <Mail className="w-3 h-3" />
            <span className="truncate">{attendee.attendeeEmail}</span>
          </div>
        )}
      </div>
      {canEdit && (
        <button
          onClick={(e) => {
            e.stopPropagation();
            onEdit(attendee);
          }}
          className="opacity-0 group-hover:opacity-100 transition-opacity w-6 h-6 rounded-md flex items-center justify-center bg-teams-hover hover:bg-teams-icon-DEFAULT/10 shrink-0"
          title="Edit contact"
          aria-label="Edit contact"
        >
          <Pencil className="w-3.5 h-3.5 text-muted-foreground" />
        </button>
      )}
    </div>
  );
}
