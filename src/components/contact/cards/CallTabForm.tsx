import { RichTextEditor } from '@/components/common/RichTextEditor';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  CALL_OUTCOMES,
  CALL_DIRECTIONS,
  type CallOutcome,
  type CallDirection,
} from '@/api/activityApi';

export interface CallFormData {
  callOutcome: CallOutcome | '';
  callDirection: CallDirection | '';
  callNotes: string;
  callDurationMinutes: string;
  occurredAt: string;
}

interface CallTabFormProps {
  data: CallFormData;
  onChange: (data: CallFormData) => void;
  contactName?: string;
}

export function CallTabForm({ data, onChange, contactName }: CallTabFormProps) {
  return (
    <div className="flex flex-col gap-4">
      {/* Contacted person */}
      {contactName && (
        <div className="flex flex-col gap-1">
          <label className="text-sm font-medium">Contacted</label>
          <div className="border border-input rounded-md px-3 py-2 text-sm bg-muted text-muted-foreground">
            {contactName}
          </div>
        </div>
      )}

      {/* Call Outcome */}
      <div className="flex flex-col gap-1">
        <label className="text-sm font-medium">Call Outcome</label>
        <Select
          value={data.callOutcome || undefined}
          onValueChange={(v) => onChange({ ...data, callOutcome: v as CallOutcome })}
        >
          <SelectTrigger className="w-full">
            <SelectValue placeholder="Select outcome" />
          </SelectTrigger>
          <SelectContent>
            {CALL_OUTCOMES.map((o) => (
              <SelectItem key={o.value} value={o.value}>
                {o.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {/* Call Direction */}
      <div className="flex flex-col gap-1">
        <label className="text-sm font-medium">Call Direction</label>
        <Select
          value={data.callDirection || undefined}
          onValueChange={(v) => onChange({ ...data, callDirection: v as CallDirection })}
        >
          <SelectTrigger className="w-full">
            <SelectValue placeholder="Select direction" />
          </SelectTrigger>
          <SelectContent>
            {CALL_DIRECTIONS.map((d) => (
              <SelectItem key={d.value} value={d.value}>
                {d.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {/* Duration (minutes) */}
      <div className="flex flex-col gap-1">
        <label className="text-sm font-medium">Duration (minutes)</label>
        <input
          type="number"
          min={0}
          value={data.callDurationMinutes}
          onChange={(e) => onChange({ ...data, callDurationMinutes: e.target.value })}
          placeholder="e.g. 5"
          className="border border-input rounded-md px-3 py-2 text-sm bg-background focus:outline-none focus:ring-2 focus:ring-ring"
        />
      </div>

      {/* Activity Date/Time */}
      <div className="flex flex-col gap-1">
        <label className="text-sm font-medium">Date &amp; Time</label>
        <input
          type="datetime-local"
          value={data.occurredAt}
          onChange={(e) => onChange({ ...data, occurredAt: e.target.value })}
          className="border border-input rounded-md px-3 py-2 text-sm bg-background focus:outline-none focus:ring-2 focus:ring-ring"
        />
      </div>

      {/* Notes */}
      <div className="flex flex-col gap-1">
        <label className="text-sm font-medium">Notes <span className="text-destructive">*</span></label>
        <RichTextEditor
          value={data.callNotes}
          onChange={(v) => onChange({ ...data, callNotes: v })}
          placeholder="Start typing to log a call..."
        />
      </div>
    </div>
  );
}
