import { useState, useEffect, useCallback } from "react";
import { Search, Filter, Plus, FileEdit, Calendar } from "lucide-react";
import { cn } from "@/lib/utils";
import { getEventsApiUrl } from "@/lib/eventCache";
import { MeetingModel, PlaybookModel, SampleTemplateModel } from "@/types";
import { MeetingDetail } from "./MeetingDetail";
import { API_BASE_URL } from "@/lib/utils";
import { useNavigate, useLocation } from "react-router-dom";

// Types for the API response
interface EventReturnModel {
  nowList: Event[];
  todayList: Event[];
  reminderList: Event[];
  tomorrowList: Event[];
  attendeesList: EventAttendee[];
}

interface EventDetailReturnModel {
  eventData: Event;
  companies: EventCompanyModel[];
}

interface EventCompanyModel {
  id: string;
  name: string;
  domain?: string;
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

interface EventAttendee {
  id: string;
  eventid?: string;
  name?: string;
  email?: string;
  isorganizer?: boolean;
  isuser?: boolean;
  contactid?: string;
  createddate: Date;
  modifieddate: Date;
  userid?: string;
  isactive?: boolean;
  profileimage?: string;
}

interface EventAttachment {
  id: string;
  eventid?: string;
  attachid?: string;
  lastmodifieddate?: string;
  name?: string;
  contenttype?: string;
  size?: number;
  contentbytes?: string;
}

interface MeetingListProps {
  selectedMenu: string;
  handleMeetingClick: (meeting: MeetingModel) => void;
  selectedMeeting: MeetingModel | null;
  meetings?: MeetingModel[];
  className?: string;
  playbooks?: PlaybookModel[];
  selectedSecondaryItem: string | null;
  setSelectedSecondaryItem: (item: string | null) => void;
}

// Function to convert Event to MeetingModel
const convertEventToMeetingModel = (event: Event): MeetingModel => {
  // Use the event's own eventAttendees array
  const mappedAttendees = (event.eventAttendees || []).map(attendee => ({
    attendeeId: attendee.id,
    attendeeName: attendee.name || attendee.email?.split('@')[0] || 'Unknown',
    attendeeEmail: attendee.email || '',
    attendeeRole: attendee.isorganizer ? 'Organizer' : 'Attendee'
  }));

  // Ensure the meetingId is a valid GUID
  let meetingId = event.id;

  // Check if the ID is numeric or not in GUID format
  if (/^\d+$/.test(meetingId) || !meetingId.includes('-')) {
    // Convert to a valid GUID format if it's numeric
    meetingId = crypto.randomUUID();
    console.log(`Converting numeric ID ${event.id} to GUID: ${meetingId}`);
  }

  return {
    meetingId: meetingId,
    meetingName: event.subject || 'Untitled Meeting',
    startTime: event.start ? new Date(event.start).toISOString() : new Date().toISOString(),
    endTime: event.end ? new Date(event.end).toISOString() : new Date().toISOString(),
    description: event.description || '',
    attendees: mappedAttendees,
    eventId: event.eventid || '',
  };
};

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
  const [localMeetings, setLocalMeetings] = useState<MeetingModel[]>(meetings);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isLoadingMeetingDetails, setIsLoadingMeetingDetails] = useState(false);

  // Handle URL changes to highlight the correct meeting in the list
  useEffect(() => {
    if (location.pathname.startsWith('/m/')) {
      const meetingIdFromPath = location.pathname.split('/')[2];
      console.log(`MeetingList - URL changed to meeting ID: ${meetingIdFromPath}`);

      // Find the meeting in our local list
      const meeting = localMeetings.find(m => m.meetingId === meetingIdFromPath);
      if (meeting && (!selectedMeeting || selectedMeeting.meetingId !== meetingIdFromPath)) {
        console.log(`MeetingList - Found meeting in list, updating selection`);
        handleMeetingClick(meeting);
      }
    }
  }, [location.pathname, localMeetings, selectedMeeting, handleMeetingClick]);

  // Function to fetch events from the API
  const fetchEvents = useCallback(async () => {
    setIsLoading(true);
    setError(null);

    try {
      // Get authToken from localStorage
      const authToken = localStorage.getItem('authToken') || '4105eac7-99f6-4133-8a98-4bdb9ac6e150'; // Default token as fallback

      console.log(`MeetingList - Fetching events from API`);

      // Use the utility function to get the API URL with appropriate fetchOnline parameter
      const apiUrl = getEventsApiUrl(API_BASE_URL);
      
      // Make the API call
      const response = await fetch(apiUrl, {
        method: 'POST',
        headers: {
          'authToken': authToken,
          'Content-Type': 'application/json'
        }
      });

      if (!response.ok) {
        throw new Error(`API error: ${response.status}`);
      }

      const data: EventReturnModel = await response.json();

      console.log('API Response data:', data);

      // Combine all events from different lists
      const allEvents = [
        ...(data.nowList || []),
        ...(data.todayList || []),
        ...(data.tomorrowList || []),
        ...(data.reminderList || [])
      ];

      console.log('Combined events:', allEvents.length);

      // Convert events to MeetingModel format
      const upcomingMeetings = allEvents
        .filter(event => event && typeof event === 'object')
        .map(event => convertEventToMeetingModel(event));

      // Update state with all meetings
      setLocalMeetings(upcomingMeetings);
    } catch (err) {
      console.error('Error fetching events:', err);
      setError(err instanceof Error ? err.message : 'Failed to fetch meetings');

      // If API fails, use provided meetings as fallback
      if (meetings.length > 0) {
        setLocalMeetings(meetings);
      }
    } finally {
      setIsLoading(false);
    }
  // We're intentionally not including meetings in the dependency array
  // to prevent it from being called when meetings prop changes
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Fetch events only once when the component is first mounted
  useEffect(() => {
    // Always fetch events on first mount, regardless of previous state
    console.log('MeetingList - First mount, fetching events from API');

    // Clear any previous session storage
    sessionStorage.removeItem('hasFetchedEventsInSession');

    // Fetch events from API
    fetchEvents();

    // We're intentionally not including fetchEvents in the dependency array
    // to prevent it from being called on re-renders
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Function to handle meeting item click
  const handleMeetingItemClick = useCallback((meeting: MeetingModel) => {
    // Set the selected meeting in the parent component without causing a re-render
    handleMeetingClick(meeting);

    // Mark this meeting as loading
    setIsLoadingMeetingDetails(true);

    // Navigate to the meeting detail using the new route structure
    // This will prevent the list from refreshing
    navigate(`/m/${meeting.meetingId}`, { replace: false });

    // Fetch meeting details in the background
    const fetchMeetingDetails = async () => {
      if (!meeting.eventId) {
        console.warn('No eventId available for this meeting');
        setIsLoadingMeetingDetails(false);
        return;
      }

      try {
        // Get authToken from localStorage
        const authToken = localStorage.getItem('authToken') || '4105eac7-99f6-4133-8a98-4bdb9ac6e150'; // Default token as fallback

        console.log(`Fetching meeting details for eventId=${meeting.eventId}, id=${meeting.meetingId}`);

        // Ensure the meetingId is a valid GUID for the API call
        let meetingIdForApi = meeting.meetingId;

        // Check if the ID is numeric or not in GUID format
        if (/^\d+$/.test(meetingIdForApi) || !meetingIdForApi.includes('-')) {
          // Use a default GUID if needed
          meetingIdForApi = crypto.randomUUID();
          console.log(`Converting numeric ID ${meeting.meetingId} to GUID for API call: ${meetingIdForApi}`);
        }

        // Make the API call
        const response = await fetch(`${API_BASE_URL}/B32B822F?eventId=${meeting.eventId}&id=${meetingIdForApi}`, {
          method: 'POST',
          headers: {
            'authToken': authToken,
            'Content-Type': 'application/json'
          }
        });

        if (!response.ok) {
          throw new Error(`API error: ${response.status}`);
        }

        // Process the response
        const detailData: EventDetailReturnModel = await response.json();
        console.log('Meeting details response:', detailData);

        if (!detailData.eventData) {
          throw new Error('No event data returned from API');
        }

        // Convert the detailed event to MeetingModel format
        const updatedMeeting = convertEventToMeetingModel(detailData.eventData);

        // Add the companies data to the meeting object
        const meetingWithCompanies = {
          ...updatedMeeting,
          companies: detailData.companies || []
        };

        // Update the meeting data in the parent component
        handleMeetingClick(meetingWithCompanies);
      } catch (err) {
        console.error('Error fetching meeting details:', err);
      } finally {
        setIsLoadingMeetingDetails(false);
      }
    };

    // Start the background fetch
    fetchMeetingDetails();
  }, [handleMeetingClick, navigate]);

  // Filter meetings based on search value
  const filteredMeetings = localMeetings.filter(meeting => {
    const searchLower = searchValue.toLowerCase();
    return (
      meeting.meetingName.toLowerCase().includes(searchLower) ||
      meeting.description.toLowerCase().includes(searchLower)
    );
  });

  const hasFilteredMeetings = filteredMeetings.length > 0;
  const isSearching = searchValue.trim() !== "";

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
    const isToday = new Date(meeting.startTime).toDateString() === new Date().toDateString();

    return (
      <div
        key={meeting.meetingId}
        className={cn(
          "px-4 py-3 cursor-pointer hover:bg-teams-hover teams-transition border-b border-teams-divider group",
          selectedMeeting?.meetingId === meeting.meetingId && "bg-teams-hover",
          isLoadingMeetingDetails && selectedMeeting?.meetingId === meeting.meetingId && "opacity-70"
        )}
        onClick={() => handleMeetingItemClick(meeting)}
      >
        <div className="flex items-start">
          <div className="w-11 h-11 rounded-md flex flex-col items-center justify-center mr-3 flex-shrink-0 shadow-sm overflow-hidden group-hover:bg-teams-hover/90 transition-all duration-200">
            <Calendar className="w-5 h-5 bg-teams-hover mb-0.5" strokeWidth={1.5} />
            <span className={cn("text-[10px] font-medium bg-teams-hover leading-tight", isToday && "text-[8px]")}>
              {isToday ? "TODAY" : new Date(meeting.startTime).getDate()}
            </span>
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex justify-between items-start">
              <div className="flex-1">
                <h3 className="text-sm font-medium truncate group-hover:text-primary transition-colors duration-200">
                  {meeting.meetingName}
                  {isLoadingMeetingDetails && selectedMeeting?.meetingId === meeting.meetingId && (
                    <span className="inline-block ml-2 animate-pulse">
                      <span className="sr-only">Loading...</span>
                      <span className="inline-block h-2 w-2 rounded-full bg-primary"></span>
                    </span>
                  )}
                </h3>
                <div className="flex items-center mt-1">
                  <span className="inline-block w-2 h-2 rounded-full bg-teams-hover mr-1.5 border border-primary/30"></span>
                  <p className="text-xs text-muted-foreground truncate">
                    {formatDate(meeting.startTime)} • {formatTime(meeting.startTime)}
                  </p>
                </div>
                <div className="flex items-center mt-1.5">
                  <p className="text-xs text-muted-foreground truncate flex items-center">
                    <span className="inline-flex items-center justify-center bg-teams-hover rounded-full w-4 h-4 mr-1.5">
                      <span className="text-[9px] text-primary">{meeting.attendees.length}</span>
                    </span>
                    {meeting.attendees.length} attendee{meeting.attendees.length !== 1 ? 's' : ''}
                  </p>
                </div>
              </div>
              <div className="opacity-0 group-hover:opacity-100 transition-opacity duration-200">
                <FileEdit className="w-3.5 h-3.5 text-primary ml-2 mt-1" />
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  };

  return (
    <>
      <div className={cn("w-80 h-full bg-teams border-r border-teams-divider flex flex-col", className)}>
        <div className="p-4 flex justify-between items-center border-b border-teams-divider">
          <h2 className="text-xl font-semibold">Meetings</h2>
          <div className="flex gap-2">
            <button className="w-8 h-8 rounded-md flex items-center justify-center hover:bg-teams-hover teams-transition">
              <Filter className="w-5 h-5 text-muted-foreground" />
            </button>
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
              onChange={(e) => setSearchValue(e.target.value)}
              className="w-full h-9 pl-9 pr-4 rounded-md bg-teams-input text-sm border-0 focus:outline-none focus:ring-1 focus:ring-primary"
            />
          </div>
        </div>

        <div className="flex-1 overflow-y-auto">
          {isLoading ? (
            <div className="flex flex-col justify-center items-center h-32">
              <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-primary mb-2"></div>
              <p className="text-sm text-muted-foreground">Loading meetings...</p>
            </div>
          ) : error ? (
            <div className="p-4 text-sm text-red-500">
              {error}
            </div>
          ) : isSearching && !hasFilteredMeetings ? (
            <div className="flex flex-col justify-center items-center h-32">
              <p className="text-sm text-muted-foreground">No meetings found matching "{searchValue}"</p>
            </div>
          ) : !hasFilteredMeetings ? (
            <div className="flex flex-col justify-center items-center h-32">
              <p className="text-sm text-muted-foreground">No meetings available</p>
            </div>
          ) : (
            <div className="mb-4">
              <div className="px-4 py-2 bg-teams-hover/30">
                <h2 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Upcoming Meetings</h2>
              </div>
              {filteredMeetings.map(meeting => renderMeetingItem(meeting))}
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
