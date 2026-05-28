import { useState } from "react";
import { MoreHorizontal, Plus, Users } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import CardActions from "@/components/ui/CardActions";
import { AttendeeRow } from "@/components/meetings/cards/AttendeeRow";
import { SurfacedUnknownParticipantRow } from "@/components/meetings/cards/SurfacedUnknownParticipantRow";
import { AddOtherAttendeeDialog } from "@/components/meetings/cards/AddOtherAttendeeDialog";
import { EditAttendeeContactModal } from "@/components/meetings/cards/EditAttendeeContactModal";
import type { MeetingAttendeeModel, SurfacedUnknownParticipant } from "@/types";

export interface AttendeesCardMeeting {
  attendees: MeetingAttendeeModel[];
  surfacedUnknownParticipants?: SurfacedUnknownParticipant[];
  eventid?: string;
  id: string;
}

interface AttendeesCardProps {
  meeting: AttendeesCardMeeting;
  onAttendeeClick?: (attendee: MeetingAttendeeModel) => void;
  /** Account/Deal ID associated with the event. Used to scope the search default. */
  accountId?: string;
  /** Called after a successful Other-Attendee add. The parent re-fetches
   *  attendees, summary, and transcript so the new state propagates. */
  onAfterAdd?: () => void;
}

export function AttendeesCard({ meeting, onAttendeeClick, accountId, onAfterAdd }: AttendeesCardProps) {
  const [addDialogOpen, setAddDialogOpen] = useState(false);
  const [prefilledName, setPrefilledName] = useState<string | undefined>(undefined);
  const [editingAttendee, setEditingAttendee] = useState<MeetingAttendeeModel | null>(null);

  const currentUserEmail = localStorage.getItem("email") || "";

  const surfaced = (meeting.surfacedUnknownParticipants ?? []).filter(
    (p) => p.name && p.name.trim().length > 0
  );

  const openAddDialog = (name?: string) => {
    setPrefilledName(name);
    setAddDialogOpen(true);
  };

  // Use eventid if present (canonical event UUID for API calls); fall back to id.
  const eventId = meeting.eventid || meeting.id;

  return (
    <div className="mb-0 w-full min-w-0 bg-card rounded-lg p-4 border border-input hover:border-teams-icon-DEFAULT transition-colors">
      <div className="flex items-center gap-2 mb-3">
        <Users className="w-4 h-4 text-teams-icon-DEFAULT" />
        <h2 className="text-xs font-semibold">Attendees</h2>
        <span className="text-xs text-muted-foreground ml-auto">
          {meeting.attendees.length} {meeting.attendees.length === 1 ? "person" : "people"}
        </span>
        <Button
          variant="ghost"
          size="icon"
          className="h-6 w-6 -mr-1 text-[#444791] hover:text-[#444791] hover:bg-[#444791]/10"
          onClick={() => openAddDialog()}
          aria-label="Add Other Attendee"
          title="Add Other Attendee"
        >
          <Plus className="w-4 h-4" />
        </Button>
      </div>

      {meeting.attendees.length === 0 && surfaced.length === 0 ? (
        <div className="flex flex-col items-center py-4 gap-2 text-muted-foreground">
          <Users className="w-6 h-6 opacity-40" />
          <p className="text-xs italic">No attendees found</p>
        </div>
      ) : (
        <div className="flex flex-col gap-2">
          {meeting.attendees.slice(0, 2).map((attendee) => (
            <AttendeeRow
              key={`list-${attendee.attendeeId}`}
              attendee={attendee}
              onClick={onAttendeeClick}
              onEdit={setEditingAttendee}
              isCurrentUser={!!currentUserEmail && attendee.attendeeEmail === currentUserEmail}
              keyHint="list"
            />
          ))}
          {surfaced.map((p, i) => (
            <SurfacedUnknownParticipantRow
              key={`surfaced-${p.name}-${i}`}
              participant={p}
              onAdd={() => openAddDialog(p.name)}
            />
          ))}
        </div>
      )}

      <div className="mt-3 flex justify-between items-center">
        <CardActions cardName="Attendees" />
        {meeting.attendees.length > 2 && (
          <Dialog>
            <DialogTrigger asChild>
              <Button
                variant="ghost"
                size="sm"
                className="text-teams-icon-DEFAULT hover:text-teams-icon-hover h-7 text-xs"
              >
                <MoreHorizontal className="w-4 h-4 mr-1" />
                Show more ({meeting.attendees.length - 2})
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-md">
              <DialogHeader>
                <DialogTitle>Attendees</DialogTitle>
              </DialogHeader>
              <div className="max-h-[60vh] overflow-y-auto pr-2 scrollbar-thin scrollbar-thumb-teams-scrollbar scrollbar-track-transparent">
                <div className="flex flex-col gap-2">
                  {meeting.attendees.map((attendee) => (
                    <AttendeeRow
                      key={`dialog-${attendee.attendeeId}`}
                      attendee={attendee}
                      onClick={onAttendeeClick}
                      onEdit={setEditingAttendee}
                      isCurrentUser={!!currentUserEmail && attendee.attendeeEmail === currentUserEmail}
                      keyHint="dialog"
                    />
                  ))}
                </div>
              </div>
            </DialogContent>
          </Dialog>
        )}
      </div>

      <AddOtherAttendeeDialog
        open={addDialogOpen}
        onOpenChange={setAddDialogOpen}
        eventId={eventId}
        accountId={accountId}
        initialName={prefilledName}
        onAfterAdd={onAfterAdd}
      />

      {editingAttendee && (
        <EditAttendeeContactModal
          open={!!editingAttendee}
          onOpenChange={(open) => { if (!open) setEditingAttendee(null); }}
          attendee={editingAttendee}
          onSuccess={onAfterAdd}
        />
      )}
    </div>
  );
}
