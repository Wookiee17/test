import { useState } from "react";
import { Loader2, CalendarIcon } from "lucide-react";
import { format, isSameDay } from "date-fns";
import { DayPicker } from "react-day-picker";
import "react-day-picker/dist/style.css";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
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
import { cn } from "@/lib/utils";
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

/* ─── Stage date bounds ─── */

const STAGE_COLORS: Record<string, string> = {
  green: '#10B981',
  yellow: '#F59E0B',
  red: '#EF4444',
};

function startOfDay(d: Date): Date {
  return new Date(d.getFullYear(), d.getMonth(), d.getDate());
}

function daysAgo(n: number): Date {
  return startOfDay(new Date(Date.now() - n * 86400000));
}

interface DateBounds {
  fromDate?: Date;
  toDate?: Date;
  color?: string;
}

function getStageDateBounds(stage: ContactStage | null | undefined): DateBounds {
  if (!stage || stage === 'grey') return {};
  const color = STAGE_COLORS[stage];
  const today = startOfDay(new Date());
  if (stage === 'green')  return { fromDate: daysAgo(3), toDate: today, color };
  if (stage === 'yellow') return { fromDate: daysAgo(7), toDate: daysAgo(3), color };
  if (stage === 'red')    return { toDate: daysAgo(7), color };
  return {};
}

/* ─── StageDatePicker ─── */

interface StageDatePickerProps {
  value: string;           // "YYYY-MM-DDTHH:mm" or ""
  onChange: (v: string) => void;
  bounds: DateBounds;
  placeholder?: string;
}

function StageDatePicker({ value, onChange, bounds, placeholder = "Pick date & time" }: StageDatePickerProps) {
  const [open, setOpen] = useState(false);

  const selectedDate = value ? new Date(value) : undefined;
  const timeValue = value ? value.slice(11, 16) : "12:00";

  const handleDayClick = (day: Date) => {
    const time = timeValue || "12:00";
    const pad = (n: number) => String(n).padStart(2, '0');
    const dateStr = `${day.getFullYear()}-${pad(day.getMonth() + 1)}-${pad(day.getDate())}T${time}`;
    onChange(dateStr);
  };

  const handleTimeChange = (t: string) => {
    if (!value) {
      // pick today if no date yet
      const today = new Date();
      const pad = (n: number) => String(n).padStart(2, '0');
      onChange(`${today.getFullYear()}-${pad(today.getMonth() + 1)}-${pad(today.getDate())}T${t}`);
    } else {
      onChange(value.slice(0, 11) + t);
    }
  };

  // Dates in the allowed range get the stage color background
  const inRange = (day: Date) => {
    const d = startOfDay(day);
    const from = bounds.fromDate ? startOfDay(bounds.fromDate) : null;
    const to = bounds.toDate ? startOfDay(bounds.toDate) : null;
    if (from && d < from) return false;
    if (to && d > to) return false;
    return true;
  };

  const isDisabled = (day: Date) => bounds.fromDate || bounds.toDate ? !inRange(day) : false;

  const modifiers = bounds.color ? {
    stageRange: (day: Date) => inRange(day) && !(selectedDate && isSameDay(day, selectedDate)),
    stageSelected: (day: Date) => !!(selectedDate && isSameDay(day, selectedDate)),
  } : {};

  const modifiersStyles = bounds.color ? {
    stageRange: {
      backgroundColor: `${bounds.color}28`,
      color: bounds.color,
      fontWeight: '600',
      borderRadius: '50%',
    },
    stageSelected: {
      backgroundColor: bounds.color,
      color: '#fff',
      fontWeight: '700',
      borderRadius: '50%',
    },
  } : {};

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <button
          type="button"
          className={cn(
            "flex items-center gap-2 w-full rounded-md border px-3 py-2 text-sm text-left transition-colors",
            "bg-background hover:bg-accent/30",
            value ? "text-foreground" : "text-muted-foreground",
          )}
          style={bounds.color ? {
            borderColor: bounds.color,
            backgroundColor: `${bounds.color}12`,
          } : undefined}
        >
          <CalendarIcon className="w-4 h-4 shrink-0" style={{ color: bounds.color }} />
          <span className="flex-1">
            {value
              ? format(new Date(value), "MMM d, yyyy • hh:mm a")
              : placeholder}
          </span>
        </button>
      </PopoverTrigger>
      <PopoverContent className="w-auto p-0" align="start" onClick={(e) => e.stopPropagation()}>
        <DayPicker
          mode="single"
          selected={selectedDate}
          onDayClick={handleDayClick}
          disabled={isDisabled}
          modifiers={modifiers}
          modifiersStyles={modifiersStyles}
          defaultMonth={bounds.toDate ?? new Date()}
          classNames={{
            months: "p-3",
            caption: "flex justify-center items-center mb-2 relative",
            caption_label: "text-sm font-semibold",
            nav: "flex items-center gap-1",
            nav_button: "h-7 w-7 rounded-md border flex items-center justify-center opacity-60 hover:opacity-100 bg-background",
            nav_button_previous: "absolute left-1",
            nav_button_next: "absolute right-1",
            table: "w-full border-collapse",
            head_row: "flex",
            head_cell: "text-muted-foreground w-9 text-center text-xs font-normal pb-1",
            row: "flex w-full mt-1",
            cell: "h-9 w-9 text-center p-0",
            day: "h-9 w-9 text-sm rounded-full flex items-center justify-center cursor-pointer hover:bg-accent transition-colors",
            day_disabled: "opacity-25 cursor-not-allowed hover:bg-transparent",
            day_today: "font-bold",
          }}
        />
        {/* Time picker */}
        <div className="border-t px-3 py-2 flex items-center gap-2">
          <span className="text-xs text-muted-foreground w-10">Time</span>
          <Input
            type="time"
            value={timeValue}
            onChange={(e) => handleTimeChange(e.target.value)}
            className="h-8 text-sm"
          />
        </div>
      </PopoverContent>
    </Popover>
  );
}

