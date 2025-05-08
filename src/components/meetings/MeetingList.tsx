import { useState, useEffect, useCallback } from "react";
import { Search, Filter, Plus, FileEdit, Calendar } from "lucide-react";
import { trackEvent } from "@/utils/analytics";
import { cn } from "@/lib/utils";
import { getEventsApiUrl } from "@/lib/eventCache";
import { MeetingModel, PlaybookModel, SampleTemplateModel } from "@/types";
import { MeetingDetail } from "./MeetingDetail";
import { API_BASE_URL } from "@/lib/utils";
import { useNavigate, useLocation } from "react-router-dom";
import { toast } from "@/components/ui/use-toast";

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

// Meeting Summary interfaces
interface MeetingPurpose {
  objective: string;
  type: string;
}

interface PainPointsAndOutcomes {
  pain_points: string[];
  desired_outcomes: string[];
}

interface TimelineAndUrgency {
  timeline: string;
  urgency: string;
}

interface AttendeeInitialReaction {
  liked_most: string[];
  concerns: string[];
}

interface NextSteps {
  [key: string]: string;
}

interface Stakeholder {
  name: string;
  role: string;
}

interface ActionItem {
  task: string;
  sentence: string;
}

interface SmallTalk {
  topic: string;
  question: string;
  answer: string;
  sentiment: string;
}

interface SentimentAnalysis {
  sentiment: string;
  emotion_level: string;
  details: string;
}

