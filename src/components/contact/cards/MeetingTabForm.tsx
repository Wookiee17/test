import { useState, useRef, useEffect } from 'react';
import { RichTextEditor } from '@/components/common/RichTextEditor';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { MEETING_OUTCOMES, type MeetingOutcome } from '@/api/activityApi';
import { Search, X, Loader2 } from 'lucide-react';
import { useContactSearch } from '@/components/meetings/hooks/useContactSearch';
import { ActivityFromTo } from './ActivityFromTo';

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
  contactEmail?: string;
  contactAvatarUrl?: string;
  isEdit?: boolean;
}

function getChips(attendees: string): string[] {
  return attendees.split(',').map((s) => s.trim()).filter(Boolean);
}

function initials(name: string): string {
  return name.split(' ').map((w) => w[0] || '').join('').slice(0, 2).toUpperCase() || '?';
}

export function MeetingTabForm({ data, onChange, contactName, contactEmail, contactAvatarUrl, isEdit }: MeetingTabFormProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [searchOpen, setSearchOpen] = useState(false);
  const searchRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const chips = getChips(data.attendees);

  const { data: results, isFetching } = useContactSearch({
    query: searchQuery,
    scope: 'all',
    enabled: searchQuery.length >= 2,
  });

  // Close dropdown on outside click
  useEffect(() => {
    if (!searchOpen) return;
    const handler = (e: MouseEvent) => {
      if (searchRef.current && !searchRef.current.contains(e.target as Node)) {
        setSearchOpen(false);
        setSearchQuery('');
      }
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, [searchOpen]);

  function addAttendee(email: string) {
    if (!email || chips.includes(email) || email === contactEmail) return;
    const updated = [...chips, email].join(', ');
    onChange({ ...data, attendees: updated });
    setSearchQuery('');
    setSearchOpen(false);
  }

  function removeChip(email: string) {
    const updated = chips.filter((c) => c !== email).join(', ');
    onChange({ ...data, attendees: updated });
  }

  return (
    <div className="flex flex-col gap-4">
      {/* From / To — read-only */}
      <ActivityFromTo contactName={contactName} contactEmail={contactEmail} contactAvatarUrl={contactAvatarUrl} />

      {/* ── Attendees ── */}
      <div className="flex flex-col gap-1.5">
        <div className="flex items-center justify-between">
          <label className="text-sm font-medium">Attendees</label>
          <button
            type="button"
            onClick={() => { setSearchOpen(true); setTimeout(() => inputRef.current?.focus(), 50); }}
            className="flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground transition-colors"
            title="Search contacts"
          >
            <Search className="w-3.5 h-3.5" />
            <span>Search contacts</span>
          </button>
        </div>

        {/* Chips — contact email is always shown first and cannot be removed */}
        {(chips.length > 0 || contactEmail) && (
          <div className="flex flex-wrap gap-1.5 p-2 rounded-md border border-input bg-background min-h-[36px]">
            {/* Locked contact chip */}
            {contactEmail && (
              <span className="inline-flex items-center gap-1 text-xs bg-muted rounded-full px-2.5 py-1">
                {contactAvatarUrl ? (
                  <img src={contactAvatarUrl} alt="" className="w-4 h-4 rounded-full object-cover flex-shrink-0" onError={(e) => { (e.currentTarget as HTMLImageElement).style.display = 'none'; }} />
                ) : (
                  <span className="w-4 h-4 rounded-full flex items-center justify-center text-[8px] font-bold flex-shrink-0" style={{ background: "#8B5CF620", color: "#8B5CF6" }}>
                    {initials(contactName || contactEmail.split('@')[0])}
                  </span>
                )}
                <span className="max-w-[140px] truncate font-medium">{contactName || contactEmail}</span>
                {/* No X — contact cannot be removed */}
              </span>
            )}
            {chips.filter((c) => c !== contactEmail).map((chip) => (
              <span
                key={chip}
                className="inline-flex items-center gap-1 text-xs bg-muted rounded-full px-2.5 py-1"
              >
                <span
                  className="w-4 h-4 rounded-full flex items-center justify-center text-[8px] font-bold flex-shrink-0"
                  style={{ background: "#2cb6d020", color: "#2cb6d0" }}
                >
                  {initials(chip.split('@')[0])}
                </span>
                <span className="max-w-[140px] truncate">{chip}</span>
                <button
                  type="button"
                  onClick={() => removeChip(chip)}
                  className="ml-0.5 hover:text-destructive transition-colors"
                >
                  <X className="w-3 h-3" />
                </button>
              </span>
            ))}
          </div>
        )}

        {/* Inline search */}
        <div className="relative" ref={searchRef}>
          <div className="flex items-center gap-2 border border-input rounded-md px-3 py-2 bg-background focus-within:ring-2 focus-within:ring-ring">
            <Search className="w-3.5 h-3.5 text-muted-foreground flex-shrink-0" />
            <input
              ref={inputRef}
              type="text"
              value={searchQuery}
              onChange={(e) => { setSearchQuery(e.target.value); setSearchOpen(true); }}
              onFocus={() => setSearchOpen(true)}
              placeholder="Type to search or add email…"
              className="flex-1 bg-transparent text-sm outline-none placeholder:text-muted-foreground"
            />
            {isFetching && <Loader2 className="w-3.5 h-3.5 animate-spin text-muted-foreground flex-shrink-0" />}
            {searchQuery && (
              <button type="button" onClick={() => { setSearchQuery(''); setSearchOpen(false); }}>
                <X className="w-3.5 h-3.5 text-muted-foreground hover:text-foreground" />
              </button>
            )}
          </div>

          {/* Dropdown results */}
          {searchOpen && searchQuery.length >= 2 && (
            <div
              className="absolute left-0 right-0 z-50 mt-1 rounded-md border border-border bg-popover shadow-lg overflow-hidden"
              style={{ maxHeight: 220, overflowY: 'auto' }}
            >
              {!results || results.length === 0 ? (
                <div className="px-3 py-2 text-sm text-muted-foreground">
                  {isFetching ? 'Searching…' : 'No contacts found'}
                </div>
              ) : (
                results.map((contact) => {
                  const hasEmail = !!contact.email;
                  const displayName = contact.displayName || [contact.firstName, contact.lastName].filter(Boolean).join(' ') || contact.email || 'Unknown';
                  const alreadyAdded = hasEmail && chips.includes(contact.email!);

                  return (
                    <button
                      key={contact.id}
                      type="button"
                      disabled={!hasEmail || alreadyAdded}
                      onClick={() => hasEmail && !alreadyAdded && addAttendee(contact.email!)}
                      className={`w-full flex items-center gap-2.5 px-3 py-2 text-left transition-colors ${
                        hasEmail && !alreadyAdded
                          ? 'hover:bg-accent cursor-pointer'
                          : 'cursor-not-allowed'
                      }`}
                      style={!hasEmail ? { filter: 'blur(1.5px)', opacity: 0.45 } : alreadyAdded ? { opacity: 0.5 } : {}}
                    >
                      {/* Avatar */}
                      <div
                        className="w-7 h-7 rounded-full flex items-center justify-center text-xs font-semibold flex-shrink-0"
                        style={{ background: "#2cb6d020", color: "#2cb6d0" }}
                      >
                        {initials(displayName)}
                      </div>
                      {/* Info */}
                      <div className="flex-1 min-w-0">
                        <div className="text-sm font-medium truncate">{displayName}</div>
                        <div className="text-xs text-muted-foreground truncate">
                          {hasEmail ? contact.email : 'No email — cannot add'}
                          {contact.companyName && ` · ${contact.companyName}`}
                        </div>
                      </div>
                      {alreadyAdded && (
                        <span className="text-[10px] text-muted-foreground flex-shrink-0">Added</span>
                      )}
                    </button>
                  );
                })
              )}

              {/* Manual add option if query looks like an email */}
              {searchQuery.includes('@') && !chips.includes(searchQuery) && (
                <button
                  type="button"
                  onClick={() => addAttendee(searchQuery.trim())}
                  className="w-full flex items-center gap-2.5 px-3 py-2 text-left hover:bg-accent border-t border-border transition-colors"
                >
                  <div className="w-7 h-7 rounded-full flex items-center justify-center text-xs font-semibold flex-shrink-0 bg-muted">+</div>
                  <div className="flex-1 min-w-0">
                    <div className="text-sm font-medium truncate">Add "{searchQuery.trim()}"</div>
                    <div className="text-xs text-muted-foreground">Add as email address</div>
                  </div>
                </button>
              )}
            </div>
          )}
        </div>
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
