import { useState } from "react";
import { Loader2 } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { toast } from "@/hooks/use-toast";
import type { ContactStage } from "@/types";
import {
  activityApi,
  CREATE_ACTIVITY_TABS,
  CALL_OUTCOMES,
  CALL_DIRECTIONS,
  EMAIL_DIRECTIONS,
  MEETING_OUTCOMES,
  type CreateActivityTab,
  type CallOutcome,
  type CallDirection,
  type EmailDirection,
  type MeetingOutcome,
} from "@/api/activityApi";

interface LogInteractionDialogProps {
  contactId: string;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSuccess?: () => void;
  selectedStage?: ContactStage | null;
}

const STAGE_COLORS: Record<string, string> = {
  green: '#10B981',
  yellow: '#F59E0B',
  red: '#EF4444',
};

function toDateTimeLocal(d: Date): string {
  // Format: "YYYY-MM-DDTHH:mm" required by datetime-local input
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

function toDateLocal(d: Date): string {
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

function getStageDateBounds(stage: ContactStage | null | undefined): { min?: string; max?: string; color?: string } {
  if (!stage || stage === 'grey') return {};
  const now = new Date();
  const daysAgo = (n: number) => new Date(now.getTime() - n * 86400000);
  const color = STAGE_COLORS[stage];
  if (stage === 'green')  return { min: toDateTimeLocal(daysAgo(3)), max: toDateTimeLocal(now), color };
  if (stage === 'yellow') return { min: toDateTimeLocal(daysAgo(7)), max: toDateTimeLocal(daysAgo(3)), color };
  if (stage === 'red')    return { max: toDateTimeLocal(daysAgo(7)), color };
  return {};
}

const TYPE_LABELS: Record<CreateActivityTab, string> = {
  EMAIL: "Email",
  CALL: "Call",
  DM: "DM",
  MEETING: "Meeting",
  NOTE: "Note",
  TASK: "Task",
};

export default function LogInteractionDialog({
  contactId,
  open,
  onOpenChange,
  onSuccess,
  selectedStage,
}: LogInteractionDialogProps) {
  const dateBounds = getStageDateBounds(selectedStage);
  const [activityType, setActivityType] = useState<CreateActivityTab | "">("");
  const [isSaving, setIsSaving] = useState(false);

  // Call fields
  const [callNotes, setCallNotes] = useState("");
  const [callOutcome, setCallOutcome] = useState<CallOutcome | "">("");
  const [callDirection, setCallDirection] = useState<CallDirection | "">("");
  const [callDuration, setCallDuration] = useState("");
  const [occurredAt, setOccurredAt] = useState("");

  // Email fields
  const [subject, setSubject] = useState("");
  const [emailBody, setEmailBody] = useState("");
  const [emailDirection, setEmailDirection] = useState<EmailDirection | "">("");

  // Meeting fields
  const [meetingNotes, setMeetingNotes] = useState("");
  const [meetingOutcome, setMeetingOutcome] = useState<MeetingOutcome | "">("");
  const [meetingStartTime, setMeetingStartTime] = useState("");
  const [meetingDuration, setMeetingDuration] = useState("");

  // DM fields
  const [dmSubject, setDmSubject] = useState("");
  const [dmBody, setDmBody] = useState("");

  // Note / Task body
  const [body, setBody] = useState("");
  const [dueDate, setDueDate] = useState("");

  const reset = () => {
    setActivityType("");
    setCallNotes(""); setCallOutcome(""); setCallDirection(""); setCallDuration(""); setOccurredAt("");
    setSubject(""); setEmailBody(""); setEmailDirection("");
    setMeetingNotes(""); setMeetingOutcome(""); setMeetingStartTime(""); setMeetingDuration("");
    setDmSubject(""); setDmBody("");
    setBody(""); setDueDate("");
  };

  const handleLog = async () => {
    if (!activityType) return;
    setIsSaving(true);
    try {
      const base = { contactId, activityType };
      let payload: Record<string, unknown> = base;

      if (activityType === "CALL") {
        payload = {
          ...base,
          ...(callNotes && { callNotes }),
          ...(callOutcome && { callOutcome }),
          ...(callDirection && { callDirection }),
          ...(callDuration && { callDurationSeconds: Number(callDuration) }),
          ...(occurredAt && { occurredAt: new Date(occurredAt).toISOString() }),
        };
      } else if (activityType === "EMAIL") {
        payload = {
          ...base,
          ...(subject && { subject }),
          ...(emailBody && { emailBody }),
          ...(emailDirection && { emailDirection }),
        };
      } else if (activityType === "MEETING") {
        payload = {
          ...base,
          ...(meetingNotes && { meetingNotes }),
          ...(meetingOutcome && { meetingOutcome }),
          ...(meetingStartTime && { meetingStartTime: new Date(meetingStartTime).toISOString() }),
          ...(meetingDuration && { meetingDurationSeconds: Number(meetingDuration) }),
        };
      } else if (activityType === "DM") {
        payload = {
          ...base,
          ...(dmSubject && { subject: dmSubject }),
          ...(dmBody && { body: dmBody }),
        };
      } else if (activityType === "NOTE") {
        payload = { ...base, ...(body && { body }) };
      } else if (activityType === "TASK") {
        payload = {
          ...base,
          ...(body && { body }),
          ...(dueDate && { dueDate: new Date(dueDate).toISOString() }),
          isCompleted: false,
        };
      }

      await activityApi.logActivity(payload as Parameters<typeof activityApi.logActivity>[0]);
      toast({ title: "Interaction logged", description: TYPE_LABELS[activityType] });
      window.dispatchEvent(new CustomEvent("contact-activity-logged", { detail: { contactId } }));
      reset();
      onOpenChange(false);
      onSuccess?.();
    } catch {
      toast({ title: "Failed to log interaction", description: "Please try again.", variant: "destructive" });
    } finally {
      setIsSaving(false);
    }
  };

  const fieldClass = "flex flex-col gap-1";
  const labelClass = "text-xs text-muted-foreground";

  return (
    <Dialog open={open} onOpenChange={(o) => { if (!isSaving) { if (!o) reset(); onOpenChange(o); } }}>
      <DialogContent className="max-w-md" onClick={(e) => e.stopPropagation()}>
        <DialogHeader>
          <DialogTitle>Log Interaction</DialogTitle>
          <DialogDescription>Choose the type of interaction to log for this contact.</DialogDescription>
        </DialogHeader>

        <div className="flex flex-col gap-3">
          {/* Type selector */}
          <div className={fieldClass}>
            <Label className={labelClass}>Type</Label>
            <Select value={activityType} onValueChange={(v) => setActivityType(v as CreateActivityTab)}>
              <SelectTrigger aria-label="Interaction type">
                <SelectValue placeholder="Select type…" />
              </SelectTrigger>
              <SelectContent>
                {CREATE_ACTIVITY_TABS.map((t) => (
                  <SelectItem key={t} value={t}>{TYPE_LABELS[t]}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* CALL */}
          {activityType === "CALL" && (
            <>
              <div className="grid grid-cols-2 gap-2">
                <div className={fieldClass}>
                  <Label className={labelClass}>Direction</Label>
                  <Select value={callDirection} onValueChange={(v) => setCallDirection(v as CallDirection)}>
                    <SelectTrigger><SelectValue placeholder="Direction" /></SelectTrigger>
                    <SelectContent>
                      {CALL_DIRECTIONS.map((d) => <SelectItem key={d.value} value={d.value}>{d.label}</SelectItem>)}
                    </SelectContent>
                  </Select>
                </div>
                <div className={fieldClass}>
                  <Label className={labelClass}>Outcome</Label>
                  <Select value={callOutcome} onValueChange={(v) => setCallOutcome(v as CallOutcome)}>
                    <SelectTrigger><SelectValue placeholder="Outcome" /></SelectTrigger>
                    <SelectContent>
                      {CALL_OUTCOMES.map((o) => <SelectItem key={o.value} value={o.value}>{o.label}</SelectItem>)}
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div className={fieldClass}>
                  <Label className={labelClass}>Duration (sec)</Label>
                  <Input type="number" min={0} placeholder="e.g. 300" value={callDuration} onChange={(e) => setCallDuration(e.target.value)} />
                </div>
                <div className={fieldClass}>
                  <Label className={labelClass}>Occurred at</Label>
                  <Input
                    type="datetime-local"
                    value={occurredAt}
                    onChange={(e) => setOccurredAt(e.target.value)}
                    min={dateBounds.min}
                    max={dateBounds.max}
                    style={dateBounds.color ? {
                      borderColor: dateBounds.color,
                      backgroundColor: `${dateBounds.color}18`,
                      boxShadow: `0 0 0 1px ${dateBounds.color}40`,
                    } : undefined}
                  />
                </div>
              </div>
              <div className={fieldClass}>
                <Label className={labelClass}>Notes</Label>
                <Textarea placeholder="Call notes…" value={callNotes} onChange={(e) => setCallNotes(e.target.value)} rows={3} />
              </div>
            </>
          )}

          {/* EMAIL */}
          {activityType === "EMAIL" && (
            <>
              <div className="grid grid-cols-2 gap-2">
                <div className={fieldClass}>
                  <Label className={labelClass}>Subject</Label>
                  <Input placeholder="Subject" value={subject} onChange={(e) => setSubject(e.target.value)} />
                </div>
                <div className={fieldClass}>
                  <Label className={labelClass}>Direction</Label>
                  <Select value={emailDirection} onValueChange={(v) => setEmailDirection(v as EmailDirection)}>
                    <SelectTrigger><SelectValue placeholder="Direction" /></SelectTrigger>
                    <SelectContent>
                      {EMAIL_DIRECTIONS.map((d) => <SelectItem key={d.value} value={d.value}>{d.label}</SelectItem>)}
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <div className={fieldClass}>
                <Label className={labelClass}>Body</Label>
                <Textarea placeholder="Email content…" value={emailBody} onChange={(e) => setEmailBody(e.target.value)} rows={3} />
              </div>
            </>
          )}

          {/* MEETING */}
          {activityType === "MEETING" && (
            <>
              <div className="grid grid-cols-2 gap-2">
                <div className={fieldClass}>
                  <Label className={labelClass}>Start time</Label>
                  <Input
                    type="datetime-local"
                    value={meetingStartTime}
                    onChange={(e) => setMeetingStartTime(e.target.value)}
                    min={dateBounds.min}
                    max={dateBounds.max}
                    style={dateBounds.color ? {
                      borderColor: dateBounds.color,
                      backgroundColor: `${dateBounds.color}18`,
                      boxShadow: `0 0 0 1px ${dateBounds.color}40`,
                    } : undefined}
                  />
                </div>
                <div className={fieldClass}>
                  <Label className={labelClass}>Outcome</Label>
                  <Select value={meetingOutcome} onValueChange={(v) => setMeetingOutcome(v as MeetingOutcome)}>
                    <SelectTrigger><SelectValue placeholder="Outcome" /></SelectTrigger>
                    <SelectContent>
                      {MEETING_OUTCOMES.map((o) => <SelectItem key={o.value} value={o.value}>{o.label}</SelectItem>)}
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <div className={fieldClass}>
                <Label className={labelClass}>Duration (sec)</Label>
                <Input type="number" min={0} placeholder="e.g. 1800" value={meetingDuration} onChange={(e) => setMeetingDuration(e.target.value)} />
              </div>
              <div className={fieldClass}>
                <Label className={labelClass}>Notes</Label>
                <Textarea placeholder="Meeting notes…" value={meetingNotes} onChange={(e) => setMeetingNotes(e.target.value)} rows={3} />
              </div>
            </>
          )}

          {/* DM */}
          {activityType === "DM" && (
            <>
              <div className={fieldClass}>
                <Label className={labelClass}>Template / subject</Label>
                <Input placeholder="Subject" value={dmSubject} onChange={(e) => setDmSubject(e.target.value)} />
              </div>
              <div className={fieldClass}>
                <Label className={labelClass}>Message</Label>
                <Textarea placeholder="Message…" value={dmBody} onChange={(e) => setDmBody(e.target.value)} rows={3} />
              </div>
            </>
          )}

          {/* NOTE */}
          {activityType === "NOTE" && (
            <div className={fieldClass}>
              <Label className={labelClass}>Note</Label>
              <Textarea placeholder="Note content…" value={body} onChange={(e) => setBody(e.target.value)} rows={4} />
            </div>
          )}

          {/* TASK */}
          {activityType === "TASK" && (
            <>
              <div className={fieldClass}>
                <Label className={labelClass}>Task</Label>
                <Textarea placeholder="Task description…" value={body} onChange={(e) => setBody(e.target.value)} rows={3} />
              </div>
              <div className={fieldClass}>
                <Label className={labelClass}>Due date</Label>
                <Input type="date" value={dueDate} onChange={(e) => setDueDate(e.target.value)} />
              </div>
            </>
          )}
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={() => { reset(); onOpenChange(false); }} disabled={isSaving}>
            Cancel
          </Button>
          <Button
            onClick={handleLog}
            disabled={!activityType || isSaving}
            style={{ backgroundColor: "#444791", borderColor: "#444791" }}
          >
            {isSaving ? (
              <>
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                Logging…
              </>
            ) : (
              "Log"
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
