import React, { useState, useEffect, useRef, useCallback, useMemo } from "react";
import { Calendar, Clock, Users, X } from "lucide-react";
import { API_BASE_URL } from "@/lib/utils";
import { MeetingDetailsPopup } from "../meetings/MeetingDetailsPopup";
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
    description?: string;
}

interface MeetingsResponse {
    events: Meeting[];
    currentPage: number;
    pageSize: number;
    totalEvents: number;
    totalPages: number;
    hasMore: boolean;
}

interface CompanyMeetingsTabProps {
    domain: string | null;
    emailId?: string;
    onMeetingClick?: (meeting: {
        id: string;
        subject?: string;
        start?: string;
        end?: string;
        location?: string;
        description?: string;
    }) => void;
}

interface MeetingsCacheData {
    meetings: Meeting[];
    totalEvents: number;
    hasMore: boolean;
}

export default function CompanyMeetingsTab({ domain, emailId, onMeetingClick }: CompanyMeetingsTabProps) {
    const cacheKey = domain || emailId || "";

    // Hook for page 1 with IndexedDB caching
    const { data: page1Data, isLoading: page1Loading, error: hookError } = useContactCardData<MeetingsCacheData>({
        contactId: cacheKey,
        cardType: "companyMeetings",
        enabled: !!(domain || emailId),
        fetchFn: async (signal) => {
            let apiUrl = "";
            if (domain) {
                apiUrl = `${API_BASE_URL}/CF80D397?domain=${domain}&page=1&pageSize=10`;
            } else if (emailId) {
                apiUrl = `${API_BASE_URL}/ADF2E767?emailId=${emailId}&page=1&pageSize=10`;
            }

            const response = await fetch(apiUrl, {
                headers: {
                    authtoken: localStorage.getItem("authToken") || "",
                    "content-type": "application/json",
                },
                signal,
            });

            if (!response.ok) {
                if (response.status === 404) return { meetings: [], totalEvents: 0, hasMore: false };
                throw new Error(`Error fetching meetings: ${response.status}`);
            }

            const data: MeetingsResponse = await response.json();
            return {
                meetings: data.events || [],
                totalEvents: data.totalEvents || 0,
                hasMore: data.hasMore || false,
            };
        },
    });

    // State for pages 2+
    const [moreMeetings, setMoreMeetings] = useState<Meeting[]>([]);
    const [currentPage, setCurrentPage] = useState(1);
    const [hasMore, setHasMore] = useState(true);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [selectedMeeting, setSelectedMeeting] = useState<Meeting | null>(null);
    const observerRef = useRef<IntersectionObserver | null>(null);
    const loadingRef = useRef<HTMLDivElement>(null);

    const totalEvents = page1Data?.totalEvents || 0;

    // Combined meetings list
    const meetings = useMemo(() => {
        const base = page1Data?.meetings || [];
        if (moreMeetings.length === 0) return base;
        return [...base, ...moreMeetings];
    }, [page1Data, moreMeetings]);

    // Sync page1Data hasMore
    useEffect(() => {
        if (page1Data) {
            setHasMore(page1Data.hasMore);
            setCurrentPage(1);
        }
    }, [page1Data]);

    // Reset on identifier change
    useEffect(() => {
        setMoreMeetings([]);
        setCurrentPage(1);
        setHasMore(true);
        setError(null);
    }, [domain, emailId]);

    const fetchMoreMeetings = useCallback(async () => {
        if (!hasMore || loading || page1Loading) return;
        if (!domain && !emailId) return;

        const nextPage = currentPage + 1;

        try {
            setLoading(true);
            let apiUrl = "";
            if (domain) {
                apiUrl = `${API_BASE_URL}/CF80D397?domain=${domain}&page=${nextPage}&pageSize=10`;
            } else if (emailId) {
                apiUrl = `${API_BASE_URL}/ADF2E767?emailId=${emailId}&page=${nextPage}&pageSize=10`;
            }

            const response = await fetch(apiUrl, {
                headers: {
                    authtoken: localStorage.getItem("authToken") || "",
                    "content-type": "application/json",
                },
            });

            if (!response.ok) {
                if (response.status === 404) { setHasMore(false); return; }
                throw new Error(`Error fetching meetings: ${response.status}`);
            }

            const data: MeetingsResponse = await response.json();
            setMoreMeetings((prev) => [...prev, ...(data.events || [])]);
            setHasMore(data.hasMore || false);
            setCurrentPage(nextPage);
            setError(null);
        } catch (err) {
            console.error("Failed to fetch meetings:", err);
            setError("Failed to load meetings");
        } finally {
            setLoading(false);
        }
    }, [hasMore, loading, page1Loading, currentPage, domain, emailId]);

    useEffect(() => {
        const options = {
            root: null,
            rootMargin: "0px",
            threshold: 0.1,
        };

        const handleObserver = (entries: IntersectionObserverEntry[]) => {
            const [entry] = entries;
            if (entry.isIntersecting && hasMore && !loading && !page1Loading) {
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
    }, [hasMore, loading, page1Loading, fetchMoreMeetings]);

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

    const handleMeetingClick = (meeting: Meeting) => {
        // If a custom handler is provided, use it (e.g. to open a tab)
        if (onMeetingClick) {
            onMeetingClick({
                id: meeting.id,
                subject: meeting.subject,
                start: meeting.start,
                end: meeting.end,
                location: meeting.location || undefined,
                description: meeting.description
            });
            return;
        }

        // Default behavior: open details popup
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
        <div className="flex flex-col h-full bg-teams-bg">
            {/* Header */}
            <div className="flex justify-between items-center p-4 border-b border-teams-divider bg-teams">
                <h2 className="text-xs font-semibold flex items-center">
                    <Calendar className="w-5 h-5 mr-2 text-teams-primary" />
                    All Meetings
                    {totalEvents > 0 && (
                        <span className="ml-2 text-sm text-teams-foreground-muted">
                            ({totalEvents})
                        </span>
                    )}
                </h2>
            </div>

            <div className="flex-1 overflow-y-auto p-4">
                {(hookError || error) ? (
                    <div className="text-red-500 p-3 text-center">{hookError || error}</div>
                ) : meetings.length === 0 && !loading && !page1Loading ? (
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
                    {(loading || page1Loading) && (
                        <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-teams-primary"></div>
                    )}
                </div>
            </div>

            {/* Details Popup (Fallback if no external handler) */}
            {!onMeetingClick && (
                <MeetingDetailsPopup
                    meeting={selectedMeeting}
                    onClose={handleCloseMeetingDetails}
                    isOpen={!!selectedMeeting}
                />
            )}
        </div>
    );
}