/* ─── Dialog ─── */

interface LogInteractionDialogProps {
  contactId: string;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSuccess?: () => void;
  selectedStage?: ContactStage | null;
  /**
   * Quick-log mode: when provided, only the type selector is shown.
   * Clicking Log calls onQuickLog(activityType) instead of F3A1B290.
   */
  onQuickLog?: (activityType: CreateActivityTab) => void;
  /** In quick-log mode, restrict the type dropdown to these types (derived from lastActivityTime). */
  allowedActivityTypes?: CreateActivityTab[];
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
  onQuickLog,
  allowedActivityTypes,
}: LogInteractionDialogProps) {
  const dateBounds = getStageDateBounds(selectedStage);

  const [activityType, setActivityType] = useState<CreateActivityTab | "">("");
  const [isSaving, setIsSaving] = useState(false);

  const [callNotes, setCallNotes] = useState("");
  const [callOutcome, setCallOutcome] = useState<CallOutcome | "">("");
  const [callDirection, setCallDirection] = useState<CallDirection | "">("");
  const [callDuration, setCallDuration] = useState("");
  const [occurredAt, setOccurredAt] = useState("");

  const [subject, setSubject] = useState("");
  const [emailBody, setEmailBody] = useState("");
  const [emailDirection, setEmailDirection] = useState<EmailDirection | "">("");

  const [meetingNotes, setMeetingNotes] = useState("");
  const [meetingOutcome, setMeetingOutcome] = useState<MeetingOutcome | "">("");
  const [meetingStartTime, setMeetingStartTime] = useState("");
  const [meetingDuration, setMeetingDuration] = useState("");

  const [dmSubject, setDmSubject] = useState("");
  const [dmBody, setDmBody] = useState("");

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
      // Quick mode: delegate to caller (fires F7C3A291 with mapped outreachTypeId, not F3A1B290)
      if (onQuickLog) {
        onQuickLog(activityType);
        reset();
        onOpenChange(false);
        onSuccess?.();
        return;
      }
      const base: Record<string, unknown> = { contactId, activityType };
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
          ...(occurredAt && { occurredAt: new Date(occurredAt).toISOString() }),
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
        payload = { ...base, ...(dmSubject && { subject: dmSubject }), ...(dmBody && { body: dmBody }), ...(occurredAt && { occurredAt: new Date(occurredAt).toISOString() }) };
      } else if (activityType === "NOTE") {
        payload = { ...base, ...(body && { body }), ...(occurredAt && { occurredAt: new Date(occurredAt).toISOString() }) };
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
          <div className={fieldClass}>
            <Label className={labelClass}>Type</Label>
            <Select value={activityType} onValueChange={(v) => setActivityType(v as CreateActivityTab)}>
              <SelectTrigger aria-label="Interaction type">
                <SelectValue placeholder="Select type…" />
              </SelectTrigger>
              <SelectContent>
                {(onQuickLog && allowedActivityTypes && allowedActivityTypes.length > 0
                  ? allowedActivityTypes
                  : CREATE_ACTIVITY_TABS
                ).map((t) => (
                  <SelectItem key={t} value={t}>{TYPE_LABELS[t]}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Type-specific fields — hidden in quick mode (onQuickLog set) */}
          {/* CALL */}
          {!onQuickLog && activityType === "CALL" && (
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
                  <StageDatePicker value={occurredAt} onChange={setOccurredAt} bounds={dateBounds} />
                </div>
              </div>
              <div className={fieldClass}>
                <Label className={labelClass}>Notes</Label>
                <Textarea placeholder="Call notes…" value={callNotes} onChange={(e) => setCallNotes(e.target.value)} rows={3} />
              </div>
            </>
          )}

          {/* EMAIL */}
          {!onQuickLog && activityType === "EMAIL" && (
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
                <Label className={labelClass}>Date &amp; Time</Label>
                <StageDatePicker value={occurredAt} onChange={setOccurredAt} bounds={dateBounds} placeholder="When was the email?" />
              </div>
              <div className={fieldClass}>
                <Label className={labelClass}>Body</Label>
                <Textarea placeholder="Email content…" value={emailBody} onChange={(e) => setEmailBody(e.target.value)} rows={3} />
              </div>
            </>
          )}

          {/* MEETING */}
          {!onQuickLog && activityType === "MEETING" && (
            <>
              <div className="grid grid-cols-2 gap-2">
                <div className={fieldClass}>
                  <Label className={labelClass}>Start time</Label>
                  <StageDatePicker value={meetingStartTime} onChange={setMeetingStartTime} bounds={dateBounds} />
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
          {!onQuickLog && activityType === "DM" && (
            <>
              <div className={fieldClass}>
                <Label className={labelClass}>Template / subject</Label>
                <Input placeholder="Subject" value={dmSubject} onChange={(e) => setDmSubject(e.target.value)} />
              </div>
              <div className={fieldClass}>
                <Label className={labelClass}>Date &amp; Time</Label>
                <StageDatePicker value={occurredAt} onChange={setOccurredAt} bounds={dateBounds} placeholder="When was the DM?" />
              </div>
              <div className={fieldClass}>
                <Label className={labelClass}>Message</Label>
                <Textarea placeholder="Message…" value={dmBody} onChange={(e) => setDmBody(e.target.value)} rows={3} />
              </div>
            </>
          )}

          {/* NOTE */}
          {!onQuickLog && activityType === "NOTE" && (
            <>
              <div className={fieldClass}>
                <Label className={labelClass}>Date &amp; Time</Label>
                <StageDatePicker value={occurredAt} onChange={setOccurredAt} bounds={dateBounds} placeholder="When was the note?" />
              </div>
              <div className={fieldClass}>
                <Label className={labelClass}>Note</Label>
                <Textarea placeholder="Note content…" value={body} onChange={(e) => setBody(e.target.value)} rows={4} />
              </div>
            </>
          )}

          {/* TASK */}
          {!onQuickLog && activityType === "TASK" && (
            <>
              <div className={fieldClass}>
                <Label className={labelClass}>Task</Label>
                <Textarea placeholder="Task description…" value={body} onChange={(e) => setBody(e.target.value)} rows={3} />
              </div>
              <div className={fieldClass}>
                <Label className={labelClass}>Due date</Label>
                <StageDatePicker value={dueDate} onChange={setDueDate} bounds={dateBounds} placeholder="Pick due date & time" />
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
