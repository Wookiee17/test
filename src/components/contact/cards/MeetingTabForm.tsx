import { RichTextEditor } from '@/components/common/RichTextEditor';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { MEETING_OUTCOMES, type MeetingOutcome } from '@/api/activityApi';

export interface MeetingFormData {
  meetingOutcome: MeetingOutcome | '';
  meetingStartTime: string;
  meetingDurationMinutes: string;
  meetingNotes: string;
  attendees: string;
}

interface MeetingTabFormProps {
  data: MeetingFormData;
  onChange: (data: MeetingFormData) => void;
  contactName?: string;
  isEdit?: boolean;
}

export function MeetingTabForm({ data, onChange, contactName, isEdit }: MeetingTabFormProps) {
  return (
    <div className="flex flex-col gap-4">
      {/* Attendees */}
      <div className="flex flex-col gap-1">
        <label className="text-sm font-medium">Attendees</label>
        {!isEdit && !data.attendees && contactName ? (
          <div className="border border-input rounded-md px-3 py-2 text-sm bg-muted text-muted-foreground">
            {contactName}
          </div>
        ) : (
          <input
            type="text"
            value={data.attendees}
            onChange={(e) => onChange({ ...data, attendees: e.target.value })}
            placeholder="Enter attendee emails (comma-separated)"
            className="border border-input rounded-md px-3 py-2 text-sm bg-background focus:outline-none focus:ring-2 focus:ring-ring"
          />
        )}
      </div>

      {/* Meeting Outcome */}
      <div className="flex flex-col gap-1">
        <label className="text-sm font-medium">Meeting Outcome</label>
        <Select
          value={data.meetingOutcome || undefined}
          onValueChange={(v) => onChange({ ...data, meetingOutcome: v as MeetingOutcome })}
        >
          <SelectTrigger className="w-full">
            <SelectValue placeholder="Select outcome" />
          </SelectTrigger>
          <SelectContent>
            {MEETING_OUTCOMES.map((o) => (
              <SelectItem key={o.value} value={o.value}>
                {o.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {/* Meeting Start Time */}
      <div className="flex flex-col gap-1">
        <label className="text-sm font-medium">Meeting Start Time</label>
        <input
          type="datetime-local"
          value={data.meetingStartTime}
          onChange={(e) => onChange({ ...data, meetingStartTime: e.target.value })}
          className="border border-input rounded-md px-3 py-2 text-sm bg-background focus:outline-none focus:ring-2 focus:ring-ring"
        />
      </div>

      {/* Duration (minutes) */}
      <div className="flex flex-col gap-1">
        <label className="text-sm font-medium">Duration (minutes)</label>
        <input
          type="number"
          min={0}
          value={data.meetingDurationMinutes}
          onChange={(e) => onChange({ ...data, meetingDurationMinutes: e.target.value })}
          placeholder="e.g. 30"
          className="border border-input rounded-md px-3 py-2 text-sm bg-background focus:outline-none focus:ring-2 focus:ring-ring"
        />
      </div>

      {/* Notes */}
      <div className="flex flex-col gap-1">
        <label className="text-sm font-medium">Notes <span className="text-destructive">*</span></label>
        <RichTextEditor
          value={data.meetingNotes}
          onChange={(v) => onChange({ ...data, meetingNotes: v })}
          placeholder="Start typing to log a meeting..."
        />
      </div>
    </div>
  );
}
