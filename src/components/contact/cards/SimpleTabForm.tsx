import { Linkedin } from 'lucide-react';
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

      {/* LinkedIn URL */}
      <div className="flex flex-col gap-1">
        <label className="text-sm font-medium">LinkedIn URL</label>
        <div className="flex items-center gap-2">
          <input
            type="url"
            value={data.linkedinUrl}
            onChange={(e) => onChange({ ...data, linkedinUrl: e.target.value })}
            placeholder="https://linkedin.com/in/username"
            className="flex-1 border border-input rounded-md px-3 py-2 text-sm bg-background focus:outline-none focus:ring-2 focus:ring-ring"
          />
          <button
            type="button"
            title={data.linkedinUrl.trim() ? 'Open LinkedIn' : 'Enter a LinkedIn URL'}
            disabled={!data.linkedinUrl.trim()}
            onClick={() => {
              const v = data.linkedinUrl.trim();
              if (!v) return;
              const url = v.startsWith('http') ? v : `https://${v}`;
              window.open(url, '_blank', 'noopener,noreferrer');
            }}
            className="flex-shrink-0 w-9 h-9 flex items-center justify-center rounded-md border border-input bg-background text-[#0A66C2] hover:bg-[#0A66C2] hover:text-white transition-colors disabled:opacity-40 disabled:cursor-not-allowed disabled:hover:bg-background disabled:hover:text-[#0A66C2]"
          >
            <Linkedin className="w-4 h-4" />
          </button>
        </div>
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
