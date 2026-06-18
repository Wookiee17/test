/**
 * SAL-600 — single source of truth for mapping per-type activity form data to/from
 * the create payload (POST /F3A1B290) and the generic edit patch (PATCH /D4E5F6A7).
 * Shared by LogActivityDialog in both "create" and "edit" modes.
 */
import type {
  LogActivityRequest,
  UpdateActivityRequest,
  ContactActivity,
  CreateActivityTab,
  CallOutcome,
  CallDirection,
  EmailDirection,
  MeetingOutcome,
} from '@/api/activityApi';
import type { CallFormData } from './CallTabForm';
import type { EmailFormData } from './EmailTabForm';
import type { MeetingFormData } from './MeetingTabForm';
import type { AttendeeItem } from './AttendeePicker';
import type { SimpleFormData } from './SimpleTabForm';
import type { NoteFormData } from './NoteTabForm';
import type { TaskFormData } from './TaskTabForm';

export interface ActivityForms {
  CALL: CallFormData;
  EMAIL: EmailFormData;
  MEETING: MeetingFormData;
  DM: SimpleFormData;
  NOTE: NoteFormData;
  TASK: TaskFormData;
}

/** Local datetime string suitable for <input type="datetime-local"> (YYYY-MM-DDTHH:mm). */
export function getLocalDatetime(date?: Date): string {
  const now = date ?? new Date();
  const offset = now.getTimezoneOffset();
  const local = new Date(now.getTime() - offset * 60000);
  return local.toISOString().slice(0, 16);
}

function toIso(localValue: string): string | undefined {
  if (!localValue) return undefined;
  const d = new Date(localValue);
  return isNaN(d.getTime()) ? undefined : d.toISOString();
}

function minutesToSeconds(minutes: string): number | undefined {
  const n = Number(minutes);
  return minutes.trim() !== '' && !isNaN(n) && n >= 0 ? Math.round(n * 60) : undefined;
}

/** Empty form state for every tab (used to initialise create mode). */
export function emptyForms(contactEmail?: string): ActivityForms {
  const occurredAt = getLocalDatetime();
  const attendees = contactEmail || '';
  return {
    CALL: { callOutcome: '', callDirection: '', callNotes: '', callDurationMinutes: '', occurredAt },
    EMAIL: { subject: '', emailBody: '', emailDirection: '', occurredAt, attendees: contactEmail ? [{ email: contactEmail }] : [] },
    MEETING: { subject: '', meetingOutcome: '', meetingStartTime: occurredAt, meetingDurationMinutes: '', meetingNotes: '', attendees: contactEmail ? [{ email: contactEmail }] : [] },
    DM: { subject: '', body: '', occurredAt, linkedinUrl: '' },
    NOTE: { body: '', occurredAt },
    TASK: { body: '', dueDate: '', isCompleted: false, occurredAt },
  };
}

/** Required-field rule per tab.
 *  Types with a subject field → subject required.
 *  Types without a subject field → note/body required. */
export function isTabValid(tab: CreateActivityTab, forms: ActivityForms): boolean {
  switch (tab) {
    case 'CALL':
      return forms.CALL.callNotes.trim().length > 0;
    case 'EMAIL':
      return (
        forms.EMAIL.subject.trim().length > 0 &&
        forms.EMAIL.emailBody.replace(/<[^>]*>/g, '').trim().length > 0
      );
    case 'MEETING':
      return forms.MEETING.meetingNotes.trim().length > 0;
    case 'DM':
      return forms.DM.subject.trim().length > 0;
    case 'NOTE':
      return forms.NOTE.body.trim().length > 0;
    case 'TASK':
      return forms.TASK.body.trim().length > 0;
    default:
      return false;
  }
}

