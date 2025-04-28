import { useState, useEffect } from "react";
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
}: MeetingDetailProps) {
  const navigate = useNavigate();
  const { id } = useParams();
  const [isPlaybookDropdownOpen, setIsPlaybookDropdownOpen] = useState(false);
  const [selectedPlaybook, setSelectedPlaybook] = useState<PlaybookModel | null>(null);
  const [showPlaybookPanel, setShowPlaybookPanel] = useState(() => {
    // Initialize from localStorage if available
    const storedPanelState = localStorage.getItem(`playbook_panel_${selectedMeeting.meetingId}`);
    return storedPanelState === 'true';
  });
  const [isRecording, setIsRecording] = useState(() => {
    // Initialize from localStorage if available
    const storedRecordingState = localStorage.getItem(`recording_${selectedMeeting.meetingId}`);
    return storedRecordingState === 'true';
  });
  const [isPlaybooksLoading, setIsPlaybooksLoading] = useState(playbooks.length === 0);
  const [companies, setCompanies] = useState<CompanyModel[]>(selectedMeeting.companies || []);

  // Load the selected playbook from localStorage when playbooks are available
  useEffect(() => {
    if (playbooks.length > 0 && selectedMeeting?.meetingId) {
      const storedPlaybookId = localStorage.getItem(`playbook_${selectedMeeting.meetingId}`);
      if (storedPlaybookId) {
        const savedPlaybook = playbooks.find(playbook => playbook.id === storedPlaybookId);
        if (savedPlaybook) {
          setSelectedPlaybook(savedPlaybook);

          // If we restored a playbook and the panel was open, set the secondary item
          const storedPanelState = localStorage.getItem(`playbook_panel_${selectedMeeting.meetingId}`);
          if (storedPanelState === 'true') {
            setSelectedSecondaryItem("playbook");
          }
        }
      }
    }
  }, [playbooks, selectedMeeting?.meetingId, setSelectedSecondaryItem]);

  useEffect(() => {
    // Update loading state when playbooks prop changes
    setIsPlaybooksLoading(playbooks.length === 0);
  }, [playbooks]);

  // Update localStorage when recording state changes
  useEffect(() => {
    if (selectedMeeting?.meetingId) {
      localStorage.setItem(`recording_${selectedMeeting.meetingId}`, isRecording.toString());
    }
  }, [isRecording, selectedMeeting?.meetingId]);

  // Update localStorage when selected playbook changes
  useEffect(() => {
    if (selectedMeeting?.meetingId && selectedPlaybook) {
      localStorage.setItem(`playbook_${selectedMeeting.meetingId}`, selectedPlaybook.id);
    }
  }, [selectedPlaybook, selectedMeeting?.meetingId]);

  // Update localStorage when playbook panel visibility changes
  useEffect(() => {
    if (selectedMeeting?.meetingId) {
      localStorage.setItem(`playbook_panel_${selectedMeeting.meetingId}`, showPlaybookPanel.toString());
    }
  }, [showPlaybookPanel, selectedMeeting?.meetingId]);

  // Fetch companies associated with the meeting
  useEffect(() => {
    // Update companies when selectedMeeting changes
    if (selectedMeeting && selectedMeeting.companies) {
      setCompanies(selectedMeeting.companies);
    }
  }, [selectedMeeting]);

  const handleRecordClick = async () => {
    if (selectedPlaybook) {
      if (!isRecording) {
        try {
          setIsRecording(true);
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

          const url = `saleslife://${localStorage.getItem('email')}`;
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
          const url = "saleslife://stop";
          window.open(url, "_blank");
          const link = document.createElement("a");
          link.href = url;
          link.click();
          setIsRecording(false);
        } catch (e) {
          console.error("Error stopping recording:", e);
        }
      }
    }
  };

  const handlePlaybookSelect = (playbook: PlaybookModel) => {
    setSelectedPlaybook(playbook);
    setIsPlaybookDropdownOpen(false);
    setShowPlaybookPanel(true);
    setSelectedSecondaryItem("playbook");
  };

  const handleToggleDetails = () => {
    setShowPlaybookPanel(!showPlaybookPanel);
  };

  // Handle navigation to contact page when an attendee is clicked
  const handleAttendeeClick = (attendee: MeetingAttendeeModel & { contactId?: string }) => {
    console.log(attendee);

    // Navigate to the dashboard with contacts view and search parameter
    navigate(`/dashboard/contact/${attendee.attendeeId}?search=${encodeURIComponent(attendee.attendeeEmail)}`);

    // Show a toast notification to help the user
    toast({
      title: "Contact Search",
      description: `Searching for ${attendee.attendeeName}`,
    });
  };

  return (
    <>
      <div className="flex-1 flex flex-col h-full bg-teams overflow-hidden">
        <ChatHeader
          chatName={selectedMeeting.meetingName}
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
                        {selectedMeeting.meetingName}
                      </h1>
                      <div className="flex items-center gap-4 text-muted-foreground">
                        <div className="flex items-center gap-2">
                          <Calendar className="w-4 h-4" />
                          <span className="text-sm">
                            {new Date(selectedMeeting.startTime).toLocaleDateString('en-US', {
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
                            {new Date(selectedMeeting.startTime).toLocaleTimeString('en-US', {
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
                    {selectedMeeting.description}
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
                        {selectedMeeting.attendees.length} people
                      </span>
                    </div>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {selectedMeeting.attendees.map((attendee) => {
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
