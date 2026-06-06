// Timeline shared types for ContactTimelineFeed and sub-components
import type { ContactActivity } from '@/api/activityApi';

export type TimelineActivityItemType =
  | 'interaction'        // From API B9C4E2A7: DMs, calls, voice notes, video notes, email log, meeting log
  | 'email-card'         // From API F9F0A1B2: rich email card
  | 'meeting-card'       // From API ADF2E767: rich past meeting card
  | 'upcoming-meeting';  // Reserved for future upcoming meetings API

// ─── Payload types ───────────────────────────────────────────────────────────

export interface InteractionPayload {
  source: 'B9C4E2A7';
  interactionType: string; // 'email' | 'dm' | 'meeting' | 'call' | 'voiceNote' | 'videoNote' | ...
  activityText?: string;
  activityType?: string;
  sourceLabel?: string;
  providerId?: string;
  // SAL-600: present only for rep-logged contact_activity rows that can be edited/deleted.
  activityId?: string;
  isManual?: boolean;
  activity?: ContactActivity; // pre-fill source for the edit form
  raw: Record<string, unknown>;
}

export type RawEmail = {
  id?: string | number;
  Id?: string | number;
  microsoft_mail_id?: string;
  subject?: string;
  Subject?: string;
  from?: string;
  From?: string;
  to?: unknown;
  To?: unknown;
  receivedAt?: string;
  ReceivedAt?: string;
  date?: string;
  Date?: string;
  bodyPreview?: string;
  BodyPreview?: string;
  textBody?: string;
  TextBody?: string;
  htmlBody?: string;
  HtmlBody?: string;
  body?: unknown;
  Body?: unknown;
  content?: unknown;
  Content?: unknown;
  hasAttachments?: boolean;
  HasAttachments?: boolean;
  providerId?: string;
  providerid?: string;
  ProviderId?: string;
  provider?: { id?: string };
  direction?: string;
  Direction?: string;
  replies?: RawEmail[];
} & Record<string, unknown>;

export interface EmailPayload {
  id: string;
  subject: string;
  from: string;
  receivedAt: string;
  bodyPreview: string;
  hasAttachments: boolean;
  replyCount: number;
  direction: 'sent' | 'received';
  providerId?: string;
  raw: RawEmail;
}

export interface EventAttendee {
  id: string;
  eventid: string;
  name?: string;
  email: string;
  isorganizer?: boolean;
  isuser?: boolean;
  contactid?: string;
  profileimage?: string;
}

export interface RawMeeting {
  id: string;
  eventid: string;
  subject: string;
  start: string;
  end: string;
  location?: string;
  onlinemeetinglink?: string;
  providerid?: string | null;
  eventAttendees: EventAttendee[];
}

export interface MeetingPayload {
  id: string;
  subject: string;
  start: string;
  end: string;
  location?: string;
  isOnline: boolean;
  attendeeCount: number;
  providerId?: string;
  raw: RawMeeting;
}

// ─── Unified feed item ────────────────────────────────────────────────────────

export interface TimelineActivityItem {
  id: string;
  type: TimelineActivityItemType;
  timestamp: string; // ISO 8601
  isPast: boolean;
  payload: InteractionPayload | EmailPayload | MeetingPayload;
}

// ─── Hook return type ─────────────────────────────────────────────────────────

export interface ContactTimelineState {
  pastItems: TimelineActivityItem[];
  upcomingItems: TimelineActivityItem[];
  isLoading: boolean;
  pendingLoaders: {
    interactions: boolean;
    emails: boolean;
    meetings: boolean;
  };
  errors: {
    interaction: string | null;
    emails: string | null;
    meetings: string | null;
  };
  hasMoreEmails: boolean;
  loadMoreEmails: () => void;
  refresh: () => void;
}