/** Build the POST /F3A1B290 create payload for the given tab. */
export function buildCreatePayload(
  tab: CreateActivityTab,
  forms: ActivityForms,
  contactId: string,
  contactEmail?: string,
  contactName?: string,
): LogActivityRequest {
  const base: LogActivityRequest = { contactId, activityType: tab };

  switch (tab) {
    case 'CALL': {
      const d = forms.CALL;
      const callDurSec = minutesToSeconds(d.callDurationMinutes);
      const currentUser = localStorage.getItem('email') || localStorage.getItem('userName') || '';
      const isInbound = (d.callDirection || '').toUpperCase() === 'INBOUND';
      const callFrom = isInbound ? (contactName || contactEmail || '') : currentUser;
      const callTo   = isInbound ? currentUser : (contactName || contactEmail || '');
      return {
        ...base,
        occurredAt: toIso(d.occurredAt),
        callOutcome: (d.callOutcome || undefined) as CallOutcome | undefined,
        callDirection: (d.callDirection || undefined) as CallDirection | undefined,
        callDurationSeconds: callDurSec,
        meetingDurationSeconds: callDurSec,
        callNotes: d.callNotes.trim() || undefined,
        from: callFrom || undefined,
        to: callTo || undefined,
      };
    }
    case 'EMAIL': {
      const d = forms.EMAIL;
      const recipients = d.attendees.map((a) => a.email).filter(Boolean);
      return {
        ...base,
        occurredAt: toIso(d.occurredAt),
        subject: d.subject.trim() || undefined,
        emailBody: d.emailBody.trim() || undefined,
        emailDirection: (d.emailDirection || undefined) as EmailDirection | undefined,
        attendees: recipients.length > 0 ? recipients : undefined,
      };
    }
    case 'MEETING': {
      const d = forms.MEETING;
      const attendeeList = d.attendees.length > 0
        ? d.attendees.map((a) => a.email).filter(Boolean)
        : contactEmail ? [contactEmail] : [];
      return {
        ...base,
        occurredAt: toIso(d.meetingStartTime),
        subject: d.subject.trim() || undefined,
        meetingStartTime: toIso(d.meetingStartTime),
        meetingOutcome: (d.meetingOutcome || undefined) as MeetingOutcome | undefined,
        meetingDurationSeconds: minutesToSeconds(d.meetingDurationMinutes),
        meetingNotes: d.meetingNotes.trim() || undefined,
        attendees: attendeeList.length > 0 ? attendeeList : undefined,
      };
    }
    case 'DM': {
      const d = forms.DM;
      return { ...base, occurredAt: toIso(d.occurredAt), subject: d.subject.trim() || undefined, body: d.body.trim() || undefined, linkedinUrl: d.linkedinUrl.trim() || undefined };
    }
    case 'NOTE': {
      const d = forms.NOTE;
      return { ...base, occurredAt: toIso(d.occurredAt), body: d.body.trim() || undefined };
    }
    case 'TASK': {
      const d = forms.TASK;
      return {
        ...base,
        body: d.body.trim() || undefined,
        dueDate: d.dueDate ? new Date(d.dueDate).toISOString() : undefined,
        isCompleted: d.isCompleted,
        ...(d.occurredAt && { occurredAt: toIso(d.occurredAt) }),
      };
    }
    default:
      return base;
  }
}

/**
 * Build the PATCH /D4E5F6A7 body. The contract is { note (required), metadata (replaces) }.
 * Primary text → note; ALL other type-specific fields → metadata (full set, since it replaces).
 */
