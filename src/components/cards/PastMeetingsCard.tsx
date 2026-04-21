import React, { useState, useEffect, useRef, useCallback } from "react";
import { Calendar, Clock, Users, Loader2 } from "lucide-react";
import { API_BASE_URL } from "@/lib/utils";
import { MeetingDetailsPopup } from "../meetings/MeetingDetailsPopup";
import CardActions from "../ui/CardActions";
import { useContactCardData } from "@/components/contact/hooks/useContactCardData";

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

interface PastMeetingsCardProps {
  domain?: string;
  onViewAll?: () => void;
  onMeetingClick?: (meeting: {
    id: string;
    subject?: string;
    start?: string;
    end?: string;
    location?: string;
    description?: string;
  }) => void;
}

interface PastMeetingsCacheData {
  meetings: Meeting[];
  totalEvents: number;
  hasMore: boolean;
}

const PAGE_SIZE = 3;

export default function PastMeetingsCard({ domain, onMeetingClick }: PastMeetingsCardProps) {
  const [selectedMeeting, setSelectedMeeting] = useState<Meeting | null>(null);
  const [allMeetings, setAllMeetings] = useState<Meeting[]>([]);
  const [currentPage, setCurrentPage] = useState(1);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const [hasMorePages, setHasMorePages] = useState(false);
  const [totalEvents, setTotalEvents] = useState(0);
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const loaderRef = useRef<HTMLDivElement>(null);
  const initializedForDomain = useRef<string | null>(null);

  const { data, isLoading: loading, error } = useContactCardData<PastMeetingsCacheData>({
    contactId: domain || "",
    cardType: "companyPastMeetings",
    enabled: !!domain,
    fetchFn: async (signal) => {
      const apiUrl = `${API_BASE_URL}/CF80D397?domain=${domain}&page=1&pageSize=${PAGE_SIZE}`;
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

  // Sync initial page from cache/fetch — reset when domain changes
  useEffect(() => {
    if (data && domain !== initializedForDomain.current) {
      setAllMeetings(data.meetings || []);
      setHasMorePages(data.hasMore || false);
      setTotalEvents(data.totalEvents || 0);
      setCurrentPage(1);
      initializedForDomain.current = domain || null;
    } else if (data && allMeetings.length === 0) {
      setAllMeetings(data.meetings || []);
      setHasMorePages(data.hasMore || false);
      setTotalEvents(data.totalEvents || 0);
    }
  }, [data, domain]);

  const loadMore = useCallback(async () => {
    if (isLoadingMore || !hasMorePages || !domain) return;
    setIsLoadingMore(true);
    try {
      const nextPage = currentPage + 1;
      const apiUrl = `${API_BASE_URL}/CF80D397?domain=${domain}&page=${nextPage}&pageSize=${PAGE_SIZE}`;
      const response = await fetch(apiUrl, {
        headers: {
          authtoken: localStorage.getItem("authToken") || "",
          "content-type": "application/json",
        },
      });
      if (!response.ok) throw new Error("Failed to load more");
      const respData: MeetingsResponse = await response.json();
      setAllMeetings((prev) => [...prev, ...(respData.events || [])]);
      setHasMorePages(respData.hasMore || false);
      setCurrentPage(nextPage);
    } catch {
      // silently fail on pagination error
    } finally {
      setIsLoadingMore(false);
    }
  }, [isLoadingMore, hasMorePages, domain, currentPage]);

  // IntersectionObserver — fires when loader sentinel enters the scroll container
  useEffect(() => {
    const loader = loaderRef.current;
    const container = scrollContainerRef.current;
    if (!loader || !container) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting) {
          loadMore();
        }
      },
      { root: container, threshold: 0.1 }
    );

    observer.observe(loader);
    return () => observer.disconnect();
  }, [loadMore]);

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

  const handleMeetingClick = (meeting: Meeting) => {
    const processedMeeting = {
      ...meeting,
      eventAttendees: meeting.eventAttendees.map((attendee) => ({
        ...attendee,
        name: attendee.name || attendee.email.split("@")[0],
      })),
    };

    if (onMeetingClick) {
      onMeetingClick({
        ...processedMeeting,
        location: processedMeeting.location || undefined,
      });
    } else {
      setSelectedMeeting(processedMeeting);
    }
  };

  return (
    <div className="bg-teams rounded-lg shadow-md p-4 border border-teams-divider">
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
      ) : allMeetings.length === 0 ? (
        <div className="text-teams-foreground-muted p-3 text-center">
          No past meetings found
        </div>
      ) : (
        <div
          ref={scrollContainerRef}
          className="space-y-3 max-h-[420px] overflow-y-auto pr-1 scrollbar-thin scrollbar-thumb-teams-divider scrollbar-track-transparent"
        >
          {allMeetings.map((meeting) => (
            <div
              key={meeting.id}
              className="p-3 bg-teams-card hover:bg-teams-card-hover transition-colors rounded-md border border-teams-divider cursor-pointer"
              onClick={() => handleMeetingClick(meeting)}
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

          {/* Sentinel for IntersectionObserver */}
          <div ref={loaderRef} className="py-1 flex justify-center">
            {isLoadingMore && (
              <Loader2 className="w-4 h-4 animate-spin text-teams-foreground-muted" />
            )}
          </div>
        </div>
      )}

      <MeetingDetailsPopup
        meeting={selectedMeeting}
        isOpen={!!selectedMeeting}
        onClose={() => setSelectedMeeting(null)}
      />
      <CardActions cardName="Past Meetings" />
    </div>
  );
}
