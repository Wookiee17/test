import { useState, useEffect, useCallback, useRef } from "react";
import { Search, Filter, Plus, FileEdit, Calendar, RefreshCw } from "lucide-react";
import { GridLoader, SyncLoader } from "react-spinners";
import { trackEvent } from "@/utils/tracking";
import { cn } from "@/lib/utils";
import { getEventsApiUrl } from "@/lib/eventCache";
import { MeetingModel, PlaybookModel, SampleTemplateModel, MeetingSummaryData } from "@/types";
import { MeetingDetail } from "./MeetingDetail";
import { API_BASE_URL, MEETINGS_DATA_API_BASE_URL } from "@/lib/utils";
import { useNavigate, useLocation } from "react-router-dom";
import { toast } from "@/components/ui/use-toast";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { getMeetingListCache, saveMeetingListCache, enforceLRU } from "@/utils/indexedDB";
import { useWebSocket } from "@/hooks/useWebSocket";
import { WebhookUpdatePayload } from "@/types";

interface MeetingSummaryResponse {
  success: boolean;
  status_code: number;
  message: string;
  data: MeetingSummaryData;
}

interface EventCompanyModel {
  id: string;
  name: string;
  domain?: string;
}

interface EventAttendee {
  id: string;
  eventid?: string;
  name?: string;
  email?: string;
  isorganizer?: boolean;
  linkedinurl?: string;
  contactid?: string;
}

interface EventAttachment {
  id: string;
  eventid?: string;
  name?: string;
}

interface Event {
  id: string;
  eventid?: string;
  start?: Date;
  end?: Date;
  lstart?: number;
  lend?: number;
  description?: string;
  subject?: string;
  icaluid?: string;
  location?: string;
  calid?: string;
  htmlbody?: string;
  url?: string;
  link?: string;
  isorganizer?: boolean;
  isallday?: boolean;
  providerid?: string;
  repeat?: string;
  notes?: string;
  createddate?: Date;
  modifieddate?: Date;
  userid?: string;
  isactive: boolean;
  onlinemeetinglink?: string;
  eventAttendees: EventAttendee[];
  eventAttachments: EventAttachment[];
}

interface MeetingListProps {
  selectedSecondaryItem: string;
  selectedMenu: string;
  selectedMeeting?: MeetingModel | null;
  playbooks?: PlaybookModel[];
  handleMeetingClick: (meeting: MeetingModel) => void;
  meetings?: MeetingModel[];
  className?: string;
  setSelectedSecondaryItem: (item: string) => void;
}

const convertEventToMeetingModel = (event: Event): MeetingModel => {
  const startDate = event.start
    ? new Date(event.start as unknown as string)
    : typeof event.lstart === "number"
      ? new Date(event.lstart)
      : new Date();

  const endDate = event.end
    ? new Date(event.end as unknown as string)
    : typeof event.lend === "number"
      ? new Date(event.lend)
      : new Date(startDate.getTime() + 30 * 60 * 1000);

  return {
    id: event.id,
    eventid: event.eventid,
    subject: event.subject || "Untitled meeting",
    starttime: startDate.toISOString(),
    endtime: endDate.toISOString(),
    description: event.description || "",
    attendees: (event.eventAttendees || []).map((a) => ({
      attendeeId: a.id,
      attendeeName: a.name || "",
      attendeeEmail: a.email || "",
      attendeeRole: a.isorganizer ? "Organizer" : "Attendee",
      linkedinUrl: a.linkedinurl || "",
      contactId: a.contactid || "",
    })),
    location: event.location,
    onlineMeetingLink: event.onlinemeetinglink,
    notes: event.notes,
  };
};

// Types for the API response
interface EventReturnModel {
  nowList: Event[];
  todayList: Event[];
  reminderList: Event[];
  tomorrowList: Event[];
  attendeesList: EventAttendee[];
  pastEventList?: Event[];
}

interface EventDetailReturnModel {
  eventData: Event;
  companies: EventCompanyModel[];
}

// ... (rest of the code remains the same)

