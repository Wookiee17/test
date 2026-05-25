import { UserPlus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { getInitials, getAvatarColor } from "@/components/deal/utils/contactCardUtils";
import type { SurfacedUnknownParticipant } from "@/types";

interface SurfacedUnknownParticipantRowProps {
  participant: SurfacedUnknownParticipant;
  onAdd: (participant: SurfacedUnknownParticipant) => void;
}

export function SurfacedUnknownParticipantRow({
  participant,
  onAdd,
}: SurfacedUnknownParticipantRowProps) {
  const name = participant.name.trim();
  const initials = getInitials(name);
  const avatarColor = getAvatarColor(name);

  return (
    <div
      className={cn(
        "flex items-center gap-3 p-3 rounded-lg bg-muted/40 border border-dashed border-input hover:border-teams-icon-DEFAULT transition-colors"
      )}
    >
      <div className={cn("w-10 h-10 rounded-full flex items-center justify-center text-white font-medium shadow-sm opacity-70", avatarColor)}>
        {initials}
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-xs font-medium leading-none truncate">{name}</p>
        <p className="text-xs text-muted-foreground mt-0.5">
          Mentioned in the call — not on the invite
        </p>
      </div>
      <Button
        variant="outline"
        size="sm"
        className="h-7 text-xs flex-shrink-0"
        onClick={() => onAdd(participant)}
      >
        <UserPlus className="w-3 h-3 mr-1" />
        Add
      </Button>
    </div>
  );
}
