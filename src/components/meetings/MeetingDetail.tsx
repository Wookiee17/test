import { useState, useEffect, useCallback, useMemo, useContext } from "react";
import { trackEvent } from "@/utils/analytics";
import {
  AlertCircle,
  ArrowLeft,
  X,
  Save,
  Book,
  Building2,
  Calendar,
  CheckCircle2,
  CheckSquare,
  ChevronDown,
  ChevronRight,
  ChevronUp,
  Clock,
  Clock3,
  FileText,
  Headphones,
  HelpCircle,
  Loader2,
  ListChecks,
  Mail,
  MapPin,
  MessageSquare,
  MoreHorizontal,
  Play,
  Sparkles,
  Square,
  Target,
  ThumbsUp,
  User,
  Users,
  BookOpen,
  Mic,
  ExternalLink,
  Video,
} from "lucide-react";
import { UNSAFE_NavigationContext, useNavigate, useParams } from "react-router-dom";
import {
  MeetingModel,
  PlaybookModel,
  MeetingAttendeeModel,
  PlaybookResponseModel,
} from "@/types/index";
import ChatHeader from "../ChatHeader";
import { API_BASE_URL, API_ENDPOINTS, MEETINGS_DATA_API_BASE_URL } from "@/lib/utils";
import { config } from "@/config/env";
import { toast } from "@/components/ui/use-toast";
import { Skeleton } from "@/components/ui/skeleton";
import { COLORS, getStatusBadgeClasses } from "@/lib/colors";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogClose,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { SuccessStoriesCard } from "./SuccessStoriesCard";
import { SoundBitesCard } from "./SoundBitesCard";
import { MeetingSummaryCard } from "./MeetingSummaryCard";
import { PlaybookAnswersCard } from "./PlaybookAnswersCard";
import "./MeetingDescription.css"; // Import CSS for meeting description HTML content
import { SyncLoader } from "react-spinners";
import CardActions from "../ui/CardActions";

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

// Interface for past meeting events
interface PastMeetingEvent {
  id: string;
  eventid: string;
  start: string;
  end: string;
  subject: string;
  location: string | null;
  eventAttendees: {
    id: string;
    name: string | null;
    email: string;
    profileimage: string | null;
    linkedinurl?: string;
    contactid?: string;
  }[];
}

// Interface for past playbooks
interface PastPlaybook {
  eventId: string;
  playbookId: string;
  eventDate: string;
  playbookName: string;
  eventName: string;
}

interface PlaybookAnalysisItem {
  question_id: string;
  answer_id: string;
  question: string;
  answer: string;
  answer_found: boolean;
  question_asked: boolean;
  sentiment: string;
  playbookName?: string; // added to group answers by playbook
}

interface PlaybookAnalysisResponse {
  success: boolean;
  status_code: number;
  message: string;
  data: PlaybookAnalysisItem[];
}

// Meetingâ€“Deal association types (local to MeetingDetail)
interface MeetingDealInfo {
  id: string;
  name?: string | null;
  crmDealId?: string | null;
}

interface MeetingDealAssociationResponse {
  hasDeal: boolean;
  hasMultipleDeals: boolean;
  dealCrmIds: string[];
  deals: MeetingDealInfo[];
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
  organization?: string;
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
  stakeholder_analysis?: string;
}

interface MeetingSummaryResponse {
  success: boolean;
  status_code: number;
  message: string;
  data: MeetingSummaryData;
}

const hasMeaningfulMeetingSummary = (data: MeetingSummaryData | null): boolean => {
  if (!data) return false;

  const hasNonEmptyString = (v: unknown) => typeof v === "string" && v.trim().length > 0;
  const hasNonEmptyArray = (v: unknown) => Array.isArray(v) && v.length > 0;
  const hasNonEmptyObject = (v: unknown) =>
    v && typeof v === "object" && !Array.isArray(v) && Object.keys(v as Record<string, unknown>).length > 0;

  return (
    hasNonEmptyString(data.overview) ||
    hasNonEmptyString(data.meeting_purpose?.objective) ||
    hasNonEmptyString(data.meeting_purpose?.type) ||
    hasNonEmptyArray(data.key_takeaways) ||
    hasNonEmptyArray(data.topics_discussed) ||
    hasNonEmptyArray(data.pain_points_and_outcomes?.pain_points) ||
    hasNonEmptyArray(data.pain_points_and_outcomes?.desired_outcomes) ||
    hasNonEmptyString(data.timeline_and_urgency?.timeline) ||
    hasNonEmptyString(data.timeline_and_urgency?.urgency) ||
    hasNonEmptyArray(data.meeting_demo_highlights) ||
    hasNonEmptyArray(data.attendee_initial_reaction?.liked_most) ||
    hasNonEmptyArray(data.attendee_initial_reaction?.concerns) ||
    hasNonEmptyArray(data.feedback) ||
    hasNonEmptyObject(data.next_steps) ||
    hasNonEmptyArray(data.stakeholders) ||
    hasNonEmptyArray(data.action_item) ||
    hasNonEmptyArray(data.small_talk) ||
    hasNonEmptyString(data.sentiment_analysis?.details) ||
    hasNonEmptyArray(data.unanswered_questions)
  );
};

// Extend the MeetingModel type to include companies and meeting summary
interface ExtendedMeetingModel extends MeetingModel {
  companies?: CompanyModel[];
  // Include meetingSummary from the MeetingModel type
}

interface CardFeature {
  id: string;
  name: string;
}

interface CardCustomer {
  id: string;
  companyId: string;
  firstName: string;
  lastName: string;
  jobTitle: string;
  email: string;
}

interface Card {
  id: string;
  name: string;
  feature: CardFeature;
  customer?: CardCustomer;
  prompt?: string;
}

interface MeetingDetailProps {
  selectedMeeting?: ExtendedMeetingModel;
  onToggleDetails: () => void;
  playbooks?: PlaybookModel[];
  setSelectedSecondaryItem: (item: string | null) => void;
  onToggleMeetingList?: () => void;
  isMeetingListCollapsed?: boolean;
  isPlaybooksLoading?: boolean;
  meetingIdOverride?: string;
  onCompanyClick?: (companyId: string, companyName: string, companyWebsite?: string) => void;
  onContactClick?: (contactId: string, contactName: string, contactEmail?: string, linkedinUrl?: string) => void;
}

// Helper function to get initials from a name
const getInitials = (name: string): string => {
  if (!name) return "?";

  // Handle email addresses by extracting the part before @
  if (name.includes("@")) {
    name = name.split("@")[0];
  }

  const parts = name.trim().split(/\s+/);
  if (parts.length === 1) {
    return parts[0].charAt(0).toUpperCase();
  } else {
    return (
      parts[0].charAt(0) + parts[parts.length - 1].charAt(0)
    ).toUpperCase();
  }
};

// Helper function to decode HTML entities and prepare HTML content
const decodeHtml = (html: string): string => {
  // Create a textarea element to decode HTML entities
  const txt = document.createElement("textarea");
  txt.innerHTML = html;
  // Get the decoded content
  const decoded = txt.value;
  // Return the decoded content
  return decoded;
};

// Helper function to extract agenda items from meeting description
const extractAgendaItems = (description: string): string[] => {
  // Common patterns for agenda items in meeting descriptions
  const agendaPatterns = [
    /agenda:?\s*([\s\S]*?)(?:\n\n|$)/i, // Matches "Agenda:" followed by content
    /agenda\s*items:?\s*([\s\S]*?)(?:\n\n|$)/i, // Matches "Agenda items:"
    /topics:?\s*([\s\S]*?)(?:\n\n|$)/i, // Matches "Topics:"
  ];

  // Try to find agenda section using patterns
  for (const pattern of agendaPatterns) {
    const match = description.match(pattern);
    if (match && match[1]) {
      // Split by common list item markers
      return match[1]
        .split(/\n\s*[-â€¢*]|\n\s*\d+\.\s+|\n\s*\[\s*\]\s*/)
        .map((item) => item.trim())
        .filter((item) => item.length > 0);
    }
  }

  // Fallback: look for numbered or bulleted lists in the entire description
  const listItemRegex = /\n\s*[-â€¢*]\s+([^\n]+)|\n\s*\d+\.\s+([^\n]+)/g;
  const items: string[] = [];
  let match;

  while ((match = listItemRegex.exec(description)) !== null) {
    const item = match[1] || match[2];
    if (item && item.trim().length > 0) {
      items.push(item.trim());
    }
  }

  return items;
};

// Helper function to make URLs in text clickable
const makeLinksClickable = (text: string): JSX.Element[] => {
  if (!text) return [<span key="empty"></span>];

  // Regular expression to match URLs
  const urlRegex = /(https?:\/\/[^\s]+)/g;
  const parts = text.split(urlRegex);

  return parts.map((part, index) => {
    // Check if this part is a URL
    if (part.match(urlRegex)) {
      return (
        <a
          key={index}
          href={part}
          target="_blank"
          rel="noopener noreferrer"
          className="text-teams-icon-DEFAULT hover:underline"
        >
          {part}
        </a>
      );
    }
    // Regular text
    return <span key={index}>{part}</span>;
  });
};