export function MeetingList({
  selectedSecondaryItem,
  selectedMenu,
  selectedMeeting,
  playbooks = [],
  handleMeetingClick,
  meetings = [],
  className,
  setSelectedSecondaryItem,
}: MeetingListProps) {
  const navigate = useNavigate();
  const location = useLocation();
  const [searchValue, setSearchValue] = useState("");
  const [localUpcomingMeetings, setLocalUpcomingMeetings] = useState<MeetingModel[]>(meetings);
  const [localPastMeetings, setLocalPastMeetings] = useState<MeetingModel[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isLoadingMeetingDetails, setIsLoadingMeetingDetails] = useState(false);
  const [meetingSummary, setMeetingSummary] = useState<MeetingSummaryData | null>(null);

  // ... (rest of the code remains the same)
  // Track meetings page view
  useEffect(() => {
    trackEvent({
      page: 'Meeting',
      element: 'MeetingListViewed',
      pageAction: 'ListViewed',
      meetingsCount: meetings.length
    });
  }, [meetings.length]);

  // Handle URL changes to highlight the correct meeting in the list
  useEffect(() => {
    if (location.pathname.startsWith('/m/')) {
      const meetingIdFromPath = location.pathname.split('/')[2];
      console.log(`MeetingList - URL changed to meeting ID: ${meetingIdFromPath}`);

      // Find the meeting in our local list
      const meeting = [...localUpcomingMeetings, ...localPastMeetings].find(m => m.id === meetingIdFromPath);
      if (meeting && (!selectedMeeting || selectedMeeting.id !== meetingIdFromPath)) {
        console.log(`MeetingList - Found meeting in list, updating selection`);
        // Store meeting ID safely
        localStorage.setItem("currentMeetingId", meeting.id);
        handleMeetingClick(meeting);
      }
    }
  }, [location.pathname, localUpcomingMeetings, localPastMeetings, selectedMeeting, handleMeetingClick]);

  // Track whether this is a cached visit for toast notification
  const isCachedVisitRef = useRef(false);
  const abortControllerRef = useRef<AbortController | null>(null);

  // Function to fetch events from the API with cache-first SWR pattern
  const fetchEvents = useCallback(async (forceOnline = false) => {
    setError(null);

    // Cancel any previous pending request
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
    }
    const abortController = new AbortController();
    abortControllerRef.current = abortController;

    // STEP 1: Check cache first (skip on forced refresh)
    if (!forceOnline) {
      try {
        const cached = await getMeetingListCache();
        if (cached) {
          console.log('MeetingList - Found cached meeting list data');
          const { nowList, todayList, tomorrowList, reminderList, pastEventList } = cached as any;

          const allCachedEvents = [
            ...(nowList || []),
            ...(todayList || []),
            ...(tomorrowList || []),
            ...(reminderList || [])
          ];

          setLocalUpcomingMeetings(allCachedEvents);
          setLocalPastMeetings(pastEventList || []);
          setIsLoading(false);
          isCachedVisitRef.current = true;
        } else {
          setIsLoading(true);
        }
      } catch (cacheError) {
        console.log('MeetingList - Cache read failed, proceeding with API:', cacheError);
        setIsLoading(true);
      }
    } else {
      setIsLoading(true);
    }

    // STEP 2: Always fetch fresh data in background
    try {
      const authToken = localStorage.getItem('authToken') || '4105eac7-99f6-4133-8a98-4bdb9ac6e150';

      console.log(`MeetingList - Fetching events from API${forceOnline ? ' (forced online)' : ''}`);

      const apiUrl = forceOnline
        ? `${API_BASE_URL}/CD2B5156?fetchOnline=${forceOnline}`
        : getEventsApiUrl(API_BASE_URL);

      const response = await fetch(apiUrl, {
        method: 'POST',
        headers: {
          'authToken': authToken,
          'Content-Type': 'application/json'
        },
        signal: abortController.signal,
      });

      if (!response.ok) {
        if (response.status === 400) {
          throw new Error("Unexpected error occurred. Please contact administrator.");
        }
        throw new Error(`API error: ${response.status}`);
      }

      const data: EventReturnModel = await response.json();

      // Don't update state if this request was aborted
      if (abortController.signal.aborted) return;

      console.log('API Response data:', data);

      const allEvents = [
        ...(data.nowList || []),
        ...(data.todayList || []),
        ...(data.tomorrowList || []),
        ...(data.reminderList || [])
      ];

      // Convert events to MeetingModel format
      const upcomingMeetings = allEvents
        .filter(event => event && typeof event === 'object')
        .map(event => convertEventToMeetingModel(event));

      const pastMeetings = (data.pastEventList || [])
        .filter(event => event && typeof event === 'object')
        .map(event => convertEventToMeetingModel(event));

      // STEP 3: Update state with fresh data
      setLocalUpcomingMeetings(upcomingMeetings);
      setLocalPastMeetings(pastMeetings);

      // STEP 4: Update cache
      try {
        await saveMeetingListCache({
          nowList: upcomingMeetings,
          todayList: [],
          tomorrowList: [],
          reminderList: [],
          pastEventList: pastMeetings,
        });
        await enforceLRU('meeting_cache', 200);
      } catch (cacheError) {
        console.error('MeetingList - Cache write failed:', cacheError);
      }

      // STEP 5: Toast if this was a cached visit (not first load)
      if (isCachedVisitRef.current && !abortController.signal.aborted) {
        toast({
          title: "Meetings updated",
          description: "Latest meeting data has been loaded.",
        });
      }
    } catch (err) {
      if ((err as any)?.name === 'AbortError') return;

      console.error('Error fetching events:', err);
      setError(err instanceof Error ? err.message : 'Failed to fetch meetings');

      if (err instanceof Error && err.message === "Unexpected error occurred. Please contact administrator.") {
        toast({
          title: "Error",
          description: err.message,
          variant: "destructive",
        });
      } else if (!isCachedVisitRef.current && meetings.length > 0) {
        setLocalUpcomingMeetings(meetings);
        setLocalPastMeetings([]);
      }
    } finally {
      setIsLoading(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Fetch events only once when the component is first mounted
  useEffect(() => {
    console.log('MeetingList - First mount, fetching events from API');

    sessionStorage.removeItem('hasFetchedEventsInSession');
    fetchEvents(false);

    // Cleanup: abort pending requests on unmount
    return () => {
      if (abortControllerRef.current) {
        abortControllerRef.current.abort();
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Function to fetch meeting details
  const fetchMeetingDetails = useCallback(
    async (meetingId: string, originalMeeting: MeetingModel) => {
      if (!meetingId) return;

      try {
        setIsLoadingMeetingDetails(true);
        const token = localStorage.getItem("authToken");
        if (!token) {
          throw new Error("No auth token found");
        }

        // Track meeting details fetch attempt
        // await trackEvent({
        //   page: 'Meetings',
        //   element: 'MeetingDetailsFetchStarted',
        //   meetingId: meetingId
        // });

        // Call the /B32B822F API endpoint to get event details
        const response = await fetch(`${API_BASE_URL}/B32B822F?id=${meetingId}`, {
          method: 'POST',
          headers: {
            'accept': 'application/json',
            'authToken': token,
            'Content-Type': 'application/json'
          },
        });

        if (!response.ok) {
          // Track API error
          await trackEvent({
            page: 'Meeting',
            element: 'MeetingDetailsFetchError',
            pageAction: 'Error',
            meetingId: meetingId,
            statusCode: response.status,
            statusText: response.statusText
          });
          throw new Error(`Error fetching meeting details: ${response.statusText}`);
        }

        const data: EventDetailReturnModel = await response.json();
        console.log("Meeting details from API:", data);

        // Track successful fetch
        // await trackEvent({
        //   page: 'Meetings',
        //   element: 'MeetingDetailsFetchSuccess',
        //   meetingId: meetingId,
        //   hasCompanies: data.companies?.length > 0
        // });

        // After successfully fetching meeting details, fetch the meeting summary
        try {
          console.log('Fetching meeting summary after meeting details');
          const summaryResponse = await fetch(`${MEETINGS_DATA_API_BASE_URL}/api/v1/41CD5091?callID=${meetingId}`, {
            method: 'POST',
            headers: {
              'accept': 'application/json',
              'Authorization': `Bearer ${token}`,
              'Content-Type': 'application/json'
            }
          });

          console.log('Meeting Summary API response status:', summaryResponse.status);

          if (summaryResponse.ok) {
            const summaryData: MeetingSummaryResponse = await summaryResponse.json();
            console.log('Meeting Summary API response:', summaryData);

            if (summaryData.success && summaryData.data) {
              console.log('Setting meeting summary data directly:', summaryData.data);
              setMeetingSummary(summaryData.data);

              // Convert the event data to a MeetingModel without adding the summary
              if (data.eventData) {
                const updatedMeeting = convertEventToMeetingModel(data.eventData);

                // Add companies data if available
                if (data.companies && data.companies.length > 0) {
                  updatedMeeting.companies = data.companies;
                }

                console.log('Created meeting without summary data:', updatedMeeting);

                // Update the meeting in the parent component
                if (updatedMeeting && updatedMeeting.id) {
                  localStorage.setItem("currentMeetingId", updatedMeeting.id);
                }
                handleMeetingClick(updatedMeeting);
                return; // Exit early since we've already handled the meeting update
              }
            }
          }
        } catch (summaryError) {
          console.error('Error fetching meeting summary:', summaryError);
        }

        // Convert the event data to a MeetingModel
        if (data.eventData) {
          const updatedMeeting = convertEventToMeetingModel(data.eventData);

          // Add companies data if available
          if (data.companies && data.companies.length > 0) {
            updatedMeeting.companies = data.companies;
          }

          console.log('Created meeting without summary data:', updatedMeeting);

          // Update the meeting in the parent component
          if (updatedMeeting && updatedMeeting.id) {
            localStorage.setItem("currentMeetingId", updatedMeeting.id);
          }
          handleMeetingClick(updatedMeeting);
          return; // Exit early since we've already handled the meeting update
        }

        // Keep using the original meeting data if the API call fails
        if (originalMeeting && originalMeeting.id) {
          localStorage.setItem("currentMeetingId", originalMeeting.id);
        }
        handleMeetingClick(originalMeeting);
      } finally {
        setIsLoadingMeetingDetails(false);
      }
    },
    [handleMeetingClick, setIsLoadingMeetingDetails]
  );

  // Function to handle meeting item click
  const handleMeetingItemClick = useCallback(async (meeting: MeetingModel) => {
    // Track meeting selection
    await trackEvent({
      page: 'Meeting',
      element: 'MeetingTapped',
      pageAction: 'Viewed',
      meetingId: meeting.id,
      meetingName: meeting.subject,
      attendeeCount: meeting.attendees.length
    });

    // First, set the meeting in the parent component to show something immediately
    if (meeting && meeting.id) {
      localStorage.setItem("currentMeetingId", meeting.id);
    }
    handleMeetingClick(meeting);
    setSelectedSecondaryItem("details");

    // We use the eventId if available, otherwise fall back to meetingId
    const idToFetch = meeting.id || meeting.eventid;

    // Update the URL immediately before making API calls
    navigate(`/m/${idToFetch}`);

    // Then fetch detailed meeting data from the API
    await fetchMeetingDetails(idToFetch, meeting);
  }, [handleMeetingClick, setSelectedSecondaryItem, fetchMeetingDetails, navigate]);



  // Filter meetings based on search value
  const filterMeetings = (list: MeetingModel[]) =>
    list.filter((meeting) => {
      const searchLower = searchValue.toLowerCase();
      return (
        meeting.subject.toLowerCase().includes(searchLower) ||
        meeting.description.toLowerCase().includes(searchLower)
      );
    });

  const filteredUpcomingMeetings = filterMeetings(localUpcomingMeetings);
  const filteredPastMeetings = filterMeetings(localPastMeetings);

  const filteredMeetings = [...filteredUpcomingMeetings, ...filteredPastMeetings];

  const hasUpcomingMeetings = filteredUpcomingMeetings.length > 0;
  const hasPastMeetings = filteredPastMeetings.length > 0;

  const hasAnyMeetings = localUpcomingMeetings.length > 0 || localPastMeetings.length > 0;

  const hasFilteredMeetings = filteredMeetings.length > 0;
  const isSearching = searchValue.trim() !== "";

  const _deprecatedFilteredMeetings = filteredMeetings;
  {
    void _deprecatedFilteredMeetings;
  }

  // Helper function to format date
  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric'
    });
  };

  // Helper function to format time
  const formatTime = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleTimeString('en-US', {
      hour: 'numeric',
      minute: '2-digit',
      hour12: true
    });
  };

  // Helper function to render a meeting item
  const renderMeetingItem = (meeting: MeetingModel) => {
    // Calculate if meeting is today
    const isToday = new Date(meeting.starttime).toDateString() === new Date().toDateString();

    return (
      <div
        key={meeting.id}
        className={cn(
          "w-100 px-4 py-3 cursor-pointer hover:bg-teams-hover teams-transition border-b border-teams-divider group",
          selectedMeeting?.id === meeting.id && "bg-teams-hover",
          isLoadingMeetingDetails && selectedMeeting?.id === meeting.id && "opacity-70"
        )}
        onClick={() => handleMeetingItemClick(meeting)}
      >
        <div className="flex items-start gap-3">
          <div className="w-8 h-8 rounded-md flex flex-col items-center justify-center flex-shrink-0 bg-teams-background border border-teams-divider">
            <Calendar className="w-4 h-4 text-muted-foreground" strokeWidth={1.5} />
            <span className={cn("text-[8px] font-medium text-muted-foreground leading-tight mt-0.5", isToday && "text-[7px]")}>
              {isToday ? "TODAY" : new Date(meeting.starttime).getDate()}
            </span>
          </div>
          <div className="flex-1 min-w-0">
            <div className="space-y-1.5">
              <h3 className="text-xs font-medium truncate leading-tight">
                {meeting.subject}
                {isLoadingMeetingDetails && selectedMeeting?.id === meeting.id && (
                  <span className="inline-block ml-2 animate-pulse">
                    <span className="sr-only">Loading...</span>
                    <span className="inline-block h-2 w-2 rounded-full bg-primary"></span>
                  </span>
                )}
              </h3>
              <p className="text-xs text-muted-foreground truncate leading-relaxed">
                {formatDate(meeting.starttime)} - {formatTime(meeting.starttime)}
              </p>
              <p className="text-xs text-muted-foreground truncate flex items-center leading-relaxed">
                <span className="inline-flex items-center justify-center bg-blue-100 text-blue-600 rounded-full w-4 h-4 mr-2">
                  <span className="text-[8px] font-medium">{meeting.attendees.length}</span>
                </span>
                {meeting.attendees.length} attendee{meeting.attendees.length !== 1 ? 's' : ''}
              </p>
            </div>
          </div>
        </div>
      </div>
    );
  };

  // Function to handle refresh button click
  const handleRefresh = useCallback(async () => {
    // Track refresh event
    await trackEvent({
      page: 'Meeting',
      element: 'RefreshButton',
      pageAction: 'Clicked'
    });

    // Force online fetch
    fetchEvents(true);
  }, [fetchEvents]);

  // Listen for real-time calendar updates via WebSocket
  const handleWebhookUpdate = useCallback((payload: WebhookUpdatePayload) => {
    if (payload.type === 'calendar') {
      console.log(
        `[MeetingList] Calendar WebhookUpdate received — changeType: ${payload.changeType}, provider: ${payload.provider}. Refreshing meetings...`
      );
      fetchEvents(false);
    }
  }, [fetchEvents]);

  useWebSocket({ onWebhookUpdate: handleWebhookUpdate });

  return (
    <>
      <div className={cn("w-80 h-full bg-teams border-r border-teams-divider flex flex-col", className)}>
        <div className="p-4 flex justify-between items-center border-b border-teams-divider">
          <h2 className="text-[20px] font-semibold">Meetings</h2>
          <div className="flex gap-2">
            <button
              onClick={handleRefresh}
              disabled={isLoading}
              className="w-8 h-8 rounded-md flex items-center justify-center hover:bg-teams-hover teams-transition"
              title="Refresh meetings"
            >
              <RefreshCw className={cn("w-5 h-5 text-muted-foreground", isLoading && "animate-spin")} />
            </button>
            {/* <button className="w-8 h-8 rounded-md flex items-center justify-center hover:bg-teams-hover teams-transition">
              <Filter className="w-5 h-5 text-muted-foreground" />
            </button> */}
            {/* <button
              onClick={() => setSelectedSecondaryItem("add")}
              className="w-8 h-8 rounded-md flex items-center justify-center hover:bg-teams-hover teams-transition"
            >
              <Plus className="w-5 h-5 text-muted-foreground" />
            </button> */}
          </div>
        </div>

        <div className="px-4 py-3">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <input
              type="text"
              placeholder="Search meetings..."
              value={searchValue}
              onChange={(e) => {
                setSearchValue(e.target.value);
                // Track search after a short delay
                if (e.target.value.length > 2) {
                  setTimeout(async () => {
                    await trackEvent({
                      page: 'Meeting',
                      element: 'MeetingSearch',
                      pageAction: 'Searched',
                      searchTerm: e.target.value,
                      resultsCount: filteredMeetings.length
                    });
                  }, 500);
                }
              }}
              className="w-full h-9 pl-9 pr-4 rounded-md bg-teams-input text-sm border-0 focus:outline-none focus:ring-1 focus:ring-primary"
            />
          </div>
        </div>

        <div className="flex-1 overflow-y-auto">
          {isLoading ? (
            <div className="flex flex-col justify-center items-center h-32">
              <SyncLoader
                color="#4F46E5"
                size={10}
                margin={2}
              />
              <p className="text-xs text-muted-foreground mt-2">Loading meetings...</p>
            </div>
          ) : error ? (
            <div className="p-4 text-sm text-red-500">
              {error}
            </div>
          ) : isSearching && !hasFilteredMeetings ? (
            <div className="flex flex-col justify-center items-center h-32">
              <p className="text-xs text-muted-foreground">No meetings found matching "{searchValue}"</p>
            </div>
          ) : !hasAnyMeetings ? (
            <div className="flex flex-col justify-center items-center h-32">
              <p className="text-xs text-muted-foreground">No meetings available</p>
            </div>
          ) : (
            <div className="mb-4">
              <Accordion type="multiple" defaultValue={["upcoming", "past"]} className="w-full">
                <AccordionItem value="upcoming" className="border-0">
                  <div className="px-4 py-2 bg-teams-hover/30">
                    <AccordionTrigger className="py-0 hover:no-underline">
                      <h2 className="text-[12px] font-semibold text-muted-foreground uppercase tracking-wider">Upcoming Meetings</h2>
                    </AccordionTrigger>
                  </div>
                  <AccordionContent className="pb-0">
                    {hasUpcomingMeetings ? (
                      filteredUpcomingMeetings.map((meeting) => renderMeetingItem(meeting))
                    ) : (
                      <div className="flex flex-col justify-center items-center h-20">
                        <p className="text-sm text-muted-foreground">No upcoming meetings available</p>
                      </div>
                    )}
                  </AccordionContent>
                </AccordionItem>

                <AccordionItem value="past" className="border-0">
                  <div className="px-4 py-2 bg-teams-hover/30">
                    <AccordionTrigger className="py-0 hover:no-underline">
                      <h2 className="text-[12px] font-semibold text-muted-foreground uppercase tracking-wider">Past Meetings</h2>
                    </AccordionTrigger>
                  </div>
                  <AccordionContent className="pb-0">
                    {hasPastMeetings ? (
                      filteredPastMeetings.map((meeting) => renderMeetingItem(meeting))
                    ) : (
                      <div className="flex flex-col justify-center items-center h-20">
                        <p className="text-sm text-muted-foreground">No past meetings available</p>
                      </div>
                    )}
                  </AccordionContent>
                </AccordionItem>
              </Accordion>
            </div>
          )}
        </div>
      </div>

      {/* {(selectedSecondaryItem === "details" || selectedSecondaryItem === "edit") && selectedMeeting && (
        <MeetingDetail
          selectedMeeting={selectedMeeting}
          isEditing={selectedSecondaryItem === "edit"}
          onEdit={async (meeting) => {
            await handleEditClick(meeting);
          }}
          onEditCancel={() => setSelectedSecondaryItem("details")}
          setSelectedSecondaryItem={setSelectedSecondaryItem}
        />
      )} */}
    </>
  );
}

