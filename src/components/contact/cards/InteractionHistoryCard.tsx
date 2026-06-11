import { useCallback, useEffect, useMemo, useState } from "react";
import { Mail20Regular, Chat20Regular, CalendarLtr20Regular, Video20Regular, Mic20Regular, Call20Regular } from "@fluentui/react-icons";
import { formatDistanceToNow, differenceInHours, differenceInDays, format } from "date-fns";
import { API_BASE_URL } from "@/lib/utils";
import { Contact } from "@/types";
import { useWebSocket } from "@/hooks/useWebSocket";
import { Switch } from "@/components/ui/switch";

type InteractionChannel = 'email' | 'dm' | 'meeting' | 'call' | 'videoNote' | 'voiceNote' | string;

interface InteractionHistoryCardProps {
  contactId: string;
  outreachCooldown?: string;
  showTimeline?: boolean;
  onTimelineChange?: (value: boolean) => void;
}

interface InteractionHistoryEntry {
  type: InteractionChannel;
  timestamp: string;
}

const INTERACTION_TYPE_KEYS = ["type", "channel", "interactionType", "interaction", "name", "lastType"];
const INTERACTION_TIME_KEYS = ["timestamp", "date", "time", "occurredOn", "sentOn", "lastTime", "createdAt", "updatedAt"];
const CHANNEL_KEYWORDS = [
  "email",
  "dm",
  "directmessage",
  "meeting",
  "call",
  "voice",
  "voicenote",
  "voicemessage",
  "video",
  "videonote",
  "videomessage",
  "message",
];

function getInteractionDetails(type: string): { Icon: any; color: string; label: string } {
  const normalizedType = type.toLowerCase().replace(/\s+/g, '');
  switch (normalizedType) {
    case 'email':
      return { Icon: Mail20Regular, color: '#EF4444', label: 'Mail' };
    case 'videonote':
      return { Icon: Video20Regular, color: '#F59E0B', label: 'Video Note' };
    case 'video':
      return { Icon: Video20Regular, color: '#F59E0B', label: 'Video' };
    case 'voicenote':
    case 'voicemessage':
      return { Icon: Mic20Regular, color: '#10B981', label: 'Voice Message' };
    case 'voice':
      return { Icon: Mic20Regular, color: '#10B981', label: 'Voice' };
    case 'meeting':
      return { Icon: CalendarLtr20Regular, color: '#8B5CF6', label: 'Meeting' };
    case 'dm':
    case 'directmessage':
      return { Icon: Chat20Regular, color: '#06B6D4', label: 'DM' };
    case 'call':
      return { Icon: Call20Regular, color: '#EC4899', label: 'Call' };
    default:
      return { Icon: Chat20Regular, color: '#6B7280', label: type };
  }
}

function getStageIndicator(cooldown?: string) {
  const COLORS = {
    STATUS: {
      SUCCESS: '#10B981',
      WARNING: '#F59E0B',
      ERROR: '#EF4444'
    }
  };

  let priorityColor: string | null = null;
  let statusTitle = '';

  if (!cooldown) {
    priorityColor = COLORS.STATUS.SUCCESS;
    statusTitle = 'Future';
  } else {
    const now = new Date();
    const cooldownDate = new Date(cooldown);
    const daysDiff = Math.floor((cooldownDate.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));

    if (daysDiff < 0) {
      priorityColor = COLORS.STATUS.ERROR;
      statusTitle = 'Overdue';
    } else if (daysDiff <= 1) {
      priorityColor = COLORS.STATUS.WARNING;
      statusTitle = 'Due Today';
    } else {
      priorityColor = COLORS.STATUS.SUCCESS;
      statusTitle = 'Future';
    }
  }

  return { color: priorityColor, title: statusTitle };
}

function getInteractionTimeInfo(dateString: string) {
  const dateObj = new Date(dateString);
  const relativeLabel = formatDistanceToNow(dateObj, { addSuffix: true }).replace(/^about /, '').replace('less than a minute ago', '1 minute ago');
  const hoursDifference = Math.abs(differenceInHours(new Date(), dateObj));
  const showExactTime = hoursDifference < 24;
  const exactLabel = showExactTime ? format(dateObj, 'hh:mm a') : format(dateObj, 'MMM d, yyyy');
  return { relativeLabel, exactLabel, showExactTime };
}

function getInteractionRecencyColor(dateString: string): string {
  const days = differenceInDays(new Date(), new Date(dateString));
  if (days <= 5) return '#10B981';  // green  – 0–5 days
  if (days <= 30) return '#F59E0B'; // yellow – 6–30 days
  return '#EF4444';                 // red    – 31+ days
}

