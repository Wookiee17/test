import { useState, useEffect, useCallback } from "react";
import { Search, Filter, Plus, FileEdit, Calendar } from "lucide-react";
import { cn } from "@/lib/utils";
import { MeetingModel, PlaybookModel, SampleTemplateModel } from "@/types";
import { MeetingDetail } from "./MeetingDetail";
import { API_BASE_URL } from "@/lib/utils";

// Types for the API response
interface EventReturnModel {
  nowList: Event[];
  todayList: Event[];
  reminderList: Event[];
  tomorrowList: Event[];
  attendeesList: EventAttendee[];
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

  return {
    meetingId: event.id,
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
  const [searchValue, setSearchValue] = useState("");
  const [localMeetings, setLocalMeetings] = useState<MeetingModel[]>(meetings);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isLoadingMeetingDetails, setIsLoadingMeetingDetails] = useState(false);
  
  // State for categorized meetings
  const [nowMeetings, setNowMeetings] = useState<MeetingModel[]>([]);
  const [todayMeetings, setTodayMeetings] = useState<MeetingModel[]>([]);
  const [reminderMeetings, setReminderMeetings] = useState<MeetingModel[]>([]);
  const [tomorrowMeetings, setTomorrowMeetings] = useState<MeetingModel[]>([]);

