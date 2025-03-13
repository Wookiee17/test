import { useState } from "react";
import { ArrowLeft, Calendar, Users, Clock, ChevronDown, ChevronUp } from "lucide-react";
import { useNavigate, useParams } from "react-router-dom";
import { MeetingModel } from "@/types/index";
import ChatHeader from "../ChatHeader";

interface PlaybookOption {
  id: string;
  name: string;
  description: string;
}

interface MeetingDetailProps {
    selectedMeeting: MeetingModel;
    onToggleDetails: () => void;
    setSelectedSecondaryItem: (item: string | null) => void;
  }

export function MeetingDetail({
  selectedMeeting,
  onToggleDetails,
  setSelectedSecondaryItem
}: MeetingDetailProps) {
  const navigate = useNavigate();
  const { id } = useParams();
  const [isPlaybookDropdownOpen, setIsPlaybookDropdownOpen] = useState(false);
  const [selectedPlaybook, setSelectedPlaybook] = useState<PlaybookOption | null>(null);

  const dummyPlaybooks: PlaybookOption[] = [
    {
      id: "1",
      name: "Sales Discovery Call",
      description: "Standard playbook for initial sales discovery calls"
    },
    {
      id: "2",
      name: "Product Demo",
      description: "Detailed walkthrough of product features and benefits"
    },
    {
      id: "3",
      name: "Client Onboarding",
      description: "Step-by-step process for new client onboarding"
    }
  ];


  return (
    <div className="flex-1 h-full bg-gradient-to-b from-[#2A2A2A] via-[#222222] to-[#1A1A1A] text-white overflow-auto">
      <ChatHeader
        chatName={selectedMeeting.meetingName}
        onToggleDetails={onToggleDetails}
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
                    {selectedPlaybook ? selectedPlaybook.name : "Select a playbook"}
                  </span>
                  {isPlaybookDropdownOpen ? (
                    <ChevronUp className="w-5 h-5" />
                  ) : (
                    <ChevronDown className="w-5 h-5" />
                  )}
                </button>
                {isPlaybookDropdownOpen && (
                  <div className="absolute top-full left-0 right-0 mt-2 bg-[#1A1A1A] border border-[#3A3A3A] rounded-lg overflow-hidden z-10">
                    {dummyPlaybooks.map((playbook) => (
                      <button
                        key={playbook.id}
                        className="w-full text-left p-3 hover:bg-[#2A2A2A] transition-colors"
                        onClick={() => {
                          setSelectedPlaybook(playbook);
                          setIsPlaybookDropdownOpen(false);
                        }}
                      >
                        <p className="font-medium mb-1">{playbook.name}</p>
                        <p className="text-sm text-gray-400">{playbook.description}</p>
                      </button>
                    ))}
                  </div>
                )}
              </div>
              {selectedPlaybook && (
                <div className="mt-4 p-3 rounded-lg bg-[#1A1A1A] border border-[#3A3A3A]">
                  <p className="text-sm text-gray-400">{selectedPlaybook.description}</p>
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
  );
}