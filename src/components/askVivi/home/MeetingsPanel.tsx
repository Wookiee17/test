import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { CalendarPlus2 } from 'lucide-react';
import { useAgendaQuery } from './useAgendaQuery';
import { isPastMeeting, isNearOrActiveMeeting } from './agendaUtils';
import type { AgendaMeeting, AgendaResponse } from './types';

function formatTime(iso: string): string {
  try {
    return new Date(iso).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  } catch {
    return iso;
  }
}

function MeetingCard({ meeting }: { meeting: AgendaMeeting }) {
  const navigate = useNavigate();
  const [joined, setJoined] = useState(false);
  const canJoin = isNearOrActiveMeeting(meeting.start, meeting.end);

  const handleJoin = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (meeting.onlinemeetinglink) {
      const w = 900, h = 700;
      const left = Math.round(window.screenX + (window.outerWidth - w) / 2);
      const top = Math.round(window.screenY + (window.outerHeight - h) / 2);
      window.open(meeting.onlinemeetinglink, "meeting_join", `width=${w},height=${h},left=${left},top=${top},resizable=yes,scrollbars=yes`);
    }
    setJoined(true);
  };

  const handleStop = (e: React.MouseEvent) => {
    e.stopPropagation();
    setJoined(false);
  };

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
      {canJoin && (
        <div className="flex-shrink-0 ml-2">
          {joined ? (
            <button
              onClick={handleStop}
              className="px-2 py-1 text-xs font-medium rounded bg-red-100 text-red-600 hover:bg-red-200 border border-red-200 transition-colors"
            >
              Stop
            </button>
          ) : (
            <button
              onClick={handleJoin}
              className="px-2 py-1 text-xs font-medium rounded bg-[#6264A7] text-white hover:bg-[#4f5196] transition-colors"
            >
              Join
            </button>
          )}
        </div>
      )}
    </div>
  );
}

interface MeetingsPanelProps {
  date?: string;
  agendaData?: AgendaResponse;
  agendaLoading?: boolean;
}

export function MeetingsPanel({ date, agendaData, agendaLoading }: MeetingsPanelProps) {
  const query = useAgendaQuery(date);
  const data = agendaData !== undefined ? agendaData : query.data;
  const isLoading = agendaLoading !== undefined ? agendaLoading : query.isLoading;
  const meetings = data?.meetings?.filter((m) => !isPastMeeting(m.end));

  return (
    <div className="flex-1 min-h-0 flex flex-col gap-2">
      {isLoading ? (
        <div className="flex flex-col gap-2">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-14 rounded-lg bg-muted animate-pulse" />
          ))}
        </div>
      ) : !meetings || meetings.length === 0 ? (
        <div className="flex flex-col items-center justify-center gap-2 py-3 text-muted-foreground">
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