const looksLikeChannelKey = (key: string) => {
  const normalized = key.toLowerCase();
  return CHANNEL_KEYWORDS.some((candidate) => normalized.includes(candidate));
};

const normalizeInteractionHistoryResponse = (raw: unknown): InteractionHistoryEntry[] => {
  const entries = new Map<string, InteractionHistoryEntry>();

  const registerEntry = (typeValue: unknown, timestampValue: unknown) => {
    if (!typeValue || !timestampValue) return;

    const rawType = String(typeValue).trim();
    if (!rawType) return;
    const normalizedType = rawType.toLowerCase();

    const timestampString = typeof timestampValue === 'number'
      ? new Date(timestampValue).toISOString()
      : String(timestampValue).trim();

    if (!timestampString) return;
    const parsed = new Date(timestampString);
    if (isNaN(parsed.getTime())) return;

    const iso = parsed.toISOString();
    const key = `${normalizedType}|${iso}`;
    if (!entries.has(key)) {
      entries.set(key, { type: normalizedType, timestamp: iso });
    }
  };

  const handleValue = (value: unknown) => {
    if (value === null || value === undefined) return;

    if (Array.isArray(value)) {
      value.forEach(handleValue);
      return;
    }

    if (typeof value === 'object') {
      const obj = value as Record<string, unknown>;

      const typeField = INTERACTION_TYPE_KEYS.find((key) => typeof obj[key] === 'string' && obj[key]);
      const timeField = INTERACTION_TIME_KEYS.find((key) => obj[key] !== null && obj[key] !== undefined);
      if (typeField && timeField) {
        registerEntry(obj[typeField], obj[timeField]);
      }

      Object.entries(obj).forEach(([key, val]) => {
        if (typeof val === 'string' || typeof val === 'number') {
          if (looksLikeChannelKey(key)) {
            registerEntry(key, val);
          }
        } else {
          handleValue(val);
        }
      });
      return;
    }

    if (typeof value === 'string' || typeof value === 'number') {
      registerEntry('interaction', value);
    }
  };

  handleValue(raw);
  return Array.from(entries.values());
};

const TIMELINE_ENDPOINT = 'B9C4E2A7';

interface TimelineEntry {
  id: string;
  activityType: string;
  activityText: string;
  timestamp: string;
  source: string;
}

const BRAND_PURPLE = '#444791';

function getTimelineIcon(activityType: string, source: string, activityText: string) {
  const key = `${activityType} ${source} ${activityText}`.toLowerCase();
  if (key.includes('email') || key.includes('mail')) return { Icon: Mail20Regular, bg: '#EF4444' };
  if (key.includes('meeting') || key.includes('calendar')) return { Icon: CalendarLtr20Regular, bg: '#8B5CF6' };
  if (key.includes('call')) return { Icon: Call20Regular, bg: '#EC4899' };
  if (key.includes('video')) return { Icon: Video20Regular, bg: '#F59E0B' };
  if (key.includes('voice')) return { Icon: Mic20Regular, bg: '#10B981' };
  if (key.includes('dm') || key.includes('direct')) return { Icon: Chat20Regular, bg: '#06B6D4' };
  return { Icon: Chat20Regular, bg: BRAND_PURPLE };
}

