// TEMPORARILY DISABLED: Notes field - will be re-enabled in future iteration
// import { RichTextEditor } from '@/components/common/RichTextEditor';

export interface SimpleFormData {
  subject: string;
  body: string;
  occurredAt: string;
}

interface SimpleTabFormProps {
  data: SimpleFormData;
  onChange: (data: SimpleFormData) => void;
  contactName?: string;
  placeholder?: string;
}

export function SimpleTabForm({ data, onChange, contactName, placeholder }: SimpleTabFormProps) {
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

      {/* TEMPORARILY DISABLED: Notes field - will be re-enabled in future iteration
      <div className="flex flex-col gap-1">
        <label className="text-sm font-medium">Notes</label>
        <RichTextEditor
          value={data.body}
          onChange={(v) => onChange({ ...data, body: v })}
          placeholder={placeholder || 'Start typing...'}
        />
      </div>
      */}
    </div>
  );
}
