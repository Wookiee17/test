import { RichTextEditor } from '@/components/common/RichTextEditor';
import { ActivityFromTo } from './ActivityFromTo';

export interface SimpleFormData {
  subject: string;
  body: string;
  occurredAt: string;
  linkedinUrl: string;
}

interface SimpleTabFormProps {
  data: SimpleFormData;
  onChange: (data: SimpleFormData) => void;
  contactName?: string;
  contactEmail?: string;
  contactAvatarUrl?: string;
  placeholder?: string;
}

export function SimpleTabForm({ data, onChange, contactName, contactEmail, contactAvatarUrl, placeholder }: SimpleTabFormProps) {
  return (
    <div className="flex flex-col gap-4">
      {/* From / To — read-only */}
      <ActivityFromTo contactName={contactName} contactEmail={contactEmail} contactAvatarUrl={contactAvatarUrl} showTo />

      {/* Subject */}
      <div className="flex flex-col gap-1">
        <label className="text-sm font-medium">
          Subject <span className="text-destructive">*</span>
        </label>
        <input
          type="text"
          value={data.subject}
          onChange={(e) => onChange({ ...data, subject: e.target.value })}
          placeholder="e.g. Quick follow-up message"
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

      {/* Message body */}
      <div className="flex flex-col gap-1">
        <label className="text-sm font-medium">
          Message <span className="text-destructive">*</span>
        </label>
        <RichTextEditor
          value={data.body}
          onChange={(v) => onChange({ ...data, body: v })}
          placeholder={placeholder || 'Start typing...'}
        />
      </div>
    </div>
  );
}
