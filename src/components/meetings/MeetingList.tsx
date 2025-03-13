import { useState } from "react";
import { Search, Filter, Plus } from "lucide-react";
import { cn } from "@/lib/utils";
import { MeetingModel, PlaybookModel, SampleTemplateModel } from "@/types";
import { MeetingDetail } from "./MeetingDetail";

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

  const filteredMeetings = meetings.filter(meeting => 
    (meeting.meetingName || "").toLowerCase().includes(searchValue.toLowerCase())
  );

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
          {filteredMeetings.map((meeting) => (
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
                    handleMeetingClick(meeting);
                    setSelectedSecondaryItem("details");
                  }}
                >
                  <div className="flex justify-between items-center">
                    <h3 className="text-sm font-medium truncate">
                      {meeting.meetingName}
                    </h3>
                  </div>
                  <p className="text-xs text-muted-foreground truncate mt-1">
                    {meeting.attendees.length} attendees
                  </p>
                </div>
              </div>
            </div>
          ))}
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
