import { useState, useEffect } from "react";
import { trackEvent } from "@/utils/analytics";
import {
  ArrowLeft,
  Calendar,
  Users,
  Clock,
  ChevronDown,
  ChevronUp,
  Mic,
  Loader2,
  Mail,
  User,
  Building2,
} from "lucide-react";
import { useNavigate, useParams } from "react-router-dom";
import { MeetingModel, PlaybookModel, MeetingAttendeeModel } from "@/types/index";
import ChatHeader from "../ChatHeader";
import MeetingPlaybookView from "./MeetingPlaybookView";
import { API_BASE_URL } from "@/lib/utils";
import { toast } from "@/components/ui/use-toast";

interface PlaybookOption {
  id: string;
  name: string;
  description: string;
}

// Add interface for company data
interface CompanyModel {
  id: string;
  name: string;
  domain?: string;
}

// Extend the MeetingModel type to include companies
interface ExtendedMeetingModel extends MeetingModel {
  companies?: CompanyModel[];
}

interface MeetingDetailProps {
  selectedMeeting: ExtendedMeetingModel;
  onToggleDetails: () => void;
  playbooks?: PlaybookModel[];
  setSelectedSecondaryItem: (item: string | null) => void;
}

// Helper function to get initials from a name
const getInitials = (name: string): string => {
  if (!name) return '?';

  // Handle email addresses by extracting the part before @
  if (name.includes('@')) {
    name = name.split('@')[0];
  }

  const parts = name.trim().split(/\s+/);
  if (parts.length === 1) {
    return parts[0].charAt(0).toUpperCase();
  } else {
    return (parts[0].charAt(0) + parts[parts.length - 1].charAt(0)).toUpperCase();
  }
};

// Function to generate a consistent color based on name
const getAvatarColor = (name: string): string => {
  const colors = [
    'bg-blue-500', 'bg-green-500', 'bg-yellow-500', 'bg-red-500',
    'bg-purple-500', 'bg-pink-500', 'bg-indigo-500', 'bg-teal-500'
  ];

  // Simple hash function to get a consistent index
  let hash = 0;
  for (let i = 0; i < name.length; i++) {
    hash = name.charCodeAt(i) + ((hash << 5) - hash);
  }

  // Use the hash to select a color
  const index = Math.abs(hash) % colors.length;
  return colors[index];
};

