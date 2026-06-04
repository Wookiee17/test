import { RichTextEditor } from '@/components/common/RichTextEditor';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { EMAIL_DIRECTIONS, type EmailDirection } from '@/api/activityApi';

export interface EmailFormData {
  subject: string;
  emailBody: string;
  emailDirection: EmailDirection | '';
  occurredAt: string;
}

interface EmailTabFormProps {
  data: EmailFormData;
  onChange: (data: EmailFormData) => void;
  contactName?: string;
}

export function EmailTabForm({ data, onChange, contactName }: EmailTabFormProps) {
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

      {/* Subject */}
      <div className="flex flex-col gap-1">
        <label className="text-sm font-medium">
          Subject <span className="text-destructive">*</span>
        </label>
        <input
          type="text"
          value={data.subject}
          onChange={(e) => onChange({ ...data, subject: e.target.value })}
          placeholder="e.g. Proposal"
          className="border border-input rounded-md px-3 py-2 text-sm bg-background focus:outline-none focus:ring-2 focus:ring-ring"
        />
      </div>

      {/* Email Direction */}
      <div className="flex flex-col gap-1">
        <label className="text-sm font-medium">Direction</label>
        <Select
          value={data.emailDirection || undefined}
          onValueChange={(v) => onChange({ ...data, emailDirection: v as EmailDirection })}
        >
          <SelectTrigger className="w-full">
            <SelectValue placeholder="Select direction" />
          </SelectTrigger>
          <SelectContent>
            {EMAIL_DIRECTIONS.map((d) => (
              <SelectItem key={d.value} value={d.value}>
                {d.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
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

      {/* Email Body */}
      <div className="flex flex-col gap-1">
        <label className="text-sm font-medium">Email Body</label>
        <RichTextEditor
          value={data.emailBody}
          onChange={(v) => onChange({ ...data, emailBody: v })}
          placeholder="Start typing to log an email..."
        />
      </div>
    </div>
  );
}