export function buildEditPatch(tab: CreateActivityTab, forms: ActivityForms, contactName?: string, contactEmail?: string): UpdateActivityRequest {
  switch (tab) {
    case 'CALL': {
      const d = forms.CALL;
      const callDurSec = minutesToSeconds(d.callDurationMinutes);
      const currentUser = localStorage.getItem('email') || localStorage.getItem('userName') || '';
      const isInbound = (d.callDirection || '').toUpperCase() === 'INBOUND';
      const callFrom = isInbound ? (contactName || contactEmail || '') : currentUser;
      const callTo   = isInbound ? currentUser : (contactName || contactEmail || '');
      return {
        note: d.callNotes.trim(),
        metadata: {
          activityType: 'CALL',
          callOutcome: d.callOutcome || undefined,
          callDirection: d.callDirection || undefined,
          callDurationSeconds: callDurSec,
          meetingDurationSeconds: callDurSec,
          occurredAt: toIso(d.occurredAt),
          from: callFrom || undefined,
          to: callTo || undefined,
        },
      };
    }
    case 'EMAIL': {
      const d = forms.EMAIL;
      return {
        note: d.emailBody.trim(),
        metadata: {
          activityType: 'EMAIL',
          subject: d.subject.trim() || undefined,
          emailDirection: d.emailDirection || undefined,
          occurredAt: toIso(d.occurredAt),
          attendees: d.attendees.length > 0 ? d.attendees.map((a) => a.email).filter(Boolean) : undefined,
        },
      };
    }
    case 'MEETING': {
      const d = forms.MEETING;
      return {
        note: d.meetingNotes.trim(),
        metadata: {
          activityType: 'MEETING',
          subject: d.subject.trim() || undefined,
          meetingOutcome: d.meetingOutcome || undefined,
          meetingStartTime: toIso(d.meetingStartTime),
          occurredAt: toIso(d.meetingStartTime),
          meetingDurationSeconds: minutesToSeconds(d.meetingDurationMinutes),
          attendees: d.attendees.length > 0 ? d.attendees.map((a) => a.email).filter(Boolean) : undefined,
        },
      };
    }
    case 'DM': {
      const d = forms.DM;
      return { note: d.body.trim(), metadata: { activityType: 'DM', subject: d.subject.trim() || undefined, linkedinUrl: d.linkedinUrl.trim() || undefined, occurredAt: toIso(d.occurredAt) } };
    }
    case 'NOTE': {
      const d = forms.NOTE;
      return { note: d.body.trim(), metadata: { activityType: 'NOTE', occurredAt: toIso(d.occurredAt) } };
    }
    case 'TASK': {
      const d = forms.TASK;
      return {
        note: d.body.trim(),
        metadata: {
          activityType: 'TASK',
          dueDate: d.dueDate ? new Date(d.dueDate).toISOString() : undefined,
          isCompleted: d.isCompleted,
          occurredAt: toIso(d.occurredAt),
        },
      };
    }
    default:
      return { note: '' };
  }
}

function str(v: unknown): string {
  return typeof v === 'string' ? v : '';
}

/**
 * Strip the "TypeName: " or "TypeName sent: " prefix from activityText so only
 * the user-written body is pre-filled into the edit form.
 * e.g. "Note: My note" → "My note", "Task: Task 1" → "Task 1",
 *      "DM sent: Hi there" → "Hi there", "Email logged" → "" (no content).
 */
function extractBody(raw: string): string {
  if (!raw) return '';
  const colonIdx = raw.indexOf(': ');
  if (colonIdx === -1) return ''; // "Email logged" / "Call logged" — no user content
  return raw.slice(colonIdx + 2).trim();
}