export function MeetingDetail({
  selectedMeeting,
  onToggleDetails,
  playbooks = [],
  setSelectedSecondaryItem,
}: MeetingDetailProps): JSX.Element {
  const navigate = useNavigate();
  const { meetingId } = useParams();
  const [isPlaybookDropdownOpen, setIsPlaybookDropdownOpen] = useState(false);
  const [selectedPlaybook, setSelectedPlaybook] = useState<PlaybookModel | null>(null);
  const [showPlaybookPanel, setShowPlaybookPanel] = useState(() => {
    // Initialize from localStorage if available
    const id = selectedMeeting?.id || meetingId;
    const storedPanelState = localStorage.getItem(`playbook_panel_${id}`);
    return storedPanelState === 'true';
  });
  const [isRecording, setIsRecording] = useState(() => {
    // Initialize from localStorage if available
    const id = selectedMeeting?.id || meetingId;
    const storedRecordingState = localStorage.getItem(`recording_${id}`);
    return storedRecordingState === 'true';
  });
  const [isPlaybooksLoading, setIsPlaybooksLoading] = useState(playbooks.length === 0);
  const [companies, setCompanies] = useState<CompanyModel[]>(selectedMeeting?.companies || []);
  const [loading, setLoading] = useState(!selectedMeeting && !!meetingId);
  const [meetingData, setMeetingData] = useState<ExtendedMeetingModel | null>(selectedMeeting || null);

  // Load the selected playbook from localStorage when playbooks are available
  useEffect(() => {
    if (playbooks.length > 0 && (selectedMeeting?.id || meetingId)) {
      const id = selectedMeeting?.id || meetingId;
      const storedPlaybookId = localStorage.getItem(`playbook_${id}`);
      if (storedPlaybookId) {
        const savedPlaybook = playbooks.find(playbook => playbook.id === storedPlaybookId);
        if (savedPlaybook) {
          setSelectedPlaybook(savedPlaybook);

          // If we restored a playbook and the panel was open, set the secondary item
          const storedPanelState = localStorage.getItem(`playbook_panel_${id}`);
          if (storedPanelState === 'true') {
            setShowPlaybookPanel(true);
          }
        }
      }
    }
  }, [playbooks, selectedMeeting?.id, meetingId, setSelectedSecondaryItem]);

  useEffect(() => {
    // Update loading state when playbooks prop changes
    setIsPlaybooksLoading(playbooks.length === 0);
  }, [playbooks]);

  // Update localStorage when recording state changes
  useEffect(() => {
    const id = selectedMeeting?.id || meetingId;
    if (id) {
      localStorage.setItem(`recording_${id}`, isRecording.toString());
    }
  }, [isRecording, selectedMeeting?.id, meetingId]);

  // Update localStorage when selected playbook changes
  useEffect(() => {
    const id = selectedMeeting?.id || meetingId;
    if (id && selectedPlaybook) {
      localStorage.setItem(`playbook_${id}`, selectedPlaybook.id);
    }
  }, [selectedPlaybook, selectedMeeting?.id, meetingId]);

  // Update localStorage when playbook panel visibility changes
  useEffect(() => {
    const id = selectedMeeting?.id || meetingId;
    if (id) {
      localStorage.setItem(`playbook_panel_${id}`, showPlaybookPanel.toString());
    }
  }, [showPlaybookPanel, selectedMeeting?.id, meetingId]);

  // Listen for URL changes (browser back/forward buttons)
  useEffect(() => {
    // This effect will run whenever the URL changes
    console.log(`MeetingDetail - URL changed, meetingId from params: ${meetingId}`);

    // If we have a meetingId from the URL and it doesn't match the current selectedMeeting
    if (meetingId && (!selectedMeeting || selectedMeeting.id !== meetingId)) {
      console.log(`MeetingDetail - Need to fetch new meeting data for ID: ${meetingId}`);
      // Reset meeting data and fetch new data
      setMeetingData(null);
      setLoading(true);
    }
  }, [meetingId, selectedMeeting]);

  // Fetch meeting data if loaded directly from URL or when meetingId changes
  useEffect(() => {
    console.log(`MeetingDetail useEffect - meetingId: ${meetingId}, selectedMeeting: ${selectedMeeting ? 'exists' : 'null'}`);

    const fetchMeetingData = async () => {
      // Fetch data if we have a meetingId and either:
      // 1. We don't have a selectedMeeting, or
      // 2. The selectedMeeting doesn't match the current meetingId
      if (meetingId && (!selectedMeeting || selectedMeeting.id !== meetingId)) {
        console.log(`Starting to fetch meeting data for ID: ${meetingId}`);
        setLoading(true);
        try {
          const authToken = localStorage.getItem("authToken") || "";

          console.log(`Fetching meeting data for ID: ${meetingId}`);

          // Ensure the meetingId is a valid GUID for the API call
          let meetingIdForApi = meetingId;

          // Check if the ID is numeric or not in GUID format
          if (/^\d+$/.test(meetingIdForApi) || !meetingIdForApi.includes('-')) {
            // Use a default GUID if needed
            meetingIdForApi = crypto.randomUUID();
            console.log(`Converting numeric ID ${meetingId} to GUID for API call: ${meetingIdForApi}`);
          }

          // Fetch meeting data
          const response = await fetch(`${API_BASE_URL}/B32B822F?id=${meetingIdForApi}`, {
            method: 'POST',
            headers: {
              'authToken': authToken,
              'Content-Type': 'application/json'
            }
          });

          if (!response.ok) {
            throw new Error(`API error: ${response.status}`);
          }

          const data = await response.json();
          console.log('MeetingDetail - API response:', data);

          if (data && data.eventData) {
            console.log('MeetingDetail - Found event data, creating meeting object');
            const meeting: ExtendedMeetingModel = {
              id: data.eventData.id || meetingId,
              subject: data.eventData.subject || "Untitled Meeting",
              description: data.eventData.description || "",
              starttime: data.eventData.starttime || new Date().toISOString(),
              endtime: data.eventData.endtime || new Date().toISOString(),
              attendees: data.eventData.attendees?.map((a: { id: string; name?: string; email: string; isorganizer?: boolean }) => {
                // Convert name to title case or use email if name is not available
                const rawName = a.name || a.email?.split('@')[0] || '';
                const titleCaseName = rawName.split(' ')
                  .map(word => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
                  .join(' ');
                
                return {
                  attendeeId: a.id,
                  attendeeName: titleCaseName,
                  attendeeEmail: a.email,
                  attendeeRole: a.isorganizer ? "Organizer" : "Attendee"
                };
              }) || [],
              eventid: data.eventData.eventid,
              companies: data.companies || []
            };

            console.log('MeetingDetail - Created meeting object:', meeting);
            setMeetingData(meeting);
            setCompanies(data.companies || []);
          } else {
            console.log('MeetingDetail - No event data found in API response');

            // If we don't have event data, create a dummy meeting object
            // This ensures we show something even if the API doesn't return data
            const dummyMeeting: ExtendedMeetingModel = {
              id: meetingId,
              subject: "Meeting Details",
              description: "Meeting details are not available.",
              starttime: new Date().toISOString(),
              endtime: new Date().toISOString(),
              attendees: [],
              eventid: "",
              companies: []
            };

            console.log('MeetingDetail - Created dummy meeting object:', dummyMeeting);
            setMeetingData(dummyMeeting);
          }
        } catch (error) {
          console.error("Error fetching meeting data:", error);
        } finally {
          setLoading(false);
        }
      }
    };

    fetchMeetingData();
  }, [meetingId, selectedMeeting]);

  // Fetch companies associated with the meeting
  useEffect(() => {
    // Update companies when selectedMeeting changes
    if (selectedMeeting && selectedMeeting.companies) {
      setCompanies(selectedMeeting.companies);
    }
  }, [selectedMeeting]);

  const handleRecordClick = async () => {
    const newRecordingState = !isRecording;
    setIsRecording(newRecordingState);
    
    // Track recording state change
    trackEvent(newRecordingState ? 'meeting_recording_started' : 'meeting_recording_stopped', {
      meeting_id: selectedMeeting?.id || meetingId || '',
      meeting_name: selectedMeeting?.subject || meetingData?.subject || '',
      playbook_id: selectedPlaybook?.id || '',
      playbook_name: selectedPlaybook?.name || '',
      timestamp: new Date().toISOString()
    });
    
    // Save recording state to localStorage
    const id = selectedMeeting?.id || meetingId;
    localStorage.setItem(`recording_${id}`, newRecordingState.toString());
    
    // If starting recording, open the playbook panel if it's not already open
    if (newRecordingState && !showPlaybookPanel) {
      setShowPlaybookPanel(true);
      localStorage.setItem(`playbook_panel_${id}`, 'true');
    }

    if (selectedPlaybook) {
      if (!isRecording) {
        try {
          // Reset battle card data in localStorage before starting recording
          // This ensures the MeetingPlaybookView will start with fresh battle card data
          localStorage.removeItem("battleCardData");
          
          const response = await fetch(
            `${API_BASE_URL}/36946D9B?playbookId=${selectedPlaybook.id}`,
            {
              method: "POST",
              headers: {
                authToken: localStorage.getItem("authToken") || "",
                "Content-Type": "application/json",
              },
            }
          );

          if (!response.ok) {
            throw new Error("Failed to start recording");
          }

          const data = await response.json();
          if (data.message === "Success") {
            localStorage.setItem("callId", data.callId);
          }

          const url = `sl://start?email=${localStorage.getItem('email')}`;
          try {
            window.open(url, "_blank");
            const link = document.createElement("a");
            link.href = url;
            link.click();
          } catch (e) {
            console.error("Error opening Electron app:", e);
            setIsRecording(false);
          }
        } catch (error) {
          console.error("Error starting recording:", error);
          setIsRecording(false);
        }
      } else {
        try {
          const url = "sl://stop";
          window.open(url, "_blank");
          const link = document.createElement("a");
          link.href = url;
          link.click();
          setIsRecording(false);
          
          // When stopping, we don't close the playbook panel
          // Just update the recording state in localStorage
          const id = selectedMeeting?.id || meetingId;
          if (id) {
            localStorage.setItem(`recording_${id}`, 'false');
          }
        } catch (e) {
          console.error("Error stopping recording:", e);
        }
      }
    }
  };

  const handlePlaybookSelect = (playbook: PlaybookModel) => {
    // Track playbook selection
    trackEvent('meeting_playbook_selected', {
      meeting_id: selectedMeeting?.id || meetingId || '',
      playbook_id: playbook.id,
      playbook_name: playbook.name,
      timestamp: new Date().toISOString()
    });
    
    setSelectedPlaybook(playbook);
    setIsPlaybookDropdownOpen(false);
    localStorage.setItem(`playbook_${selectedMeeting?.id || meetingId}`, playbook.id);
  };

  const handleToggleDetails = () => {
    setShowPlaybookPanel(!showPlaybookPanel);
  };

  // Handle navigation to contact page when an attendee is clicked
  const handleAttendeeClick = (attendee: MeetingAttendeeModel & { contactId?: string }) => {
    // Track attendee click
    trackEvent('meeting_attendee_clicked', {
      meeting_id: selectedMeeting?.id || meetingId || '',
      attendee_id: attendee.attendeeId,
      attendee_name: attendee.attendeeName,
      attendee_role: attendee.attendeeRole,
      has_contact_id: !!attendee.contactId,
      timestamp: new Date().toISOString()
    });
    
    // If there's a contactId, navigate to the contact page
    if (attendee.contactId) {
      navigate(`/contact/${attendee.contactId}`);
    } else {
      // Try to find a contact by email
      const email = attendee.attendeeEmail;
      if (!email) {
        toast({
          title: "No contact information",
          description: "This attendee doesn't have contact information available.",
          variant: "destructive",
        });
        return;
      }

      // Show a toast notification
      toast({
        title: "Contact not found",
        description: "This attendee doesn't have a contact profile yet.",
        variant: "destructive",
      });
    }
  };

  // Handle navigation to company page when a company card is clicked
  const handleCompanyClick = (company: CompanyModel) => {
    // Track company click
    trackEvent('meeting_company_clicked', {
      meeting_id: selectedMeeting?.id || meetingId || '',
      company_id: company.id || '',
      company_name: company.name,
      has_domain: !!company.domain,
      timestamp: new Date().toISOString()
    });
    
    if (!company.id) {
      toast({
        title: "Company not found",
        description: "This company doesn't have a profile in the system.",
        variant: "destructive",
      });
      return;
    }

    // Navigate to the company page
    navigate(`/company/${company.id}`);
    const selectCompanyEvent = new CustomEvent('navigateToCompany', {
      detail: company.id
    });
    window.dispatchEvent(selectCompanyEvent);

    // Navigate to the company view using the new route structure
    navigate(`/a/${company.id}`);

    // Show a toast notification to help the user
    toast({
      title: "Navigating to Company",
      description: `Loading company details for ${company.name}`,
    });
  };

  // If no companies are set, use mock data
  useEffect(() => {
    if (companies.length === 0) {
      // setCompanies([
      //   {
      //     id: "a1b2c3d4-e5f6-4a5b-9c8d-1e2f3a4b5c6d", // Using GUID format
      //     name: "Acme Corporation",
      //     domain: "acmecorp.com"
      //   },
      //   {
      //     id: "b2c3d4e5-f6a7-5b6c-0d1e-2f3a4b5c6d7e", // Using GUID format
      //     name: "Globex Industries",
      //     domain: "globex-industries.com"
      //   }
      // ]);
    }
  }, [companies.length]);

  // Use meetingData if selectedMeeting is not available
  const meeting = selectedMeeting || meetingData;

  // Show loading state
  if (loading) {
    return (
      <div className="flex-1 flex flex-col h-full bg-teams overflow-hidden">
        <ChatHeader
          chatName="Loading Meeting..."
          onToggleDetails={handleToggleDetails}
        />
        <div className="flex-1 flex items-center justify-center">
          <div className="flex flex-col items-center gap-4">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-teams-icon-DEFAULT"></div>
            <p className="text-muted-foreground">Loading meeting details...</p>
          </div>
        </div>
      </div>
    );
  }

  // Show error state if no meeting data is available
  if (!meeting) {
    return (
      <div className="flex-1 flex flex-col h-full bg-teams overflow-hidden">
        <ChatHeader
          chatName="Meeting Details"
          onToggleDetails={handleToggleDetails}
        />
        <div className="flex-1 flex items-center justify-center">
          <div className="text-center p-8">
            <div className="flex flex-col items-center justify-center gap-4">
              <Calendar className="w-12 h-12 text-muted-foreground opacity-50" />
              <h3 className="text-lg font-medium">No Meeting Selected</h3>
              <p className="text-muted-foreground max-w-md">
                Please select a meeting from the list to view its details.
              </p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <>
      <div className="flex-1 flex flex-col h-full bg-teams overflow-hidden">
        <ChatHeader
          chatName={meeting.subject}
          onToggleDetails={handleToggleDetails}
        />
        <div className="flex-1 overflow-y-auto p-4">
          <div className="max-w-7xl mx-auto">
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
              <div className="lg:col-span-2 space-y-4">
                {/* Meeting Info Card */}
                <div className="bg-card rounded-lg p-6 border border-input hover:border-teams-icon-DEFAULT transition-colors">
                  <div className="flex items-start justify-between mb-4">
                    <div>
                      <h1 className="text-xl font-semibold mb-2">
                        {meeting.subject}
                      </h1>
                      <div className="flex items-center gap-4 text-muted-foreground">
                        <div className="flex items-center gap-2">
                          <Calendar className="w-4 h-4" />
                          <span className="text-sm">
                            {new Date(meeting.starttime).toLocaleDateString('en-US', {
                              weekday: 'short',
                              month: 'short',
                              day: 'numeric',
                              year: 'numeric'
                            })}
                          </span>
                        </div>
                        <div className="flex items-center gap-2">
                          <Clock className="w-4 h-4" />
                          <span className="text-sm">
                            {new Date(meeting.starttime).toLocaleTimeString('en-US', {
                              hour: 'numeric',
                              minute: '2-digit',
                              hour12: true
                            })}
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                  <p className="text-sm text-muted-foreground mb-4">
                    {meeting.description}
                  </p>
                  <div className="space-y-2">
                    <h2 className="text-sm font-semibold">Agenda</h2>
                  </div>
                </div>

                {/* Companies Card - New section */}
                {companies.length > 0 && (
                  <div className="bg-card rounded-lg p-6 border border-input hover:border-teams-icon-DEFAULT transition-colors">
                    <div className="flex items-center justify-between mb-4">
                      <h2 className="text-sm font-semibold">Associated Companies</h2>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                      {companies.map((company, index) => (
                        <div
                          key={`company-${index}-${company.name}`}
                          className="flex items-center gap-3 p-3 rounded-lg bg-muted border border-input hover:border-teams-icon-DEFAULT transition-colors group cursor-pointer"
                          onClick={() => handleCompanyClick(company)}
                        >
                          <div className="w-10 h-10 rounded-md bg-teams-hover flex items-center justify-center text-primary font-medium shadow-sm">
                            <Building2 className="w-5 h-5" />
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="font-medium group-hover:text-teams-icon-DEFAULT transition-colors truncate">
                              {company.name}
                            </p>
                            {company.domain && (
                              <div className="flex items-center gap-1 text-sm text-muted-foreground">
                                <span className="truncate">{company.domain}</span>
                              </div>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Attendees Card */}
                <div className="bg-card rounded-lg p-6 border border-input hover:border-teams-icon-DEFAULT transition-colors">
                  <div className="flex items-center justify-between mb-4">
                    <h2 className="text-sm font-semibold">Attendees</h2>
                    <div className="flex items-center gap-2">
                      <Users className="w-4 h-4 text-muted-foreground" />
                      <span className="text-xs text-muted-foreground">
                        {meeting.attendees.length} people
                      </span>
                    </div>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {meeting.attendees.map((attendee) => {
                      const initials = getInitials(attendee.attendeeName);
                      const avatarColor = getAvatarColor(attendee.attendeeName);
                      const isOrganizer = attendee.attendeeRole.toLowerCase() === 'organizer';

                      return (
                        <div
                          key={attendee.attendeeId}
                          className="flex items-center gap-3 p-3 rounded-lg bg-muted border border-input hover:border-teams-icon-DEFAULT transition-colors group cursor-pointer"
                          onClick={() => handleAttendeeClick(attendee)}
                        >
                          <div className={`w-10 h-10 rounded-full ${avatarColor} flex items-center justify-center text-white font-medium shadow-sm`}>
                            {initials}
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-1">
                              <p className="font-medium group-hover:text-teams-icon-DEFAULT transition-colors truncate">
                                {attendee.attendeeName}
                              </p>
                              {isOrganizer && (
                                <span className="text-xs bg-teams-icon-DEFAULT/10 text-teams-icon-DEFAULT px-2 py-0.5 rounded-full">
                                  Organizer
                                </span>
                              )}
                            </div>
                            <div className="flex items-center gap-1 text-sm text-muted-foreground">
                              <Mail className="w-3 h-3" />
                              <span className="truncate">{attendee.attendeeEmail}</span>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>

              <div className="space-y-4">
                {/* Playbook Card */}
                <div className="bg-card rounded-lg p-6 border border-input hover:border-teams-icon-DEFAULT transition-colors">
                  <h2 className="text-sm font-semibold mb-4">Meeting Playbook</h2>
                  <div className="relative">
                    <button
                      onClick={() =>
                        setIsPlaybookDropdownOpen(!isPlaybookDropdownOpen)
                      }
                      className="w-full flex items-center justify-between gap-2 p-3 rounded-lg bg-muted border border-input transition-colors"
                    >
                      <span className="text-sm text-muted-foreground">
                        {selectedPlaybook
                          ? selectedPlaybook.name
                          : "Select a playbook"}
                      </span>
                      {isPlaybooksLoading ? (
                        <Loader2 className="w-4 h-4 animate-spin" />
                      ) : isPlaybookDropdownOpen ? (
                        <ChevronUp className="w-4 h-4" />
                      ) : (
                        <ChevronDown className="w-4 h-4" />
                      )}
                    </button>
                    {isPlaybookDropdownOpen && (
                      <div className="absolute top-full left-0 right-0 mt-2 bg-card border border-input rounded-lg overflow-hidden z-10">
                        {isPlaybooksLoading ? (
                          <div className="p-4 flex justify-center items-center">
                            <Loader2 className="w-5 h-5 animate-spin text-teams-icon-DEFAULT" />
                            <span className="ml-2 text-sm">Loading playbooks...</span>
                          </div>
                        ) : playbooks.length === 0 ? (
                          <div className="p-4 text-center text-sm text-muted-foreground">
                            No playbooks available
                          </div>
                        ) : (
                          playbooks.map((playbook) => (
                            <button
                              key={playbook.id}
                              className="w-full text-left p-3 hover:bg-muted transition-colors"
                              onClick={() => handlePlaybookSelect(playbook)}
                            >
                              <p className="font-medium mb-1">{playbook.name}</p>
                            </button>
                          ))
                        )}
                      </div>
                    )}
                  </div>
                  {selectedPlaybook && (
                    <div className="mt-4 space-y-4">
                      <button
                        onClick={handleRecordClick}
                        className={`w-full flex items-center justify-center gap-2 p-3 rounded-lg ${isRecording ? "bg-red-600" : "bg-teams-icon-hover"} text-white hover:opacity-90 transition-colors`}
                      >
                        <Mic className="w-5 h-5" />
                        <span className="font-medium text-sm">
                          {isRecording ? "Stop Listening" : "Start Listening"}
                        </span>
                      </button>
                    </div>
                  )}
                </div>

                {/* Notes Card */}
                <div className="bg-card rounded-lg p-6 border border-input hover:border-teams-icon-DEFAULT transition-colors">
                  <h2 className="text-sm font-semibold mb-4">Meeting Notes</h2>
                  <textarea
                    placeholder="Add your meeting notes here..."
                    className="w-full h-48 p-3 rounded-lg bg-muted border border-input text-foreground placeholder-muted-foreground focus:outline-none focus:ring-1 focus:ring-ring resize-none"
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
      {showPlaybookPanel && selectedPlaybook && (
        <MeetingPlaybookView
          playbook={selectedPlaybook}
          onClose={() => setShowPlaybookPanel(false)}
          isRecording={isRecording}
        />
      )}
    </>
  );
}
