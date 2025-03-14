import { useState } from "react";
import { ArrowLeft, Calendar, Users, Clock, ChevronDown, ChevronUp, Mic } from "lucide-react";
import { useNavigate, useParams } from "react-router-dom";
import { MeetingModel, PlaybookModel } from "@/types/index";
import ChatHeader from "../ChatHeader";
import MeetingPlaybookView from "./MeetingPlaybookView";
import { API_BASE_URL } from "@/lib/utils";

interface PlaybookOption {
  id: string;
  name: string;
  description: string;
}

interface MeetingDetailProps {
  selectedMeeting: MeetingModel;
  onToggleDetails: () => void;
  playbooks?: PlaybookModel[];
  setSelectedSecondaryItem: (item: string | null) => void;
}

export function MeetingDetail({
  selectedMeeting,
  onToggleDetails,
  playbooks = [],
  setSelectedSecondaryItem
}: MeetingDetailProps) {
  const navigate = useNavigate();
  const { id } = useParams();
  const [isPlaybookDropdownOpen, setIsPlaybookDropdownOpen] = useState(false);
  const [selectedPlaybook, setSelectedPlaybook] = useState<PlaybookModel | null>(null);
  const [showPlaybookPanel, setShowPlaybookPanel] = useState(false);
  const [isRecording, setIsRecording] = useState(false);

  const handleRecordClick = async () => {
    if (selectedPlaybook) {
      try {
        setIsRecording(true);
        const response = await fetch(`${API_BASE_URL}/36946D9B?playbookId=${selectedPlaybook.playbookId}`, {
          method: 'POST',
          headers: {
            'authToken': localStorage.getItem('authToken') || '',
            'Content-Type': 'application/json',
          },
        });

        if (!response.ok) {
          throw new Error('Failed to start recording');
        }

        // Open the Electron app with correct protocol format
        const url = `saleslife://${selectedPlaybook.playbookId}`;
        // Try different methods to open the app
        try {
          // Method 1: Direct window.open
          window.open(url, '_blank');
          
          // Method 2: Create and click a hidden link
          const link = document.createElement('a');
          link.href = url;
          link.click();
        } catch (e) {
          console.error('Error opening Electron app:', e);
        }
      } catch (error) {
        console.error('Error starting recording:', error);
      } finally {
        setIsRecording(false);
      }
    }
  };

  const handlePlaybookSelect = (playbook: PlaybookModel) => {
    setSelectedPlaybook(playbook);
    setIsPlaybookDropdownOpen(false);
    setShowPlaybookPanel(true);
    setSelectedSecondaryItem('playbook');
  };

  const handleToggleDetails = () => {
    setShowPlaybookPanel(!showPlaybookPanel);
  };

  return (
    <>
      <div className="flex-1 h-full bg-gradient-to-b from-[#2A2A2A] via-[#222222] to-[#1A1A1A] text-white overflow-auto">
        <ChatHeader
          chatName={selectedMeeting.meetingName}
          onToggleDetails={handleToggleDetails}
        />
        <div className="max-w-7xl mx-auto px-4 py-8">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <div className="lg:col-span-2 space-y-8">
              {/* Meeting Info Card */}
              <div className="bg-[#2A2A2A] rounded-lg p-6 border border-[#3A3A3A] hover:border-primary transition-colors">
                <div className="flex items-start justify-between mb-6">
                  <div>
                    <h1 className="text-2xl font-semibold mb-2">{selectedMeeting.meetingName}</h1>
                    <div className="flex items-center gap-4 text-gray-400">
                      <div className="flex items-center gap-2">
                        <Calendar className="w-5 h-5" />
                        <span>{selectedMeeting.startTime}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <Clock className="w-5 h-5" />
                        <span>{selectedMeeting.startTime}</span>
                      </div>
                    </div>
                  </div>
                  {/* <span className="text-sm text-primary px-3 py-1 rounded-full bg-primary/10">
                    {selectedMeeting.type}
                  </span> */}
                </div>
                <p className="text-gray-400 mb-6">{selectedMeeting.description}</p>
                <div className="space-y-4">
                  <h2 className="text-lg font-semibold">Agenda</h2>
                  {/* <ul className="list-disc list-inside space-y-2 text-gray-400">
                    {selectedMeeting.agenda.map((item, index) => (
                      <li key={index}>{item}</li>
                    ))}
                  </ul> */}
                </div>
              </div>

              {/* Attendees Card */}
              <div className="bg-[#2A2A2A] rounded-lg p-6 border border-[#3A3A3A] hover:border-primary transition-colors">
                <div className="flex items-center justify-between mb-6">
                  <h2 className="text-lg font-semibold">Attendees</h2>
                  <div className="flex items-center gap-2">
                    <Users className="w-5 h-5 text-gray-400" />
                    <span className="text-gray-400">{selectedMeeting.attendees.length} people</span>
                  </div>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {selectedMeeting.attendees.map((attendee) => (
                    <div
                      key={attendee.attendeeId}
                      className="flex items-center gap-3 p-3 rounded-lg bg-[#1A1A1A] border border-[#3A3A3A] hover:border-primary transition-colors group"
                    >
                      <div className="w-10 h-10 rounded-full bg-primary/20 flex items-center justify-center text-primary group-hover:bg-primary group-hover:text-white transition-colors">
                        {attendee.attendeeName.charAt(0)}
                      </div>
                      <div>
                        <p className="font-medium group-hover:text-primary transition-colors">{attendee.attendeeName}</p>
                        <p className="text-sm text-gray-400">Sales</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div className="space-y-8">
              {/* Playbook Card */}
              <div className="bg-[#2A2A2A] rounded-lg p-6 border border-[#3A3A3A] hover:border-primary transition-colors">
                <h2 className="text-lg font-semibold mb-4">Meeting Playbook</h2>
                <div className="relative">
                  <button
                    onClick={() => setIsPlaybookDropdownOpen(!isPlaybookDropdownOpen)}
                    className="w-full flex items-center justify-between gap-2 p-3 rounded-lg bg-[#1A1A1A] border border-[#3A3A3A] hover:border-primary transition-colors"
                  >
                    <span className="text-gray-400">
                      {selectedPlaybook ? selectedPlaybook.playbookName : "Select a playbook"}
                    </span>
                    {isPlaybookDropdownOpen ? (
                      <ChevronUp className="w-5 h-5" />
                    ) : (
                      <ChevronDown className="w-5 h-5" />
                    )}
                  </button>
                  {isPlaybookDropdownOpen && (
                    <div className="absolute top-full left-0 right-0 mt-2 bg-[#1A1A1A] border border-[#3A3A3A] rounded-lg overflow-hidden z-10">
                      {playbooks.map((playbook) => (
                        <button
                          key={playbook.playbookId}
                          className="w-full text-left p-3 hover:bg-[#2A2A2A] transition-colors"
                          onClick={() => handlePlaybookSelect(playbook)}
                        >
                          <p className="font-medium mb-1">{playbook.playbookName}</p> 
                        </button>
                      ))}
                    </div>
                  )}
                </div>
                {selectedPlaybook && (
                  <div className="mt-4 space-y-4">
                    <button
                      onClick={handleRecordClick}
                      disabled={isRecording}
                      className={`w-full flex items-center justify-center gap-2 p-3 rounded-lg ${
                        isRecording 
                          ? 'bg-primary/50 cursor-not-allowed' 
                          : 'bg-primary hover:bg-primary/90'
                      } text-white transition-colors`}
                    >
                      <Mic className="w-5 h-5" />
                      <span>{isRecording ? 'Starting Recording...' : 'Start Recording'}</span>
                    </button>
                  </div>
                )}
              </div>

              {/* Notes Card */}
              <div className="bg-[#2A2A2A] rounded-lg p-6 border border-[#3A3A3A] hover:border-primary transition-colors">
                <h2 className="text-lg font-semibold mb-4">Meeting Notes</h2>
                <textarea
                  placeholder="Add your meeting notes here..."
                  className="w-full bg-[#1A1A1A] text-white rounded-lg p-3 border border-[#3A3A3A] focus:outline-none focus:border-primary placeholder-gray-500 resize-none min-h-[120px]"
                />
              </div>
            </div>
          </div>
        </div>
      </div>
      {showPlaybookPanel && <MeetingPlaybookView playbook={selectedPlaybook} />}
    </>
  );
}