import React, { useState, useEffect, useCallback } from 'react';
import { Calendar, Clock, Users, MapPin, Link as LinkIcon, Loader2, FileText, Target, CheckCircle2, MessageSquare, AlertCircle, Clock3, ThumbsUp, ListChecks, Building2, HelpCircle } from 'lucide-react';
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { toast } from "@/components/ui/use-toast";
import { API_BASE_URL, MEETINGS_DATA_API_BASE_URL } from "@/lib/utils";

interface EventAttendee {
  id: string;
  eventid: string;
  name: string | null;
  email: string;
  isorganizer: boolean | null;
  isuser: boolean | null;
  contactid: string | null;
  profileimage: string | null;
  linkedinurl?: string;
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

interface NextStepAction {
  description: string;
  due_date: string | null;
}

interface NextSteps {
  my_actions: NextStepAction[];
  customer_actions: NextStepAction[];
  unknown_actions: NextStepAction[];
}

interface Stakeholder {
  name: string;
  role: string;
  influence: string;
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

interface CompetitorTalk {
  competitor_id: string;
  competitor_name: string;
  summary: string;
  talk: string;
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
  competitor_talks?: CompetitorTalk[];
}

interface MeetingSummaryResponse {
  success: boolean;
  status_code: number;
  message: string;
  data: MeetingSummaryData;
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
}

interface MeetingDetailsPopupProps {
  meeting: Meeting | null;
  isOpen: boolean;
  onClose: () => void;
}
const formatDate = (dateString: string) => {
  const date = new Date(dateString);
  return date.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
};

const formatTime = (dateString: string) => {
  const date = new Date(dateString);
  return date.toLocaleTimeString("en-US", {
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
  });
};

const getInitials = (name: string | null, email: string): string => {
  // If name is not available, use the email username
  const displayName = name || email.split('@')[0];
  return displayName
    .split(' ')
    .map(part => part[0])
    .join('')
    .toUpperCase()
    .substring(0, 2);
};

const getAvatarColor = (name: string): string => {
  const colors = [
    'bg-blue-100 text-blue-800',
    'bg-green-100 text-green-800',
    'bg-purple-100 text-purple-800',
    'bg-pink-100 text-pink-800',
    'bg-indigo-100 text-indigo-800',
    'bg-yellow-100 text-yellow-800',
    'bg-red-100 text-red-800',
    'bg-teal-100 text-teal-800',
  ];

  let hash = 0;
  for (let i = 0; i < name.length; i++) {
    hash = name.charCodeAt(i) + ((hash << 5) - hash);
  }

  return colors[Math.abs(hash) % colors.length];
};

export function MeetingDetailsPopup({ meeting, isOpen, onClose }: MeetingDetailsPopupProps) {
  // Debug log for meeting data
  useEffect(() => {
    if (meeting && isOpen) {
      console.log('MeetingDetailsPopup - Meeting data:', meeting);
      console.log('MeetingDetailsPopup - Attendees:', meeting.eventAttendees);
    }
  }, [meeting, isOpen]);
  const [meetingSummaryData, setMeetingSummaryData] = useState<MeetingSummaryData | null>(null);
  const [summaryLoading, setSummaryLoading] = useState(false);

  // Function to fetch meeting summary
  const fetchMeetingSummary = useCallback(async (meetingId: string) => {
    // Reset previous summary data and set loading state
    setMeetingSummaryData(null);
    setSummaryLoading(true);

    try {
      console.log('Fetching meeting summary for meeting ID:', meetingId);

      // Get token from localStorage
      const token = localStorage.getItem('authToken');
      if (!token) {
        console.error('No auth token found');
        setSummaryLoading(false);
        return;
      }

      const summaryResponse = await fetch(`${MEETINGS_DATA_API_BASE_URL}/api/v1/41CD5091?callID=${meetingId}`, {
        method: 'POST',
        headers: {
          'accept': 'application/json',
          'authToken': `${token}`,
          'Content-Type': 'application/json'
        }
      });

      console.log('Meeting Summary API response status:', summaryResponse.status);

      // if (!summaryResponse.ok) {
      //   throw new Error(`Failed to fetch meeting summary: ${summaryResponse.status}`);
      // }

      const summaryData: MeetingSummaryResponse = await summaryResponse.json();
      console.log('Meeting Summary API response data:', summaryData);

      if (summaryData.success && summaryData.data) {
        // Ensure all required properties exist to prevent UI errors
        const processedData = {
          ...summaryData.data,
          meeting_purpose: summaryData.data.meeting_purpose || { objective: '', type: '' },
          key_takeaways: summaryData.data.key_takeaways || [],
          topics_discussed: summaryData.data.topics_discussed || [],
          pain_points_and_outcomes: summaryData.data.pain_points_and_outcomes || { pain_points: [], desired_outcomes: [] },
          timeline_and_urgency: summaryData.data.timeline_and_urgency || { timeline: '', urgency: '' },
          meeting_demo_highlights: summaryData.data.meeting_demo_highlights || [],
          attendee_initial_reaction: summaryData.data.attendee_initial_reaction || { liked_most: [], concerns: [] },
          feedback: summaryData.data.feedback || [],
          next_steps: summaryData.data.next_steps || { my_actions: [], customer_actions: [], unknown_actions: [] },
          stakeholders: summaryData.data.stakeholders || [],
          action_item: summaryData.data.action_item || [],
          small_talk: summaryData.data.small_talk || [],
          sentiment_analysis: summaryData.data.sentiment_analysis || { sentiment: 'neutral', emotion_level: '0', details: '' },
          overview: summaryData.data.overview || '',
          unanswered_questions: summaryData.data.unanswered_questions || []
        };
        setMeetingSummaryData(processedData);
      } else {
        console.error('API returned success=false or no data');
      }
    } catch (error) {
      console.error('Error fetching meeting summary:', error);
      // toast({
      //   title: 'Error',
      //   description: 'Failed to fetch meeting summary',
      //   variant: 'destructive'
      // });
    } finally {
      setSummaryLoading(false);
    }
  }, []);

  // Fetch meeting summary when a meeting is selected
  useEffect(() => {
    if (meeting && isOpen) {
      fetchMeetingSummary(meeting.id);
    }
  }, [meeting, isOpen, fetchMeetingSummary]);

  if (!meeting) return null;

  return (
    <Sheet open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <SheetContent side="right" className="w-[600px] sm:max-w-[600px] overflow-y-auto p-6">
        <SheetHeader>
          <SheetTitle className="text-sm font-semibold pr-6">
            {meeting.subject}
          </SheetTitle>
        </SheetHeader>

        <div className="grid grid-cols-1 gap-6 mt-4">
          {/* Top Row - Meeting Info and Attendees */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Meeting Info Card */}
            <div className="bg-card rounded-lg p-6 border border-input">
              <h2 className="text-xs font-semibold mb-4">Meeting Information</h2>

              <div className="space-y-4">
                {/* Date & Time */}
                <div className="flex items-start gap-3">
                  <Calendar className="w-5 h-5 text-teams-icon-DEFAULT mt-0.5" />
                  <div>
                    <h3 className="font-medium">Date & Time</h3>
                    <div className="text-xs text-muted-foreground">
                      {new Date(meeting.start).toLocaleDateString('en-US', {
                        weekday: 'long',
                        month: 'long',
                        day: 'numeric',
                        year: 'numeric'
                      })}
                    </div>
                    <div className="text-xs text-muted-foreground">
                      {formatTime(meeting.start)}
                      {' - '}
                      {formatTime(meeting.end)}
                    </div>
                  </div>
                </div>

                {/* Location */}
                {meeting.location && (
                  <div className="flex items-start gap-3">
                    <MapPin className="w-5 h-5 text-teams-icon-DEFAULT mt-0.5" />
                    <div>
                      <h3 className="font-medium">Location</h3>
                      <div className="text-xs text-muted-foreground">
                        {meeting.location}
                      </div>
                    </div>
                  </div>
                )}

                {/* Online Meeting Link */}
                {meeting.onlinemeetinglink && (
                  <div className="flex items-start gap-3">
                    <LinkIcon className="w-5 h-5 text-teams-icon-DEFAULT mt-0.5" />
                    <div>
                      <h3 className="font-medium">Meeting Link</h3>
                      <a
                        href={meeting.onlinemeetinglink.startsWith('http') ? meeting.onlinemeetinglink : `https://${meeting.onlinemeetinglink}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-xs text-blue-600 hover:underline"
                      >
                        {meeting.onlinemeetinglink}
                      </a>
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Attendees Card */}
            <div className="bg-card rounded-lg p-6 border border-input">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-xs font-semibold">Attendees</h2>
                <span className="text-xs text-muted-foreground">
                  {meeting.eventAttendees.length} attendee{meeting.eventAttendees.length !== 1 ? 's' : ''}
                </span>
              </div>

              <div className="space-y-3 max-h-[200px] overflow-y-auto pr-2 scrollbar-thin scrollbar-thumb-teams-scrollbar scrollbar-track-transparent">
                {meeting.eventAttendees.map((attendee, index) => (
                  <div
                    key={`attendee-${attendee.id}-${index}`}
                    className="flex items-center gap-3 p-2 rounded-md hover:bg-muted transition-colors"
                  >
                    {attendee.profileimage ? (
                      <img
                        src={attendee.profileimage}
                        alt={attendee.name || 'Attendee'}
                        className="h-10 w-10 rounded-full object-cover"
                      />
                    ) : (
                      <div
                        className={`w-10 h-10 rounded-full flex items-center justify-center text-sm font-medium ${getAvatarColor(attendee.email)}`}
                      >
                        {getInitials(attendee.name, attendee.email)}
                      </div>
                    )}
                    <div>
                      <p className="text-xs font-medium">{attendee.name?.trim() ? attendee.name : "no name"}</p>
                      <p className="text-xs text-muted-foreground">{attendee.email}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Meeting Description Card */}
          <div className="bg-card rounded-lg p-6 border border-input">
            <h2 className="text-xs font-semibold mb-4">Meeting Description</h2>
            <div className="prose prose-sm max-w-none text-muted-foreground">
              {meeting.subject && (
                <div className="mb-4">
                  <h3 className="font-medium mb-2">Subject</h3>
                  <p className="text-xs">{meeting.subject}</p>
                </div>
              )}

              {/* If there's no description, show a placeholder */}
              <div className="text-xs text-muted-foreground">
                {meeting.subject ?
                  `This meeting was scheduled for ${new Date(meeting.start).toLocaleDateString()} with ${meeting.eventAttendees.length} attendees.` :
                  'No additional description available for this meeting.'}
              </div>
            </div>
          </div>

          {/* Meeting Summary Card */}
          <div className="bg-card rounded-lg p-6 border border-input">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xs font-semibold">Meeting Summary</h2>
              {summaryLoading && (
                <Loader2 className="w-4 h-4 animate-spin text-teams-icon-DEFAULT" />
              )}
            </div>

            {summaryLoading ? (
              <div className="flex justify-center items-center py-8">
                <Loader2 className="w-8 h-8 animate-spin text-teams-icon-DEFAULT" />
                <span className="ml-3 text-sm text-muted-foreground">Loading meeting summary...</span>
              </div>
            ) : meetingSummaryData ? (
              <div className="space-y-4">
                {/* Meeting Overview */}
                {meetingSummaryData.overview && (
                  <div className="mb-6">
                    <div className="flex items-center gap-2 mb-2">
                      <FileText className="w-4 h-4 text-teams-icon-DEFAULT" />
                      <h3 className="text-xs font-medium">Meeting Overview</h3>
                    </div>
                    <div className="pl-6 bg-muted/50 p-3 rounded-md">
                      <p className="text-xs text-muted-foreground">
                        {meetingSummaryData.overview}
                      </p>
                    </div>
                  </div>
                )}

                {/* Meeting Purpose */}
                <div className="mb-4">
                  <div className="flex items-center gap-2 mb-2">
                    <Target className="w-4 h-4 text-teams-icon-DEFAULT" />
                    <h3 className="text-xs font-medium">Meeting Purpose</h3>
                  </div>
                  <div className="pl-6 space-y-2">
                    {meetingSummaryData.meeting_purpose?.type && (
                      <div className="mb-2">
                        <span className="text-xs bg-teams-icon-DEFAULT/10 text-teams-icon-DEFAULT px-2 py-0.5 rounded-full">
                          {meetingSummaryData.meeting_purpose.type}
                        </span>
                      </div>
                    )}
                    <p className="text-xs text-muted-foreground">
                      {meetingSummaryData.meeting_purpose?.objective || `Discussion related to ${meeting.subject}`}
                    </p>
                  </div>
                </div>

                {/* Key Takeaways */}
                <div className="mb-4">
                  <div className="flex items-center gap-2 mb-2">
                    <CheckCircle2 className="w-4 h-4 text-teams-icon-DEFAULT" />
                    <h3 className="text-xs font-medium">Key Takeaways</h3>
                  </div>
                  <ul className="pl-6 space-y-1">
                    {meetingSummaryData.key_takeaways?.length > 0 ? (
                      meetingSummaryData.key_takeaways.map((takeaway, index) => (
                        <li key={`takeaway-${index}`} className="text-xs text-muted-foreground flex items-start gap-2">
                          <span className="text-teams-icon-DEFAULT">-</span>
                          <span>{takeaway}</span>
                        </li>
                      ))
                    ) : (
                      <li className="text-xs text-muted-foreground">
                        No key takeaways recorded for this meeting.
                      </li>
                    )}
                  </ul>
                </div>

                {/* Topics Discussed */}
                <div className="mb-4">
                  <div className="flex items-center gap-2 mb-2">
                    <MessageSquare className="w-4 h-4 text-teams-icon-DEFAULT" />
                    <h3 className="text-xs font-medium">Topics Discussed</h3>
                  </div>
                  <ul className="pl-6 space-y-1">
                    {meetingSummaryData.topics_discussed?.length > 0 ? (
                      meetingSummaryData.topics_discussed.map((topic, index) => (
                        <li key={`topic-${index}`} className="text-xs text-muted-foreground flex items-start gap-2">
                          <span className="text-teams-icon-DEFAULT">-</span>
                          <span>{topic}</span>
                        </li>
                      ))
                    ) : (
                      <li className="text-xs text-muted-foreground">
                        No topics recorded for this meeting.
                      </li>
                    )}
                  </ul>
                </div>

                {/* Pain Points & Outcomes */}
                <div className="mb-4">
                  <div className="flex items-center gap-2 mb-2">
                    <AlertCircle className="w-4 h-4 text-teams-icon-DEFAULT" />
                    <h3 className="text-xs font-medium">Pain Points & Outcomes</h3>
                  </div>
                  <div className="pl-6 grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <h4 className="text-xs font-medium text-muted-foreground mb-2">Pain Points</h4>
                      <ul className="space-y-1">
                        {meetingSummaryData.pain_points_and_outcomes?.pain_points?.length > 0 ? (
                          meetingSummaryData.pain_points_and_outcomes.pain_points.map((point, index) => (
                            <li key={`pain-${index}`} className="text-xs text-muted-foreground flex items-start gap-2">
                              <span className="text-amber-500">-</span>
                              <span>{point}</span>
                            </li>
                          ))
                        ) : (
                          <li className="text-xs text-muted-foreground">
                            No pain points identified
                          </li>
                        )}
                      </ul>
                    </div>
                    <div>
                      <h4 className="text-xs font-medium text-muted-foreground mb-2">Desired Outcomes</h4>
                      <ul className="space-y-1">
                        {meetingSummaryData.pain_points_and_outcomes?.desired_outcomes?.length > 0 ? (
                          meetingSummaryData.pain_points_and_outcomes.desired_outcomes.map((outcome, index) => (
                            <li key={`outcome-${index}`} className="text-xs text-muted-foreground flex items-start gap-2">
                              <span className="text-green-500">-</span>
                              <span>{outcome}</span>
                            </li>
                          ))
                        ) : (
                          <li className="text-xs text-muted-foreground">
                            No desired outcomes identified
                          </li>
                        )}
                      </ul>
                    </div>
                  </div>
                </div>

                {/* Next Steps */}
                <div className="mb-4">
                  <div className="flex items-center gap-2 mb-2">
                    <ListChecks className="w-4 h-4 text-teams-icon-DEFAULT" />
                    <h3 className="text-xs font-medium">Next Steps</h3>
                  </div>
                  <div className="pl-6 space-y-3">
                    {meetingSummaryData.next_steps &&
                    (meetingSummaryData.next_steps.my_actions?.length > 0 ||
                      meetingSummaryData.next_steps.customer_actions?.length > 0 ||
                      meetingSummaryData.next_steps.unknown_actions?.length > 0) ? (
                      [
                        { label: "My Actions", items: meetingSummaryData.next_steps.my_actions },
                        { label: "Customer Actions", items: meetingSummaryData.next_steps.customer_actions },
                        { label: "Unknown Actions", items: meetingSummaryData.next_steps.unknown_actions },
                      ]
                        .filter(({ items }) => items?.length > 0)
                        .map(({ label, items }) => (
                          <div key={label}>
                            <span className={`inline-block text-xs font-medium px-2 py-0.5 rounded-full mb-1 ${label === "My Actions" ? "bg-blue-100 text-blue-700" : label === "Customer Actions" ? "bg-amber-100 text-amber-700" : "bg-muted text-muted-foreground"}`}>{label}</span>
                            <div className="space-y-1">
                              {items.map((action, index) => (
                                <div key={`${label}-${index}`} className="text-xs">
                                  <span className="text-muted-foreground">{action.description}</span>
                                  {action.due_date && (
                                    <span className="text-muted-foreground/70 ml-1">· Due: {action.due_date}</span>
                                  )}
                                </div>
                              ))}
                            </div>
                          </div>
                        ))
                    ) : (
                      <div className="text-xs text-muted-foreground">
                        No next steps available
                      </div>
                    )}
                  </div>
                </div>

                {/* Action Items */}
                <div className="mb-4">
                  <div className="flex items-center gap-2 mb-2">
                    <CheckCircle2 className="w-4 h-4 text-teams-icon-DEFAULT" />
                    <h3 className="text-xs font-medium">Action Items</h3>
                  </div>
                  <div className="pl-6">
                    {meetingSummaryData?.action_item?.length > 0 ? (
                      <div className="space-y-3">
                        {meetingSummaryData.action_item.map((item, index) => (
                          <div
                            key={`action-${index}`}
                            className="bg-muted/50 p-3 rounded-md"
                          >
                            <p className="text-xs font-medium mb-1">{item.task}</p>
                            {item.sentence && (
                              <p className="text-xs text-muted-foreground italic">"{item.sentence}"</p>
                            )}
                          </div>
                        ))}
                      </div>
                    ) : (
                      <p className="text-xs text-muted-foreground">No action items identified</p>
                    )}
                  </div>
                </div>
              </div>
            ) : (
              <div className="space-y-4">
                <p className="text-xs text-muted-foreground text-center py-8">
                  No meeting summary available. Meeting summaries are generated for recorded meetings.
                </p>
              </div>
            )}
          </div>
        </div>
      </SheetContent>
    </Sheet>
  );
}

