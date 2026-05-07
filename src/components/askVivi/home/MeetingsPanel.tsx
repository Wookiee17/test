import { useState, useEffect, useRef, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { CalendarPlus2, Mic } from 'lucide-react';
import { useAgendaQuery } from './useAgendaQuery';
import { isPastMeeting, isWithin15MinWindow, getJoinAvailableTooltip } from './agendaUtils';
import { extractMeetingUrl } from './meetingUtils';
import { API_BASE_URL, API_ENDPOINTS, cn } from '@/lib/utils';
import { config } from '@/config/env';
import { trackEvent } from '@/utils/tracking';
import { useToast } from '@/hooks/use-toast';
import type { AgendaMeeting, AgendaResponse } from './types';
import type { PlaybookModel, PlaybookResponseModel } from '@/types';

// T002: ButtonState enum for the three meeting card button states
type ButtonState = 'idle' | 'joining' | 'listening';

function formatTime(iso: string): string {
  try {
    return new Date(iso).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  } catch {
    return iso;
  }
}

// T003: Removed joiningMeetingId and onJoin — state is now managed per-card
interface MeetingCardProps {
  meeting: AgendaMeeting;
  playbooks: PlaybookModel[];
}

function MeetingCard({ meeting, playbooks }: MeetingCardProps) {
  const navigate = useNavigate();
  const { toast } = useToast();
  const [showPicker, setShowPicker] = useState(false);
  const pickerRef = useRef<HTMLDivElement>(null);

  // T005 [US1]: Initialize from localStorage — synchronous lazy init prevents flash on refresh (FR-005, US3)
  const [buttonState, setButtonState] = useState<ButtonState>(() =>
    localStorage.getItem(`recording_${meeting.id}`) === 'true' ? 'listening' : 'idle'
  );

  const joinable = isWithin15MinWindow(meeting.start, meeting.end);
  const joinTooltip = joinable ? undefined : getJoinAvailableTooltip(meeting.start);

  // Close picker on click outside
  useEffect(() => {
    if (!showPicker) return;
    const handleClickOutside = (e: MouseEvent) => {
      if (pickerRef.current && !pickerRef.current.contains(e.target as Node)) {
        setShowPicker(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [showPicker]);

  const openMeetingWindow = (url: string) => {
    const w = 900, h = 700;
    const left = Math.round(window.screenX + (window.outerWidth - w) / 2);
    const top = Math.round(window.screenY + (window.outerHeight - h) / 2);
    window.open(url, 'meeting_join', `width=${w},height=${h},left=${left},top=${top},resizable=yes,scrollbars=yes`);
  };

  // T007 [US1]: setButtonState replaces onJoin; transitions joining → listening on success, idle on API failure
  const launchMeeting = useCallback(async (selectedPlaybook: PlaybookModel | null) => {
    setButtonState('joining');

    const meetingUrl = extractMeetingUrl(meeting.description || '', meeting.onlinemeetinglink || undefined);

    if (meetingUrl) {
      openMeetingWindow(meetingUrl);
    }

    const envCode = config.app.isProd ? 'P' : config.app.isStaging ? 'S' : 'D';
    const deepLinkUrl = `saleslifeaiapp://start?email=${localStorage.getItem('email')}&token=${localStorage.getItem('authToken')}&env=${envCode}`;
    try {
      window.open(deepLinkUrl, '_blank');
      const link = document.createElement('a');
      link.href = deepLinkUrl;
      link.click();
    } catch (e) {
      console.error('Error opening recorder app:', e);
    }

    localStorage.setItem(`recording_${meeting.id}`, 'true');
    localStorage.setItem('callId', meeting.id);

    trackEvent({
      page: 'homepage',
      element: 'join_button',
      pageAction: 'homepage_meeting_join',
      meetingId: meeting.id,
      meetingName: meeting.subject,
      has_meeting_url: !!meetingUrl,
      playbook_id: selectedPlaybook?.id || '',
    });

    if (selectedPlaybook) {
      localStorage.setItem(`playbook_${meeting.id}`, selectedPlaybook.id);
      try {
        const response = await fetch(
          `${API_BASE_URL}/36946D9B?playbookId=${selectedPlaybook.id}&meetingId=${meeting.id}`,
          {
            method: 'POST',
            headers: {
              authToken: localStorage.getItem('authToken') || '',
              'Content-Type': 'application/json',
            },
          }
        );
        if (!response.ok) throw new Error('Failed to start recording');
        const data = await response.json();
        if (data.callId && data.callId !== '00000000-0000-0000-0000-000000000000') {
          localStorage.setItem('callId', data.callId);
        }
        setButtonState('listening');
      } catch (error) {
        console.error('Error starting recording:', error);
        // T012 [US3]: removeItem (not setItem false) so refresh shows idle
        localStorage.removeItem(`recording_${meeting.id}`);
        setButtonState('idle');
        toast({
          title: 'Recording failed to start',
          description: 'Could not connect to the recording service. Please try again.',
          variant: 'destructive',
        });
      }
    } else {
      setButtonState('listening');
    }
  }, [meeting, toast]);

  // T006 [US1]: Guard uses buttonState instead of isJoining
  const handleJoinClick = useCallback((e: React.MouseEvent) => {
    e.stopPropagation();
    if (buttonState !== 'idle' || !joinable) return;

    if (playbooks.length === 0) {
      toast({
        title: 'No playbooks available',
        description: 'Please add a playbook to enable full recording features.',
        variant: 'destructive',
      });
      launchMeeting(null);
      return;
    }

    if (playbooks.length === 1) {
      launchMeeting(playbooks[0]);
      return;
    }

    setShowPicker(true);
  }, [buttonState, joinable, playbooks, launchMeeting, toast]);

  // T009 [US2]: Stop deep link + clear localStorage + reset state (FR-003, FR-006)
  const handleStopClick = useCallback((e: React.MouseEvent) => {
    e.stopPropagation();
    const url = 'saleslifeaiapp://stop';
    window.open(url, '_blank');
    const link = document.createElement('a');
    link.href = url;
    link.click();
    // T012 [US3]: removeItem ensures subsequent refreshes show idle
    localStorage.removeItem(`recording_${meeting.id}`);
    if (localStorage.getItem('callId') === meeting.id) {
      localStorage.removeItem('callId');
    }
    setButtonState('idle');
    // T013: Analytics tracking for stop action
    trackEvent({
      page: 'homepage',
      element: 'stop_button',
      pageAction: 'homepage_meeting_stop',
      meetingId: meeting.id,
      meetingName: meeting.subject,
    });
  }, [meeting]);

  const handlePickerSelect = useCallback((e: React.MouseEvent, playbook: PlaybookModel) => {
    e.stopPropagation();
    setShowPicker(false);
    launchMeeting(playbook);
  }, [launchMeeting]);

  return (
    <div
      onClick={() => navigate(`/m/${meeting.id}`)}
      className="flex items-center justify-between p-3 rounded-lg bg-muted hover:bg-teams-hover cursor-pointer border border-border/50 teams-transition relative"
    >
      <div className="flex items-start gap-2 min-w-0 flex-1">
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

      {/* T008 [US1], T010 [US2]: Three-state button — idle/joining/listening */}
      <span
        title={buttonState === 'idle' ? joinTooltip : undefined}
        className="flex-shrink-0 ml-2"
      >
        <button
          onClick={buttonState === 'listening' ? handleStopClick : handleJoinClick}
          disabled={buttonState === 'joining' || (buttonState === 'idle' && !joinable)}
          className={cn(
            'flex items-center gap-1 px-3 py-1 rounded-md text-xs font-medium transition-colors',
            buttonState === 'joining'
              ? 'bg-red-600 text-white opacity-80 cursor-not-allowed'
              : buttonState === 'listening'
              ? 'bg-red-600 text-white hover:opacity-90'
              : !joinable
              ? 'bg-muted text-muted-foreground border border-border cursor-not-allowed opacity-60'
              : 'bg-teams-icon-hover text-white hover:opacity-90'
          )}
        >
          <Mic className="w-3 h-3" />
          {buttonState === 'joining' ? 'Joining...' : buttonState === 'listening' ? 'Stop Listening' : 'Join'}
        </button>
      </span>

      {/* Playbook picker dropdown */}
      {showPicker && (
        <div
          ref={pickerRef}
          onClick={(e) => e.stopPropagation()}
          className="absolute right-0 top-full mt-1 z-20 bg-card border border-input rounded-lg shadow-lg overflow-hidden min-w-[180px]"
        >
          <div className="py-1 max-h-48 overflow-y-auto">
            <div className="px-3 py-1.5 text-xs text-muted-foreground font-medium border-b border-border/50">
              Select Playbook
            </div>
            {playbooks.map((pb) => (
              <button
                key={pb.id}
                onClick={(e) => handlePickerSelect(e, pb)}
                className="w-full text-left px-3 py-2 text-xs hover:bg-muted transition-colors truncate"
              >
                {pb.name}
              </button>
            ))}
          </div>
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

// T004: Removed joiningMeetingId state and onJoin callback — state moved into MeetingCard
export function MeetingsPanel({ date, agendaData, agendaLoading }: MeetingsPanelProps) {
  const query = useAgendaQuery(date);
  const data = agendaData !== undefined ? agendaData : query.data;
  const isLoading = agendaLoading !== undefined ? agendaLoading : query.isLoading;
  const meetings = data?.meetings?.filter((m) => !isPastMeeting(m.end));

  const [playbooks, setPlaybooks] = useState<PlaybookModel[]>([]);

  // Fetch playbooks once on mount
  useEffect(() => {
    const fetchPlaybooks = async () => {
      try {
        const token = localStorage.getItem('authToken');
        const response = await fetch(`${API_BASE_URL}/${API_ENDPOINTS.GET_PLAYBOOKS}`, {
          method: 'GET',
          headers: {
            authToken: token || '',
            'Content-Type': 'application/json',
          },
        });
        if (!response.ok) {
          setPlaybooks([]);
          return;
        }
        const result: PlaybookResponseModel = await response.json();
        setPlaybooks(result.data || []);
      } catch {
        setPlaybooks([]);
      }
    };
    fetchPlaybooks();
  }, []);

  return (
    <div className="flex-1 min-h-0 flex flex-col gap-2">
      {isLoading ? (
        <div className="flex flex-col gap-2">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-14 rounded-lg bg-muted animate-pulse" />
          ))}
        </div>
      ) : !meetings || meetings.length === 0 ? (
        <div className="flex-1 flex flex-col items-center justify-center gap-2 text-muted-foreground">
          <span className="opacity-40"><CalendarPlus2 className="w-4 h-4 text-[#6264A7]" /></span>
          <p className="text-xs">No meetings today</p>
        </div>
      ) : (
        <div className="flex flex-col gap-2 overflow-y-auto flex-1 min-h-0 scrollbar-none">
          {meetings.map((meeting) => (
            <MeetingCard
              key={meeting.id}
              meeting={meeting}
              playbooks={playbooks}
            />
          ))}
        </div>
      )}
    </div>
  );
}