// Helper to extract a meeting join URL from the description or onlineMeetingLink
const extractMeetingUrl = (
  description: string,
  onlineMeetingLink?: string
): string | null => {
  // Prefer the explicit onlineMeetingLink if available
  if (onlineMeetingLink) return onlineMeetingLink;

  if (!description) return null;

  // Decode HTML entities first
  const txt = document.createElement("textarea");
  txt.innerHTML = description;
  const decoded = txt.value;

  // Also strip HTML tags for plain-text matching
  const plain = decoded.replace(/<[^>]*>/g, " ");

  // Patterns for common meeting providers (order matters – first match wins)
  const meetingPatterns = [
    /https?:\/\/teams\.microsoft\.com\/[^\s"'<>]+/i,
    /https?:\/\/[^\s"'<>]*\.zoom\.us\/[^\s"'<>]+/i,
    /https?:\/\/meet\.google\.com\/[^\s"'<>]+/i,
    /https?:\/\/[^\s"'<>]*webex[^\s"'<>]+/i,
    /https?:\/\/[^\s"'<>]*gotomeeting[^\s"'<>]+/i,
    /https?:\/\/[^\s"'<>]*chime\.aws\/[^\s"'<>]+/i,
  ];

  for (const pattern of meetingPatterns) {
    const match = plain.match(pattern);
    if (match) return match[0];
  }

  return null;
};

// Identify meeting provider info from a URL for icon & label
interface MeetingProviderInfo {
  name: string;
  providerId: string | null; // provider ID for the blob icon URL
  color: string;
}

const getMeetingProviderInfo = (url: string): MeetingProviderInfo => {
  const lower = url.toLowerCase();
  if (lower.includes("teams.microsoft.com")) {
    return { name: "Microsoft Teams", providerId: null, color: "bg-indigo-500" };
  }
  if (lower.includes("zoom.us")) {
    return { name: "Zoom", providerId: null, color: "bg-blue-500" };
  }
  if (lower.includes("meet.google.com")) {
    return { name: "Google Meet", providerId: null, color: "bg-green-500" };
  }
  if (lower.includes("webex")) {
    return { name: "Webex", providerId: null, color: "bg-teal-500" };
  }
  if (lower.includes("gotomeeting")) {
    return { name: "GoTo Meeting", providerId: null, color: "bg-orange-500" };
  }
  if (lower.includes("chime.aws")) {
    return { name: "Amazon Chime", providerId: null, color: "bg-yellow-500" };
  }
  return { name: "Online Meeting", providerId: null, color: "bg-gray-500" };
};

// Function to generate a consistent color based on name
const getAvatarColor = (name: string): string => {
  const colors = [
    "bg-blue-500",
    "bg-green-500",
    "bg-yellow-500",
    "bg-red-500",
    "bg-purple-500",
    "bg-pink-500",
    "bg-indigo-500",
    "bg-teal-500",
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

// Meeting card component for reuse
const PastMeetingCard = ({
  meeting,
  onClick,
}: {
  meeting: PastMeetingEvent;
  onClick?: () => void;
}) => {
  // Format the date - handle different date formats
  const formatMeetingDate = (
    dateString: string
  ): { formattedDate: string; formattedTime: string } => {
    try {
      // Try to parse the date string
      const meetingDate = new Date(dateString);

      // Check if the date is valid
      if (isNaN(meetingDate.getTime())) {
        console.warn("Invalid date format:", dateString);
        return {
          formattedDate: "Date unavailable",
          formattedTime: "Time unavailable",
        };
      }

      // Format the date
      const formattedDate = meetingDate.toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric",
      });

      // Format the time
      const formattedTime = meetingDate.toLocaleTimeString("en-US", {
        hour: "numeric",
        minute: "2-digit",
        hour12: true,
      });

      return { formattedDate, formattedTime };
    } catch (error) {
      console.error("Error formatting meeting date:", error);
      return {
        formattedDate: "Date unavailable",
        formattedTime: "Time unavailable",
      };
    }
  };

  // Get formatted date and time
  const { formattedDate, formattedTime } = formatMeetingDate(meeting.start);

  return (
    <div
      className="p-3 rounded-lg bg-muted border border-input hover:border-teams-icon-DEFAULT transition-colors cursor-pointer"
      onClick={onClick}
    >
      <div className="flex items-center justify-between mb-2">
        <h3 className="font-medium text-sm">{meeting.subject}</h3>
        <span className="text-xs text-muted-foreground">{formattedDate}</span>
      </div>

      <div className="flex items-center gap-2 text-xs text-muted-foreground mb-2">
        <Clock className="w-3 h-3" />
        <span>{formattedTime}</span>
      </div>

      <div className="flex items-center gap-1">
        <div className="flex -space-x-2">
          {meeting.eventAttendees.slice(0, 3).map((attendee, i) => (
            <div
              key={`attendee-${attendee.id}-${i}`}
              className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-medium border-2 border-background ${getAvatarColor(
                attendee.email
              )}`}
              title={attendee.email}
            >
              {getInitials(attendee.name || attendee.email)}
            </div>
          ))}
          {meeting.eventAttendees.length > 3 && (
            <div className="w-6 h-6 rounded-full bg-muted flex items-center justify-center text-xs font-medium border-2 border-background">
              +{meeting.eventAttendees.length - 3}
            </div>
          )}
        </div>
        <span className="text-xs text-muted-foreground ml-2">
          {meeting.eventAttendees.length} attendee
          {meeting.eventAttendees.length !== 1 ? "s" : ""}
        </span>
      </div>
    </div>
  );
};

export function MeetingDetail({
  selectedMeeting,
  onToggleDetails,
  playbooks = [],
  setSelectedSecondaryItem,
  onToggleMeetingList,
  isMeetingListCollapsed,
  isPlaybooksLoading = false,
  meetingIdOverride,
  onCompanyClick,
  onContactClick,
}: MeetingDetailProps): JSX.Element {
  // Log whether we have a selectedMeeting prop or not
  console.log(
    `MeetingDetail - selectedMeeting prop: ${selectedMeeting ? "provided" : "not provided"
    }`
  );
  // State for filtered meeting cards
  const [meetingCards, setMeetingCards] = useState<Card[]>([]);
  const navigate = useNavigate();
  const { meetingId: routeMeetingId } = useParams();
  const meetingId = meetingIdOverride || routeMeetingId;

  const [playbookAnswersDirty, setPlaybookAnswersDirty] = useState(false);
  const [showPlaybookAnswerErrors, setShowPlaybookAnswerErrors] = useState(false);
  const navigationContext = useContext(UNSAFE_NavigationContext);

  // Log the available meeting ID sources
  console.log(
    `MeetingDetail - Available ID sources: selectedMeeting.id=${selectedMeeting?.id || "undefined"
    }, meetingId from params=${meetingId || "undefined"}`
  );
  const [isPlaybookDropdownOpen, setIsPlaybookDropdownOpen] = useState(false);
  const [selectedPlaybook, setSelectedPlaybook] =
    useState<PlaybookModel | null>(null);
  // Loading state is controlled by the parent component
  const [companies, setCompanies] = useState<CompanyModel[]>(
    selectedMeeting?.companies || []
  );

  // Update companies state when selectedMeeting changes
  useEffect(() => {
    if (selectedMeeting) {
      const nextCompanies = selectedMeeting.companies || [];
      setCompanies(nextCompanies);
      console.log(
        "Companies updated from selectedMeeting:",
        nextCompanies
      );
    } else {
      // No meeting selected â€“ clear companies to avoid showing stale data
      setCompanies([]);
      console.log("Companies cleared â€“ no selectedMeeting");
    }
  }, [selectedMeeting]);

  const [pastMeetings, setPastMeetings] = useState<PastMeetingEvent[]>([]);
  // State for past playbooks (keeping the original type for compatibility)
  const [pastPlaybooks, setPastPlaybooks] = useState<PastPlaybook[]>([]);
  const [pastPlaybooksLoading, setPastPlaybooksLoading] = useState(false);
  const [showAllPlaybooks, setShowAllPlaybooks] = useState(false);
  const [localPlaybooks, setLocalPlaybooks] = useState<PlaybookModel[] | null>(
    null
  );
  const [localPlaybooksLoading, setLocalPlaybooksLoading] = useState(false);
  const [playbookAnalysis, setPlaybookAnalysis] = useState<
    PlaybookAnalysisItem[] | null
  >(null);
  const [editingAnswers, setEditingAnswers] = useState<Record<string, string>>(
    {}
  );
  const [isSaving, setIsSaving] = useState(false);
  const [isRecording, setIsRecording] = useState(false);
  const [showPlaybookPanel, setShowPlaybookPanel] = useState(false);
  const [showJoinPlaybookPicker, setShowJoinPlaybookPicker] = useState(false);

  // Prefer playbooks passed via props (meetings page); fall back to locally fetched ones (tab context)
  const effectivePlaybooks: PlaybookModel[] = useMemo(() => {
    return playbooks && playbooks.length > 0
      ? playbooks
      : localPlaybooks && localPlaybooks.length > 0
        ? localPlaybooks
        : [];
  }, [playbooks, localPlaybooks]);
  // Save edited answers back into state (and optionally send to API)
  const handleSaveEditedAnswers = async () => {
    // Nothing to save
    if (Object.keys(editingAnswers).length === 0) return;

    // Retrieve auth token once â€“ abort if missing
    const authToken = localStorage.getItem("authToken");
    if (!authToken) {
      toast({
        title: "Auth error",
        description: "Auth token not found â€“ please login again.",
        variant: "destructive",
      });
      return;
    }

    setIsSaving(true);

    try {
      // 1. Send all edited answers to API in parallel
      const savePromises = Object.entries(editingAnswers).map(
        ([questionId, newAnswer]) => {
          // Find the corresponding answer_id from the existing analysis list
          const matchingQa = playbookAnalysis?.find(
            (qa) => qa.question_id === questionId
          );
          const answerId = matchingQa?.answer_id;

          if (!answerId) {
            console.warn(`No answer_id found for question_id ${questionId}`);
            return Promise.resolve(null);
          }

          // Construct URL âžœ API_BASE_URL/900304BE?answerId={answerId}&answer={answer}
          const url = `${API_BASE_URL}/900304BE?answerId=${encodeURIComponent(
            answerId
          )}&answer=${encodeURIComponent(newAnswer)}`;

          return fetch(url, {
            method: "POST",
            headers: {
              authToken: `${authToken}`,
              Accept: "application/json",
            },
          }).then((res) => {
            if (!res.ok) {
              throw new Error(
                `Failed to save answer ${answerId}: ${res.status}`
              );
            }
            return res.json().catch(() => null); // Ignore JSON parse errors if any
          });
        }
      );

      await Promise.all(savePromises);

      // 2. Update local playbookAnalysis with edited answers
      setPlaybookAnalysis((prev) =>
        prev
          ? prev.map((qa) =>
            editingAnswers[qa.question_id] !== undefined
              ? { ...qa, answer: editingAnswers[qa.question_id] }
              : qa
          )
          : prev
      );

      // 3. Clear local editing state & notify user
      setEditingAnswers({});
      toast({ title: "Saved", description: "Answers updated successfully" });
    } catch (err) {
      console.error(err);
      toast({
        title: "Error",
        description: "Failed to save answers. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsSaving(false);
    }
  };

  const handleCancelEditing = () => {
    setEditingAnswers({});
  };
  const [analysisLoading, setAnalysisLoading] = useState(false);
  const [showAnalysisPopup, setShowAnalysisPopup] = useState(false);
  const [showAllPastMeetings, setShowAllPastMeetings] = useState(false);
  const [loading, setLoading] = useState(!selectedMeeting && !!meetingId);
  const [meetingData, setMeetingData] = useState<ExtendedMeetingModel | null>(
    selectedMeeting || null
  );
  // State for meeting summary data
  const [meetingSummaryData, setMeetingSummaryData] =
    useState<MeetingSummaryData | null>(null);
  const [summaryLoading, setSummaryLoading] = useState(false);
  // State for selected past meeting to display in popup
  const [selectedPastMeeting, setSelectedPastMeeting] =
    useState<PastMeetingEvent | null>(null);
  // State for past meeting summary data
  const [pastMeetingSummaryData, setPastMeetingSummaryData] =
    useState<MeetingSummaryData | null>(null);
  // State for past meeting summary loading
  const [pastMeetingSummaryLoading, setPastMeetingSummaryLoading] =
    useState(false);
  // State for meetingâ€“deal association
  const [meetingDeals, setMeetingDeals] = useState<MeetingDealInfo[]>([]);
  const [selectedDealId, setSelectedDealId] = useState<string | null>(null);
  const [meetingDealsLoading, setMeetingDealsLoading] = useState(false);
  // State for deal creation modal
  const [showDealModal, setShowDealModal] = useState(false);
  const [dealFormData, setDealFormData] = useState({
    name: "",
    amount: "",
    stage: "appointmentscheduled",
    pipeline: "default",
    description: "",
    closeDate: "",
  });
  const [isCreatingDeal, setIsCreatingDeal] = useState(false);
  const [isSyncingToCRM, setIsSyncingToCRM] = useState(false);
  const [newlyCreatedDealId, setNewlyCreatedDealId] = useState<string | null>(null);

  // Function to fetch past meeting summary
  const fetchPastMeetingSummary = useCallback(async (meetingId: string) => {
    // Reset previous summary data and set loading state
    setPastMeetingSummaryData(null);
    setPastMeetingSummaryLoading(true);

    try {
      console.log("Fetching past meeting summary for meeting ID:", meetingId);

      // Get token from localStorage
      const token = localStorage.getItem("authToken");
      if (!token) {
        console.error("No auth token found");
        setPastMeetingSummaryLoading(false);
        return;
      }

      const summaryResponse = await fetch(
        `${MEETINGS_DATA_API_BASE_URL}/api/v1/41CD5091?callID=${meetingId}`,
        {
          method: "POST",
          headers: {
            accept: "application/json",
            authToken: `${token}`,
            "Content-Type": "application/json",
          },
        }
      );

      console.log(
        "Past Meeting Summary API response status:",
        summaryResponse.status
      );

      if (!summaryResponse.ok) {
        // throw new Error(
        //   `Failed to fetch meeting summary: ${summaryResponse.status}`
        // );
      }

      const summaryData: MeetingSummaryResponse = await summaryResponse.json();
      console.log("Past Meeting Summary API response data:", summaryData);

      if (summaryData.success && summaryData.data) {
        // Ensure all required properties exist to prevent UI errors
        const processedData = {
          ...summaryData.data,
          meeting_purpose: summaryData.data.meeting_purpose || {
            objective: "",
            type: "",
          },
          key_takeaways: summaryData.data.key_takeaways || [],
          topics_discussed: summaryData.data.topics_discussed || [],
          pain_points_and_outcomes: summaryData.data
            .pain_points_and_outcomes || {
            pain_points: [],
            desired_outcomes: [],
          },
          timeline_and_urgency: summaryData.data.timeline_and_urgency || {
            timeline: "",
            urgency: "",
          },
          meeting_demo_highlights:
            summaryData.data.meeting_demo_highlights || [],
          attendee_initial_reaction: summaryData.data
            .attendee_initial_reaction || { liked_most: [], concerns: [] },
          feedback: summaryData.data.feedback || [],
          next_steps: summaryData.data.next_steps || {},
          stakeholders: summaryData.data.stakeholders || [],
          action_item: summaryData.data.action_item || [],
          small_talk: summaryData.data.small_talk || [],
          sentiment_analysis: summaryData.data.sentiment_analysis || {
            sentiment: "neutral",
            emotion_level: "0",
            details: "",
          },
          overview: summaryData.data.overview || "",
          unanswered_questions: summaryData.data.unanswered_questions || [],
        };
        setPastMeetingSummaryData(processedData);
      } else {
        console.error("API returned success=false or no data");
      }
    } catch (error) {
      console.error("Error fetching past meeting summary:", error);
      // toast({
      //   title: "Error",
      //   description: "Failed to fetch meeting summary",
      //   variant: "destructive",
      // });
    } finally {
      setPastMeetingSummaryLoading(false);
    }
  }, []);

  // Fetch deals associated with the current meeting
  const fetchMeetingDeals = useCallback(async () => {
    const meetingIdForApi = selectedMeeting?.id || meetingId;
    if (!meetingIdForApi) {
      return;
    }

    try {
      setMeetingDealsLoading(true);

      const authToken = localStorage.getItem("authToken") || "";
      if (!authToken) {
        console.warn("No auth token found when fetching meeting deals");
        setMeetingDeals([]);
        setSelectedDealId(null);
        return;
      }

      const response = await fetch(
        `${API_BASE_URL}/9F4D1C23?meetingId=${encodeURIComponent(
          meetingIdForApi
        )}`,
        {
          method: "GET",
          headers: {
            authToken,
            "Content-Type": "application/json",
          },
        }
      );

      if (!response.ok) {
        console.error(
          "Failed to fetch meetingâ€“deal association:",
          response.status,
          response.statusText
        );
        setMeetingDeals([]);
        setSelectedDealId(null);
        return;
      }

      const raw = await response.json();
      console.log("Meeting deals API response:", raw);

      // Map API response - handle both camelCase and PascalCase
      const hasDeal: boolean = raw?.hasDeal ?? raw?.HasDeal ?? false;
      const hasMultipleDeals: boolean = raw?.hasMultipleDeals ?? raw?.HasMultipleDeals ?? false;
      const dealsRaw: unknown[] = Array.isArray(raw?.deals)
        ? raw.deals
        : Array.isArray(raw?.Deals)
          ? raw.Deals
          : [];

      const deals: MeetingDealInfo[] = dealsRaw.map((d) => {
        const deal = d as Record<string, unknown>;
        return {
          id: (deal.id as string) || (deal.Id as string),
          name: (deal.name as string) || (deal.Name as string),
          crmDealId: (deal.crmDealId as string) || (deal.CrmDealId as string),
        };
      });

      const association: MeetingDealAssociationResponse = {
        hasDeal,
        hasMultipleDeals,
        dealCrmIds: Array.isArray(raw?.dealCrmIds)
          ? raw.dealCrmIds
          : Array.isArray(raw?.DealCrmIds)
            ? raw.DealCrmIds
            : [],
        deals,
      };

      setMeetingDeals(association.deals || []);

      if (association.hasDeal && association.deals.length > 0) {
        if (association.hasMultipleDeals) {
          // Multiple deals â€“ require explicit user selection
          setSelectedDealId(null);
        } else {
          // Single deal â€“ auto-select it
          setSelectedDealId(association.deals[0].id);
        }
      } else {
        // No deals linked
        setSelectedDealId(null);
      }
    } catch (error) {
      console.error("Error fetching meetingâ€“deal association:", error);
      setMeetingDeals([]);
      setSelectedDealId(null);
    } finally {
      setMeetingDealsLoading(false);
    }
  }, [selectedMeeting?.id, meetingId]);

  // Load meetingâ€“deal association whenever the meeting changes
  useEffect(() => {
    fetchMeetingDeals();
  }, [fetchMeetingDeals]);

  // Function to handle opening deal creation modal
  const handleOpenDealModal = () => {
    // Get company name from meeting companies
    const companyName = companies && companies.length > 0
      ? companies[0].name
      : selectedMeeting?.subject || meetingData?.subject || "New";

    // Set default deal name as "<companyname> Deal"
    setDealFormData({
      name: `${companyName} Deal`,
      amount: "",
      stage: "appointmentscheduled",
      pipeline: "default",
      description: selectedMeeting?.description || meetingData?.description || "",
      closeDate: "",
    });
    setShowDealModal(true);
  };

  // Function to handle deal creation
  const handleCreateDeal = async () => {
    const meetingIdForApi = selectedMeeting?.id || meetingId;
    if (!meetingIdForApi) {
      toast({
        title: "Cannot create deal",
        description: "Meeting ID is missing. Please reload the meeting and try again.",
        variant: "destructive",
      });
      return;
    }

    const authToken = localStorage.getItem("authToken") || "";
    if (!authToken) {
      toast({
        title: "Auth error",
        description: "Auth token not found â€“ please login again.",
        variant: "destructive",
      });
      return;
    }

    try {
      setIsCreatingDeal(true);

      let companyIds = companies && companies.length > 0 ? companies.map((c) => c.id).filter(Boolean) : [];

      const attendeesSource = selectedMeeting?.attendees || meetingData?.attendees || [];
      let contactIds = attendeesSource
        .map((a: { id?: string; attendeeId?: string }) => a?.id || a?.attendeeId)
        .filter(Boolean);

      // If the meeting passed via props doesn't include enriched companies/contacts,
      // fetch meeting details on-demand to get the IDs needed for CreateDealFromMeetingRequest.
      if (companyIds.length === 0 || contactIds.length === 0) {
        try {
          const detailsResp = await fetch(
            `${API_BASE_URL}/B32B822F?id=${encodeURIComponent(meetingIdForApi)}`,
            {
              method: "POST",
              headers: {
                authToken,
                "Content-Type": "application/json",
              },
            }
          );

          if (detailsResp.ok) {
            const detailsJson = await detailsResp.json();

            if (companyIds.length === 0) {
              const fetchedCompanies: CompanyModel[] = Array.isArray(detailsJson?.companies)
                ? detailsJson.companies
                : [];
              companyIds = fetchedCompanies.map((c) => c.id).filter(Boolean);
            }

            if (contactIds.length === 0) {
              const rawAttendees: Array<{ id?: string }> =
                detailsJson?.eventData?.eventAttendees &&
                  Array.isArray(detailsJson.eventData.eventAttendees) &&
                  detailsJson.eventData.eventAttendees.length > 0
                  ? detailsJson.eventData.eventAttendees
                  : Array.isArray(detailsJson?.eventData?.attendees)
                    ? detailsJson.eventData.attendees
                    : [];

              contactIds = rawAttendees.map((a) => a?.id).filter(Boolean);
            }
          } else {
            console.warn(
              "MeetingDetail - Failed to fetch meeting details for IDs:",
              detailsResp.status,
              detailsResp.statusText
            );
          }
        } catch (e) {
          console.warn("MeetingDetail - Error fetching meeting details for IDs:", e);
        }
      }

      const payload = {
        MeetingId: meetingIdForApi,
        Name: dealFormData.name,
        Amount: dealFormData.amount ? parseFloat(dealFormData.amount) : null,
        Stage: dealFormData.stage || null,
        Description: dealFormData.description || null,
        CompanyIds: companyIds,
        ContactIds: contactIds,
      };

      console.log("MeetingDetail - Creating deal from meeting with payload:", payload);

      const response = await fetch(`${API_BASE_URL}/3D78CA35`, {
        method: "POST",
        headers: {
          authToken,
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      });

      if (!response.ok) {
        console.error(
          "Failed to create deal from meeting:",
          response.status,
          response.statusText
        );
        toast({
          title: "Failed to create deal",
          description: "Unable to create a deal from this meeting. Please try again.",
          variant: "destructive",
        });
        return;
      }

      const result = await response.json();
      console.log("Deal created successfully:", result);

      // Store the newly created deal ID for CRM sync
      if (result.id || result.Id) {
        setNewlyCreatedDealId(result.id || result.Id);
      }

      toast({
        title: "Deal created",
        description: "A new deal has been created from this meeting.",
      });

      // Close modal and refresh meetingâ€“deal association
      setShowDealModal(false);
      await fetchMeetingDeals();
    } catch (error) {
      console.error("Error creating deal from meeting:", error);
      toast({
        title: "Error",
        description: "An error occurred while creating the deal. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsCreatingDeal(false);
    }
  };

  // Function to handle CRM sync
  const handleSyncToCRM = async () => {
    const authToken = localStorage.getItem("authToken") || "";
    if (!authToken) {
      toast({
        title: "Auth error",
        description: "Auth token not found â€“ please login again.",
        variant: "destructive",
      });
      return;
    }

    try {
      setIsSyncingToCRM(true);

      // Get company IDs from meeting companies
      const companyIds = companies && companies.length > 0
        ? companies.map(c => c.id)
        : [];

      // Get contact IDs from meeting attendees
      const contactIds = selectedMeeting?.attendees
        ? selectedMeeting.attendees.map(a => a.attendeeId).filter(Boolean)
        : meetingData?.attendees
          ? meetingData.attendees.map(a => a.attendeeId).filter(Boolean)
          : [];

      const payload = {
        Name: dealFormData.name,
        Amount: dealFormData.amount ? parseFloat(dealFormData.amount) : null,
        Stage: dealFormData.stage,
        Pipeline: dealFormData.pipeline,
        Description: dealFormData.description || null,
        CloseDate: dealFormData.closeDate || null,
        CompanyIds: companyIds,
        ContactIds: contactIds,
      };

      console.log("Syncing to CRM with payload:", payload);

      const response = await fetch(`${API_BASE_URL}/A7B3E9D1`, {
        method: "POST",
        headers: {
          authToken,
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      });

      if (!response.ok) {
        console.error(
          "Failed to sync deal to CRM:",
          response.status,
          response.statusText
        );
        toast({
          title: "Failed to sync to CRM",
          description: "Unable to sync the deal to CRM. Please try again.",
          variant: "destructive",
        });
        return;
      }

      const result = await response.json();
      console.log("Deal synced to CRM successfully:", result);

      toast({
        title: "Synced to CRM",
        description: "The deal has been successfully synced to your CRM.",
      });

      // Clear the newly created deal ID after successful sync
      setNewlyCreatedDealId(null);
    } catch (error) {
      console.error("Error syncing deal to CRM:", error);
      toast({
        title: "Error",
        description: "An error occurred while syncing to CRM. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsSyncingToCRM(false);
    }
  };

  // Function to fetch playbook data using the /11227086/{playbookId}/{meetingId} API
  const fetchPlaybookData = useCallback(
    async (playbookId: string) => {
      // Use the meeting ID instead of call ID from localStorage
      const meetingIdForApi = selectedMeeting?.id || meetingId;
      if (!meetingIdForApi) {
        console.error("No meeting ID available for fetching playbook data");
        return null;
      }

      console.log(
        `Fetching playbook data for playbookId: ${playbookId}, meetingId: ${meetingIdForApi}`
      );

      try {
        const response = await fetch(
          `${API_BASE_URL}/11227086/${playbookId}/${meetingIdForApi}`,
          {
            headers: {
              authToken: localStorage.getItem("authToken") || "",
              "Content-Type": "application/json",
            },
          }
        );

        if (!response.ok) {
          const errorText = await response.text();
          console.error(
            `Failed to fetch playbook data: ${response.status} ${response.statusText}`,
            errorText
          );
          return null;
        }

        const data = await response.json();
        console.log("Playbook data fetched successfully:", data);

        // Process the playbook data to ensure isQuestionAsked is properly handled
        if (data && data.headings) {
          // Ensure each heading's questions have the isQuestionAsked property properly set
          data.headings.forEach((heading) => {
            if (heading.questions) {
              heading.questions.forEach((question) => {
                // Make sure isQuestionAsked is a boolean value
                if (question.isQuestionAsked === undefined) {
                  question.isQuestionAsked = false;
                } else if (typeof question.isQuestionAsked === "string") {
                  // Convert string 'true'/'false' to boolean if needed
                  question.isQuestionAsked =
                    question.isQuestionAsked.toLowerCase() === "true";
                }
                console.log(
                  `Question ${question.id}: isQuestionAsked = ${question.isQuestionAsked}`
                );
              });
            }
          });
        }

        // If this is the currently selected playbook, update it
        if (selectedPlaybook && selectedPlaybook.id === playbookId) {
          setSelectedPlaybook(data);
        }

        return data;
      } catch (error) {
        console.error("Error fetching playbook data:", error);
        return null;
      }
    },
    [selectedMeeting, meetingId, selectedPlaybook]
  );

  // Load cards from localStorage and filter for Meeting feature
  useEffect(() => {
    const storedCards = localStorage.getItem("askViviCards");
    if (storedCards) {
      const cards: Card[] = JSON.parse(storedCards);
      const filteredCards = cards.filter(
        (card) => card.feature && card.feature.name === "Meetings"
      );
      setMeetingCards(filteredCards);
      console.log("Meeting cards refreshed from localStorage", filteredCards);
    } else {
      setMeetingCards([]);
    }
  }, [selectedMeeting, meetingId]);

  // Force hide the playbook panel when component mounts or meeting changes
  useEffect(() => {
    // Reset the playbook dropdown
    setIsPlaybookDropdownOpen(false);

    // Reset the selected playbook
    setSelectedPlaybook(null);

    setPlaybookAnswersDirty(false);
    setShowPlaybookAnswerErrors(false);
  }, [selectedMeeting?.id, meetingId]);

  useEffect(() => {
    if (!playbookAnswersDirty) return;

    const navigatorUnknown: unknown = navigationContext?.navigator;
    const navigator = navigatorUnknown as { block?: (fn: (tx: unknown) => void) => () => void };
    if (!navigator?.block) return;

    const unblock = navigator.block((tx: unknown) => {
      setShowPlaybookAnswerErrors(true);

      const ok = window.confirm(
        "You have unsaved playbook answer changes. Leave this page without saving?"
      );

      if (ok) {
        setShowPlaybookAnswerErrors(false);
        unblock();
        const retry = (tx as { retry?: () => void })?.retry;
        retry?.();
      }
    });

    return unblock;
  }, [playbookAnswersDirty, navigationContext]);

  // Fetch meeting summary when meeting data changes

  // Function to fetch meeting summary when meeting data changes
  useEffect(() => {
    if (meetingData && meetingId) {
      // Set loading state
      setSummaryLoading(true);

      // Define the async function to fetch summary
      const fetchMeetingSummary = async () => {
        try {
          console.log("Fetching meeting summary for meeting ID:", meetingId);

          // Get token from localStorage
          const token = localStorage.getItem("authToken");
          if (!token) {
            console.error("No auth token found");
            setSummaryLoading(false);
            return;
          }

          // Use the meetingId for the API call
          const meetingIdForApi = meetingId;
          console.log("Using meeting ID for API call:", meetingIdForApi);

          const summaryResponse = await fetch(
            `${MEETINGS_DATA_API_BASE_URL}/api/v1/41CD5091?callID=${meetingIdForApi}`,
            {
              method: "POST",
              headers: {
                accept: "application/json",
                authToken: `${token}`,
                "Content-Type": "application/json",
              },
            }
          );

          console.log(
            "Meeting Summary API response status:",
            summaryResponse.status
          );

          if (summaryResponse.ok) {
            const summaryData: MeetingSummaryResponse =
              await summaryResponse.json();
            console.log("Meeting Summary API response:", summaryData);

            if (summaryData.success && summaryData.data) {
              console.log("Setting meeting summary data:", summaryData.data);
              // Ensure all required properties exist to prevent UI errors
              const processedData = {
                ...summaryData.data,
                meeting_purpose: summaryData.data.meeting_purpose || {
                  objective: "",
                  type: "",
                },
                key_takeaways: summaryData.data.key_takeaways || [],
                topics_discussed: summaryData.data.topics_discussed || [],
                pain_points_and_outcomes: summaryData.data
                  .pain_points_and_outcomes || {
                  pain_points: [],
                  desired_outcomes: [],
                },
                timeline_and_urgency: summaryData.data.timeline_and_urgency || {
                  timeline: "",
                  urgency: "",
                },
                meeting_demo_highlights:
                  summaryData.data.meeting_demo_highlights || [],
                attendee_initial_reaction: summaryData.data
                  .attendee_initial_reaction || {
                  liked_most: [],
                  concerns: [],
                },
                feedback: summaryData.data.feedback || [],
                next_steps: summaryData.data.next_steps || {},
                stakeholders: summaryData.data.stakeholders || [],
                action_item: summaryData.data.action_item || [],
                small_talk: summaryData.data.small_talk || [],
                sentiment_analysis: summaryData.data.sentiment_analysis || {
                  sentiment: "neutral",
                  emotion_level: "0",
                  details: "",
                },
                overview: summaryData.data.overview || "",
                unanswered_questions:
                  summaryData.data.unanswered_questions || [],
              };
              setMeetingSummaryData(
                hasMeaningfulMeetingSummary(processedData)
                  ? processedData
                  : null
              );

              // Show success toast
              // toast({
              //   title: "Meeting summary generated",
              //   description:
              //     "The meeting summary has been successfully generated.",
              //   duration: 3000,
              // });
            } else {
              console.error(
                "Meeting summary API returned success=false or no data"
              );
              // toast({
              //   title: "Error generating summary",
              //   description: "Could not generate meeting summary. Please try again.",
              //   variant: "destructive",
              //   duration: 3000
              // });
            }
          } else {
            // console.error(
            //   "Failed to fetch meeting summary:",
            //   summaryResponse.statusText
            // );
            // toast({
            //   title: "Error generating summary",
            //   description: "Failed to fetch meeting summary. Please try again.",
            //   variant: "destructive",
            //   duration: 3000
            // });
          }
        } catch (error) {
          console.error("Error fetching meeting summary:", error);
          // toast({
          //   title: "Error generating summary",
          //   description: "An unexpected error occurred. Please try again.",
          //   variant: "destructive",
          //   duration: 3000
          // });
        } finally {
          setSummaryLoading(false);
        }
      };

      // Execute the fetch function without awaiting it
      // This allows the component to render without waiting for the API response
      fetchMeetingSummary();
    }
  }, [meetingData, meetingId]);

  // Log when meeting data or summary data changes
  useEffect(() => {
    if (meetingData) {
      console.log("MeetingDetail - Current meeting data:", meetingData);
    }

    if (meetingSummaryData) {
      console.log("MeetingDetail - Meeting summary data:", meetingSummaryData);

      // Validate the meeting summary structure
      try {
        // Check for required properties
        const requiredProps = [
          "meeting_purpose",
          "key_takeaways",
          "topics_discussed",
          "pain_points_and_outcomes",
          "timeline_and_urgency",
          "next_steps",
        ];

        const missingProps = requiredProps.filter(
          (prop) => !meetingSummaryData || !meetingSummaryData[prop]
        );

        if (missingProps.length > 0) {
          console.warn(
            "Meeting summary is missing required properties:",
            missingProps
          );
        }
      } catch (error) {
        console.error("Error validating meeting summary:", error);
      }
    }
  }, [meetingData, meetingSummaryData]);

  // Load the selected playbook from localStorage when playbooks are available
  useEffect(() => {
    const id = selectedMeeting?.id || meetingId;
    if (!id) return;
    if (effectivePlaybooks.length === 0) return;

    const storedPlaybookId = localStorage.getItem(`playbook_${id}`);
    const savedPlaybook = storedPlaybookId
      ? effectivePlaybooks.find((playbook) => playbook.id === storedPlaybookId) || null
      : null;

    // If stored playbook exists, prefer it.
    if (savedPlaybook) {
      if (!selectedPlaybook || selectedPlaybook.id !== savedPlaybook.id) {
        setSelectedPlaybook(savedPlaybook);
      }
      return;
    }

    // If no stored playbook (or it no longer exists), keep current selection if still valid.
    if (
      selectedPlaybook &&
      effectivePlaybooks.some((p) => p.id === selectedPlaybook.id)
    ) {
      return;
    }

    // Deterministic fallback: auto-select when there's exactly one playbook,
    // otherwise select the first playbook (so PlaybookAnswersCard doesn't flicker / disappear).
    const fallbackPlaybook =
      effectivePlaybooks.length === 1
        ? effectivePlaybooks[0]
        : effectivePlaybooks[0];

    if (fallbackPlaybook) {
      setSelectedPlaybook(fallbackPlaybook);
      localStorage.setItem(`playbook_${id}`, fallbackPlaybook.id);
    }
  }, [effectivePlaybooks, selectedMeeting?.id, meetingId, selectedPlaybook]);

  // Update localStorage when selected playbook changes
  useEffect(() => {
    const id = selectedMeeting?.id || meetingId;
    if (id && selectedPlaybook) {
      localStorage.setItem(`playbook_${id}`, selectedPlaybook.id);
    }
  }, [selectedPlaybook, selectedMeeting?.id, meetingId]);

  // When no playbooks are provided via props (tab context), fetch them locally
  useEffect(() => {
    if (playbooks && playbooks.length > 0) {
      // Props already supply playbooks (meetings page) â€“ no need to fetch
      return;
    }

    // Avoid refetching if we've already loaded local playbooks
    if (localPlaybooks !== null || localPlaybooksLoading) {
      return;
    }

    const fetchLocalPlaybooks = async () => {
      try {
        setLocalPlaybooksLoading(true);
        const token = localStorage.getItem("authToken");
        const response = await fetch(
          `${API_BASE_URL}/${API_ENDPOINTS.GET_PLAYBOOKS}`,
          {
            method: "GET",
            headers: {
              authToken: token || "",
              "Content-Type": "application/json",
            },
          }
        );

        if (!response.ok) {
          console.error(
            `MeetingDetail - Playbooks HTTP error! status: ${response.status}`
          );
          setLocalPlaybooks([]);
          return;
        }

        const data: PlaybookResponseModel = await response.json();
        setLocalPlaybooks(data.data || []);
      } catch (error) {
        console.error("MeetingDetail - Error fetching playbooks:", error);
        setLocalPlaybooks([]);
      } finally {
        setLocalPlaybooksLoading(false);
      }
    };

    fetchLocalPlaybooks();
  }, [playbooks, localPlaybooks, localPlaybooksLoading]);

  // Listen for URL changes (browser back/forward buttons)
  useEffect(() => {
    // This effect will run whenever the URL changes
    console.log(
      `MeetingDetail - URL changed, meetingId from params: ${meetingId}`
    );

    // If we have a meetingId from the URL and it doesn't match the current selectedMeeting
    if (meetingId && (!selectedMeeting || selectedMeeting.id !== meetingId)) {
      console.log(
        `MeetingDetail - Need to fetch new meeting data for ID: ${meetingId}`
      );
      // Reset meeting data and fetch new data
      setMeetingData(null);
      setLoading(true);
    }
  }, [meetingId, selectedMeeting]);

  // Meeting summary is now passed from MeetingList component through the selectedMeeting prop
  // No need to fetch it separately in this component

  // Fetch meeting data if loaded directly from URL or when meetingId changes
  useEffect(() => {
    console.log(
      `MeetingDetail useEffect - meetingId: ${meetingId}, selectedMeeting: ${selectedMeeting ? "exists" : "null"
      }`
    );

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
          if (/^\d+$/.test(meetingIdForApi) || !meetingIdForApi.includes("-")) {
            // Use a default GUID if needed
            meetingIdForApi = crypto.randomUUID();
            console.log(
              `Converting numeric ID ${meetingId} to GUID for API call: ${meetingIdForApi}`
            );
          }

          // Fetch meeting data
          const response = await fetch(
            `${API_BASE_URL}/B32B822F?id=${meetingIdForApi}`,
            {
              method: "POST",
              headers: {
                authToken: authToken,
                "Content-Type": "application/json",
              },
            }
          );

          if (!response.ok) {
            throw new Error(`API error: ${response.status}`);
          }

          const data = await response.json();
          console.log("MeetingDetail - API response:", data);

          // After successfully fetching meeting details, fetch the meeting summary
          try {
            console.log("Fetching meeting summary after meeting details");
            const summaryResponse = await fetch(
              `${MEETINGS_DATA_API_BASE_URL}/api/v1/41CD5091?callID=${meetingIdForApi}`,
              {
                method: "POST",
                headers: {
                  accept: "application/json",
                  authToken: `${authToken}`,
                  "Content-Type": "application/json",
                },
              }
            );

            console.log(
              "Meeting Summary API response status:",
              summaryResponse.status
            );

            if (summaryResponse.ok) {
              const summaryData = await summaryResponse.json();
              console.log("Meeting Summary API response:", summaryData);

              setMeetingSummaryData(summaryData.data);
            }
          } catch (summaryError) {
            console.error("Error fetching meeting summary:", summaryError);
          }

          if (data && data.eventData) {
            console.log(
              "MeetingDetail - Found event data, creating meeting object"
            );
            const eventData = data.eventData as {
              id?: string;
              subject?: string;
              description?: string | null;
              start?: string;
              end?: string;
              starttime?: string;
              endtime?: string;
              eventid?: string;
              location?: string | null;
              htmlbody?: string | null;
              onlinemeetinglink?: string | null;
              notes?: string | null;
              eventAttendees?: {
                id: string;
                name?: string | null;
                email: string;
                isorganizer?: boolean | null;
                contactid?: string | null;
                linkedinurl?: string | null;
              }[];
              attendees?: {
                id: string;
                name?: string;
                email: string;
                isorganizer?: boolean;
                contactid?: string | null;
              }[];
            };

            // Ensure proper date format handling
            const formatDateString = (dateStr: string | undefined | null) => {
              if (!dateStr) return new Date().toISOString();

              try {
                const date = new Date(dateStr);
                if (isNaN(date.getTime())) {
                  console.warn("Invalid date format:", dateStr);
                  return new Date().toISOString();
                }
                return date.toISOString();
              } catch (error) {
                console.error("Error formatting date:", error, dateStr);
                return new Date().toISOString();
              }
            };

            const rawAttendees =
              eventData.eventAttendees && eventData.eventAttendees.length > 0
                ? eventData.eventAttendees
                : eventData.attendees || [];

            const meeting: ExtendedMeetingModel = {
              id: eventData.id || meetingId,
              subject: eventData.subject || "Untitled Meeting",
              description: (eventData.description as string | null) || "",
              starttime: formatDateString(eventData.start || eventData.starttime),
              endtime: formatDateString(eventData.end || eventData.endtime),
              attendees:
                rawAttendees.map(
                  (a: {
                    id: string;
                    name?: string | null;
                    email: string;
                    isorganizer?: boolean | null;
                    contactid?: string | null;
                    linkedinurl?: string | null;
                  }) => {
                    const rawName = a.name || a.email?.split("@")[0] || "";
                    const titleCaseName = rawName
                      .split(" ")
                      .map(
                        (word) =>
                          word.charAt(0).toUpperCase() +
                          word.slice(1).toLowerCase()
                      )
                      .join(" ");

                    return {
                      attendeeId: a.id,
                      attendeeName: titleCaseName,
                      attendeeEmail: a.email,
                      attendeeRole: a.isorganizer ? "Organizer" : "Attendee",
                      contactId: a.contactid || undefined,
                      linkedinUrl: a.linkedinurl || undefined,
                    };
                  }
                ) || [],
              eventid: eventData.eventid,
              location: eventData.location || undefined,
              onlineMeetingLink: eventData.onlinemeetinglink || undefined,
              notes: eventData.notes || undefined,
              companies: data.companies || [],
            };

            // Persist LinkedIn URLs for contacts referenced in this meeting
            meeting.attendees.forEach((attendee) => {
              if (attendee.contactId && attendee.linkedinUrl) {
                const key = `contactLinkedinOverride:${attendee.contactId}`;
                localStorage.setItem(key, attendee.linkedinUrl.trim());
              }
            });

            console.log("MeetingDetail - Created meeting object:", meeting);
            setMeetingData(meeting);
            setCompanies(data.companies || []);
          } else {
            console.log("MeetingDetail - No event data found in API response");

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
              companies: [],
            };

            console.log(
              "MeetingDetail - Created dummy meeting object:",
              dummyMeeting
            );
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

  // Function to fetch playbook analysis
  // The existing fetchPlaybookAnalysis mutates component state. We need a pure helper
  const getPlaybookAnalysisForEvent = async (
    eventId: string
  ): Promise<PlaybookAnalysisItem[]> => {
    try {
      const resp = await fetch(
        `${MEETINGS_DATA_API_BASE_URL}/api/v1/735CBBE5`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            authToken: `${localStorage.getItem("authToken")}`,
          },
          body: JSON.stringify({
            call_id: eventId,
            role: "salesperson",
          }),
        }
      );
      if (!resp.ok) {
        throw new Error(
          `Analysis API failed for event ${eventId}: ${resp.status}`
        );
      }
      const parsed: PlaybookAnalysisResponse = await resp.json();
      return parsed.data || [];
    } catch (err) {
      console.error(err);
      return [];
    }
  };

  // Existing function kept for single-event analysis popup
  const fetchPlaybookAnalysis = async (eventId: string) => {
    try {
      setAnalysisLoading(true);
      // Clear any previous editing states
      setEditingAnswers({});
      setPlaybookAnalysis(null);

      const response = await fetch(
        `${MEETINGS_DATA_API_BASE_URL}/api/v1/735CBBE5`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            authToken: `${localStorage.getItem("authToken")}`,
          },
          body: JSON.stringify({
            call_id: eventId,
            role: "salesperson",
          }),
        }
      );

      if (!response.ok) {
        throw new Error(
          `Failed to fetch playbook analysis: ${response.status}`
        );
      }

      const data = await response.json();
      console.log("Playbook analysis data:", data);
      setPlaybookAnalysis(data.data || []);
      setShowAnalysisPopup(true);

      return data.data;
    } catch (error) {
      console.error("Error fetching playbook analysis:", error);
      // toast({
      //   title: "Error",
      //   description: "Failed to load playbook analysis. Please try again.",
      //   variant: "destructive",
      // });
      return null;
    } finally {
      setAnalysisLoading(false);
    }
  };

  // Close the popup and reset states
  const handleCloseAnalysisPopup = () => {
    setShowAnalysisPopup(false);
    setEditingAnswers({});
    setIsSaving(false);
  };

  /**
   * Fetch historical playbook answers for all past events belonging to the given company domains.
   *
   * Flow:
   * 1. Call the `/245A97D9` endpoint to get a list of events (one per past call). `domains` is kept as
   *    a param only for backward-compatibility with existing callers but is currently not used by
   *    the endpoint.
   * 2. For every event returned, call the `/735CBBE5` endpoint _in parallel_ to obtain the
   *    analysed Q/A pairs for that specific event.
   * 3. Collate all the Q/A data into a single flat array and push it into the
   *    `playbookAnalysis` state which the UI components are already bound to.
   *
   * The helper `getPlaybookAnalysisForEvent` is kept completely side-effect free â€“ it just
   * returns the parsed `PlaybookAnalysisItem[]` so we can compose the data easily.
   */
  const fetchPastPlaybooks = useCallback(async (domains?: string[]) => {
    try {
      setPastPlaybooksLoading(true);

      // Optional: auth token if the endpoint is protected
      const authToken = localStorage.getItem("authToken");

      // 1. Fetch all past meeting events
      const eventsResp = await fetch(`${API_BASE_URL}/245A97D9`, {
        method: "POST",
        headers: {
          ...(authToken ? { authToken } : {}),
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          Domains: domains,
        }),
      });

      if (!eventsResp.ok) {
        throw new Error(`Failed to fetch past events: ${eventsResp.status}`);
      }

      const eventsData: PastPlaybook[] = await eventsResp.json();
      console.log("Past events fetched successfully:", eventsData);

      if (!Array.isArray(eventsData) || eventsData.length === 0) {
        setPlaybookAnalysis([]);
        setPastPlaybooks([]);
        return;
      }

      // 2. For each event, fetch the analysis in parallel
      const allAnswers = (
        await Promise.all(
          eventsData.map(async (event) => {
            try {
              const result = await getPlaybookAnalysisForEvent(event.eventId);
              // attach playbookName for grouping in UI
              return result.map((qa) => ({
                ...qa,
                playbookName: event.playbookName,
              }));
            } catch (err) {
              console.error(
                `Failed to fetch analysis for event ${event.eventId}`,
                err
              );
              return [] as PlaybookAnalysisItem[];
            }
          })
        )
      ).flat();

      // 3. Push into state for UI consumption
      setPlaybookAnalysis(allAnswers);
      setPastPlaybooks(eventsData);
    } catch (error) {
      console.error("Error fetching past playbooks:", error);
      // toast({
      //   title: "Error",
      //   description: "Failed to fetch playbook answers",
      //   variant: "destructive",
      // });
    } finally {
      setPastPlaybooksLoading(false);
    }
  }, []);

  // Function to fetch company data using domains - wrapped in useCallback to prevent recreation on each render
  const fetchCompanyData = useCallback(
    async (domains: string[]) => {
      try {
        const response = await fetch(`${API_BASE_URL}/E31A81AF`, {
          method: "POST",
          headers: {
            authToken: localStorage.getItem("authToken") || "",
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            Domains: domains,
          }),
        });

        if (!response.ok) {
          throw new Error("Failed to fetch company data");
        }

        const data = await response.json();
        console.log("Company data fetched successfully:", data);

        // Update past meetings state if data contains events
        if (Array.isArray(data)) {
          setPastMeetings(data);
        }

        // Also fetch past playbooks when we have domains
        fetchPastPlaybooks(domains);
      } catch (error) {
        console.error("Error fetching company data:", error);
        // toast({
        //   title: "Error",
        //   description: "Failed to fetch company data",
        //   variant: "destructive",
        // });
      }
    },
    [fetchPastPlaybooks]
  );

  // Fetch companies associated with the meeting
  useEffect(() => {
    // Update companies when selectedMeeting changes
    if (selectedMeeting && selectedMeeting.companies) {
      setCompanies(selectedMeeting.companies);

      // Call the API with domains when companies are available
      const domains = selectedMeeting.companies
        .filter((company) => company.domain)
        .map((company) => company.domain as string);

      if (domains.length > 0) {
        fetchCompanyData(domains);
      }
    }
  }, [selectedMeeting, fetchCompanyData]);

  const handleRecordClick = async () => {
    const meetingIdForWebSocket = selectedMeeting?.id || meetingId;
    const playbookToUse = selectedPlaybook || (playbooks.length > 0 ? playbooks[0] : null);

    const newRecordingState = !isRecording;
    setIsRecording(newRecordingState);

    // Track recording state change
    trackEvent(
      newRecordingState
        ? "meeting_recording_started"
        : "meeting_recording_stopped",
      {
        meeting_id: selectedMeeting?.id || meetingId || "",
        meeting_name: selectedMeeting?.subject || meetingData?.subject || "",
        playbook_id: selectedPlaybook?.id || "",
        playbook_name: selectedPlaybook?.name || "",
        timestamp: new Date().toISOString(),
      }
    );

    // Save recording state to localStorage
    const id = selectedMeeting?.id || meetingId;
    localStorage.setItem(`recording_${id}`, newRecordingState.toString());

    // If starting recording, ensure we have a selected playbook and open the playbook panel
    if (newRecordingState) {
      if (!playbookToUse) {
        toast({
          title: "No playbooks available",
          description: "Please add or load a playbook before starting listening.",
          variant: "destructive",
        });
        setIsRecording(false);
        localStorage.setItem(`recording_${id}`, "false");
        return;
      }

      // Check if we have a selected playbook
      if (!selectedPlaybook) {
        // If no playbook is selected but we have playbooks available, select the first one
        const defaultPlaybook = playbookToUse;
        console.log(
          "No playbook selected, defaulting to:",
          defaultPlaybook.name
        );
        setSelectedPlaybook(defaultPlaybook);
        localStorage.setItem(`playbook_${id}`, defaultPlaybook.id);
      }

      // Open the playbook panel if it's not already open
      if (!showPlaybookPanel) {
        console.log("Opening MeetingPlaybookView for recording");
        setShowPlaybookPanel(true);
        localStorage.setItem(`playbook_panel_${id}`, "true");
      }
    }

    if (!isRecording) {
      if (playbookToUse) {
        // Start backend setup in background FIRST (do not await)
        // This ensures /36946D9B is triggered immediately on click.
        (async () => {
          try {
            // Reset battle card data in localStorage before starting recording
            // This ensures the MeetingPlaybookView will start with fresh battle card data
            localStorage.removeItem("battleCardData");

            // IMPORTANT: Set the callId to the meeting ID before starting recording
            // This ensures the WebSocket uses the correct ID
            if (meetingIdForWebSocket) {
              console.log(
                "Setting callId for WebSocket to meeting ID:",
                meetingIdForWebSocket
              );
              localStorage.setItem("callId", meetingIdForWebSocket);
            }

            const response = await fetch(
              `${API_BASE_URL}/36946D9B?playbookId=${playbookToUse.id}&meetingId=${meetingIdForWebSocket}`,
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
              // Only set callId from API if it's not empty or default
              if (
                data.callId &&
                data.callId !== "00000000-0000-0000-0000-000000000000"
              ) {
                localStorage.setItem("callId", data.callId);
              } else {
                // If API returns empty callId, ensure we're still using the meeting ID
                console.log(
                  "API returned empty callId, using meeting ID instead"
                );
                localStorage.setItem("callId", meetingIdForWebSocket || "");
              }

              // Fetch the playbook data using meeting ID
              console.log("Fetching playbook data using meeting ID");
              await fetchPlaybookData(playbookToUse.id);
            }
          } catch (error) {
            console.error("Error starting recording:", error);
            setIsRecording(false);
            if (id) {
              localStorage.setItem(`recording_${id}`, "false");
            }
          }
        })();

        // Open protocol URL immediately (no async blocking / no waiting for /36946D9B)
        const authToken = localStorage.getItem("authToken");
        const envCode =
          config.app.env === "production"
            ? "P"
            : config.app.env === "staging"
              ? "S"
              : "D";
        const url = `saleslifeaiapp://start?email=${localStorage.getItem(
          "email"
        )}&token=${authToken}&env=${envCode}`;

        try {
          window.open(url, "_blank");
          const link = document.createElement("a");
          link.href = url;
          link.click();
        } catch (e) {
          console.error("Error opening Electron app:", e);
        }
      }
    } else {
      try {
        const url = "saleslifeaiapp://stop";
        window.open(url, "_blank");
        const link = document.createElement("a");
        link.href = url;
        link.click();
        setIsRecording(false);

        // When stopping, we don't close the playbook panel
        // Just update the recording state in localStorage
        const id = selectedMeeting?.id || meetingId;
        if (id) {
          localStorage.setItem(`recording_${id}`, "false");

          // Set loading state for summary
          setSummaryLoading(true);

          try {
            // Call the Meeting summary API after stopping recording
            const summaryResponse = await fetch(
              `${MEETINGS_DATA_API_BASE_URL}/api/v1/41CD5091?callID=${id}`,
              {
                method: "POST",
                headers: {
                  accept: "application/json",
                  authToken: `${localStorage.getItem("authToken")}`,
                  "Content-Type": "application/json",
                },
              }
            );

            const summaryData = await summaryResponse.json();

            if (summaryData.success) {
              // Update the meeting data with summary information
              if (summaryData.data) {
                console.log("Meeting summary data loaded:", summaryData.data);
                // Update the cards with the summary data
                setMeetingSummaryData(summaryData.data);
              }
            } else {
              console.error(
                "Meeting summary API error:",
                summaryData.message
              );
              throw new Error(
                summaryData.message || "Failed to generate meeting summary"
              );
            }
          } catch (error) {
            console.error("Error fetching meeting summary:", error);
          } finally {
            setSummaryLoading(false);
          }
        }
      } catch (e) {
        console.error("Error stopping recording:", e);
      }
    }
  };

  // Handle playbook selection
  const handlePlaybookSelect = async (playbook: PlaybookModel) => {
    // ...
    // Track playbook selection
    trackEvent("meeting_playbook_selected", {
      meeting_id: selectedMeeting?.id || meetingId || "",
      playbook_id: playbook.id,
      playbook_name: playbook.name,
      timestamp: new Date().toISOString(),
    });

    // Close the dropdown immediately after selection
    setIsPlaybookDropdownOpen(false);

    // Update selection immediately for responsive UI
    setSelectedPlaybook(playbook);

    // Store the selected playbook ID in localStorage
    const id = selectedMeeting?.id || meetingId;
    if (id) {
      localStorage.setItem(`playbook_${id}`, playbook.id);
    }

    // Show the playbook panel
    setShowPlaybookPanel(true);

    // Hide the meeting list when showing the playbook panel
    if (onToggleMeetingList && !isMeetingListCollapsed) {
      onToggleMeetingList();
    }

    if (id) {
      localStorage.setItem(`playbook_panel_${id}`, "true");
    }

    // Fetch full playbook data in the background
    console.log("Fetching playbook data using meeting ID");
    const playbookData = await fetchPlaybookData(playbook.id);

    // Process the playbook data to ensure isQuestionAsked is properly handled
    if (playbookData) {
      // Create a processed copy of the playbook data
      const processedPlaybook = { ...playbookData };

      // Ensure each heading's questions have the isQuestionAsked property properly set
      if (processedPlaybook.headings) {
        processedPlaybook.headings.forEach((heading) => {
          if (heading.questions) {
            heading.questions.forEach((question) => {
              // Make sure isQuestionAsked is a boolean value
              if (question.isQuestionAsked === undefined) {
                question.isQuestionAsked = false;
              } else if (typeof question.isQuestionAsked === "string") {
                // Convert string 'true'/'false' to boolean if needed
                const questionAsked = question.isQuestionAsked as string;
                question.isQuestionAsked =
                  questionAsked.toLowerCase() === "true";
              }
              console.log(
                `Question ${question.id}: isQuestionAsked = ${question.isQuestionAsked}`
              );
            });
          }
        });
      }

      // Set the selected playbook with the processed data
      setSelectedPlaybook(processedPlaybook);

      return processedPlaybook;
    }

    return null;
  };

  // Handle navigation to contact page when an attendee is clicked
  const handleAttendeeClick = (attendee: MeetingAttendeeModel) => {
    // Track the click event
    trackEvent("meeting_attendee_clicked", {
      meeting_id: selectedMeeting?.id || meetingId || "",
      attendee_id: attendee.attendeeId,
      attendee_name: attendee.attendeeName,
      attendee_role: attendee.attendeeRole,
    });

    // If onContactClick callback is provided (e.g., from TabManager), use it to open a tab
    console.log("handleAttendeeClick - onContactClick:", onContactClick ? "defined" : "undefined", "contactId:", attendee.contactId, "attendeeId:", attendee.attendeeId);

    if (onContactClick) {
      // We're in tab mode (e.g., from Meetings page with TabManager)
      // Use contactId if available, otherwise fallback to attendeeId
      const idToUse = attendee.contactId || attendee.attendeeId;
      if (idToUse) {
        const linkedinOverrideKey = `contactLinkedinOverride:${idToUse}`;
        const linkedinOverride = localStorage.getItem(linkedinOverrideKey) || undefined;
        const resolvedLinkedin = attendee.linkedinUrl?.trim() || linkedinOverride || undefined;
        console.log("handleAttendeeClick - passing linkedinUrl:", resolvedLinkedin);
        onContactClick(
          idToUse,
          attendee.attendeeName,
          attendee.attendeeEmail,
          resolvedLinkedin
        );
        return;
      }
    }

    // Store the current meeting ID in localStorage for back navigation
    const currentMeetingId = selectedMeeting?.id || meetingId || "";
    if (currentMeetingId) {
      localStorage.setItem("lastViewedMeetingId", currentMeetingId);
      console.log(`Stored meeting ID in localStorage: ${currentMeetingId}`);
    }

    console.log("contactId: " + attendee.contactId);
    console.log("attendeeId: " + attendee.attendeeId);
    console.log("email: " + attendee.attendeeEmail);

    // If there's a contactId, navigate to the contact page
    if (attendee.contactId) {
      // Set the selected secondary item to 'contacts' to ensure the contact list is visible
      setSelectedSecondaryItem("contacts");

      // First, show a toast notification to provide immediate feedback to the user
      toast({
        title: "Contact Found",
        description: `Navigating to ${attendee.attendeeName}'s contact profile.`,
      });

      // IMPORTANT: First directly trigger a refresh of the contact data
      // This ensures fresh data is loaded regardless of cache state
      const refreshEvent = new CustomEvent("refreshContact", {
        detail: {
          contactId: attendee.contactId,
          contactEmail: attendee.attendeeEmail,
          contactName: attendee.attendeeName,
          forceRefresh: true,
        },
      });
      window.dispatchEvent(refreshEvent);

      // After a longer delay to ensure refreshContact event is fully processed,
      // set the search value to ensure the contact appears in the list
      setTimeout(() => {
        if (attendee.attendeeEmail) {
          // Then set the search to find the contact in the list
          const setSearchEvent = new CustomEvent("setContactSearch", {
            detail: {
              searchTerm: attendee.attendeeEmail,
              contactId: attendee.contactId,
              forceDataFetch: true,
            },
          });
          window.dispatchEvent(setSearchEvent);

          // Log that we've dispatched the search event
          console.log(
            `Dispatched setContactSearch event with email: ${attendee.attendeeEmail} and contactId: ${attendee.contactId}`
          );
        }
      }, 300); // Increased delay to ensure proper sequence of operations
    } else {
      // No contactId but we have an email (checked at the start of the function)
      setSelectedSecondaryItem("contacts");

      // Set the search directly using the email
      const setSearchEvent = new CustomEvent("setContactSearch", {
        detail: {
          searchTerm: attendee.attendeeEmail,
          forceDataFetch: true,
        },
      });
      window.dispatchEvent(setSearchEvent);

      // Show a notification that we're searching
      toast({
        title: "Searching for contact",
        description: `Searching for contact with email: ${attendee.attendeeEmail}`,
      });
    }
  };

  // Handle navigation to company page when a company card is clicked
  const handleCompanyClick = (company: CompanyModel) => {
    // Track company click
    trackEvent("meeting_company_clicked", {
      meeting_id: selectedMeeting?.id || meetingId || "",
      company_id: company.id || "",
      company_name: company.name,
      has_domain: !!company.domain,
      timestamp: new Date().toISOString(),
    });

    if (!company.id) {
      toast({
        title: "Company not found",
        description: "This company doesn't have a profile in the system.",
        variant: "destructive",
      });
      return;
    }

    // If onCompanyClick callback is provided (e.g., from TabManager), use it to open a tab
    if (onCompanyClick) {
      onCompanyClick(company.id, company.name, company.domain);
      return;
    }

    // Create a custom event to set the search value in the Dashboard component
    // This will populate the search bar with the company name or domain
    const searchTerm = company.domain || company.name;
    const setSearchEvent = new CustomEvent("setCompanySearch", {
      detail: { searchTerm },
    });
    window.dispatchEvent(setSearchEvent);

    // Create custom event for company selection
    const selectCompanyEvent = new CustomEvent("navigateToCompany", {
      detail: {
        id: company.id,
        name: company.name,
        website: company.domain || "", // Include domain for proper data fetching
      },
    });
    window.dispatchEvent(selectCompanyEvent);

    // Navigate to the company view using the new route structure
    // Add search parameter to the URL to ensure the search is applied
    // ONLY navigate once to prevent history stack issues
    navigate(`/a/${company.id}?search=${encodeURIComponent(searchTerm)}`, {
      // Use state to preserve the previous meeting ID for proper back navigation
      state: { previousMeetingId: selectedMeeting?.id || meetingId },
    });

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

  // Derive the meeting join URL from description / onlineMeetingLink
  const meetingJoinUrl = extractMeetingUrl(
    meeting?.description || "",
    meeting?.onlineMeetingLink
  );
  const meetingProviderInfo = meetingJoinUrl ? getMeetingProviderInfo(meetingJoinUrl) : null;

  // "Join Meeting and Start Listening" – opens meeting URL, triggers deep link + backend APIs
  const handleJoinMeetingAndListen = async (playbookOverride?: PlaybookModel) => {
    const playbookToUse = playbookOverride || selectedPlaybook || (effectivePlaybooks.length === 1 ? effectivePlaybooks[0] : null);

    // If user has >1 playbook and none selected yet, show picker
    if (!playbookToUse && effectivePlaybooks.length > 1) {
      setShowJoinPlaybookPicker(true);
      return;
    }

    if (!playbookToUse) {
      toast({
        title: "No playbooks available",
        description: "Please add or load a playbook before starting listening.",
        variant: "destructive",
      });
      return;
    }

    // Open the meeting URL in a new tab
    if (meetingJoinUrl) {
      window.open(meetingJoinUrl, "_blank");
    }

    // Select the playbook if not already selected
    if (!selectedPlaybook || selectedPlaybook.id !== playbookToUse.id) {
      setSelectedPlaybook(playbookToUse);
      const id = selectedMeeting?.id || meetingId;
      if (id) localStorage.setItem(`playbook_${id}`, playbookToUse.id);
    }

    // Now trigger the same flow as handleRecordClick (start listening)
    if (!isRecording) {
      setIsRecording(true);
      const id = selectedMeeting?.id || meetingId;
      if (id) localStorage.setItem(`recording_${id}`, "true");

      // Open the playbook panel
      if (!showPlaybookPanel) {
        setShowPlaybookPanel(true);
        if (id) localStorage.setItem(`playbook_panel_${id}`, "true");
      }

      // Track event
      trackEvent("meeting_join_and_listen", {
        meeting_id: selectedMeeting?.id || meetingId || "",
        meeting_name: meeting?.subject || "",
        playbook_id: playbookToUse.id,
        playbook_name: playbookToUse.name,
        has_meeting_url: !!meetingJoinUrl,
        timestamp: new Date().toISOString(),
      });

      // Open protocol URL (deep link)
      const authToken = localStorage.getItem("authToken");
      const envCode =
        config.app.env === "production"
          ? "P"
          : config.app.env === "staging"
            ? "S"
            : "D";
      const deepLinkUrl = `saleslifeaiapp://start?email=${localStorage.getItem(
        "email"
      )}&token=${authToken}&env=${envCode}`;

      try {
        window.open(deepLinkUrl, "_blank");
        const link = document.createElement("a");
        link.href = deepLinkUrl;
        link.click();
      } catch (e) {
        console.error("Error opening Electron app:", e);
      }

      // Start backend setup in background
      const meetingIdForWebSocket = selectedMeeting?.id || meetingId;
      (async () => {
        try {
          localStorage.removeItem("battleCardData");
          if (meetingIdForWebSocket) {
            localStorage.setItem("callId", meetingIdForWebSocket);
          }

          const response = await fetch(
            `${API_BASE_URL}/36946D9B?playbookId=${playbookToUse.id}&meetingId=${meetingIdForWebSocket}`,
            {
              method: "POST",
              headers: {
                authToken: localStorage.getItem("authToken") || "",
                "Content-Type": "application/json",
              },
            }
          );

          if (!response.ok) throw new Error("Failed to start recording");

          const data = await response.json();
          if (data.message === "Success") {
            if (data.callId && data.callId !== "00000000-0000-0000-0000-000000000000") {
              localStorage.setItem("callId", data.callId);
            } else {
              localStorage.setItem("callId", meetingIdForWebSocket || "");
            }
            await fetchPlaybookData(playbookToUse.id);
          }
        } catch (error) {
          console.error("Error starting recording:", error);
          setIsRecording(false);
          if (id) localStorage.setItem(`recording_${id}`, "false");
        }
      })();
    }

    // Close the picker if it was open
    setShowJoinPlaybookPicker(false);
  };

  // "Join Meeting" only – opens the meeting URL without deep link or API calls
  const handleJoinMeetingOnly = () => {
    if (meetingJoinUrl) {
      trackEvent("meeting_join_only", {
        meeting_id: selectedMeeting?.id || meetingId || "",
        meeting_name: meeting?.subject || "",
        has_meeting_url: true,
        timestamp: new Date().toISOString(),
      });
      window.open(meetingJoinUrl, "_blank");
    }
  };

  // Log the resolved meeting data
  console.log(
    `MeetingDetail - Resolved meeting: ${meeting ? `id=${meeting.id}, subject=${meeting.subject}` : "undefined"
    }`
  );

  // Show loading state
  if (loading) {
    return (
      <div className="flex-1 flex flex-col h-full bg-teams overflow-hidden">
        <ChatHeader
          chatName="Loading Meeting..."
          onToggleDetails={onToggleDetails}
          onToggleMeetingList={onToggleMeetingList}
          isMeetingListCollapsed={isMeetingListCollapsed}
        />
        <div className="flex-1 overflow-y-auto p-4">
          <div className="max-w-7xl mx-auto">
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
              <div className="lg:col-span-2 space-y-4">
                <div className="bg-card rounded-lg p-6 border border-input">
                  <div className="flex items-start justify-between mb-4">
                    <div className="w-full">
                      <Skeleton className="h-6 w-3/4 mb-3" />
                      <div className="flex items-center gap-4">
                        <div className="flex items-center gap-2">
                          <Skeleton className="h-4 w-4 rounded" />
                          <Skeleton className="h-4 w-28" />
                        </div>
                        <div className="flex items-center gap-2">
                          <Skeleton className="h-4 w-4 rounded" />
                          <Skeleton className="h-4 w-24" />
                        </div>
                      </div>
                    </div>
                  </div>
                  <div className="space-y-2 mb-4">
                    <Skeleton className="h-3 w-full" />
                    <Skeleton className="h-3 w-5/6" />
                    <Skeleton className="h-3 w-4/6" />
                  </div>
                  <div className="space-y-2">
                    <Skeleton className="h-4 w-24" />
                    <div className="space-y-2">
                      <Skeleton className="h-3 w-full" />
                      <Skeleton className="h-3 w-11/12" />
                      <Skeleton className="h-3 w-10/12" />
                    </div>
                  </div>
                </div>

                <div className="bg-card rounded-lg p-6 border border-input">
                  <div className="flex items-center justify-between mb-4">
                    <Skeleton className="h-4 w-24" />
                    <div className="flex items-center gap-2">
                      <Skeleton className="h-4 w-4 rounded" />
                      <Skeleton className="h-3 w-16" />
                    </div>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {Array.from({ length: 4 }).map((_, i) => (
                      <div
                        key={`attendee-skel-${i}`}
                        className="flex items-center gap-3 p-3 rounded-lg bg-muted border border-input"
                      >
                        <Skeleton className="w-10 h-10 rounded-full" />
                        <div className="flex-1 space-y-2">
                          <Skeleton className="h-4 w-2/3" />
                          <Skeleton className="h-3 w-5/6" />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              <div className="space-y-4">
                <div className="bg-card rounded-lg p-6 border border-input">
                  <div className="mb-4">
                    <Skeleton className="h-4 w-20" />
                  </div>
                  <Skeleton className="h-10 w-full rounded-lg" />
                  <div className="mt-4 space-y-2">
                    <Skeleton className="h-3 w-12" />
                    <Skeleton className="h-9 w-full rounded-lg" />
                  </div>
                </div>

                <div className="bg-card rounded-lg p-6 border border-input">
                  <div className="flex items-center justify-between mb-4">
                    <Skeleton className="h-4 w-28" />
                    <Skeleton className="h-4 w-4 rounded" />
                  </div>
                  <div className="space-y-3">
                    <Skeleton className="h-3 w-full" />
                    <Skeleton className="h-3 w-11/12" />
                    <Skeleton className="h-3 w-10/12" />
                    <Skeleton className="h-3 w-9/12" />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Show message when no meeting ID is present in the route or no meeting data is available
  if (!meetingId || !meeting) {
    console.log(`Dashboard - No meeting ID in route: ${!meetingId}, No meeting data: ${!meeting}`);
    return (
      <div className="flex-1 flex flex-col h-full bg-teams overflow-hidden">
        <ChatHeader
          chatName="Meeting Details"
          onToggleDetails={onToggleDetails}
          onToggleMeetingList={onToggleMeetingList}
          isMeetingListCollapsed={isMeetingListCollapsed}
        />
        <div className="flex-1 flex items-center justify-center">
          <div className="text-center p-8">
            <div className="flex flex-col items-center justify-center gap-4">
              <Calendar className="w-12 h-12 text-muted-foreground opacity-50" />
              <h3 className="text-xs font-medium">No Meeting Selected</h3>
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
          onToggleDetails={onToggleDetails}
          onToggleMeetingList={onToggleMeetingList}
          isMeetingListCollapsed={isMeetingListCollapsed}
        />
        <div className="flex-1 overflow-y-auto p-4">
          <div className="max-w-7xl mx-auto">
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
              <div className="lg:col-span-2 space-y-4">
                {/* Meeting Info Card */}
                {meetingCards &&
                  meetingCards.some(
                    (card) => card.name === "Meeting Detail"
                  ) && (
                    <div className="bg-card rounded-lg p-6 border border-input hover:border-teams-icon-DEFAULT transition-colors">
                      <div className="flex items-start justify-between mb-4">
                        <div>
                          <h1 className="text-xs font-semibold mb-2">
                            {meeting.subject}
                          </h1>
                          <div className="flex items-center gap-4 text-muted-foreground">
                            <div className="flex items-center gap-2">
                              <Calendar className="w-4 h-4" />
                              <span className="text-xs">
                                {new Date(meeting.starttime).toLocaleDateString(
                                  "en-US",
                                  {
                                    weekday: "short",
                                    month: "short",
                                    day: "numeric",
                                    year: "numeric",
                                  }
                                )}
                              </span>
                            </div>
                            <div className="flex items-center gap-2">
                              <Clock className="w-4 h-4" />
                              <span className="text-xs">
                                {new Date(meeting.starttime).toLocaleTimeString(
                                  "en-US",
                                  {
                                    hour: "numeric",
                                    minute: "2-digit",
                                    hour12: true,
                                  }
                                )}
                              </span>
                            </div>
                          </div>
                        </div>
                      </div>
                      {/* Always render meeting description as HTML with decoded content */}
                      <div
                        className="text-xs text-muted-foreground mb-4 meeting-description overflow-hidden break-words"
                        dangerouslySetInnerHTML={{
                          __html: decodeHtml(meeting.description),
                        }}
                      />
                      <div className="space-y-2">
                        <h2 className="text-xs font-semibold">Agenda</h2>
                        <div className="space-y-2">
                          {extractAgendaItems(meeting.description).length >
                            0 ? (
                            <ul className="list-disc pl-5 space-y-1 text-sm text-muted-foreground overflow-hidden">
                              {extractAgendaItems(meeting.description).map(
                                (item, index) => (
                                  <li
                                    key={`agenda-item-${index}`}
                                    className="leading-relaxed break-words overflow-wrap-anywhere"
                                  >
                                    {makeLinksClickable(item)}
                                  </li>
                                )
                              )}
                            </ul>
                          ) : (
                            <p className="text-xs text-muted-foreground italic">
                              No agenda items found
                            </p>
                          )}
                        </div>
                      </div>
                      <CardActions cardName="Agenda" />
                    </div>
                  )}

                {/* Companies Card - New section */}
                {meetingCards &&
                  meetingCards.some(
                    (card) => card.name === "Associated Companies"
                  ) &&
                  companies.length > 0 && (
                    <div className="bg-card rounded-lg p-6 border border-input hover:border-teams-icon-DEFAULT transition-colors">
                      <div className="flex items-center justify-between mb-4">
                        <h2 className="text-xs font-semibold">
                          Associated Companies
                        </h2>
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
                                  <span className="truncate">
                                    {company.domain}
                                  </span>
                                </div>
                              )}
                            </div>
                          </div>
                        ))}
                      </div>

                      <CardActions cardName="Companies" />
                    </div>
                  )}

                {/* Attendees Card */}
                {meetingCards &&
                  meetingCards.some((card) => card.name === "Attendees") && (
                    <div className="bg-card rounded-lg p-6 border border-input hover:border-teams-icon-DEFAULT transition-colors">
                      <div className="flex items-center justify-between mb-4">
                        <h2 className="text-xs font-semibold">Attendees</h2>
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
                          const avatarColor = getAvatarColor(
                            attendee.attendeeName
                          );
                          const isOrganizer =
                            attendee.attendeeRole.toLowerCase() === "organizer";

                          return (
                            <div
                              key={attendee.attendeeId}
                              className="flex items-center gap-3 p-3 rounded-lg bg-muted border border-input hover:border-teams-icon-DEFAULT transition-colors group cursor-pointer"
                              onClick={() => handleAttendeeClick(attendee)}
                            >
                              <div
                                className={`w-10 h-10 rounded-full ${avatarColor} flex items-center justify-center text-white font-medium shadow-sm`}
                              >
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
                                  <span className="truncate">
                                    {attendee.attendeeEmail}
                                  </span>
                                </div>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                      <CardActions cardName="Attendees" />
                    </div>
                  )}

                {/* Meeting Summary Card */}
                {meetingCards &&
                  meetingCards.some((card) => card.name === "Meeting Summary") &&
                  meetingSummaryData && (
                    <MeetingSummaryCard
                      data={meetingSummaryData}
                      loading={summaryLoading}
                      meetingSubject={selectedMeeting?.subject || meetingData?.subject}
                    />
                  )}

                {/* Playbook Answers Card */}
                {meetingCards &&
                  meetingCards.some((card) => card.name === "Playbook Answers") &&
                  selectedPlaybook && (
                    <PlaybookAnswersCard
                      selectedPlaybook={selectedPlaybook}
                      meetingId={selectedMeeting?.id || meetingId}
                      loading={isPlaybooksLoading || localPlaybooksLoading}
                      onDirtyChange={setPlaybookAnswersDirty}
                      showErrors={showPlaybookAnswerErrors}
                    />
                  )}

                {/* Past Meetings Card */}
                {meetingCards &&
                  meetingCards.some((card) => card.name === "Past Meetings") &&
                  pastMeetings.length > 0 && (
                    <div className="bg-card rounded-lg p-6 border border-input hover:border-teams-icon-DEFAULT transition-colors mt-4">
                      <div className="flex items-center justify-between mb-4">
                        <div className="flex items-center gap-2">
                          <Calendar className="w-4 h-4 text-teams-icon-DEFAULT" />
                          <h2 className="text-xs font-semibold">
                            Past Meetings
                          </h2>
                          <span className="text-xs text-muted-foreground ml-1">
                            ({pastMeetings.length})
                          </span>
                        </div>
                      </div>

                      <div className="space-y-3">
                        {pastMeetings.slice(0, 3).map((meeting, index) => (
                          <PastMeetingCard
                            key={`past-meeting-${meeting.id}`}
                            meeting={meeting}
                            onClick={() => {
                              setSelectedPastMeeting(meeting);
                              fetchPastMeetingSummary(meeting.id);
                            }}
                          />
                        ))}
                      </div>

                      <div className="mt-4 flex justify-between items-center">
                        <CardActions cardName="Past Meetings" />
                        {pastMeetings.length > 3 && (
                          <Dialog>
                            <DialogTrigger asChild>
                              <Button
                                variant="ghost"
                                size="sm"
                                className="text-teams-icon-DEFAULT hover:text-teams-icon-hover"
                              >
                                <MoreHorizontal className="w-4 h-4 mr-1" />
                                Show All ({pastMeetings.length})
                              </Button>
                            </DialogTrigger>
                            <DialogContent className="max-w-2xl">
                              <DialogHeader>
                                <DialogTitle>Past Meetings</DialogTitle>
                              </DialogHeader>
                              <div className="max-h-[60vh] overflow-y-auto pr-2 scrollbar-thin scrollbar-thumb-teams-scrollbar scrollbar-track-transparent">
                                <div className="space-y-3">
                                  {pastMeetings.map((meeting, index) => (
                                    <PastMeetingCard
                                      key={`dialog-past-meeting-${meeting.id}`}
                                      meeting={meeting}
                                      onClick={() => {
                                        setSelectedPastMeeting(meeting);
                                        fetchPastMeetingSummary(meeting.id);
                                      }}
                                    />
                                  ))}
                                </div>
                              </div>
                            </DialogContent>
                          </Dialog>
                        )}
                      </div>
                    </div>
                  )}

                {/* Playbook Answers Card */}
                {/* <div className="bg-card rounded-lg p-6 border border-input hover:border-teams-icon-DEFAULT transition-colors mt-4">
                  <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center gap-2">
                      <Book className="w-4 h-4 text-teams-icon-DEFAULT" />
                      <h2 className="text-xs font-semibold">Playbook Answers</h2>
                    </div>
                  </div>
                  <div className="space-y-4">
                    {pastPlaybooksLoading ? (
                      <div className="flex justify-center py-4">
                        <SyncLoader size={8} color="#6264A7" />
                      </div>
                     ) : playbookAnalysis && playbookAnalysis.length > 0 ? (
                       <div className="space-y-6">
                         {Object.entries(
                           playbookAnalysis.reduce<Record<string, PlaybookAnalysisItem[]>>((acc, item) => {
                             const key = item.playbookName || 'Playbook';
                             if (!acc[key]) acc[key] = [];
                             acc[key].push(item);
                             return acc;
                           }, {})
                         ).map(([playbook, items]) => (
                           <div key={playbook}>
                             <h3 className="text-xs font-semibold mb-2 flex items-center gap-1">
                               <Book className="w-4 h-4 text-teams-icon-DEFAULT" /> {playbook}
                             </h3>
                             <div className="space-y-3">
                               {items.map((item) => (
                                 <div
                                   key={item.question_id}
                                   className="p-3 rounded-md border border-input hover:bg-muted transition-colors"
                                 >
                                   <div className="flex justify-between items-start mb-1">
                                     <h4 className="text-xs font-medium flex-1 pr-2">{item.question}</h4>
                                     <span
                                       className={`text-xs px-2 py-0.5 rounded-full ${item.answer_found ? getStatusBadgeClasses('success') : getStatusBadgeClasses('warning')}`}
                                     >
                                       {item.answer_found ? 'Found' : 'Not Found'}
                                     </span>
                                   </div>
                                   <textarea
                                     className="w-full text-xs border rounded-md p-2 focus:ring-2 focus:ring-teams-accent focus:border-transparent"
                                     value={editingAnswers[item.question_id] !== undefined ? editingAnswers[item.question_id] : (item.answer || '')}
                                     onChange={(e) =>
                                       setEditingAnswers((prev) => ({
                                         ...prev,
                                         [item.question_id]: e.target.value,
                                       }))
                                     }
                                     placeholder="Enter answer..."
                                   />
                                   {item.sentiment && (
                                     <div className="flex items-center gap-1 text-xs text-muted-foreground mt-1">
                                       <ThumbsUp
                                         className={`w-3 h-3 ${item.sentiment === 'positive'
                                           ? 'text-[' + COLORS.STATUS.SUCCESS + ']'
                                           : item.sentiment === 'negative'
                                           ? 'text-[' + COLORS.STATUS.ERROR + ']'
                                           : 'text-gray-500'}`}
                                         style={{
                                           color: item.sentiment === 'positive'
                                             ? COLORS.STATUS.SUCCESS
                                             : item.sentiment === 'negative'
                                             ? COLORS.STATUS.ERROR
                                             : undefined
                                         }}
                                       />
                                       {item.sentiment.charAt(0).toUpperCase() + item.sentiment.slice(1)}
                                     </div>
                                   )}
                                 </div>
                               ))}
                             </div>
                           </div>
                         ))}
                       {Object.keys(editingAnswers).length > 0 && (
                         <div className="flex justify-end gap-2 pt-2">
                           <Button
                             size="sm"
                             variant="outline"
                             onClick={handleCancelEditing}
                             disabled={isSaving}
                           >
                             Cancel
                           </Button>
                           <Button size="sm" onClick={handleSaveEditedAnswers} disabled={isSaving}>
                             {isSaving ? "Saving..." : "Save"}
                           </Button>
                         </div>
                       )}
                       </div>
                    ) : (
                      <div className="text-xs text-muted-foreground text-center py-4">
                        <p>No playbook answers available for this meeting</p>
                      </div>
                    )}
                  </div>
                </div> */}

                {/* Meeting Summary Card */}
                {/* <div className="bg-card rounded-lg p-6 border border-input mt-4">
                  <div className="flex items-center justify-between mb-4">
                    <h2 className="text-xs font-semibold">Meeting Summary</h2>
                    {summaryLoading && (
                      <Loader2 className="w-4 h-4 animate-spin text-teams-icon-DEFAULT" />
                    )}
                  </div>

                  {summaryLoading ? (
                    <div className="flex justify-center items-center py-8">
                      <Loader2 className="w-8 h-8 animate-spin text-teams-icon-DEFAULT" />
                      <span className="ml-3 text-sm text-muted-foreground">
                        Loading meeting summary...
                      </span>
                    </div>
                  ) : meetingSummaryData ? (
                    <div className="space-y-4">
                      {meetingSummaryData.overview && (
                        <div className="mb-6">
                          <div className="flex items-center gap-2 mb-2">
                            <FileText className="w-4 h-4 text-teams-icon-DEFAULT" />
                            <h3 className="text-xs font-medium">
                              Meeting Overview
                            </h3>
                          </div>
                          <div className="pl-6 bg-muted/50 p-3 rounded-md">
                            <p className="text-xs text-muted-foreground">
                              {meetingSummaryData.overview}
                            </p>
                          </div>
                        </div>
                      )}

                      <div className="mb-4">
                        <div className="flex items-center gap-2 mb-2">
                          <Target className="w-4 h-4 text-teams-icon-DEFAULT" />
                          <h3 className="text-xs font-medium">
                            Meeting Purpose
                          </h3>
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
                            {meetingSummaryData.meeting_purpose?.objective ||
                              `Discussion related to ${
                                selectedMeeting?.subject || "the meeting"
                              }`}
                          </p>
                        </div>
                      </div>

                      {meetingSummaryData.key_takeaways?.length > 0 && (
                        <div className="mb-4">
                          <div className="flex items-center gap-2 mb-2">
                            <CheckCircle2 className="w-4 h-4 text-teams-icon-DEFAULT" />
                            <h3 className="text-xs font-medium">
                              Key Takeaways
                            </h3>
                          </div>
                          <ul className="pl-6 space-y-1">
                            {meetingSummaryData.key_takeaways.map(
                              (takeaway, index) => (
                                <li
                                  key={`takeaway-${index}`}
                                  className="text-xs text-muted-foreground flex items-start gap-2"
                                >
                                  <span className="text-teams-icon-DEFAULT">
                                    â€¢
                                  </span>
                                  <span>{takeaway}</span>
                                </li>
                              )
                            )}
                          </ul>
                        </div>
                      )}

                      {meetingSummaryData.topics_discussed?.length > 0 && (
                        <div className="mb-4">
                          <div className="flex items-center gap-2 mb-2">
                            <MessageSquare className="w-4 h-4 text-teams-icon-DEFAULT" />
                            <h3 className="text-xs font-medium">
                              Topics Discussed
                            </h3>
                          </div>
                          <ul className="pl-6 space-y-1">
                            {meetingSummaryData.topics_discussed.map(
                              (topic, index) => (
                                <li
                                  key={`topic-${index}`}
                                  className="text-xs text-muted-foreground flex items-start gap-2"
                                >
                                  <span className="text-teams-icon-DEFAULT">
                                    â€¢
                                  </span>
                                  <span>{topic}</span>
                                </li>
                              )
                            )}
                          </ul>
                        </div>
                      )}

                      {meetingSummaryData.pain_points_and_outcomes && (
                        <div className="mb-4">
                          <div className="flex items-center gap-2 mb-2">
                            <AlertCircle className="w-4 h-4 text-teams-icon-DEFAULT" />
                            <h3 className="text-xs font-medium">
                              Pain Points & Outcomes
                            </h3>
                          </div>
                          <div className="pl-6 grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div>
                              <h4 className="text-xs font-medium text-muted-foreground mb-2">
                                Pain Points
                              </h4>
                              <ul className="space-y-1">
                                {meetingSummaryData.pain_points_and_outcomes
                                  .pain_points?.length > 0 ? (
                                  meetingSummaryData.pain_points_and_outcomes.pain_points.map(
                                    (point, index) => (
                                      <li
                                        key={`pain-${index}`}
                                        className="text-xs text-muted-foreground flex items-start gap-2"
                                      >
                                        <span style={{ color: COLORS.STATUS.WARNING }}>
                                          •
                                        </span>
                                        <span>{point}</span>
                                      </li>
                                    )
                                  )
                                ) : (
                                  <li className="text-xs text-muted-foreground">
                                    No pain points identified
                                  </li>
                                )}
                              </ul>
                            </div>
                            <div>
                              <h4 className="text-xs font-medium text-muted-foreground mb-2">
                                Desired Outcomes
                              </h4>
                              <ul className="space-y-1">
                                {meetingSummaryData.pain_points_and_outcomes
                                  .desired_outcomes?.length > 0 ? (
                                  meetingSummaryData.pain_points_and_outcomes.desired_outcomes.map(
                                    (outcome, index) => (
                                      <li
                                        key={`outcome-${index}`}
                                        className="text-xs text-muted-foreground flex items-start gap-2"
                                      >
                                        <span style={{ color: COLORS.STATUS.SUCCESS }}>
                                          •
                                        </span>
                                        <span>{outcome}</span>
                                      </li>
                                    )
                                  )
                                ) : (
                                  <li className="text-xs text-muted-foreground">
                                    No outcomes specified
                                  </li>
                                )}
                              </ul>
                            </div>
                          </div>
                        </div>
                      )}

                      {meetingSummaryData.timeline_and_urgency && (
                        <div className="mb-4">
                          <div className="flex items-center gap-2 mb-2">
                            <Clock3 className="w-4 h-4 text-teams-icon-DEFAULT" />
                            <h3 className="text-xs font-medium">
                              Timeline & Urgency
                            </h3>
                          </div>
                          <div className="pl-6 space-y-4">
                            {meetingSummaryData.timeline_and_urgency
                              .timeline && (
                              <div>
                                <h4 className="text-xs font-medium text-muted-foreground mb-1">
                                  Timeline
                                </h4>
                                <p className="text-xs text-muted-foreground">
                                  {
                                    meetingSummaryData.timeline_and_urgency
                                      .timeline
                                  }
                                </p>
                              </div>
                            )}
                            {meetingSummaryData.timeline_and_urgency
                              .urgency && (
                              <div>
                                <h4 className="text-xs font-medium text-muted-foreground mb-1">
                                  Urgency
                                </h4>
                                <p className="text-xs text-muted-foreground">
                                  {
                                    meetingSummaryData.timeline_and_urgency
                                      .urgency
                                  }
                                </p>
                              </div>
                            )}
                          </div>
                        </div>
                      )}

                      {meetingSummaryData.sentiment_analysis && (
                        <div className="mb-4">
                          <div className="flex items-center gap-2 mb-2">
                            <ThumbsUp className="w-4 h-4 text-teams-icon-DEFAULT" />
                            <h3 className="text-xs font-medium">
                              Sentiment Analysis
                            </h3>
                          </div>
                          <div className="pl-6 space-y-4">
                            <div className="flex items-center gap-2">
                              <span className="text-xs font-medium">
                                Overall Sentiment:
                              </span>
                              <span
                                className={`px-2 py-0.5 rounded-full text-xs ${
                                  meetingSummaryData.sentiment_analysis
                                    .sentiment === "positive"
                                    ? getStatusBadgeClasses('success')
                                    : meetingSummaryData.sentiment_analysis
                                        .sentiment === "negative"
                                    ? getStatusBadgeClasses('error')
                                    : "bg-gray-100 text-gray-800"
                                }`}
                              >
                                {meetingSummaryData.sentiment_analysis
                                  .sentiment || "neutral"}
                              </span>
                            </div>

                            {meetingSummaryData.sentiment_analysis
                              .emotion_level && (
                              <div>
                                <h4 className="text-xs font-medium text-muted-foreground mb-1">
                                  Emotion Level
                                </h4>
                                <p className="text-xs text-muted-foreground">
                                  {
                                    meetingSummaryData.sentiment_analysis
                                      .emotion_level
                                  }
                                </p>
                              </div>
                            )}

                            {meetingSummaryData.sentiment_analysis.details && (
                              <div>
                                <h4 className="text-xs font-medium text-muted-foreground mb-1">
                                  Details
                                </h4>
                                <p className="text-xs text-muted-foreground">
                                  {
                                    meetingSummaryData.sentiment_analysis
                                      .details
                                  }
                                </p>
                              </div>
                            )}
                          </div>
                        </div>
                      )}

                      {meetingSummaryData.stakeholders?.length > 0 && (
                        <div className="mb-4">
                          <div className="flex items-center gap-2 mb-2">
                            <Users className="w-4 h-4 text-teams-icon-DEFAULT" />
                            <h3 className="text-xs font-medium">
                              Stakeholders
                            </h3>
                          </div>
                          <div className="pl-6">
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                              {meetingSummaryData.stakeholders.map(
                                (stakeholder, index) => (
                                  <div
                                    key={`stakeholder-${index}`}
                                    className="flex items-center gap-3 p-2 rounded-md hover:bg-muted/50 transition-colors"
                                  >
                                    <div
                                      className={`flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center text-white text-xs font-medium`}
                                      style={{
                                        backgroundColor: getAvatarColor(
                                          stakeholder.name || ""
                                        ),
                                      }}
                                    >
                                      {getInitials(stakeholder.name || "")}
                                    </div>
                                    <div className="flex-1 min-w-0">
                                      <p className="text-xs font-medium truncate">
                                        {stakeholder.name ||
                                          "Unnamed Participant"}
                                      </p>
                                      {stakeholder.role && (
                                        <p className="text-xs text-muted-foreground truncate">
                                          {stakeholder.role}
                                        </p>
                                      )}
                                      {stakeholder.organization && (
                                        <p className="text-xs text-muted-foreground truncate">
                                          {stakeholder.organization}
                                        </p>
                                      )}
                                    </div>
                                  </div>
                                )
                              )}
                            </div>

                            {meetingSummaryData.stakeholder_analysis && (
                              <div className="mt-4 p-3 bg-muted/30 rounded-md">
                                <h4 className="text-xs font-medium text-muted-foreground mb-1">
                                  Stakeholder Analysis
                                </h4>
                                <p className="text-xs text-muted-foreground">
                                  {meetingSummaryData.stakeholder_analysis}
                                </p>
                              </div>
                            )}
                          </div>
                        </div>
                      )}

                      {meetingSummaryData.next_steps &&
                        Object.keys(meetingSummaryData.next_steps).length >
                          0 && (
                          <div className="mb-4">
                            <div className="flex items-center gap-2 mb-2">
                              <ListChecks className="w-4 h-4 text-teams-icon-DEFAULT" />
                              <h3 className="text-xs font-medium">
                                Next Steps
                              </h3>
                            </div>
                            <div className="pl-6">
                              <ul className="space-y-2">
                                {Object.entries(
                                  meetingSummaryData.next_steps
                                ).map(([key, value], index) => (
                                  <li
                                    key={`next-step-${index}`}
                                    className="flex items-start gap-2"
                                  >
                                    <CheckSquare className="w-4 h-4 text-teams-icon-DEFAULT mt-0.5 flex-shrink-0" />
                                    <div>
                                      <p className="text-xs text-muted-foreground">
                                        {value}
                                      </p>
                                      {key && key !== "undefined" && (
                                        <span className="text-xs text-muted-foreground/70">
                                          {key}
                                        </span>
                                      )}
                                    </div>
                                  </li>
                                ))}
                              </ul>
                            </div>
                          </div>
                        )}
                    </div>
                  ) : (
                    <div className="flex flex-col items-center justify-center py-8 text-center">
                      <h3 className="text-xs font-medium text-muted-foreground">
                        No meeting summary available
                      </h3>
                      <p className="text-xs text-muted-foreground/70 mt-1 max-w-md">
                        The meeting summary will appear here once it's been
                        generated.
                      </p>
                    </div>
                  )}
                </div> */}
              </div>

              <div className="space-y-4">
                {/* Join Meeting Card */}
                {meetingJoinUrl && (
                  <div className="bg-card rounded-lg p-6 border border-input hover:border-teams-icon-DEFAULT transition-colors">
                    <div className="flex items-center gap-3 mb-4">
                      <div className={`w-10 h-10 rounded-lg ${meetingProviderInfo?.color || "bg-gray-500"} flex items-center justify-center overflow-hidden shrink-0`}>
                        <Video className="w-5 h-5 text-white" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <h2 className="text-sm font-semibold">Join Meeting</h2>
                        <p className="text-xs text-muted-foreground truncate">
                          {meetingProviderInfo?.name || "Online Meeting"}
                        </p>
                      </div>
                    </div>
                    <div className="space-y-2">
                      {/* Primary: Join Meeting and Start Listening */}
                      <button
                        onClick={() => handleJoinMeetingAndListen()}
                        disabled={isRecording}
                        className="w-full flex items-center justify-center gap-2 p-3 rounded-lg bg-teams-icon-hover text-white hover:opacity-90 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                      >
                        <Mic className="w-4 h-4" />
                        <span className="font-medium text-sm">
                          {isRecording ? "Listening..." : "Join Meeting and Start Listening"}
                        </span>
                      </button>
                      {/* Secondary: Join Meeting only */}
                      <button
                        onClick={handleJoinMeetingOnly}
                        className="w-full flex items-center justify-center gap-2 p-3 rounded-lg bg-muted border border-input text-foreground hover:bg-muted/80 transition-colors"
                      >
                        <ExternalLink className="w-4 h-4" />
                        <span className="font-medium text-sm">Join Meeting</span>
                      </button>
                    </div>
                  </div>
                )}

                {/* Playbook Card */}
                {meetingCards &&
                  meetingCards.some(
                    (card) => card.name === "Meeting Playbook"
                  ) && (
                    <div className="bg-card rounded-lg p-6 border border-input hover:border-teams-icon-DEFAULT transition-colors">
                      <h2 className="text-xs font-semibold mb-4">
                        Playbook
                      </h2>
                      <div className="relative">
                        <button
                          onClick={() =>
                            setIsPlaybookDropdownOpen(!isPlaybookDropdownOpen)
                          }
                          className="w-full flex items-center justify-between gap-2 p-3 rounded-lg bg-muted border border-input transition-colors"
                        >
                          <span className="text-xs text-muted-foreground">
                            {selectedPlaybook
                              ? selectedPlaybook.name
                              : "Select a playbook"}
                          </span>
                          {isPlaybooksLoading || localPlaybooksLoading ? (
                            <Loader2 className="w-4 h-4 animate-spin" />
                          ) : isPlaybookDropdownOpen ? (
                            <ChevronUp className="w-4 h-4" />
                          ) : (
                            <ChevronDown className="w-4 h-4" />
                          )}
                        </button>
                        {isPlaybookDropdownOpen && (
                          <div className="absolute top-full left-0 right-0 mt-2 bg-card border border-input rounded-lg overflow-hidden z-10 shadow-lg">
                            {isPlaybooksLoading || localPlaybooksLoading ? (
                              <div className="p-4 flex justify-center items-center">
                                <Loader2 className="w-5 h-5 animate-spin text-teams-icon-DEFAULT" />
                                <span className="ml-2 text-sm">
                                  Loading playbooks...
                                </span>
                              </div>
                            ) : effectivePlaybooks.length === 0 ? (
                              <div className="p-4 text-center text-sm text-muted-foreground">
                                No playbooks available
                              </div>
                            ) : (
                              <div className="relative">
                                <div className="absolute top-0 left-0 right-0 h-6 bg-gradient-to-b from-card to-transparent z-10 pointer-events-none" />
                                <div className="absolute bottom-0 left-0 right-0 h-6 bg-gradient-to-t from-card to-transparent z-10 pointer-events-none" />
                                <div
                                  id="playbook-dropdown"
                                  className="max-h-80 overflow-y-auto py-6 scrollbar-thin scrollbar-thumb-muted-foreground/20 scrollbar-track-transparent"
                                  onScroll={(e) => {
                                    const target = e.target as HTMLElement;
                                    const scrollTop = target.scrollTop;
                                    const scrollHeight = target.scrollHeight - target.clientHeight;
                                    const scrollIndicatorTop = document.getElementById('scroll-indicator-top');
                                    const scrollIndicatorBottom = document.getElementById('scroll-indicator-bottom');

                                    if (scrollIndicatorTop) {
                                      scrollIndicatorTop.style.opacity = scrollTop > 10 ? '1' : '0';
                                    }
                                    if (scrollIndicatorBottom) {
                                      scrollIndicatorBottom.style.opacity = scrollTop < scrollHeight - 10 ? '1' : '0';
                                    }
                                  }}
                                >
                                  {effectivePlaybooks.map((playbook) => (
                                    <button
                                      key={playbook.id}
                                      className="w-full text-left p-3 hover:bg-muted transition-colors"
                                      onClick={() => {
                                        handlePlaybookSelect(playbook);
                                        setIsPlaybookDropdownOpen(false);
                                      }}
                                    >
                                      <p className="font-medium mb-1">
                                        {playbook.name}
                                      </p>
                                    </button>
                                  ))}
                                </div>
                                <div
                                  id="scroll-indicator-top"
                                  className="absolute top-0 left-0 right-0 flex justify-center py-1 opacity-0 transition-opacity duration-200"
                                >
                                  <ChevronUp className="w-4 h-4 text-muted-foreground" />
                                </div>
                                <div
                                  id="scroll-indicator-bottom"
                                  className="absolute bottom-0 left-0 right-0 flex justify-center py-1 opacity-0 transition-opacity duration-200"
                                >
                                  <ChevronDown className="w-4 h-4 text-muted-foreground" />
                                </div>
                              </div>
                            )}
                          </div>
                        )}
                      </div>
                      {/* Deal selection / creation */}
                      <div className="mt-4 space-y-2">
                        {meetingDealsLoading ? (
                          <div className="text-xs text-muted-foreground">
                            Loading deals associated with this meeting...
                          </div>
                        ) : meetingDeals.length > 0 ? (
                          <div className="space-y-1">
                            <div className="text-xs font-medium text-muted-foreground">
                              Deal
                            </div>
                            <select
                              className="w-full text-sm p-2 rounded-lg bg-muted border border-input focus:outline-none focus:ring-1 focus:ring-ring"
                              value={selectedDealId || ""}
                              onChange={(e) =>
                                setSelectedDealId(
                                  e.target.value ? e.target.value : null
                                )
                              }
                            >
                              <option value="" disabled>
                                Select a deal for this meeting
                              </option>
                              {meetingDeals.map((deal) => (
                                <option key={deal.id} value={deal.id}>
                                  {deal.name || deal.crmDealId || deal.id}
                                </option>
                              ))}
                            </select>
                          </div>
                        ) : (
                          <div className="text-xs text-muted-foreground flex items-center gap-1">
                            <span>This meeting has no linked deals.</span>
                            <button
                              type="button"
                              className="text-teams-icon-DEFAULT hover:underline font-medium"
                              onClick={handleOpenDealModal}
                            >
                              Should I create a new deal?
                            </button>
                          </div>
                        )}
                        {/* Show Sync to CRM button if deal doesn't have crmDealId or was just created */}
                        {(newlyCreatedDealId ||
                          (selectedDealId && meetingDeals.length > 0 &&
                            !meetingDeals.find(d => d.id === selectedDealId)?.crmDealId)) && (
                            <div className="mt-2">
                              <button
                                type="button"
                                className="w-full flex items-center justify-center gap-2 p-2 rounded-lg bg-teams-icon-DEFAULT text-white hover:opacity-90 transition-colors text-sm font-medium disabled:opacity-50 disabled:cursor-not-allowed"
                                onClick={handleSyncToCRM}
                                disabled={isSyncingToCRM}
                              >
                                {isSyncingToCRM ? (
                                  <>
                                    <Loader2 className="w-4 h-4 animate-spin" />
                                    <span>Syncing to CRM...</span>
                                  </>
                                ) : (
                                  <>
                                    <CheckCircle2 className="w-4 h-4" />
                                    <span>Sync to CRM?</span>
                                  </>
                                )}
                              </button>
                            </div>
                          )}
                      </div>
                      <div className="mt-4 space-y-4">
                        <button
                          onClick={handleRecordClick}
                          disabled={!selectedPlaybook && playbooks.length === 0}
                          className={`w-full flex items-center justify-center gap-2 p-3 rounded-lg ${isRecording ? "bg-red-600" : "bg-teams-icon-hover"
                            } text-white hover:opacity-90 transition-colors disabled:opacity-50 disabled:cursor-not-allowed`}
                        >
                          <Mic className="w-5 h-5" />
                          <span className="font-medium text-sm">
                            {isRecording ? "Stop Listening" : "Start Listening"}
                          </span>
                        </button>
                      </div>
                    </div>
                  )}

                {/* Meeting Summary Card removed from main view, only shown in past meeting popup */}

                {/* Small Talk Card */}
                {/* {meetingCards &&
                  meetingCards.some((card) => card.name === "Small Talk") &&
                  meetingSummaryData?.small_talk &&
                  meetingSummaryData.small_talk.length > 0 && (
                    <div className="bg-card rounded-lg p-6 border border-input hover:border-teams-icon-DEFAULT transition-colors mt-4">
                      <div className="flex items-center gap-2 mb-4">
                        <MessageSquare className="w-4 h-4 text-teams-icon-DEFAULT" />
                        <h2 className="text-xs font-semibold">Small Talk</h2>
                      </div>
                      <div className="space-y-3">
                        {meetingSummaryData.small_talk.map((talk, index) => (
                          <div
                            key={`small-talk-${index}`}
                            className="bg-muted/50 p-3 rounded-md"
                          >
                            {talk.topic && (
                              <div className="flex items-center gap-1 mb-2">
                                <span className="text-xs bg-teams-icon-DEFAULT/10 text-teams-icon-DEFAULT px-2 py-0.5 rounded-full">
                                  {talk.topic}
                                </span>
                                {talk.sentiment && (
                                  <span
                                    className={`text-xs px-2 py-0.5 rounded-full ${
                                      talk.sentiment === "positive"
                                        ? getStatusBadgeClasses('success')
                                        : talk.sentiment === "negative"
                                        ? getStatusBadgeClasses('error')
                                        : getStatusBadgeClasses('warning')
                                    }`}
                                  >
                                    {talk.sentiment}
                                  </span>
                                )}
                              </div>
                            )}
                            <div className="space-y-2">
                              {talk.question && (
                                <div className="flex items-start gap-2">
                                  <div className="h-6 w-6 rounded-full bg-teams-icon-DEFAULT/20 flex items-center justify-center text-teams-icon-DEFAULT font-medium text-xs shrink-0 mt-0.5">
                                    Q
                                  </div>
                                  <p className="text-xs">{talk.question}</p>
                                </div>
                              )}
                              {talk.answer && (
                                <div className="flex items-start gap-2">
                                  <div className={`h-6 w-6 rounded-full flex items-center justify-center font-medium text-xs shrink-0 mt-0.5 ${getStatusBadgeClasses('success')}`}>
                                    A
                                  </div>
                                  <p className="text-xs">{talk.answer}</p>
                                </div>
                              )}
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )} */}

                {/* Sentiment Analysis Card */}
                {/* {meetingCards &&
                  meetingCards.some(
                    (card) => card.name === "Sentiment Analysis"
                  ) &&
                  meetingSummaryData?.sentiment_analysis && (
                    <div className="bg-card rounded-lg p-6 border border-input hover:border-teams-icon-DEFAULT transition-colors mt-4">
                      <div className="flex items-center gap-2 mb-4">
                        <ThumbsUp className="w-4 h-4 text-teams-icon-DEFAULT" />
                        <h2 className="text-xs font-semibold">
                          Sentiment Analysis
                        </h2>
                      </div>
                      <div className="bg-muted/50 p-3 rounded-md">
                        <div className="flex items-center gap-2 mb-3">
                          <span
                            className={`text-xs px-2 py-0.5 rounded-full ${
                              meetingSummaryData.sentiment_analysis
                                .sentiment === "positive"
                                ? getStatusBadgeClasses('success')
                                : meetingSummaryData.sentiment_analysis
                                    .sentiment === "negative"
                                ? getStatusBadgeClasses('error')
                                : getStatusBadgeClasses('warning')
                            }`}
                          >
                            {meetingSummaryData.sentiment_analysis.sentiment}
                          </span>
                          <span className="text-xs text-muted-foreground">
                            Emotion Level:{" "}
                            {meetingSummaryData.sentiment_analysis
                              .emotion_level || "0"}
                            %
                          </span>
                        </div>
                        {meetingSummaryData.sentiment_analysis
                          .emotion_level && (
                          <div className="w-full bg-muted rounded-full h-2 mb-3">
                            <div
                              className={`h-2 rounded-full ${
                                meetingSummaryData.sentiment_analysis
                                  .sentiment === "positive"
                                  ? "bg-green-500"
                                  : meetingSummaryData.sentiment_analysis
                                      .sentiment === "negative"
                                  ? "bg-red-500"
                                  : "bg-amber-500"
                              }`}
                              style={{
                                width: `${Math.min(
                                  parseInt(
                                    meetingSummaryData.sentiment_analysis
                                      .emotion_level
                                  ) || 0,
                                  100
                                )}%`,
                              }}
                            ></div>
                          </div>
                        )}

                        {meetingSummaryData.sentiment_analysis.details && (
                          <p className="text-xs text-muted-foreground">
                            {meetingSummaryData.sentiment_analysis.details}
                          </p>
                        )}
                      </div>
                    </div>
                  )} */}

                {/* Meeting Overview Card */}
                {/* {meetingCards &&
                  meetingCards.some(
                    (card) => card.name === "Meeting Overview"
                  ) &&
                  meetingSummaryData?.overview && (
                    <div className="bg-card rounded-lg p-6 border border-input hover:border-teams-icon-DEFAULT transition-colors mt-4">
                      <div className="flex items-center gap-2 mb-4">
                        <FileText className="w-4 h-4 text-teams-icon-DEFAULT" />
                        <h2 className="text-xs font-semibold">
                          Meeting Overview
                        </h2>
                      </div>
                      <div className="bg-muted/50 p-3 rounded-md">
                        <p className="text-xs text-muted-foreground">
                          {meetingSummaryData.overview}
                        </p>
                      </div>
                    </div>
                  )} */}

                {/* {meetingCards &&
                  meetingCards.some(
                    (card) => card.name === "Unanswered Questions"
                  ) &&
                  meetingSummaryData?.unanswered_questions &&
                  meetingSummaryData.unanswered_questions.length > 0 && (
                    <div className="bg-card rounded-lg p-6 border border-input hover:border-teams-icon-DEFAULT transition-colors mt-4">
                      <div className="flex items-center gap-2 mb-4">
                        <AlertCircle className="w-4 h-4 text-teams-icon-DEFAULT" />
                        <h2 className="text-xs font-semibold">
                          Unanswered Questions
                        </h2>
                      </div>
                      <ul className="space-y-1">
                        {meetingSummaryData.unanswered_questions.map(
                          (question, index) => (
                            <li
                              key={`question-${index}`}
                              className="text-xs text-muted-foreground flex items-start gap-2"
                            >
                              <span style={{ color: COLORS.STATUS.WARNING }}>•</span>
                              <span>"{question}"</span>
                            </li>
                          )
                        )}
                      </ul>
                    </div>
                  )} */}

                {meetingCards &&
                  meetingCards.some(
                    (card) => card.name === "Success Stories"
                  ) && <SuccessStoriesCard companies={companies} />}
                {meetingCards &&
                  meetingCards.some((card) => card.name === "Sound Bites") && (
                    <SoundBitesCard companies={companies} />
                  )}

                {/* We're removing the All Playbooks Modal since we're now showing answers directly */}

                {/* Playbook Analysis Popup */}
                {/* <Dialog
                  open={showAnalysisPopup}
                  onOpenChange={(open) => {
                    if (!open) handleCloseAnalysisPopup();
                    else setShowAnalysisPopup(open);
                  }}
                >
                  <DialogContent className="sm:max-w-3xl max-h-[80vh] overflow-y-auto">
                    <DialogHeader>
                      <DialogTitle className="flex items-center gap-2">
                        <BookOpen className="w-5 h-5" />
                        Playbook Analysis
                      </DialogTitle>
                    </DialogHeader>
                    {analysisLoading ? (
                      <div className="flex justify-center py-8">
                        <SyncLoader size={10} color="#6264A7" />
                      </div>
                    ) : playbookAnalysis && playbookAnalysis.length > 0 ? (
                      <div className="space-y-4">
                        {playbookAnalysis.map((item, index) => (
                          <div
                            key={item.question_id}
                            className="p-4 border rounded-lg"
                          >
                            <div className="flex items-start gap-3">
                              <div className="flex-shrink-0 w-2 h-2 mt-2 rounded-full bg-teams-accent"></div>
                              <div className="flex-1">
                                <h3 className="font-medium text-teams-foreground">
                                  {item.question}
                                </h3>
                                <div className="relative mt-1">
                                  <textarea
                                    className="w-full p-2 pr-16 text-sm border rounded-md min-h-[80px] focus:ring-2 focus:ring-teams-accent focus:border-transparent"
                                    value={
                                      editingAnswers[item.question_id] !==
                                      undefined
                                        ? editingAnswers[item.question_id]
                                        : item.answer || ""
                                    }
                                    onChange={(e) =>
                                      setEditingAnswers((prev) => ({
                                        ...prev,
                                        [item.question_id]: e.target.value,
                                      }))
                                    }
                                    placeholder="Enter your answer here..."
                                  />
                                  <div className="absolute right-2 bottom-2 flex gap-2 z-20">
                                    <button
                                      onClick={() => {
                                        // Reset to original answer
                                        setEditingAnswers((prev) => {
                                          const newState = { ...prev };
                                          delete newState[item.question_id];
                                          return newState;
                                        });
                                      }}
                                      className="p-1.5 text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded-full transition-colors bg-white border border-gray-200 shadow-sm z-10"
                                      disabled={
                                        editingAnswers[item.question_id] ===
                                        undefined
                                      }
                                      title="Cancel"
                                    >
                                      <X className="w-4 h-4" />
                                    </button>
                                    <button
                                      onClick={async () => {
                                        try {
                                          setIsSaving(true);
                                          const updatedAnswer =
                                            editingAnswers[item.question_id] ||
                                            "";
                                          // Here you would typically make an API call to save the answer
                                          // For now, we'll just update the local state
                                          setPlaybookAnalysis(
                                            (prev) =>
                                              prev?.map((q) =>
                                                q.question_id ===
                                                item.question_id
                                                  ? {
                                                      ...q,
                                                      answer: updatedAnswer,
                                                      answer_found:
                                                        !!updatedAnswer,
                                                    }
                                                  : q
                                              ) || null
                                          );

                                          // Clear the editing state
                                          setEditingAnswers((prev) => {
                                            const newState = { ...prev };
                                            delete newState[item.question_id];
                                            return newState;
                                          });

                                          toast({
                                            title: "Answer saved",
                                            description:
                                              "Your changes have been saved.",
                                          });
                                        } catch (error) {
                                          console.error(
                                            "Error saving answer:",
                                            error
                                          );
                                          toast({
                                            title: "Error",
                                            description:
                                              "Failed to save answer. Please try again.",
                                            variant: "destructive",
                                          });
                                        } finally {
                                          setIsSaving(false);
                                        }
                                      }}
                                      className="p-1.5 text-teams-accent hover:bg-teams-accent/10 rounded-full transition-colors disabled:opacity-50 bg-white border border-teams-accent/20 shadow-sm z-10"
                                      disabled={
                                        editingAnswers[item.question_id] ===
                                          undefined || isSaving
                                      }
                                      title="Save"
                                    >
                                      {isSaving ? (
                                        <div className="w-4 h-4 border-2 border-teams-accent border-t-transparent rounded-full animate-spin"></div>
                                      ) : (
                                        <Save className="w-4 h-4" />
                                      )}
                                    </button>
                                  </div>
                                </div>
                                <div className="flex items-center gap-2 mt-2 text-xs text-muted-foreground">
                                  <span
                                    className={`px-2 py-0.5 rounded-full ${
                                      item.sentiment === "positive"
                                        ? getStatusBadgeClasses('success')
                                        : item.sentiment === "negative"
                                        ? getStatusBadgeClasses('error')
                                        : "bg-gray-100 text-gray-800"
                                    }`}
                                  >
                                    {item.sentiment || "neutral"}
                                  </span>
                                  {item.answer_found && (
                                    <span className="px-2 py-0.5 rounded-full bg-blue-100 text-blue-800">
                                      Answer found
                                    </span>
                                  )}
                                </div>
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <div className="text-center py-8 text-muted-foreground">
                        <p>No analysis data available</p>
                      </div>
                    )}
                  </DialogContent>
                </Dialog> */}

                {/* Notes Card */}
                {/* <div className="bg-card rounded-lg p-6 border border-input hover:border-teams-icon-DEFAULT transition-colors mt-4">
                  <h2 className="text-xs font-semibold mb-4">Meeting Notes</h2>
                  <textarea
                    placeholder="Add your meeting notes here..."
                    className="w-full h-48 p-3 rounded-lg bg-muted border border-input text-foreground placeholder-muted-foreground focus:outline-none focus:ring-1 focus:ring-ring resize-none"
                  />
                </div> */}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Past Meeting Details Dialog */}
      {selectedPastMeeting && (
        <Dialog
          open={!!selectedPastMeeting}
          onOpenChange={(open) => !open && setSelectedPastMeeting(null)}
        >
          <DialogContent className="max-w-5xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle className="text-xs font-semibold">
                {selectedPastMeeting.subject}
              </DialogTitle>
            </DialogHeader>

            <div className="grid grid-cols-1 gap-6 mt-4">
              {/* Top Row - Meeting Info and Attendees */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Meeting Info Card */}
                <div className="bg-card rounded-lg p-6 border border-input">
                  <h2 className="text-xs font-semibold mb-4">
                    Meeting Information
                  </h2>

                  <div className="space-y-4">
                    {/* Date & Time */}
                    <div className="flex items-start gap-3">
                      <Calendar className="w-5 h-5 text-teams-icon-DEFAULT mt-0.5" />
                      <div>
                        <h3 className="text-xs font-medium">Date & Time</h3>
                        <div className="text-xs text-muted-foreground">
                          {new Date(
                            selectedPastMeeting.start
                          ).toLocaleDateString("en-US", {
                            weekday: "long",
                            month: "long",
                            day: "numeric",
                            year: "numeric",
                          })}
                        </div>
                        <div className="text-xs text-muted-foreground">
                          {new Date(
                            selectedPastMeeting.start
                          ).toLocaleTimeString("en-US", {
                            hour: "numeric",
                            minute: "2-digit",
                            hour12: true,
                          })}
                          {" - "}
                          {new Date(selectedPastMeeting.end).toLocaleTimeString(
                            "en-US",
                            {
                              hour: "numeric",
                              minute: "2-digit",
                              hour12: true,
                            }
                          )}
                        </div>
                      </div>
                    </div>

                    {/* Location */}
                    {selectedPastMeeting.location && (
                      <div className="flex items-start gap-3">
                        <MapPin className="w-5 h-5 text-teams-icon-DEFAULT mt-0.5" />
                        <div>
                          <h3 className="text-xs font-medium">Location</h3>
                          <div className="text-xs text-muted-foreground">
                            {selectedPastMeeting.location}
                          </div>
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
                      {selectedPastMeeting.eventAttendees.length} attendee
                      {selectedPastMeeting.eventAttendees.length !== 1
                        ? "s"
                        : ""}
                    </span>
                  </div>

                  <div className="space-y-3 max-h-[200px] overflow-y-auto pr-2 scrollbar-thin scrollbar-thumb-teams-scrollbar scrollbar-track-transparent">
                    {selectedPastMeeting.eventAttendees.map(
                      (attendee, index) => (
                        <div
                          key={`attendee-${attendee.id}-${index}`}
                          className="flex items-center gap-3 p-2 rounded-md hover:bg-muted transition-colors"
                        >
                          <div
                            className={`w-10 h-10 rounded-full flex items-center justify-center text-sm font-medium ${getAvatarColor(
                              attendee.email
                            )}`}
                          >
                            {getInitials(attendee.name || attendee.email)}
                          </div>
                          <div>
                            <p className="text-xs font-medium">
                              {attendee.name || attendee.email.split("@")[0]}
                            </p>
                            <p className="text-xs text-muted-foreground">
                              {attendee.email}
                            </p>
                          </div>
                        </div>
                      )
                    )}
                  </div>
                </div>
              </div>

              {/* Meeting Description Card */}
              <div className="bg-card rounded-lg p-6 border border-input">
                <h2 className="text-xs font-semibold mb-4">
                  Meeting Description
                </h2>
                <div className="prose prose-sm max-w-none text-muted-foreground">
                  {selectedPastMeeting.subject && (
                    <div className="mb-4">
                      <h3 className="text-xs font-medium mb-2">Subject</h3>
                      <p className="text-xs">{selectedPastMeeting.subject}</p>
                    </div>
                  )}

                  {/* If there's no description, show a placeholder */}
                  <div className="text-xs text-muted-foreground">
                    {selectedPastMeeting.subject
                      ? `This meeting was scheduled for ${new Date(
                        selectedPastMeeting.start
                      ).toLocaleDateString()} with ${selectedPastMeeting.eventAttendees.length
                      } attendees.`
                      : "No additional description available for this meeting."}
                  </div>
                </div>
              </div>

              {/* Meeting Summary Card */}
              {/* <div className="bg-card rounded-lg p-6 border border-input">
                <div className="flex items-center justify-between mb-4">
                  <h2 className="text-xs font-semibold">Meeting Summary</h2>
                  {pastMeetingSummaryLoading && (
                    <Loader2 className="w-4 h-4 animate-spin text-teams-icon-DEFAULT" />
                  )}
                </div>

                {pastMeetingSummaryLoading ? (
                  <div className="flex justify-center items-center py-8">
                    <Loader2 className="w-8 h-8 animate-spin text-teams-icon-DEFAULT" />
                    <span className="ml-3 text-sm text-muted-foreground">
                      Loading meeting summary...
                    </span>
                  </div>
                ) : meetingSummaryData ? (
                  <div className="space-y-4">
                    
                    {meetingSummaryData.overview && (
                      <div className="mb-6">
                        <div className="flex items-center gap-2 mb-2">
                          <FileText className="w-4 h-4 text-teams-icon-DEFAULT" />
                          <h3 className="text-xs font-medium">
                            Meeting Overview
                          </h3>
                        </div>
                        <div className="pl-6 bg-muted/50 p-3 rounded-md">
                          <p className="text-xs text-muted-foreground">
                            {meetingSummaryData.overview}
                          </p>
                        </div>
                      </div>
                    )}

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
                          {meetingSummaryData.meeting_purpose?.objective ||
                            `Discussion related to ${selectedPastMeeting.subject}`}
                        </p>
                      </div>
                    </div>

                    <div className="mb-4">
                      <div className="flex items-center gap-2 mb-2">
                        <CheckCircle2 className="w-4 h-4 text-teams-icon-DEFAULT" />
                        <h3 className="text-xs font-medium">Key Takeaways</h3>
                      </div>
                      <ul className="pl-6 space-y-1">
                        {meetingSummaryData.key_takeaways?.length > 0 ? (
                          meetingSummaryData.key_takeaways.map(
                            (takeaway, index) => (
                              <li
                                key={`takeaway-${index}`}
                                className="text-xs text-muted-foreground flex items-start gap-2"
                              >
                                <span className="text-teams-icon-DEFAULT">
                                  â€¢
                                </span>
                                <span>{takeaway}</span>
                              </li>
                            )
                          )
                        ) : (
                          <li className="text-xs text-muted-foreground">
                            No key takeaways recorded for this meeting.
                          </li>
                        )}
                      </ul>
                    </div>

                    <div className="mb-4">
                      <div className="flex items-center gap-2 mb-2">
                        <MessageSquare className="w-4 h-4 text-teams-icon-DEFAULT" />
                        <h3 className="text-xs font-medium">
                          Topics Discussed
                        </h3>
                      </div>
                      <ul className="pl-6 space-y-1">
                        {meetingSummaryData.topics_discussed?.length > 0 ? (
                          meetingSummaryData.topics_discussed.map(
                            (topic, index) => (
                              <li
                                key={`topic-${index}`}
                                className="text-xs text-muted-foreground flex items-start gap-2"
                              >
                                <span className="text-teams-icon-DEFAULT">
                                  â€¢
                                </span>
                                <span>{topic}</span>
                              </li>
                            )
                          )
                        ) : (
                          <li className="text-xs text-muted-foreground">
                            No topics recorded for this meeting.
                          </li>
                        )}
                      </ul>
                    </div>

                    <div className="mb-4">
                      <div className="flex items-center gap-2 mb-2">
                        <AlertCircle className="w-4 h-4 text-teams-icon-DEFAULT" />
                        <h3 className="text-xs font-medium">
                          Pain Points & Outcomes
                        </h3>
                      </div>
                      <div className="pl-6 grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                          <h4 className="text-xs font-medium text-muted-foreground mb-2">
                            Pain Points
                          </h4>
                          <ul className="space-y-1">
                            {meetingSummaryData.pain_points_and_outcomes
                              ?.pain_points?.length > 0 ? (
                              meetingSummaryData.pain_points_and_outcomes.pain_points.map(
                                (point, index) => (
                                  <li
                                    key={`pain-${index}`}
                                    className="text-xs text-muted-foreground flex items-start gap-2"
                                  >
                                    <span style={{ color: COLORS.STATUS.WARNING }}>•</span>
                                    <span>{point}</span>
                                  </li>
                                )
                              )
                            ) : (
                              <li className="text-xs text-muted-foreground">
                                No pain points identified
                              </li>
                            )}
                          </ul>
                        </div>
                        <div>
                          <h4 className="text-xs font-medium text-muted-foreground mb-2">
                            Desired Outcomes
                          </h4>
                          <ul className="space-y-1">
                            {meetingSummaryData.pain_points_and_outcomes
                              ?.desired_outcomes?.length > 0 ? (
                              meetingSummaryData.pain_points_and_outcomes.desired_outcomes.map(
                                (outcome, index) => (
                                  <li
                                    key={`outcome-${index}`}
                                    className="text-xs text-muted-foreground flex items-start gap-2"
                                  >
                                    <span style={{ color: COLORS.STATUS.SUCCESS }}>•</span>
                                    <span>{outcome}</span>
                                  </li>
                                )
                              )
                            ) : (
                              <li className="text-xs text-muted-foreground">
                                No desired outcomes identified
                              </li>
                            )}
                          </ul>
                        </div>
                      </div>
                    </div>

                    <div className="mb-4">
                      <div className="flex items-center gap-2 mb-2">
                        <Clock3 className="w-4 h-4 text-teams-icon-DEFAULT" />
                        <h3 className="text-xs font-medium">
                          Timeline & Urgency
                        </h3>
                      </div>
                      <div className="pl-6 grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                          <h4 className="text-xs font-medium text-muted-foreground mb-2">
                            Timeline
                          </h4>
                          {meetingSummaryData.timeline_and_urgency?.timeline ? (
                            <p className="text-xs text-muted-foreground">
                              {meetingSummaryData.timeline_and_urgency.timeline}
                            </p>
                          ) : (
                            <p className="text-xs text-muted-foreground">
                              No timeline information available
                            </p>
                          )}
                        </div>
                        <div>
                          <h4 className="text-xs font-medium text-muted-foreground mb-2">
                            Urgency
                          </h4>
                          {meetingSummaryData.timeline_and_urgency?.urgency ? (
                            <p className="text-xs text-muted-foreground">
                              {meetingSummaryData.timeline_and_urgency.urgency}
                            </p>
                          ) : (
                            <p className="text-xs text-muted-foreground">
                              No urgency information available
                            </p>
                          )}
                        </div>
                      </div>
                    </div>

                    {meetingSummaryData.sentiment_analysis && (
                      <div className="mb-4">
                        <div className="flex items-center gap-2 mb-2">
                          <ThumbsUp className="w-4 h-4 text-teams-icon-DEFAULT" />
                          <h3 className="text-xs font-medium">
                            Sentiment Analysis
                          </h3>
                        </div>
                        <div className="pl-6 bg-muted/50 p-3 rounded-md">
                          <div className="flex items-center gap-2 mb-3">
                            <span
                              className={`text-xs px-2 py-0.5 rounded-full ${
                                meetingSummaryData.sentiment_analysis
                                  .sentiment === "positive"
                                  ? getStatusBadgeClasses('success')
                                  : meetingSummaryData.sentiment_analysis
                                      .sentiment === "negative"
                                  ? getStatusBadgeClasses('error')
                                  : getStatusBadgeClasses('warning')
                              }`}
                            >
                              {meetingSummaryData.sentiment_analysis.sentiment}
                            </span>
                            <span className="text-xs text-muted-foreground">
                              Emotion Level:{" "}
                              {meetingSummaryData.sentiment_analysis
                                .emotion_level || "0"}
                              %
                            </span>
                          </div>

                          {meetingSummaryData.sentiment_analysis
                            .emotion_level && (
                            <div className="w-full bg-muted rounded-full h-2 mb-3">
                              <div
                                className={`h-2 rounded-full ${
                                  meetingSummaryData.sentiment_analysis
                                    .sentiment === "positive"
                                    ? "bg-green-500"
                                    : meetingSummaryData.sentiment_analysis
                                        .sentiment === "negative"
                                    ? "bg-red-500"
                                    : "bg-amber-500"
                                }`}
                                style={{
                                  width: `${Math.min(
                                    parseInt(
                                      meetingSummaryData.sentiment_analysis
                                        .emotion_level
                                    ) || 0,
                                    100
                                  )}%`,
                                }}
                              ></div>
                            </div>
                          )}

                          {meetingSummaryData.sentiment_analysis.details && (
                            <p className="text-xs text-muted-foreground">
                              {meetingSummaryData.sentiment_analysis.details}
                            </p>
                          )}
                        </div>
                      </div>
                    )}

                    <div className="mb-4">
                      <div className="flex items-center gap-2 mb-2">
                        <Users className="w-4 h-4 text-teams-icon-DEFAULT" />
                        <h3 className="text-xs font-medium">Stakeholders</h3>
                      </div>
                      <div className="pl-6">
                        {meetingSummaryData?.stakeholders?.length > 0 ? (
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                            {meetingSummaryData.stakeholders.map(
                              (stakeholder, index) => (
                                <div
                                  key={`stakeholder-${index}`}
                                  className="flex items-center gap-2 bg-muted/50 p-2 rounded-md"
                                >
                                  <div className="h-8 w-8 rounded-full bg-teams-icon-DEFAULT/20 flex items-center justify-center text-teams-icon-DEFAULT font-medium text-sm">
                                    {stakeholder.name
                                      .split(" ")
                                      .map((n) => n[0])
                                      .join("")}
                                  </div>
                                  <div>
                                    <p className="text-xs font-medium">
                                      {stakeholder.name}
                                    </p>
                                    <p className="text-xs text-muted-foreground">
                                      {stakeholder.role || "Role not specified"}
                                    </p>
                                  </div>
                                </div>
                              )
                            )}
                          </div>
                        ) : (
                          <p className="text-xs text-muted-foreground">
                            No stakeholders identified
                          </p>
                        )}
                      </div>
                    </div>

                    <div className="mb-4">
                      <div className="flex items-center gap-2 mb-2">
                        <ListChecks className="w-4 h-4 text-teams-icon-DEFAULT" />
                        <h3 className="text-xs font-medium">Next Steps</h3>
                      </div>
                      <div className="pl-6 space-y-2">
                        {meetingSummaryData.next_steps &&
                        Object.keys(meetingSummaryData.next_steps).length >
                          0 ? (
                          Object.entries(meetingSummaryData.next_steps).map(
                            ([key, value], index) => (
                              <div
                                key={`next-step-${index}`}
                                className="text-xs"
                              >
                                <span className="font-medium">{key}:</span>{" "}
                                <span className="text-muted-foreground">
                                  {value}
                                </span>
                              </div>
                            )
                          )
                        ) : (
                          <div className="text-xs text-muted-foreground">
                            No next steps available
                          </div>
                        )}
                      </div>
                    </div>

                    <div className="mb-4">
                      <div className="flex items-center gap-2 mb-2">
                        <CheckCircle2 className="w-4 h-4 text-teams-icon-DEFAULT" />
                        <h3 className="text-xs font-medium">Action Items</h3>
                      </div>
                      <div className="pl-6">
                        {meetingSummaryData?.action_item?.length > 0 ? (
                          <div className="space-y-3">
                            {meetingSummaryData.action_item.map(
                              (item, index) => (
                                <div
                                  key={`action-${index}`}
                                  className="bg-muted/50 p-3 rounded-md"
                                >
                                  <p className="text-xs font-medium mb-1">
                                    {item.task}
                                  </p>
                                  {item.sentence && (
                                    <p className="text-xs text-muted-foreground italic">
                                      "{item.sentence}"
                                    </p>
                                  )}
                                </div>
                              )
                            )}
                          </div>
                        ) : (
                          <p className="text-xs text-muted-foreground">
                            No action items identified
                          </p>
                        )}
                      </div>
                    </div>

                    {meetingSummaryData?.small_talk?.length > 0 && (
                      <div className="mb-4">
                        <div className="flex items-center gap-2 mb-2">
                          <MessageSquare className="w-4 h-4 text-teams-icon-DEFAULT" />
                          <h3 className="text-xs font-medium">Small Talk</h3>
                        </div>
                        <div className="pl-6 space-y-3">
                          {meetingSummaryData.small_talk.map((talk, index) => (
                            <div
                              key={`small-talk-${index}`}
                              className="bg-muted/50 p-3 rounded-md"
                            >
                              {talk.topic && (
                                <div className="flex items-center gap-1 mb-2">
                                  <span className="text-xs bg-teams-icon-DEFAULT/10 text-teams-icon-DEFAULT px-2 py-0.5 rounded-full">
                                    {talk.topic}
                                  </span>
                                  {talk.sentiment && (
                                    <span
                                      className={`text-xs px-2 py-0.5 rounded-full ${
                                        talk.sentiment === "positive"
                                          ? getStatusBadgeClasses('success')
                                          : talk.sentiment === "negative"
                                          ? getStatusBadgeClasses('error')
                                          : getStatusBadgeClasses('warning')
                                      }`}
                                    >
                                      {talk.sentiment}
                                    </span>
                                  )}
                                </div>
                              )}
                              <div className="space-y-2">
                                {talk.question && (
                                  <div className="flex items-start gap-2">
                                    <div className="h-6 w-6 rounded-full bg-teams-icon-DEFAULT/20 flex items-center justify-center text-teams-icon-DEFAULT font-medium text-xs shrink-0 mt-0.5">
                                      Q
                                    </div>
                                    <p className="text-xs">{talk.question}</p>
                                  </div>
                                )}
                                {talk.answer && (
                                  <div className="flex items-start gap-2">
                                    <div className={`h-6 w-6 rounded-full flex items-center justify-center font-medium text-xs shrink-0 mt-0.5 ${getStatusBadgeClasses('success')}`}>
                                      A
                                    </div>
                                    <p className="text-xs">{talk.answer}</p>
                                  </div>
                                )}
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    {meetingSummaryData?.competitor_talks?.length > 0 && (
                      <div className="mb-4">
                        <div className="flex items-center gap-2 mb-2">
                          <Building2 className="w-4 h-4 text-teams-icon-DEFAULT" />
                          <h3 className="text-xs font-medium">
                            Competitor Mentions
                          </h3>
                        </div>
                        <div className="pl-6 space-y-3">
                          {meetingSummaryData.competitor_talks.map(
                            (competitor, index) => (
                              <div
                                key={`competitor-${index}`}
                                className="bg-muted/50 p-3 rounded-md"
                              >
                                <div className="flex items-center gap-1 mb-2">
                                  <span className={`text-xs px-2 py-0.5 rounded-full ${getStatusBadgeClasses('warning')}`}>
                                    {competitor.competitor_name}
                                  </span>
                                </div>
                                <p className="text-xs mb-2">
                                  {competitor.summary}
                                </p>
                                {competitor.talk && (
                                  <p className="text-xs text-muted-foreground italic">
                                    Original mention: "{competitor.talk}"
                                  </p>
                                )}
                              </div>
                            )
                          )}
                        </div>
                      </div>
                    )}

                    {meetingSummaryData.unanswered_questions?.length > 0 && (
                      <div className="mb-4">
                        <div className="flex items-center gap-2 mb-2">
                          <HelpCircle className="w-4 h-4 text-teams-icon-DEFAULT" />
                          <h3 className="text-xs font-medium">
                            Unanswered Questions
                          </h3>
                        </div>
                        <ul className="pl-6 space-y-1">
                          {meetingSummaryData.unanswered_questions.map(
                            (question, index) => (
                              <li
                                key={`question-${index}`}
                                className="text-xs text-muted-foreground flex items-start gap-2"
                              >
                                <span style={{ color: COLORS.STATUS.WARNING }}>•</span>
                                <span>"{question}"</span>
                              </li>
                            )
                          )}
                        </ul>
                      </div>
                    )}
                  </div>
                ) : (
                  <div className="space-y-4">
                    <div className="mb-4">
                      <div className="flex items-center gap-2 mb-2">
                        <Target className="w-4 h-4 text-teams-icon-DEFAULT" />
                        <h3 className="text-xs font-medium">Meeting Purpose</h3>
                      </div>
                      <div className="pl-6">
                        <p className="text-xs text-muted-foreground">
                          Discussion related to {selectedPastMeeting.subject}
                        </p>
                      </div>
                    </div>

                    <div className="mb-4">
                      <div className="flex items-center gap-2 mb-2">
                        <CheckCircle2 className="w-4 h-4 text-teams-icon-DEFAULT" />
                        <h3 className="text-xs font-medium">Key Takeaways</h3>
                      </div>
                      <div className="pl-6 text-sm text-muted-foreground">
                        No key takeaways recorded for this past meeting.
                      </div>
                    </div>

                    <div className="mb-4">
                      <div className="flex items-center gap-2 mb-2">
                        <MessageSquare className="w-4 h-4 text-teams-icon-DEFAULT" />
                        <h3 className="text-xs font-medium">
                          Topics Discussed
                        </h3>
                      </div>
                      <div className="pl-6 text-sm text-muted-foreground">
                        No topics recorded for this past meeting.
                      </div>
                    </div>
                  </div>
                )}
              </div> */}

              {/* Success Stories Card */}
              <div className="bg-teams-DEFAULT rounded-lg p-6 border border-teams-divider shadow-sm">
                <h2 className="text-xs font-semibold mb-4 flex items-center gap-2 text-teams-foreground">
                  <Building2 className="w-4 h-4 text-teams-icon-DEFAULT" />
                  Success Stories
                </h2>
                <div className="space-y-4">
                  {companies && companies.length > 0 ? (
                    <SuccessStoriesCard
                      companies={companies}
                      className="p-0 border-0 shadow-none bg-transparent"
                    />
                  ) : (
                    <div className="text-xs text-teams-foreground/70 text-center py-4">
                      <Building2 className="w-12 h-12 text-teams-icon-DEFAULT/30 mx-auto mb-2" />
                      <p>No success stories available for this meeting</p>
                    </div>
                  )}
                </div>
              </div>

              {/* Sound Bites Card */}
              {/* <div className="bg-teams-DEFAULT rounded-lg p-6 border border-teams-divider shadow-sm">
                <h2 className="text-xs font-semibold mb-4 flex items-center gap-2 text-teams-foreground">
                  <Headphones className="w-4 h-4 text-teams-icon-DEFAULT" />
                  Sound Bites
                </h2>
                <div className="space-y-4">
                  {companies && companies.length > 0 ? (
                    <SoundBitesCard
                      companies={companies}
                      className="p-0 border-0 shadow-none bg-transparent"
                    />
                  ) : (
                    <div className="text-xs text-teams-foreground/70 text-center py-4">
                      <Headphones className="w-12 h-12 text-teams-icon-DEFAULT/30 mx-auto mb-2" />
                      <p>No sound bites available for this meeting</p>
                    </div>
                  )}
                </div>

                <CardActions cardName="Sound Bites" />
              </div> */}

              {/* Past Playbooks Card moved to main MeetingDetail cards section */}
            </div>
          </DialogContent>
        </Dialog>
      )}

      {/* Deal Creation Modal */}
      <Dialog open={showDealModal} onOpenChange={setShowDealModal}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Create Deal from Meeting</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-4">
            {/* Deal Name */}
            <div className="space-y-2">
              <label className="text-xs font-medium">
                Deal Name <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                className="w-full p-2 rounded-lg bg-muted border border-input focus:outline-none focus:ring-2 focus:ring-teams-icon-DEFAULT text-sm"
                value={dealFormData.name}
                onChange={(e) =>
                  setDealFormData({ ...dealFormData, name: e.target.value })
                }
                placeholder="Enter deal name"
              />
            </div>

            {/* Amount */}
            <div className="space-y-2">
              <label className="text-xs font-medium">Amount</label>
              <input
                type="number"
                className="w-full p-2 rounded-lg bg-muted border border-input focus:outline-none focus:ring-2 focus:ring-teams-icon-DEFAULT text-sm"
                value={dealFormData.amount}
                onChange={(e) =>
                  setDealFormData({ ...dealFormData, amount: e.target.value })
                }
                placeholder="Enter deal amount"
              />
            </div>

            {/* Stage */}
            <div className="space-y-2">
              <label className="text-xs font-medium">Stage</label>
              <select
                className="w-full p-2 rounded-lg bg-muted border border-input focus:outline-none focus:ring-2 focus:ring-teams-icon-DEFAULT text-sm"
                value={dealFormData.stage}
                onChange={(e) =>
                  setDealFormData({ ...dealFormData, stage: e.target.value })
                }
              >
                <option value="appointmentscheduled">Appointment Scheduled</option>
                <option value="qualifiedtobuy">Qualified to Buy</option>
                <option value="presentationscheduled">Presentation Scheduled</option>
                <option value="decisionmakerboughtin">Decision Maker Bought In</option>
                <option value="contractsent">Contract Sent</option>
                <option value="closedwon">Closed Won</option>
                <option value="closedlost">Closed Lost</option>
              </select>
            </div>

            {/* Pipeline */}
            <div className="space-y-2">
              <label className="text-xs font-medium">Pipeline</label>
              <input
                type="text"
                className="w-full p-2 rounded-lg bg-muted border border-input focus:outline-none focus:ring-2 focus:ring-teams-icon-DEFAULT text-sm"
                value={dealFormData.pipeline}
                onChange={(e) =>
                  setDealFormData({ ...dealFormData, pipeline: e.target.value })
                }
                placeholder="default"
              />
            </div>

            {/* Close Date */}
            <div className="space-y-2">
              <label className="text-xs font-medium">Close Date</label>
              <input
                type="date"
                className="w-full p-2 rounded-lg bg-muted border border-input focus:outline-none focus:ring-2 focus:ring-teams-icon-DEFAULT text-sm"
                value={dealFormData.closeDate}
                onChange={(e) =>
                  setDealFormData({ ...dealFormData, closeDate: e.target.value })
                }
              />
            </div>

            {/* Description */}
            <div className="space-y-2">
              <label className="text-xs font-medium">Description</label>
              <textarea
                className="w-full p-2 rounded-lg bg-muted border border-input focus:outline-none focus:ring-2 focus:ring-teams-icon-DEFAULT text-sm min-h-[100px]"
                value={dealFormData.description}
                onChange={(e) =>
                  setDealFormData({
                    ...dealFormData,
                    description: e.target.value,
                  })
                }
                placeholder="Enter deal description"
              />
            </div>
          </div>

          {/* Modal Actions */}
          <div className="flex justify-end gap-2 pt-4 border-t">
            <Button
              variant="outline"
              onClick={() => setShowDealModal(false)}
              disabled={isCreatingDeal}
            >
              Cancel
            </Button>
            <Button
              onClick={handleCreateDeal}
              disabled={isCreatingDeal || !dealFormData.name}
              className="bg-teams-icon-DEFAULT hover:bg-teams-icon-hover text-white"
            >
              {isCreatingDeal ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Creating...
                </>
              ) : (
                "Create Deal"
              )}
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Playbook Selection Dialog for Join Meeting and Start Listening */}
      <Dialog open={showJoinPlaybookPicker} onOpenChange={setShowJoinPlaybookPicker}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Select a Playbook</DialogTitle>
          </DialogHeader>
          <p className="text-sm text-muted-foreground mb-4">
            Choose a playbook to use while listening to this meeting.
          </p>
          <div className="space-y-2 max-h-80 overflow-y-auto">
            {effectivePlaybooks.map((playbook) => (
              <button
                key={playbook.id}
                className="w-full text-left p-3 rounded-lg border border-input hover:border-teams-icon-DEFAULT hover:bg-muted transition-colors"
                onClick={() => handleJoinMeetingAndListen(playbook)}
              >
                <p className="font-medium text-sm">{playbook.name}</p>
                {playbook.description && (
                  <p className="text-xs text-muted-foreground mt-1 line-clamp-2">
                    {playbook.description}
                  </p>
                )}
              </button>
            ))}
          </div>
          <div className="flex justify-end pt-2">
            <Button
              variant="outline"
              onClick={() => setShowJoinPlaybookPicker(false)}
            >
              Cancel
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}