function TimelineView({ contactId }: { contactId: string }) {
  const [timelineData, setTimelineData] = useState<TimelineEntry[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!contactId) return;

    let isCancelled = false;
    const controller = new AbortController();

    const fetchTimeline = async () => {
      setLoading(true);
      setError(null);

      try {
        const authToken = localStorage.getItem('authToken') || '';
        const response = await fetch(
          `${API_BASE_URL}/${TIMELINE_ENDPOINT}?contactId=${encodeURIComponent(contactId)}`,
          {
            method: 'GET',
            headers: {
              'Content-Type': 'application/json',
              authToken,
            },
            signal: controller.signal,
          }
        );

        if (!response.ok) {
          throw new Error(`Failed to load timeline (${response.status})`);
        }

        const json = await response.json();
        if (isCancelled) return;

        const entries = Array.isArray(json) ? json : (json.data ?? []);
        setTimelineData(entries);
      } catch (err) {
        if (isCancelled || (err as { name?: string }).name === 'AbortError') return;
        console.error('TimelineView - fetch error:', err);
        setError(err instanceof Error ? err.message : 'Unable to load timeline');
      } finally {
        if (!isCancelled) setLoading(false);
      }
    };

    fetchTimeline();

    return () => {
      isCancelled = true;
      controller.abort();
    };
  }, [contactId]);

  if (loading) {
    return (
      <div className="flex justify-center py-4">
        <span className="text-xs text-muted-foreground">Loading timeline…</span>
      </div>
    );
  }

  if (error) {
    return (
      <div className="text-xs text-red-500 py-2" role="alert">{error}</div>
    );
  }

  if (timelineData.length === 0) {
    return (
      <div className="rounded-lg border border-dashed border-teams-divider bg-teams-hover/20 p-4 text-xs text-muted-foreground">
        <p>No timeline entries found for this contact.</p>
      </div>
    );
  }

  return (
    <div className="overflow-y-auto max-h-[300px] pl-1">
      <div className="relative">
        {/* Vertical connector line */}
        <div className="absolute left-[11px] top-3 bottom-3 w-px bg-teams-divider" />

        {timelineData.map((entry) => {
          const relativeLabel = formatDistanceToNow(new Date(entry.timestamp), { addSuffix: true }).replace(/^about /, '').replace('less than a minute ago', '1 minute ago');
          const { Icon, bg } = getTimelineIcon(entry.activityType, entry.source, entry.activityText);

          return (
            <div key={entry.id} className="relative flex gap-3 py-2">
              {/* Icon node */}
              <div
                className="w-[22px] h-[22px] rounded-full flex items-center justify-center flex-shrink-0 z-10"
                style={{ backgroundColor: bg }}
              >
                <Icon className="w-3 h-3" style={{ color: '#fff' }} />
              </div>

              {/* Content */}
              <div className="flex-1 min-w-0 pt-0.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[13px] font-medium text-teams-foreground truncate">{entry.activityText}</span>
                  <span className="text-[11px] text-muted-foreground whitespace-nowrap flex-shrink-0">{relativeLabel}</span>
                </div>
                <span className="text-[10px] text-muted-foreground">{entry.source} · {format(new Date(entry.timestamp), 'MMM d, yyyy')}</span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export default function InteractionHistoryCard({ contactId, outreachCooldown, showTimeline: controlledTimeline, onTimelineChange }: InteractionHistoryCardProps) {
  const [interactions, setInteractions] = useState<InteractionHistoryEntry[] | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [reloadToken, setReloadToken] = useState(0);
  const [internalTimeline, setInternalTimeline] = useState(false);
  const showTimeline = controlledTimeline !== undefined ? controlledTimeline : internalTimeline;
  const setShowTimeline = (val: boolean) => {
    if (onTimelineChange) onTimelineChange(val);
    else setInternalTimeline(val);
  };

  const handleRealtimeContactUpdate = useCallback((updatedContact: Contact) => {
    if (updatedContact.id !== contactId) return;
    setReloadToken((t) => t + 1);
  }, [contactId]);

  useWebSocket({ onContactUpdated: handleRealtimeContactUpdate });

  useEffect(() => {
    if (!contactId || showTimeline) return;

    let isCancelled = false;
    const controller = new AbortController();

    const fetchInteractionHistory = async () => {
      setLoading(true);
      setError(null);
      setInteractions(null);

      try {
        const authToken = localStorage.getItem('authToken') || '';
        const response = await fetch(
          `${API_BASE_URL}/1F26265E/${encodeURIComponent(contactId)}`,
          {
            method: 'GET',
            headers: {
              accept: 'application/json',
              authToken,
            },
            signal: controller.signal,
          }
        );

        if (response.status === 404 || response.status === 204) {
          if (isCancelled) return;
          setInteractions([]);
          setError(null);
          return;
        }

        if (!response.ok) {
          throw new Error(`Failed to load interaction history (${response.status})`);
        }

        const text = await response.text();
        const json = text ? JSON.parse(text) : null;
        if (isCancelled) return;

        const normalized = normalizeInteractionHistoryResponse(json);
        setInteractions(normalized);
      } catch (err) {
        if (isCancelled || (err as { name?: string }).name === 'AbortError') {
          return;
        }
        console.error('InteractionHistoryCard - fetch error:', err);
        setError(err instanceof Error ? err.message : 'Unable to load interaction history');
        setInteractions([]);
      } finally {
        if (!isCancelled) {
          setLoading(false);
        }
      }
    };

    fetchInteractionHistory();

    return () => {
      isCancelled = true;
      controller.abort();
    };
  }, [contactId, reloadToken, showTimeline]);

  const stageIndicator = getStageIndicator(outreachCooldown);

  const sortedInteractions = useMemo(() => {
    if (!interactions) return [] as InteractionHistoryEntry[];
    return [...interactions].sort(
      (a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()
    );
  }, [interactions]);

  const hasData = sortedInteractions.length > 0;
  const latestInteraction = hasData ? sortedInteractions[0] : null;

  if (!contactId) {
    return null;
  }

  const renderLatestInteraction = () => {
    if (!latestInteraction) return null;

    const { Icon: LatestIcon, label } = getInteractionDetails(latestInteraction.type);
    const { relativeLabel, exactLabel, showExactTime } = getInteractionTimeInfo(latestInteraction.timestamp);
    const timestampLabel = showExactTime ? `${relativeLabel} • ${exactLabel}` : relativeLabel;
    const recencyColor = getInteractionRecencyColor(latestInteraction.timestamp);

    return (
      <div className={`flex items-center justify-between py-2${sortedInteractions.length > 1 ? ' border-b border-teams-border' : ''}`}>
        <div className="flex items-center gap-2" title={label}>
          <div
            className="w-3 h-3 rounded-full flex-shrink-0"
            style={{ backgroundColor: recencyColor }}
          />
          <LatestIcon primaryFill={recencyColor} className="w-4 h-4" aria-hidden="true" />
          <span className="text-[10px] uppercase tracking-wide text-muted-foreground/80" aria-hidden="true">Latest</span>
          <span className="sr-only">Latest {label}</span>
        </div>
        <span className="text-xs whitespace-nowrap" style={{ color: recencyColor }}>{timestampLabel}</span>
      </div>
    );
  };

  return (
    <div className="bg-teams-secondary p-4 rounded-lg border border-teams-border shadow-md mb-4">
      <div className="flex justify-between items-center mb-3">
        <h2 className="text-xs font-semibold text-teams-foreground">
          {showTimeline ? 'Timeline' : 'Interaction History'}
        </h2>
        <div className="flex items-center gap-2">
          {!showTimeline && error && (
            <button
              type="button"
              onClick={() => setReloadToken((token) => token + 1)}
              className="text-[10px] text-primary hover:underline"
            >
              Retry
            </button>
          )}
          <label className="flex items-center gap-1.5 cursor-pointer">
            <span className="text-[10px] text-muted-foreground">{showTimeline ? 'Timeline' : 'History'}</span>
            <Switch
              checked={showTimeline}
              onCheckedChange={setShowTimeline}
              className="h-4 w-7 data-[state=unchecked]:bg-input [&>span]:h-3 [&>span]:w-3 [&>span]:data-[state=checked]:translate-x-3"
              style={showTimeline ? { backgroundColor: BRAND_PURPLE } : undefined}
            />
          </label>
        </div>
      </div>

      {showTimeline ? (
        <TimelineView contactId={contactId} />
      ) : (
        <>
          {loading && (
            <div className="flex justify-center py-4">
              <span className="text-xs text-muted-foreground">Loading interactions…</span>
            </div>
          )}

          {!loading && error && (
            <div className="text-xs text-red-500 py-2" role="alert">
              {error}
            </div>
          )}

          {!loading && !error && hasData && (
            <div className="space-y-3">
              {renderLatestInteraction()}

              {sortedInteractions.slice(1).map((entry) => {
                const { Icon: ChannelIcon, label: channelLabel } = getInteractionDetails(entry.type);
                const { relativeLabel: channelRelative, exactLabel: channelExact, showExactTime: channelShowExact } = getInteractionTimeInfo(entry.timestamp);
                const channelTimestamp = channelShowExact ? `${channelRelative} • ${channelExact}` : channelRelative;
                return (
                  <div key={`${entry.type}-${entry.timestamp}`} className="flex items-center justify-between py-1">
                    <div className="flex items-center gap-2" title={channelLabel}>
                      <ChannelIcon primaryFill="#10B981" className="w-4 h-4" aria-hidden="true" />
                      <span className="sr-only">{channelLabel}</span>
                    </div>
                    <span className="text-xs whitespace-nowrap" style={{ color: '#10B981' }}>{channelTimestamp}</span>
                  </div>
                );
              })}
            </div>
          )}

          {!loading && !error && !hasData && (
            <div className="rounded-lg border border-dashed border-teams-divider bg-teams-hover/20 p-4 text-xs text-muted-foreground">
              <p>No interactions have been recorded for this contact yet.</p>
              <p className="mt-1 text-[11px] text-muted-foreground/80">
                Once an email, DM, meeting, or call is logged it will appear here automatically.
              </p>
            </div>
          )}
        </>
      )}
    </div>
  );
}
