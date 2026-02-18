import { Mail20Regular, Chat20Regular, CalendarLtr20Regular, Video20Regular, Mic20Regular, Call20Regular } from "@fluentui/react-icons";
import { formatDistanceToNow, differenceInHours, format } from "date-fns";
import { Contact } from "@/types";

type InteractionChannel = 'email' | 'dm' | 'meeting' | 'call' | 'videoNote' | 'voiceNote';

interface InteractionHistoryCardProps {
  contact: Contact;
}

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
      return { Icon: Mic20Regular, color: '#10B981', label: 'Voice Note' };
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

function getStageIndicator(contact: Contact) {
  const COLORS = {
    STATUS: {
      SUCCESS: '#10B981',
      WARNING: '#F59E0B', 
      ERROR: '#EF4444'
    }
  };

  const cooldown = contact.outreachCooldown;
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
  const relativeLabel = formatDistanceToNow(dateObj, { addSuffix: true });
  const hoursDifference = Math.abs(differenceInHours(new Date(), dateObj));
  const showExactTime = hoursDifference < 24;
  const exactLabel = showExactTime ? format(dateObj, 'hh:mm a') : format(dateObj, 'MMM d, yyyy');
  return { relativeLabel, exactLabel, showExactTime };
}

function getChannelInteractions(contact: Contact): Array<{ type: InteractionChannel; date: string }> {
  if (!contact.lastActivityTime) return [];
  const CHANNEL_ORDER: InteractionChannel[] = ['email', 'dm', 'voiceNote', 'videoNote', 'call', 'meeting'];
  const entries: Array<{ type: InteractionChannel; date: string }> = [];
  CHANNEL_ORDER.forEach((channel) => {
    const timestamp = contact.lastActivityTime?.[channel];
    if (timestamp) {
      entries.push({ type: channel, date: timestamp });
    }
  });
  return entries;
}

export default function InteractionHistoryCard({ contact }: InteractionHistoryCardProps) {
  console.log('InteractionHistoryCard - Contact data:', {
    id: contact.id,
    displayName: contact.displayName,
    lastActivityTime: contact.lastActivityTime,
    hasLastActivityTime: !!contact.lastActivityTime
  });

  const stageIndicator = getStageIndicator(contact);
  const channelInteractions = getChannelInteractions(contact);
  const hasChannelData = channelInteractions.length > 0;

  console.log('InteractionHistoryCard - Processing:', {
    stageIndicator,
    channelInteractionsCount: channelInteractions.length,
    hasChannelData,
    channelInteractions: channelInteractions.map(ci => ({ type: ci.type, date: ci.date }))
  });

  if (!hasChannelData) {
    return (
      <div className="bg-teams-secondary p-4 rounded-lg border border-teams-border shadow-md mb-4">
        <div className="flex justify-between items-center mb-3">
          <h2 className="text-xs font-semibold text-teams-foreground">Interaction History</h2>
        </div>
        <div className="flex items-center gap-2">
          {stageIndicator.color && (
            <div
              className="w-3 h-3 rounded-full flex-shrink-0"
              style={{ backgroundColor: stageIndicator.color }}
            />
          )}
          <span className="text-xs text-muted-foreground">No interactions recorded yet</span>
        </div>
      </div>
    );
  }

  // Get latest interaction
  const sortedInteractions = [...channelInteractions].sort((a, b) =>
    new Date(b.date).getTime() - new Date(a.date).getTime()
  );
  const latestInteraction = sortedInteractions[0];

  if (!latestInteraction) {
    return (
      <div className="bg-teams-secondary p-4 rounded-lg border border-teams-border shadow-md mb-4">
        <div className="flex justify-between items-center mb-3">
          <h2 className="text-xs font-semibold text-teams-foreground">Interaction History</h2>
        </div>
        <div className="flex items-center gap-2">
          {stageIndicator.color && (
            <div
              className="w-3 h-3 rounded-full flex-shrink-0"
              style={{ backgroundColor: stageIndicator.color }}
            />
          )}
          <span className="text-xs text-muted-foreground">No interactions recorded yet</span>
        </div>
      </div>
    );
  }

  const { Icon: LatestIcon, color, label } = getInteractionDetails(latestInteraction.type);
  const { relativeLabel, exactLabel, showExactTime } = getInteractionTimeInfo(latestInteraction.date);
  const timestampLabel = showExactTime ? `${relativeLabel} • ${exactLabel}` : relativeLabel;
  const latestColor = stageIndicator.color ?? color;

  return (
    <div className="bg-teams-secondary p-4 rounded-lg border border-teams-border shadow-md mb-4">
      <div className="flex justify-between items-center mb-3">
        <h2 className="text-xs font-semibold text-teams-foreground">Interaction History</h2>
      </div>
      <div className="space-y-3">
        {/* Latest interaction */}
        <div className="flex items-center justify-between py-2 border-b border-teams-border">
          <div className="flex items-center gap-2" title={label}>
            {stageIndicator.color && (
              <div
                className="w-3 h-3 rounded-full flex-shrink-0"
                style={{ backgroundColor: stageIndicator.color }}
              />
            )}
            <LatestIcon primaryFill={latestColor} className="w-4 h-4" aria-hidden="true" />
            <span className="text-[10px] uppercase tracking-wide text-muted-foreground/80" aria-hidden="true">Latest</span>
            <span className="sr-only">Latest {label}</span>
          </div>
          <span className="text-xs text-muted-foreground/70">{timestampLabel}</span>
        </div>

        {/* All interactions */}
        {[...channelInteractions]
          .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
          .map((entry) => {
            const { Icon: ChannelIcon, color: channelColor, label: channelLabel } = getInteractionDetails(entry.type);
            const { relativeLabel: channelRelative, exactLabel: channelExact, showExactTime: channelShowExact } = getInteractionTimeInfo(entry.date);
            const channelTimestamp = channelShowExact ? `${channelRelative} • ${channelExact}` : channelRelative;
            const appliedChannelColor = stageIndicator.color ?? channelColor;
            return (
              <div key={`${entry.type}-${entry.date}`} className="flex items-center justify-between py-1">
                <div className="flex items-center gap-2" title={channelLabel}>
                  <ChannelIcon primaryFill={appliedChannelColor} className="w-4 h-4" aria-hidden="true" />
                  <span className="sr-only">{channelLabel}</span>
                </div>
                <span className="text-xs text-muted-foreground/70 whitespace-nowrap">{channelTimestamp}</span>
              </div>
            );
          })}
      </div>
    </div>
  );
}