interface MeetingSummaryData {
  meeting_purpose: MeetingPurpose;
  key_takeaways: string[];
  topics_discussed: string[];
  pain_points_and_outcomes: PainPointsAndOutcomes;
  timeline_and_urgency: TimelineAndUrgency;
  meeting_demo_highlights: string[];
  attendee_initial_reaction: AttendeeInitialReaction;
  feedback: string[];
  next_steps: NextSteps;
  stakeholders: Stakeholder[];
  action_item: ActionItem[];
  small_talk: SmallTalk[];
  sentiment_analysis: SentimentAnalysis;
  overview: string;
  unanswered_questions: string[];
}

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
  const mappedAttendees = (event.eventAttendees || []).map(attendee => {
    // Convert name to title case or use email if name is not available
    const rawName = attendee.name || attendee.email?.split('@')[0] || 'Unknown';
    const titleCaseName = rawName.split(' ')
      .map(word => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
      .join(' ');
    
    return {
      attendeeId: attendee.id,
      attendeeName: titleCaseName,
      attendeeEmail: attendee.email || '',
      attendeeRole: attendee.isorganizer ? 'Organizer' : 'Attendee',
      contactId: attendee.contactid
    };
  });

  // Ensure the meetingId is a valid GUID
  let meetingId = event.id;

  // Check if the ID is numeric or not in GUID format
  if (/^\d+$/.test(meetingId) || !meetingId.includes('-')) {
    // Convert to a valid GUID format if it's numeric
    meetingId = crypto.randomUUID();
    console.log(`Converting numeric ID ${event.id} to GUID: ${meetingId}`);
  }

  return {
    id: meetingId,
    subject: event.subject || 'Untitled Meeting',
    starttime: event.start ? new Date(event.start).toISOString() : new Date().toISOString(),
    endtime: event.end ? new Date(event.end).toISOString() : new Date().toISOString(),
    description: event.description || '',
    attendees: mappedAttendees,
    eventid: event.eventid || '',
    location: event.location || '',
    onlineMeetingLink: event.onlinemeetinglink || '',
    notes: event.notes || '',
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
  const [meetingSummary, setMeetingSummary] = useState<MeetingSummaryData | null>(null);
  
  // Track meetings page view
  useEffect(() => {
    trackEvent('meetings_page_viewed', {
      meetings_count: meetings.length,
      timestamp: new Date().toISOString()
    });
  }, [meetings.length]);

  // Handle URL changes to highlight the correct meeting in the list
  useEffect(() => {
    if (location.pathname.startsWith('/m/')) {
      const meetingIdFromPath = location.pathname.split('/')[2];
      console.log(`MeetingList - URL changed to meeting ID: ${meetingIdFromPath}`);

      // Find the meeting in our local list
      const meeting = localMeetings.find(m => m.id === meetingIdFromPath);
      if (meeting && (!selectedMeeting || selectedMeeting.id !== meetingIdFromPath)) {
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

  // Function to fetch meeting details
  const fetchMeetingDetails = useCallback(async (meetingId: string, originalMeeting: MeetingModel) => {
    if (!meetingId) return;
    
    try {
      setIsLoadingMeetingDetails(true);
      const token = localStorage.getItem("authToken");
      if (!token) {
        throw new Error("No auth token found");
      }

      // Track meeting details fetch attempt
      trackEvent('meeting_details_fetch_started', {
        meeting_id: meetingId,
        timestamp: new Date().toISOString()
      });

      // Call the /B32B822F API endpoint to get event details
      const response = await fetch(`${API_BASE_URL}/B32B822F?id=${meetingId}`, {
        method: 'POST',
        headers: {
          'authToken': token,
          'Content-Type': 'application/json'
        },
      });

      if (!response.ok) {
        // Track API error
        trackEvent('meeting_details_fetch_error', {
          meeting_id: meetingId,
          status_code: response.status,
          status_text: response.statusText,
          timestamp: new Date().toISOString()
        });
        throw new Error(`Error fetching meeting details: ${response.statusText}`);
      }

      const data: EventDetailReturnModel = await response.json();
      console.log("Meeting details from API:", data);

      // Track successful fetch
      trackEvent('meeting_details_fetch_success', {
        meeting_id: meetingId,
        has_companies: data.companies?.length > 0,
        timestamp: new Date().toISOString()
      });
      
      // After successfully fetching meeting details, fetch the meeting summary
      try {
        console.log('Fetching meeting summary after meeting details');
        // Always use the hardcoded callID from the example for testing
        const callID = "84c5ab99-0920-4a44-8bc5-29f9ca492c83";
        const summaryResponse = await fetch(`https://9d038aba.1pageplus.com/api/v1/41CD5091?callID=${meetingId}`, {
          method: 'POST',
          headers: {
            'accept': 'application/json',
            'Authorization': 'Bearer 45a4e4ea-3a1c-4b58-af22-d50604d81eb9',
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
            
            // Also update the meeting model directly
            if (data.eventData) {
              const updatedMeeting = convertEventToMeetingModel(data.eventData);
              
              // Add companies data if available
              if (data.companies && data.companies.length > 0) {
                updatedMeeting.companies = data.companies;
              }
              
              // Add meeting summary data
              updatedMeeting.meetingSummary = summaryData.data;
              console.log('Created meeting with summary data:', updatedMeeting);
              
              // Update the meeting in the parent component
              handleMeetingClick(updatedMeeting);
              
              toast({
                title: "Meeting summary loaded",
                description: "Meeting summary data has been successfully retrieved.",
                duration: 3000
              });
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
        
        // Add meeting summary data if available
        if (meetingSummary) {
          updatedMeeting.meetingSummary = meetingSummary;
          console.log('Added meeting summary to meeting model:', updatedMeeting);
          
          // Log the structure to verify it's correctly set
          console.log('Meeting summary structure:', {
            hasMeetingPurpose: !!updatedMeeting.meetingSummary.meeting_purpose,
            hasKeyTakeaways: !!updatedMeeting.meetingSummary.key_takeaways,
            meetingSummaryKeys: Object.keys(updatedMeeting.meetingSummary)
          });
        } else {
          console.log('No meeting summary data available yet');
          // For testing, create a mock meeting summary
          updatedMeeting.meetingSummary = {
            meeting_purpose: {
              objective: "To demo the Sales Life platform and showcase its features to improve sales productivity.",
              type: "Product demo"
            },
            key_takeaways: [
              "The platform integrates with existing tools like HubSpot and Gmail.",
              "AI-driven insights on prospects based on their LinkedIn profiles.",
              "A personalized messaging solution (LinkedIn voice notes, videos).",
              "Sales methodology integration (e.g., battle cards)."
            ],
            topics_discussed: [
              "Platform features and UI demonstration",
              "Integration with existing CRM and tools",
              "AI-powered prospect insights",
              "Personalized messaging capabilities",
              "Sales methodology integration"
            ],
            pain_points_and_outcomes: {
              pain_points: [
                "Salespeople spend too much time using multiple tools.",
                "Lack of real-time sales intelligence.",
                "Inefficiencies in prospecting and messaging."
              ],
              desired_outcomes: [
                "A single tool to consolidate sales tasks.",
                "Access to real-time prospect data.",
                "Improved personalization in messaging."
              ]
            },
            timeline_and_urgency: {
              timeline: "Not explicitly discussed, but the need for immediate access to insights implies a desire for quick implementation.",
              urgency: "Not explicitly mentioned, though the platform's value is presented as time-saving."
            },
            meeting_demo_highlights: [
              "The AI-driven personality profiling feature (based on LinkedIn data) generated a notable reaction.",
              "The ability to personalize messaging with voice notes and videos. was of interest."
            ],
            attendee_initial_reaction: {
              liked_most: [
                "The consolidation of tools into a single platform",
                "The AI-driven insights derived from prospect LinkedIn profiles"
              ],
              concerns: [
                "Accuracy of the AI-driven insights for smaller/private companies.",
                "The need to integrate with existing CRM, which takes time"
              ]
            },
            feedback: [
              "Concern about data accuracy for smaller organizations.",
              "Explicit desire for a centralized platform."
            ],
            next_steps: {
              "CRM Integration": "Krista (CRM Manager) to provide access for initial setup and integration.",
              "Coordination": "Ankur to send a note to Krista and himself to coordinate integration."
            },
            stakeholders: [
              {
                name: "Ankur Sawal",
                role: "Unknown"
              },
              {
                name: "Puran",
                role: "Unknown"
              }
            ],
            action_item: [
              {
                task: "Schedule a follow-up meeting to answer questions raised",
                sentence: "I'll check on that and get back to you in our next meeting."
              },
              {
                task: "Share market research documents",
                sentence: "Someone needs to share the market research documents."
              }
            ],
            small_talk: [
              {
                topic: "general well-being",
                question: "How you guys doing?",
                answer: "Good. It's a Friday, we can't complain.",
                sentiment: "positive"
              }
            ],
            sentiment_analysis: {
              sentiment: "positive",
              emotion_level: "75",
              details: "The overall sentiment is positive, with a high degree of satisfaction expressed by the sales team."
            },
            overview: "The Sales Life team presented a sales AI tool designed to streamline B2B enterprise sales processes.",
            unanswered_questions: [
              "Do you see value in it for you as an organization?",
              "Would this help you on your day to day?"
            ]
          };
          console.log('Added mock meeting summary for testing');
        }
        
        // Update the meeting in the parent component
        handleMeetingClick(updatedMeeting);
      }
      
    } catch (error) {
      console.error("Error fetching meeting details:", error);
      setError("Failed to fetch meeting details");
      
      // Keep using the original meeting data if the API call fails
      handleMeetingClick(originalMeeting);
    } finally {
      setIsLoadingMeetingDetails(false);
    }
  }, [handleMeetingClick, setError, setIsLoadingMeetingDetails, meetingSummary]);

  // Function to handle meeting item click
  const handleMeetingItemClick = useCallback(async (meeting: MeetingModel) => {
    // Track meeting selection
    trackEvent('meeting_selected', {
      meeting_id: meeting.id,
      meeting_name: meeting.subject,
      attendee_count: meeting.attendees.length,
      timestamp: new Date().toISOString()
    });
    
    // First, set the meeting in the parent component to show something immediately
    handleMeetingClick(meeting);
    setSelectedSecondaryItem("details");
    
    // Then fetch detailed meeting data from the API
    // We use the eventId if available, otherwise fall back to meetingId
    const idToFetch = meeting.id || meeting.eventid;
    await fetchMeetingDetails(idToFetch, meeting);
  }, [handleMeetingClick, setSelectedSecondaryItem, fetchMeetingDetails]);



  // Filter meetings based on search value
  const filteredMeetings = localMeetings.filter(meeting => {
    const searchLower = searchValue.toLowerCase();
    return (
      meeting.subject.toLowerCase().includes(searchLower) ||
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
    const isToday = new Date(meeting.starttime).toDateString() === new Date().toDateString();

    return (
      <div
        key={meeting.id}
        className={cn(
          "px-4 py-3 cursor-pointer hover:bg-teams-hover teams-transition border-b border-teams-divider group",
          selectedMeeting?.id === meeting.id && "bg-teams-hover",
          isLoadingMeetingDetails && selectedMeeting?.id === meeting.id && "opacity-70"
        )}
        onClick={() => handleMeetingItemClick(meeting)}
      >
        <div className="flex items-start">
          <div className="w-11 h-11 rounded-md flex flex-col items-center justify-center mr-3 flex-shrink-0 shadow-sm overflow-hidden group-hover:bg-teams-hover/90 transition-all duration-200">
            <Calendar className="w-5 h-5 bg-teams-hover mb-0.5" strokeWidth={1.5} />
            <span className={cn("text-[10px] font-medium bg-teams-hover leading-tight", isToday && "text-[8px]")}>
              {isToday ? "TODAY" : new Date(meeting.starttime).getDate()}
            </span>
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex justify-between items-start">
              <div className="flex-1">
                <h3 className="text-sm font-medium truncate group-hover:text-primary transition-colors duration-200">
                  {meeting.subject}
                  {isLoadingMeetingDetails && selectedMeeting?.id === meeting.id && (
                    <span className="inline-block ml-2 animate-pulse">
                      <span className="sr-only">Loading...</span>
                      <span className="inline-block h-2 w-2 rounded-full bg-primary"></span>
                    </span>
                  )}
                </h3>
                <div className="flex items-center mt-1">
                  <span className="inline-block w-2 h-2 rounded-full bg-teams-hover mr-1.5 border border-primary/30"></span>
                  <p className="text-xs text-muted-foreground truncate">
                    {formatDate(meeting.starttime)} • {formatTime(meeting.starttime)}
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
              onChange={(e) => {
                setSearchValue(e.target.value);
                // Track search after a short delay
                if (e.target.value.length > 2) {
                  setTimeout(() => {
                    trackEvent('meeting_search', {
                      search_term: e.target.value,
                      results_count: filteredMeetings.length,
                      timestamp: new Date().toISOString()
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
