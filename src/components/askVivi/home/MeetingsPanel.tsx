import { useNavigate } from 'react-router-dom';
import { CalendarPlus2 } from 'lucide-react';
import { useAgendaQuery } from './useAgendaQuery';
import { isPastMeeting } from './agendaUtils';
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
    <div className="flex flex-col gap-2 flex-1 min-h-0">
      {isLoading ? (
        <div className="flex flex-col gap-2 flex-1 min-h-0">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-14 rounded-lg bg-muted animate-pulse" />
          ))}
        </div>
      ) : !meetings || meetings.length === 0 ? (
        <div className="flex flex-col items-center justify-center flex-1 min-h-0 gap-2 text-muted-foreground">
          <span className="opacity-40"><CalendarPlus2 className="w-4 h-4 text-[#6264A7]" /></span>
          <p className="text-xs">No meetings today</p>
        </div>
      ) : (
        <div className="flex flex-col gap-2 overflow-y-auto max-h-[312px] scrollbar-none">
          {meetings.map((meeting) => (
            <MeetingCard key={meeting.id} meeting={meeting} />
          ))}
        </div>
      )}
    </div>
  );
}
