import React, { useState } from "react";
import { Calendar } from "lucide-react";
import { API_BASE_URL } from "@/lib/utils";
import MeetingsModal from "../../modals/MeetingsModal";
import { MeetingDetailsPopup } from "../../meetings/MeetingDetailsPopup";
import CardActions from "@/components/ui/CardActions";
import { useContactCardData } from "../hooks/useContactCardData";
import { TimelineList } from "@/components/deal/ActivityDrawer";
import { ContactTimelineItem } from "@/types";

interface EventAttendee {
  id: string;
  eventid: string;
  name: string | null;
  email: string;
  isorganizer: boolean | null;
  isuser: boolean | null;
  contactid: string | null;
  profileimage: string | null;
}

interface Meeting {
  id: string;
  eventid: string;
  subject: string;
  start: string;
  end: string;
  location: string | null;
  onlinemeetinglink: string | null;
  eventAttendees: EventAttendee[];
}

interface MeetingsResponse {
  events: Meeting[];
  currentPage: number;
  pageSize: number;
  totalEvents: number;
  totalPages: number;
  hasMore: boolean;
}

interface ContactPastMeetingsCardProps {
  emailId: string;
  onMeetingClick?: (meeting: { id: string; subject?: string; start?: string; end?: string; location?: string }) => void;
}

interface PastMeetingsCacheData {
  meetings: Meeting[];
  totalEvents: number;
  hasMore: boolean;
}

function meetingToTimelineItem(meeting: Meeting): ContactTimelineItem {
  return {
    id: meeting.id,
    type: "meetings",
    timestamp: new Date(meeting.start).getTime(),
    subject: meeting.subject,
    preview: meeting.eventAttendees.length > 0
      ? `${meeting.eventAttendees.length} attendee${meeting.eventAttendees.length === 1 ? "" : "s"}`
      : undefined,
    fromName: (meeting.eventAttendees.find(a => a.isorganizer)?.name
            ?? meeting.eventAttendees[0]?.name
            ?? undefined) || undefined,
    providerId: meeting.eventid,
    source: 3,
    typeEnum: 3,
  };
}

export default function ContactPastMeetingsCard({ emailId, onMeetingClick }: ContactPastMeetingsCardProps) {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedMeeting, setSelectedMeeting] = useState<Meeting | null>(null);

  const { data, isLoading: loading, error } = useContactCardData<PastMeetingsCacheData>({
    contactId: emailId,
    cardType: "pastMeetings",
    enabled: !!emailId,
    fetchFn: async (signal) => {
      const apiUrl = `${API_BASE_URL}/ADF2E767?emailId=${emailId}&page=1&pageSize=3`;
      const response = await fetch(apiUrl, {
        headers: {
          authtoken: localStorage.getItem("authToken") || "",
          "content-type": "application/json",
        },
        signal,
      });
      if (!response.ok) {
        throw new Error(`Error fetching past meetings: ${response.status}`);
      }
      const respData: MeetingsResponse = await response.json();
      return {
        meetings: respData.events || [],
        totalEvents: respData.totalEvents || 0,
        hasMore: respData.hasMore || false,
      };
    },
  });

  const meetings = data?.meetings || [];
  const totalEvents = data?.totalEvents || 0;
  const hasMore = data?.hasMore || false;

  const handleViewAllClick = () => setIsModalOpen(true);
  const handleCloseModal = () => setIsModalOpen(false);

  if (!loading && !error && meetings.length === 0) return null;

  return (
    <div className="bg-teams rounded-lg shadow-md p-4 mb-4 border border-teams-divider">
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-xs font-semibold flex items-center">
          <Calendar className="w-5 h-5 mr-2 text-teams-primary" />
          Past Meetings
        </h2>
        {!loading && !error && totalEvents > 0 && (
          <span className="text-xs text-teams-foreground-muted">
            {totalEvents} {totalEvents === 1 ? "meeting" : "meetings"}
          </span>
        )}
      </div>

      {loading ? (
        <div className="flex justify-center items-center h-32">
          <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-teams-primary"></div>
        </div>
      ) : error ? (
        <div className="text-red-500 p-3 text-center">{error}</div>
      ) : (
        <TimelineList
          items={meetings.slice(0, 5).map(meetingToTimelineItem)}
          onItemClick={(item) => {
            const meeting = meetings.find(m => m.id === item.id);
            if (!meeting) return;
            if (onMeetingClick) {
              onMeetingClick({ id: meeting.id, subject: meeting.subject, start: meeting.start, end: meeting.end, location: meeting.location ?? undefined });
            } else {
              setSelectedMeeting(meeting);
            }
          }}
        />
      )}

      {!loading && !error && meetings.length > 0 && hasMore && (
        <div className="mt-3 text-center">
          <button
            className="text-teams-link hover:text-teams-link-hover text-sm font-medium"
            onClick={handleViewAllClick}
          >
            View All Meetings
          </button>
        </div>
      )}

      <MeetingsModal
        domain={null}
        emailId={emailId}
        isOpen={isModalOpen}
        onClose={handleCloseModal}
      />

      <MeetingDetailsPopup
        meeting={selectedMeeting}
        isOpen={!!selectedMeeting}
        onClose={() => setSelectedMeeting(null)}
      />
      <CardActions cardName="Past Meetings" />
    </div>
  );
}
