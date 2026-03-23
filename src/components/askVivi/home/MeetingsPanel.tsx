import { useNavigate } from 'react-router-dom';
import { CalendarPlus2, Video } from 'lucide-react';
import { useAgendaQuery } from './useAgendaQuery';
import type { AgendaMeeting } from './types';

function formatTime(iso: string): string {
  try {
    return new Date(iso).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  } catch {
    return iso;
  }
}

/** Extract Teams/meet join link from description HTML when onlinemeetinglink is null */
function extractMeetingLink(meeting: AgendaMeeting): string | null {
  if (meeting.onlinemeetinglink) return meeting.onlinemeetinglink;
  if (!meeting.description) return null;
  const match = meeting.description.match(/https:\/\/teams\.microsoft\.com\/meet\/[^\s"<]+/);
  return match?.[0] ?? null;
}

function MeetingCard({ meeting }: { meeting: AgendaMeeting }) {
  const navigate = useNavigate();
  const joinLink = extractMeetingLink(meeting);

  return (
    <div
      onClick={() => navigate(`/m/${meeting.id}`)}
      className="flex items-center justify-between p-3 rounded-lg bg-muted hover:bg-teams-hover cursor-pointer border border-border/50 teams-transition"
    >
      <div className="flex items-start gap-2 min-w-0">
        <CalendarPlus2 className="w-4 h-4 text-[#6264A7] flex-shrink-0 mt-0.5" />
        <div className="min-w-0">
          <p className="font-medium text-sm truncate">
            {meeting.subject || 'Untitled Meeting'}
          </p>
          <p className="text-xs text-muted-foreground">
            {formatTime(meeting.start)} – {formatTime(meeting.end)}
          </p>
        </div>
      </div>
      {joinLink && (
        <button
          onClick={(e) => {
            e.stopPropagation();
            window.open(joinLink, '_blank');
          }}
          className="ml-2 flex-shrink-0 bg-[#444791] hover:bg-[#6264A7] text-white text-xs px-2 py-1 rounded flex items-center gap-1 teams-transition"
        >
          <Video className="w-3 h-3" />
          Join
        </button>
      )}
    </div>
  );
}

export function MeetingsPanel({ date }: { date?: string }) {
  const { data, isLoading, isError } = useAgendaQuery(date);
  const meetings = data?.meetings;

  return (
    <div className="flex flex-col gap-2 flex-1 min-h-0">
      {isLoading ? (
        <div className="flex flex-col gap-2 flex-1 min-h-0">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-14 rounded-lg bg-muted animate-pulse" />
          ))}
        </div>
      ) : isError || !meetings || meetings.length === 0 ? (
        <div className="flex flex-col items-center justify-center flex-1 min-h-0 gap-2 text-muted-foreground">
          <span className="opacity-40"><CalendarPlus2 className="w-4 h-4 text-[#6264A7]" /></span>
          <p className="text-xs">No meetings today</p>
        </div>
      ) : (
        <div className="flex flex-col gap-2 overflow-y-auto flex-1 min-h-0 scrollbar-none">
          {meetings.map((meeting) => (
            <MeetingCard key={meeting.id} meeting={meeting} />
          ))}
        </div>
      )}
    </div>
  );
}
