import { RichTextEditor } from '@/components/common/RichTextEditor';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { type MeetingOutcome } from '@/api/activityApi';
import { useActivityOutcomes } from '../hooks/useActivityOutcomes';
import { ActivityFromTo } from './ActivityFromTo';
import { AttendeePicker, type AttendeeItem } from './AttendeePicker';

export interface MeetingFormData {
  subject: string;
  meetingOutcome: MeetingOutcome | '';
  meetingStartTime: string;
  meetingDurationMinutes: string;
  meetingNotes: string;
  attendees: AttendeeItem[];
}

interface MeetingTabFormProps {
  data: MeetingFormData;
  onChange: (data: MeetingFormData) => void;
  contactName?: string;
  contactEmail?: string;
  contactAvatarUrl?: string;
  isEdit?: boolean;
}

export function MeetingTabForm({ data, onChange, contactName, contactEmail, contactAvatarUrl }: MeetingTabFormProps) {
  const { meetingOutcomes } = useActivityOutcomes();
  return (
    <div className="flex flex-col gap-4">
      {/* From — read-only */}
      <ActivityFromTo contactName={contactName} contactEmail={contactEmail} contactAvatarUrl={contactAvatarUrl} />

      {/* Subject */}
      <div className="flex flex-col gap-1">
        <label className="text-sm font-medium">Subject</label>
        <input
          type="text"
          value={data.subject}
          onChange={(e) => onChange({ ...data, subject: e.target.value })}
          placeholder="Meeting subject"
          className="border border-input rounded-md px-3 py-2 text-sm bg-background focus:outline-none focus:ring-2 focus:ring-ring"
        />
      </div>

      {/* Attendees */}
      <AttendeePicker
        value={data.attendees}
        onChange={(v) => onChange({ ...data, attendees: v })}
      />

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
            {meetingOutcomes.map((o) => (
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
