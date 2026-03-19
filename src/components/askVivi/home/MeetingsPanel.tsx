import { useNavigate } from 'react-router-dom';
import { CalendarLtr20Regular, VideoRegular } from '@fluentui/react-icons';
import { useAgendaQuery } from './useAgendaQuery';
import type { AgendaMeeting } from './types';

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
        <CalendarLtr20Regular className="w-4 h-4 text-[#6264A7] flex-shrink-0 mt-0.5" />
        <div className="min-w-0">
          <p className="font-medium text-sm truncate">
            {meeting.subject || 'Untitled Meeting'}
          </p>
          <p className="text-xs text-muted-foreground">
            {formatTime(meeting.start)} – {formatTime(meeting.end)}
          </p>
        </div>
      </div>
      {meeting.onlinemeetinglink && (
        <button
          onClick={(e) => {
            e.stopPropagation();
            window.open(meeting.onlinemeetinglink!, '_blank');
          }}
          className="ml-2 flex-shrink-0 bg-[#444791] hover:bg-[#6264A7] text-white text-xs px-2 py-1 rounded flex items-center gap-1 teams-transition"
        >
          <VideoRegular className="w-3 h-3" />
          Join
        </button>
      )}
    </div>
  );
}

export function MeetingsPanel() {
  const { data: meetings, isLoading, isError } = useAgendaQuery();

  if (isLoading) {
    return (
      <div className="flex flex-col gap-2">
        {[1, 2, 3].map((i) => (
          <div key={i} className="h-14 rounded-lg bg-muted animate-pulse" />
        ))}
      </div>
    );
  }

  if (isError) {
    return (
      <p className="text-muted-foreground text-xs text-center py-4">
        Could not load meetings
      </p>
    );
  }

  if (!meetings || meetings.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-6 gap-2 text-muted-foreground">
        <CalendarLtr20Regular className="w-8 h-8 opacity-40" />
        <p className="text-xs">No meetings today</p>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-2 overflow-y-auto max-h-[300px]">
      {meetings.map((meeting) => (
        <MeetingCard key={meeting.id} meeting={meeting} />
      ))}
    </div>
  );
}