  // Function to fetch events from the API
  const fetchEvents = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    
    try {
      // Get authToken from localStorage
      const authToken = localStorage.getItem('authToken') || '4105eac7-99f6-4133-8a98-4bdb9ac6e150'; // Default token as fallback
      
      // Check if this is the first load after login
      const isFirstLoad = !localStorage.getItem('hasLoadedEvents');
      
      // Get the last fetch time
      const lastFetchTime = localStorage.getItem('lastEventsFetchTime');
      const currentTime = new Date().getTime();
      const twoHoursInMs = 2 * 60 * 60 * 1000;
      
      // Set fetchOnline to true if it's the first load or if it's been more than 2 hours
      let fetchOnline = isFirstLoad;
      
      if (!isFirstLoad && lastFetchTime) {
        const timeSinceLastFetch = currentTime - parseInt(lastFetchTime);
        fetchOnline = timeSinceLastFetch > twoHoursInMs;
      }
      
      // Mark that we've loaded events at least once
      if (isFirstLoad) {
        localStorage.setItem('hasLoadedEvents', 'true');
      }
      
      // Always update the last fetch time
      localStorage.setItem('lastEventsFetchTime', currentTime.toString());
      
      console.log(`Fetching events with fetchOnline=${fetchOnline}, isFirstLoad=${isFirstLoad}`);
      
      // Make the API call
      const response = await fetch(`${API_BASE_URL}/E5C28662?fetchOnline=${fetchOnline}`, {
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
      
      // Convert events to MeetingModel format by category
      const nowMeetings = data.nowList.map(event => convertEventToMeetingModel(event));
      const todayMeetings = data.todayList.map(event => convertEventToMeetingModel(event));
      const reminderMeetings = data.reminderList.map(event => convertEventToMeetingModel(event));
      const tomorrowMeetings = data.tomorrowList.map(event => convertEventToMeetingModel(event));
      
      // Update state for each category
      setNowMeetings(nowMeetings);
      setTodayMeetings(todayMeetings);
      setReminderMeetings(reminderMeetings);
      setTomorrowMeetings(tomorrowMeetings);
      
      // Combine all meetings for search functionality
      const allMeetings = [...nowMeetings, ...todayMeetings, ...reminderMeetings, ...tomorrowMeetings];
      setLocalMeetings(allMeetings);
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
  }, [meetings]);

  // Function to fetch meeting details when a meeting is clicked
  const fetchMeetingDetails = useCallback(async (meeting: MeetingModel) => {
    if (!meeting.eventId) {
      console.warn('No eventId available for this meeting');
      handleMeetingClick(meeting);
      setSelectedSecondaryItem("details");
      return;
    }

    setIsLoadingMeetingDetails(true);
    
    try {
      // Get authToken from localStorage
      const authToken = localStorage.getItem('authToken') || '4105eac7-99f6-4133-8a98-4bdb9ac6e150'; // Default token as fallback
      
      // Make the API call
      const response = await fetch(`${API_BASE_URL}/B32B822F?eventId=${meeting.eventId}&id=${meeting.meetingId}`, {
        method: 'POST',
        headers: {
          'authToken': authToken,
          'Content-Type': 'application/json'
        }
      });
      
      if (!response.ok) {
        throw new Error(`API error: ${response.status}`);
      }
      
      // Process the response - update the meeting with detailed data
      const detailedEvent: Event = await response.json();
      
      // Convert the detailed event to MeetingModel format
      const updatedMeeting = convertEventToMeetingModel(detailedEvent);
      
      // Call the original handleMeetingClick with the updated meeting
      handleMeetingClick(updatedMeeting);
      setSelectedSecondaryItem("details");
    } catch (err) {
      console.error('Error fetching meeting details:', err);
      
      // Still call handleMeetingClick even if the API call fails
      // This ensures the UI still responds to the user's click
      handleMeetingClick(meeting);
      setSelectedSecondaryItem("details");
    } finally {
      setIsLoadingMeetingDetails(false);
    }
  }, [handleMeetingClick, setSelectedSecondaryItem]);

  // Fetch events when component mounts
  useEffect(() => {
    fetchEvents();
    
    // Set up a refresh interval (e.g., every hour)
    const intervalId = setInterval(() => {
      fetchEvents();
    }, 60 * 60 * 1000); // 1 hour
    
    // Clean up interval on component unmount
    return () => clearInterval(intervalId);
  }, [fetchEvents]);

  // Update localMeetings when meetings prop changes
  useEffect(() => {
    if (meetings.length > 0 && !isLoading) {
      setLocalMeetings(meetings);
    }
  }, [meetings, isLoading]);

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

  const filteredMeetings = localMeetings.filter(meeting => 
    (meeting.meetingName || "").toLowerCase().includes(searchValue.toLowerCase())
  );
  
  // Filter each category with search term
  const filteredNowMeetings = nowMeetings.filter(meeting => 
    (meeting.meetingName || "").toLowerCase().includes(searchValue.toLowerCase())
  );
  
  const filteredTodayMeetings = todayMeetings.filter(meeting => 
    (meeting.meetingName || "").toLowerCase().includes(searchValue.toLowerCase())
  );
  
  const filteredReminderMeetings = reminderMeetings.filter(meeting => 
    (meeting.meetingName || "").toLowerCase().includes(searchValue.toLowerCase())
  );
  
  const filteredTomorrowMeetings = tomorrowMeetings.filter(meeting => 
    (meeting.meetingName || "").toLowerCase().includes(searchValue.toLowerCase())
  );
  
  // Check if we have any meetings to display after filtering
  const hasFilteredMeetings = 
    filteredNowMeetings.length > 0 || 
    filteredTodayMeetings.length > 0 || 
    filteredReminderMeetings.length > 0 || 
    filteredTomorrowMeetings.length > 0;

  // Helper function to render a meeting item
  const renderMeetingItem = (meeting: MeetingModel, isReminder: boolean = false) => (
    <div
      key={meeting.meetingId}
      className={cn(
        "px-4 py-3 cursor-pointer teams-transition border-b border-teams-divider last:border-b-0",
        selectedMeeting?.meetingId === meeting.meetingId
          ? "bg-teams-hover"
          : "hover:bg-teams-hover"
      )}
    >
      <div className="flex items-start gap-3">
        <div 
          className="flex-1 min-w-0" 
          onClick={() => {
            fetchMeetingDetails(meeting);
          }}
        >
          <div className="flex justify-between items-center">
            <h3 className="text-sm font-medium truncate">
              {meeting.meetingName}
            </h3>
            {isLoadingMeetingDetails && selectedMeeting?.meetingId === meeting.meetingId && (
              <div className="animate-spin rounded-full h-3 w-3 border-b-2 border-primary ml-2"></div>
            )}
          </div>
          <div className="flex items-center gap-2 mt-1">
            {isReminder ? (
              <>
                <Calendar className="w-3 h-3 text-muted-foreground" />
                <p className="text-xs text-muted-foreground truncate">
                  {formatDate(meeting.startTime)} • {formatTime(meeting.startTime)}
                </p>
                <FileEdit className="w-3 h-3 text-muted-foreground ml-auto" />
              </>
            ) : (
              <p className="text-xs text-muted-foreground truncate">
                {formatTime(meeting.startTime)} • {meeting.attendees.length} attendees
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );

  // Helper function to render a section with title
  const renderSection = (title: string, meetings: MeetingModel[], isReminder: boolean = false) => {
    return (
      <div className="mb-4">
        <div className="px-4 py-2 bg-teams-hover/30">
          <h2 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">{title}</h2>
        </div>
        {meetings.length > 0 ? (
          meetings.map(meeting => renderMeetingItem(meeting, isReminder))
        ) : (
          <div className="px-4 py-6 text-center">
            <p className="text-xs text-muted-foreground">No {title.toLowerCase()} meetings found</p>
          </div>
        )}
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
            <div className="flex justify-center items-center h-32">
              <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-primary"></div>
            </div>
          ) : error ? (
            <div className="p-4 text-sm text-red-500">
              {error}
            </div>
          ) : !hasFilteredMeetings ? (
            <div className="p-4 text-sm text-muted-foreground">
              No meetings found.
            </div>
          ) : (
            <>
              {renderSection("Happening Now", filteredNowMeetings)}
              {renderSection("Today", filteredTodayMeetings)}
              {renderSection("Reminders", filteredReminderMeetings, true)}
              {renderSection("Tomorrow", filteredTomorrowMeetings)}
            </>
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
