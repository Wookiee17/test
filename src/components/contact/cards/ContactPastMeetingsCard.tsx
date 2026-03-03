import React, { useState, useEffect, useRef } from "react";
import { Calendar, Clock, Users } from "lucide-react";
import { API_BASE_URL } from "@/lib/utils";
import MeetingsModal from "../../modals/MeetingsModal";
import { MeetingDetailsPopup } from "../../meetings/MeetingDetailsPopup";
import CardActions from "@/components/ui/CardActions";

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
}

// Session cache for avoiding duplicate fetches during component remounts
type MeetingsCacheEntry = {
  meetings: Meeting[];
  totalEvents: number;
  hasMore: boolean;
  timestamp: number;
};
const pastMeetingsCache = new Map<string, MeetingsCacheEntry>();

export default function ContactPastMeetingsCard({ emailId }: ContactPastMeetingsCardProps) {
  const [meetings, setMeetings] = useState<Meeting[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [totalEvents, setTotalEvents] = useState<number>(0);
  const [hasMore, setHasMore] = useState<boolean>(false);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedMeeting, setSelectedMeeting] = useState<Meeting | null>(null);

  // Prevent duplicate fetching for the same email
  const isFetchingRef = useRef<boolean>(false);

  useEffect(() => {
    let active = true;

    const fetchPastMeetings = async () => {
      if (!emailId || isFetchingRef.current) {
        if (!emailId) setLoading(false);
        return;
      }

      // Check cache first (valid for 5 minutes)
      const cacheKey = emailId;
      const cached = pastMeetingsCache.get(cacheKey);
      if (cached && Date.now() - cached.timestamp < 5 * 60 * 1000) {
        setMeetings(cached.meetings);
        setTotalEvents(cached.totalEvents);
        setHasMore(cached.hasMore);
        setLoading(false);
        setError(null);
        return;
      }

      isFetchingRef.current = true;
      try {
        setLoading(true);
        const apiUrl = `${API_BASE_URL}/ADF2E767?emailId=${emailId}&page=1&pageSize=3`;

        const response = await fetch(
          apiUrl,
          {
            headers: {
              authtoken: localStorage.getItem("authToken") || "",
              "content-type": "application/json",
            },
          }
        );

        if (!active) return;

        if (!response.ok) {
          throw new Error(`Error fetching past meetings: ${response.status}`);
        }

        const data: MeetingsResponse = await response.json();

        const fetchedMeetings = data.events || [];
        const fetchedTotalEvents = data.totalEvents || 0;
        const fetchedHasMore = data.hasMore || false;

        setMeetings(fetchedMeetings);
        setTotalEvents(fetchedTotalEvents);
        setHasMore(fetchedHasMore);
        setError(null);

        // Update cache
        pastMeetingsCache.set(cacheKey, {
          meetings: fetchedMeetings,
          totalEvents: fetchedTotalEvents,
          hasMore: fetchedHasMore,
          timestamp: Date.now()
        });
      } catch (err) {
        if (!active) return;
        console.error("Failed to fetch past meetings:", err);
        // setError("Failed to load past meetings");
      } finally {
        if (active) {
          setLoading(false);
          isFetchingRef.current = false;
        }
      }
    };

    fetchPastMeetings();

    return () => {
      active = false;
    };
  }, [emailId]);

  // Format date to display in a more readable format
  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    });
  };

  // Format time to display in a more readable format (12-hour format)
  const formatTime = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleTimeString("en-US", {
      hour: "numeric",
      minute: "2-digit",
      hour12: true,
    });
  };

  // Handle view all meetings click
  const handleViewAllClick = () => {
    setIsModalOpen(true);
  };

  // Handle modal close
  const handleCloseModal = () => {
    setIsModalOpen(false);
  };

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
                // Process the meeting data to ensure attendee names are properly handled
                const processedMeeting = {
                  ...meeting,
                  eventAttendees: meeting.eventAttendees.map(attendee => ({
                    ...attendee,
                    // Ensure name is never null when displayed
                    name: attendee.name || attendee.email.split('@')[0]
                  }))
                };

                setSelectedMeeting(processedMeeting);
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
                  <span className="line-clamp-1">ðŸ“ {meeting.location}</span>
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

      {/* Meetings Modal */}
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

