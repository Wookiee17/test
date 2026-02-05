import React, { useState, useEffect, useRef, useCallback, lazy, Suspense } from "react";
import { Calendar, Clock, Users, X } from "lucide-react";
import { API_BASE_URL } from "@/lib/utils";

// Import MeetingDetailsPopup with proper type
const MeetingDetailsPopup = lazy(() => import('../meetings/MeetingDetailsPopup').then(module => ({ default: module.MeetingDetailsPopup })));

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

interface MeetingsModalProps {
  domain: string | null;
  emailId?: string;
  isOpen: boolean;
  onClose: () => void;
}

export default function MeetingsModal({ domain, emailId, isOpen, onClose }: MeetingsModalProps) {
  const [meetings, setMeetings] = useState<Meeting[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  const [totalEvents, setTotalEvents] = useState(0);
  const [selectedMeeting, setSelectedMeeting] = useState<Meeting | null>(null);
  const observerRef = useRef<IntersectionObserver | null>(null);
  const loadingRef = useRef<HTMLDivElement>(null);

  const fetchMeetings = useCallback(async (page: number) => {
    // Return early if neither domain nor emailId is provided
    if (!domain && !emailId) return;

    try {
      setLoading(true);

      // Determine which API endpoint to use based on available parameters
      let apiUrl = "";
      if (domain) {
        apiUrl = `${API_BASE_URL}/CF80D397?domain=${domain}&page=${page}&pageSize=10`;
      } else if (emailId) {
        apiUrl = `${API_BASE_URL}/ADF2E767?emailId=${emailId}&page=${page}&pageSize=10`;
      }

      const response = await fetch(
        apiUrl,
        {
          headers: {
            authtoken: localStorage.getItem("authToken") || "",
            "content-type": "application/json",
          },
        }
      );

      if (!response.ok) {
        throw new Error(`Error fetching meetings: ${response.status}`);
      }

      const data: MeetingsResponse = await response.json();

      if (page === 1) {
        setMeetings(data.events || []);
      } else {
        setMeetings((prev) => [...prev, ...(data.events || [])]);
      }

      setTotalEvents(data.totalEvents || 0);
      setHasMore(data.hasMore || false);
      setError(null);
    } catch (err) {
      console.error("Failed to fetch meetings:", err);
      setError("Failed to load meetings");
    } finally {
      setLoading(false);
    }
  }, [domain, emailId]);

  const fetchMoreMeetings = useCallback(() => {
    if (hasMore && !loading) {
      const nextPage = currentPage + 1;
      setCurrentPage(nextPage);
      fetchMeetings(nextPage);
    }
  }, [hasMore, loading, currentPage, fetchMeetings]);

  useEffect(() => {
    if (isOpen) {
      setMeetings([]);
      setCurrentPage(1);
      setHasMore(true);
      fetchMeetings(1);
    }
  }, [isOpen, domain, fetchMeetings]);

  useEffect(() => {
    const options = {
      root: null,
      rootMargin: "0px",
      threshold: 0.1,
    };

    const handleObserver = (entries: IntersectionObserverEntry[]) => {
      const [entry] = entries;
      if (entry.isIntersecting && hasMore && !loading) {
        fetchMoreMeetings();
      }
    };

    observerRef.current = new IntersectionObserver(handleObserver, options);

    if (loadingRef.current) {
      observerRef.current.observe(loadingRef.current);
    }

    return () => {
      if (observerRef.current) {
        observerRef.current.disconnect();
      }
    };
  }, [hasMore, loading, fetchMoreMeetings]);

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



  if (!isOpen) return null;

  const handleMeetingClick = (meeting: Meeting) => {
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
  };

  const handleCloseMeetingDetails = () => {
    setSelectedMeeting(null);
  };

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center">
      <div className="bg-teams rounded-lg shadow-xl w-full max-w-3xl max-h-[80vh] flex flex-col">
        {selectedMeeting ? (
          <div className="flex flex-col h-full">
            <div className="flex items-center p-4 border-b border-teams-divider">
              <button
                onClick={handleCloseMeetingDetails}
                className="mr-2 text-teams-foreground-muted hover:text-teams-foreground transition-colors p-1 rounded-full hover:bg-teams-card"
              >
                <X className="w-5 h-5" />
              </button>
              <h2 className="text-xs font-semibold">
                Meeting Details
              </h2>
            </div>
            <div className="flex-1 overflow-y-auto p-4">
              <Suspense fallback={<div className="flex justify-center items-center h-full">Loading meeting details...</div>}>
                <MeetingDetailsPopup
                  meeting={selectedMeeting}
                  onClose={handleCloseMeetingDetails}
                  isOpen={true}
                />
              </Suspense>
            </div>
          </div>
        ) : (
          <>
            <div className="flex justify-between items-center p-4 border-b border-teams-divider">
              <h2 className="text-xs font-semibold flex items-center">
                <Calendar className="w-5 h-5 mr-2 text-teams-primary" />
                All Meetings
                {totalEvents > 0 && (
                  <span className="ml-2 text-sm text-teams-foreground-muted">
                    ({totalEvents})
                  </span>
                )}
              </h2>
              <button
                onClick={onClose}
                className="text-teams-foreground-muted hover:text-teams-foreground transition-colors p-1 rounded-full hover:bg-teams-card"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-4">
              {error ? (
                <div className="text-red-500 p-3 text-center">{error}</div>
              ) : meetings.length === 0 && !loading ? (
                <div className="text-teams-foreground-muted p-3 text-center">
                  No meetings found
                </div>
              ) : (
                <div className="space-y-4">
                  {meetings.map((meeting) => (
                    <div
                      key={meeting.id}
                      className="p-4 bg-teams-card hover:bg-teams-card-hover transition-colors rounded-md border border-teams-divider cursor-pointer"
                      onClick={() => handleMeetingClick(meeting)}
                    >
                      <h3 className="font-medium text-teams-foreground">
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
                          <span>ðŸ“ {meeting.location}</span>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}

              <div ref={loadingRef} className="h-10 flex items-center justify-center mt-4">
                {loading && (
                  <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-teams-primary"></div>
                )}
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}