function localFromIso(iso: unknown): string {
  const s = str(iso);
  if (!s) return getLocalDatetime();
  const d = new Date(s);
  if (isNaN(d.getTime())) return getLocalDatetime();
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

function dateOnly(iso: unknown): string {
  const s = str(iso);
  if (!s) return '';
  const d = new Date(s);
  return isNaN(d.getTime()) ? '' : d.toISOString().slice(0, 10);
}

/** Returns true when a note value is a backend-generated placeholder ("Call logged",
 *  "Email logged", "Meeting logged", etc.) rather than user-written content. */
function isPlaceholderNote(note: string): boolean {
  const n = note.trim().toLowerCase();
  return /^(call|email|meeting|dm|note|task|message|voicenote|videonote)\s+logged$/.test(n);
}

/** Pre-fill: build full ActivityForms with the given activity's values mapped into its tab.
 *  Reads from metadata first, then from top-level activity fields as fallback
 *  (C3D4E5F6 returns flat fields; timeline payload stores everything in metadata). */
export function formsFromActivity(activity: ContactActivity): ActivityForms {
  const forms = emptyForms();
  const m = (activity.metadata || {}) as Record<string, unknown>;
  // Top-level activity fields (from C3D4E5F6 detail response)
  const a = activity as Record<string, unknown>;
  // Normalize activityType — C3D4E5F6 returns "Email"/"Call" (PascalCase); switch needs uppercase.
  const activityTypeNorm = (str(activity.activityType) || '').toUpperCase() as ContactActivity['activityType'];
  const rawNote = str(activity.note) || str(a.activityText) || str(a.body) || '';
  // C3D4E5F6 may return "timestamp" instead of "occurredAt"
  const occurredLocal = localFromIso(activity.occurredAt ?? a.timestamp ?? m.occurredAt ?? a.occurredAt);

  // Read a field from metadata OR top-level — checking each source independently so
  // an empty-array metadata stub (e.g. metadata.subject = []) does NOT shadow a real
  // top-level value (activity.subject). `??` would wrongly keep the [] over the string.
  function field(...keys: string[]): string {
    for (const key of keys) {
      const mv = m[key];
      if (typeof mv === 'string' && mv.trim()) return mv;
      const av = a[key];
      if (typeof av === 'string' && av.trim()) return av;
    }
    return '';
  }
  function numField(...keys: string[]): number | undefined {
    for (const key of keys) {
      const mv = m[key];
      if (typeof mv === 'number' && !isNaN(mv)) return mv;
      if (typeof mv === 'string' && mv.trim()) { const n = Number(mv); if (!isNaN(n)) return n; }
      const av = a[key];
      if (typeof av === 'number' && !isNaN(av)) return av;
      if (typeof av === 'string' && av.trim()) { const n = Number(av); if (!isNaN(n)) return n; }
    }
    return undefined;
  }
  // Strip backend-generated placeholder notes ("Call logged", "Email logged", etc.)
  // before falling back to extractBody. C3D4E5F6 sometimes returns these as note
  // even when the user wrote no notes, which would pre-fill the edit form incorrectly.
  const noteStr = str(activity.note);
  const cleanNote = (noteStr && !isPlaceholderNote(noteStr)) ? noteStr : extractBody(rawNote);

  function toAttendeeItems(v: unknown): AttendeeItem[] {
    if (Array.isArray(v)) {
      return (v as unknown[]).flatMap((e) => {
        if (typeof e === 'string' && e.trim()) return [{ email: e.trim() }];
        if (e && typeof e === 'object') {
          const obj = e as Record<string, unknown>;
          const email = typeof obj.email === 'string' ? obj.email.trim()
                      : typeof obj.emailAddress === 'string' ? obj.emailAddress.trim() : '';
          if (!email) return [];
          return [{
            email,
            name: typeof obj.name === 'string' && obj.name.trim() ? obj.name.trim() : undefined,
            contactId: typeof obj.contactId === 'string' && obj.contactId.trim() ? obj.contactId.trim() : undefined,
          }];
        }
        return [];
      });
    }
    if (typeof v === 'string' && v.trim())
      return v.split(',').map((s) => ({ email: s.trim() })).filter((a) => a.email);
    return [];
  }

  switch (activityTypeNorm) {
    case 'CALL':
      forms.CALL = {
        // metadata keys: "outcome", "direction", "duration" (short names)
        callOutcome: (field('callOutcome', 'outcome') || '') as CallFormData['callOutcome'],
        callDirection: (field('callDirection', 'direction') || '') as CallFormData['callDirection'],
        callNotes: cleanNote,
        callDurationMinutes: (() => {
          // meetingDurationSeconds first — matches what the timeline displays
          const s = numField('meetingDurationSeconds', 'callDurationSeconds', 'duration');
          return s !== undefined ? String(Math.round(s / 60)) : '';
        })(),
        occurredAt: occurredLocal,
      };
      break;
    case 'EMAIL': {
      const emailRecipients = toAttendeeItems(m.attendees).length > 0
        ? toAttendeeItems(m.attendees)
        : toAttendeeItems(a.attendees);
      forms.EMAIL = {
        subject: field('subject') || extractBody(rawNote),
        emailBody: cleanNote,
        emailDirection: (field('emailDirection', 'direction') || '') as EmailFormData['emailDirection'],
        occurredAt: occurredLocal,
        attendees: emailRecipients,
      };
      break;
    }
    case 'MEETING': {
      const validAttendees = toAttendeeItems(m.attendees).length > 0
        ? toAttendeeItems(m.attendees)
        : toAttendeeItems(a.attendees);
      const durationMinutes = (() => {
        const mins = numField('meetingDurationMinutes');
        if (mins !== undefined) return String(Math.round(mins));
        const secs = numField('meetingDurationSeconds', 'duration');
        if (secs !== undefined) return String(Math.round(secs / 60));
        // Fallback: calculate from startTime/endTime
        const start = str(m.meetingStartTime ?? m.startTime ?? a.meetingStartTime ?? a.startTime);
        const end = str(m.endTime ?? a.endTime);
        if (start && end) {
          const diff = new Date(end).getTime() - new Date(start).getTime();
          if (!isNaN(diff) && diff > 0) return String(Math.round(diff / 60000));
        }
        return '';
      })();
      forms.MEETING = {
        subject: field('subject', 'title', 'meetingTitle', 'name'),
        meetingOutcome: (field('meetingOutcome', 'outcome') || '') as MeetingFormData['meetingOutcome'],
        meetingStartTime: localFromIso(
          m.meetingStartTime ?? m.startTime ?? a.meetingStartTime ?? a.startTime ?? activity.occurredAt ?? a.timestamp
        ),
        meetingDurationMinutes: durationMinutes,
        meetingNotes: cleanNote,
        attendees: validAttendees,
      };
      break;
    }
    case 'DM':
    case 'MESSAGE':
      // subject is top-level; note holds the message body
      forms.DM = { subject: field('subject'), body: cleanNote, occurredAt: occurredLocal, linkedinUrl: field('linkedinUrl', 'linkedin', 'linkedinurl') };
      break;
    case 'NOTE':
      forms.NOTE = { body: cleanNote, occurredAt: occurredLocal };
      break;
    case 'TASK':
      forms.TASK = {
        body: cleanNote,
        dueDate: dateOnly(m.dueDate ?? m.due_date ?? m.deadline ?? a.dueDate ?? a.due_date ?? a.deadline),
        isCompleted: (m.isCompleted ?? m.is_completed ?? a.isCompleted ?? a.is_completed) === true,
        occurredAt: localFromIso(activity.occurredAt ?? a.timestamp ?? m.occurredAt),
      };
      break;
  }
  return forms;
}

/** Map an activity type to the create-dialog tab it edits under (MESSAGE folds into DM). */
export function tabForActivityType(type: string): CreateActivityTab {
  const t = (type || '').toUpperCase();
  if (t === 'MESSAGE') return 'DM';
  if (t === 'CALL' || t === 'EMAIL' || t === 'MEETING' || t === 'DM' || t === 'NOTE' || t === 'TASK') return t;
  return 'NOTE';
}

/** A value worth overriding a base field with — skips null/undefined/empty string/empty array/empty object. */
function isMeaningful(v: unknown): boolean {
  if (v === null || v === undefined) return false;
  if (typeof v === 'string') return v.trim() !== '';
  if (Array.isArray(v)) return v.length > 0;
  if (typeof v === 'object') return Object.keys(v as object).length > 0;
  return true;
}

/** Returns true when an array contains at least one non-empty string (valid email list). */
function hasValidEmails(v: unknown): boolean {
  if (!Array.isArray(v) || v.length === 0) return false;
  return (v as unknown[]).some((e) => {
    if (typeof e === 'string') return e.trim().length > 0;
    if (e && typeof e === 'object') {
      const obj = e as Record<string, unknown>;
      return typeof obj.email === 'string' && obj.email.trim().length > 0;
    }
    return false;
  });
}

/**
 * Merge a C3D4E5F6 detail record over the (already-rich) timeline activity,
 * letting the detail fill gaps WITHOUT clobbering good list values with
 * empty/null/[] stubs (e.g. subject, note). Metadata is merged the same way.
 * Attendees are protected: only override if the full provides a valid email array.
 */
export function mergeActivity(base: ContactActivity, full: ContactActivity): ContactActivity {
  const out: Record<string, unknown> = { ...base };
  for (const [k, v] of Object.entries(full as Record<string, unknown>)) {
    if (k === 'metadata') continue;
    if (isMeaningful(v)) out[k] = v;
  }
  const meta: Record<string, unknown> = { ...(base.metadata || {}) };
  for (const [k, v] of Object.entries((full.metadata || {}) as Record<string, unknown>)) {
    if (k === 'attendees') {
      // Only override attendees if the full provides a non-empty valid email list.
      // C3D4E5F6 sometimes returns attendees as {}, [], null, or a non-string array
      // which would wipe out the valid list from the timeline payload.
      if (hasValidEmails(v)) meta[k] = v;
      // else: keep the base value untouched
      continue;
    }
    if (isMeaningful(v)) meta[k] = v;
  }
  out.metadata = meta;
  return out as ContactActivity;
}
