import React, { useState, useEffect, useRef, useCallback } from "react";
import { Calendar, Clock, Users, Loader2, MoreHorizontal } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { API_BASE_URL } from "@/lib/utils";
import CardActions from "../ui/CardActions";
import { useContactCardData } from "@/components/contact/hooks/useContactCardData";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";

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
  className?: string;
  itemClassName?: string;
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

const PAGE_SIZE = 5;

export default function PastMeetingsCard({ domain, className, itemClassName, onMeetingClick }: PastMeetingsCardProps) {
  const navigate = useNavigate();
  const [allMeetings, setAllMeetings] = useState<Meeting[]>([]);
  const [currentPage, setCurrentPage] = useState(1);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const [hasMorePages, setHasMorePages] = useState(false);
  const [totalEvents, setTotalEvents] = useState(0);
  const [dialogOpen, setDialogOpen] = useState(false);
  // Ref callbacks because the dialog content is portal-rendered — refs are null
  // on the first render after dialogOpen flips to true, so we use state to
  // guarantee the observer effect re-runs once the elements actually mount.
  const [scrollContainerEl, setScrollContainerEl] = useState<HTMLDivElement | null>(null);
  const [loaderEl, setLoaderEl] = useState<HTMLDivElement | null>(null);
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

  // IntersectionObserver — fires when loader sentinel enters the scroll container.
  useEffect(() => {
    if (!dialogOpen || !scrollContainerEl || !loaderEl) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting) {
          loadMore();
        }
      },
      { root: scrollContainerEl, threshold: 0.1 }
    );

    observer.observe(loaderEl);
    return () => observer.disconnect();
  }, [loadMore, dialogOpen, scrollContainerEl, loaderEl]);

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

  const handleMeetingClick = (meeting: Meeting, fromDialog = false) => {
    if (fromDialog) setDialogOpen(false);
    if (onMeetingClick) {
      onMeetingClick({
        id: meeting.id,
        subject: meeting.subject,
        start: meeting.start,
        end: meeting.end,
        location: meeting.location || undefined,
      });
    } else {
      navigate(`/m/${meeting.eventid}`, { state: { appendTab: true } });
    }
  };

  const renderMeetingItem = (meeting: Meeting, fromDialog = false) => (
    <div
      key={fromDialog ? `dialog-${meeting.id}` : meeting.id}
      className={itemClassName ?? "p-3 bg-teams-card hover:bg-teams-card-hover transition-colors rounded-md border border-teams-divider cursor-pointer"}
      onClick={() => handleMeetingClick(meeting, fromDialog)}
    >
      <h3 className="font-medium text-teams-foreground line-clamp-1">
        {meeting.subject}
      </h3>
      <div className="flex items-center mt-2 text-xs text-teams-foreground-muted">
        <Calendar className="w-3 h-3 mr-1" />
        <span>{formatDate(meeting.start)}</span>
        <span className="mx-2">-</span>
        <Clock className="w-3 h-3 mr-1" />
        <span>{formatTime(meeting.start)}</span>
      </div>
      {meeting.eventAttendees && meeting.eventAttendees.length > 0 && (
        <div className="mt-1 text-xs text-teams-foreground-muted flex items-center">
          <Users className="w-3 h-3 mr-1" />
          <span>{meeting.eventAttendees.length} attendees</span>
        </div>
      )}
      {meeting.location && (
        <div className="mt-1 text-xs text-teams-foreground-muted">
          <span className="line-clamp-1">📍 {meeting.location}</span>
        </div>
      )}
    </div>
  );

  return (
    <div className={className ?? "bg-teams rounded-lg shadow-md p-4 border border-teams-divider"}>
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
        <div className="text-teams-foreground-muted p-3 text-center text-sm">No past meetings available</div>
      ) : allMeetings.length === 0 ? (
        <div className="text-teams-foreground-muted p-3 text-center">
          No past meetings found
        </div>
      ) : (
        <>
          <div className="space-y-3">
            {allMeetings.slice(0, 2).map((meeting) => renderMeetingItem(meeting, false))}
          </div>

          {(totalEvents > 2 || allMeetings.length > 2) && (
            <div className="mt-3 flex justify-end">
              <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
                <DialogTrigger asChild>
                  <Button
                    variant="ghost"
                    size="sm"
                    className="text-teams-icon-DEFAULT hover:text-teams-icon-hover"
                  >
                    <MoreHorizontal className="w-4 h-4 mr-1" />
                    See more ({totalEvents || allMeetings.length})
                  </Button>
                </DialogTrigger>
                <DialogContent className="max-w-2xl max-h-[85vh] flex flex-col overflow-hidden">
                  <DialogHeader className="shrink-0">
                    <DialogTitle>Past Meetings</DialogTitle>
                  </DialogHeader>
                  <div
                    ref={setScrollContainerEl}
                    className="flex-1 min-h-0 overflow-y-auto pr-2 scrollbar-thin scrollbar-thumb-teams-divider scrollbar-track-transparent"
                  >
                    <div className="space-y-3">
                      {allMeetings.map((meeting) => renderMeetingItem(meeting, true))}
                    </div>
                    <div ref={setLoaderEl} className="py-2 flex justify-center">
                      {isLoadingMore ? (
                        <Loader2 className="w-4 h-4 animate-spin text-teams-foreground-muted" />
                      ) : hasMorePages ? (
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => loadMore()}
                          className="text-teams-icon-DEFAULT hover:text-teams-icon-hover"
                        >
                          Load more
                        </Button>
                      ) : null}
                    </div>
                  </div>
                </DialogContent>
              </Dialog>
            </div>
          )}
        </>
      )}

      <CardActions cardName="Past Meetings" />
    </div>
  );
}
