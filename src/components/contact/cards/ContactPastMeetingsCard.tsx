import React, { useState } from "react";
import { Calendar, Clock, Users } from "lucide-react";
import { API_BASE_URL } from "@/lib/utils";
import MeetingsModal from "../../modals/MeetingsModal";
import { MeetingDetailsPopup } from "../../meetings/MeetingDetailsPopup";
import CardActions from "@/components/ui/CardActions";
import { useContactCardData } from "../hooks/useContactCardData";
import { buildEmailSetCacheKey, fetchPastMeetingsAcrossEmails } from "../utils/contactEmailUtils";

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

interface ContactPastMeetingsCardProps {
  emailId: string;
  /** All of the contact's email addresses (primary first). When the contact has
   *  more than one, meetings are fetched per address and merged. Defaults to
   *  [emailId]. */
  contactEmails?: string[];
  onMeetingClick?: (meeting: { id: string; subject?: string; start?: string; end?: string; location?: string }) => void;
}

interface PastMeetingsCacheData {
  meetings: Meeting[];
  totalEvents: number;
  hasMore: boolean;
}

export default function ContactPastMeetingsCard({ emailId, contactEmails, onMeetingClick }: ContactPastMeetingsCardProps) {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedMeeting, setSelectedMeeting] = useState<Meeting | null>(null);

  // Query every address the contact has, not just the primary one. The meetings
  // API filters by a single emailId, so multiple addresses are merged client-side.
  const allEmails = contactEmails && contactEmails.length ? contactEmails : (emailId ? [emailId] : []);
  const emailSetKey = emailId ? buildEmailSetCacheKey(emailId, allEmails) : "";

  const { data, isLoading: loading, error } = useContactCardData<PastMeetingsCacheData>({
    contactId: emailSetKey || emailId,
    cardType: "pastMeetings",
    enabled: !!emailId,
    fetchFn: async (signal) => {
      const merged = await fetchPastMeetingsAcrossEmails({
        emails: allEmails,
        pageSize: 3,
        signal,
      });
      return {
        meetings: merged.events as unknown as Meeting[],
        totalEvents: merged.totalEvents,
        hasMore: merged.hasMore,
      };
    },
  });

  const meetings = data?.meetings || [];
  const totalEvents = data?.totalEvents || 0;
  const hasMore = data?.hasMore || false;

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    });
  };

  const formatTime = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleTimeString("en-US", {
      hour: "numeric",
      minute: "2-digit",
      hour12: true,
    });
  };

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
        <div className="space-y-3">
          {meetings.map((meeting) => (
            <div
              key={meeting.id}
              className="p-3 bg-teams-card hover:bg-teams-card-hover transition-colors rounded-md border border-teams-divider cursor-pointer"
              onClick={() => {
                const processedMeeting = {
                  ...meeting,
                  eventAttendees: meeting.eventAttendees.map(attendee => ({
                    ...attendee,
                    name: attendee.name || attendee.email.split('@')[0]
                  }))
                };
                if (onMeetingClick) {
                  onMeetingClick({ id: meeting.id, subject: meeting.subject, start: meeting.start, end: meeting.end, location: meeting.location ?? undefined });
                } else {
                  setSelectedMeeting(processedMeeting);
                }
              }}
            >
              <h3 className="font-medium text-teams-foreground line-clamp-1">
                {meeting.subject}
              </h3>
              <div className="flex items-center mt-2 text-sm text-teams-foreground-muted">
                <Calendar className="w-4 h-4 mr-1" />
                <span>{formatDate(meeting.start)}</span>
                <span className="mx-2">-</span>
                <Clock className="w-4 h-4 mr-1" />
                <span>{formatTime(meeting.start)}</span>
              </div>
              {meeting.eventAttendees && meeting.eventAttendees.length > 0 && (
                <div className="mt-2 text-sm text-teams-foreground-muted flex items-center">
                  <Users className="w-4 h-4 mr-1" />
                  <span>{meeting.eventAttendees.length} attendees</span>
                </div>
              )}
              {meeting.location && (
                <div className="mt-1 text-sm text-teams-foreground-muted">
                  <span className="line-clamp-1">📍 {meeting.location}</span>
                </div>
              )}
            </div>
          ))}
        </div>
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
