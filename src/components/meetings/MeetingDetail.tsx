import { useState, useEffect, useCallback, useMemo, useContext, useRef, Fragment } from "react";
import { trackEvent } from "@/utils/analytics";
import {
  useMeetingCache,
  CompanyModel,
  PastMeetingEvent,
  PastPlaybook,
  MeetingDealInfo,
  MeetingSummaryData,
  ExtendedMeetingModel,
} from "./hooks/useMeetingCache";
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
  Plus,
  Copy,
  Check,
  Globe,
  AlertTriangle,
  Maximize2,
} from "lucide-react";
import { UNSAFE_NavigationContext, useNavigate, useParams } from "react-router-dom";
import {
  MeetingModel,
  PlaybookModel,
  MeetingAttendeeModel,
  PlaybookResponseModel,
  RecordingStatusUpdatePayload,
  Personnel,
} from "@/types/index";
import { useWebSocket } from "@/hooks/useWebSocket";
import ChatHeader from "../ChatHeader";
import { API_BASE_URL, API_ENDPOINTS, MEETINGS_DATA_API_BASE_URL, GoLang_API_BASE_URL, CORE_API_BASE_URL } from "@/lib/utils";
import { config } from "@/config/env";
import { toast } from "@/components/ui/use-toast";
import { useCompanyLogo } from "./hooks/useCompanyLogo";
import { Skeleton } from "@/components/ui/skeleton";
import { COLORS, getStatusBadgeClasses } from "@/lib/colors";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogClose,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { SuccessStoriesCard } from "./SuccessStoriesCard";
import { SimilarLostDealsCard } from "./SimilarLostDealsCard";
import { SoundBitesCard } from "./SoundBitesCard";
import { MeetingMediaCard, type MeetingAttendee } from "./MeetingMediaCard";
import PastMeetingsCard from "@/components/cards/PastMeetingsCard";
import PeopleYouKnowCard from "@/components/cards/PeopleYouKnowCard";
import { PlaybookAnswersCard } from "./PlaybookAnswersCard";
import { PlaybookScorecardCard } from "./PlaybookScorecardCard";
import { SimilarWonDealsCard } from "./SimilarWonDealsCard";
import { formatDealSize, formatStage } from "./utils/dealCardUtils";
import "./MeetingDescription.css"; // Import CSS for meeting description HTML content
import { SyncLoader } from "react-spinners";
import CardActions from "../ui/CardActions";
import { extractMeetingUrl, getMeetingProviderInfo } from "@/components/askVivi/home/meetingUtils";
import type { MeetingProviderInfo } from "@/components/askVivi/home/meetingUtils";
import { isWithin15MinWindow, getJoinAvailableTooltip } from "@/components/askVivi/home/agendaUtils";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { getMeetingStatus, type MeetingStatus } from "./utils/meetingStatus";

interface PlaybookOption {
  id: string;
  name: string;
  description: string;
}

interface PlaybookAnalysisItem {
  question_id: string;
  answer_id: string;
  question: string;
  answer: string;
  answer_found: boolean;
  question_asked: boolean;
  sentiment: string;
  playbookName?: string;
}

interface PlaybookAnalysisResponse {
  success: boolean;
  status_code: number;
  message: string;
  data: PlaybookAnalysisItem[];
}

interface MeetingSummaryResponse {
  success: boolean;
  status_code: number;
  message: string;
  data: MeetingSummaryData;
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
        .split(/\n\s*[-•*]|\n\s*\d+\.\s+|\n\s*\[\s*\]\s*/)
        .map((item) => item.trim())
        .filter((item) => item.length > 0);
    }
  }

  // Fallback: look for numbered or bulleted lists in the entire description
  const listItemRegex = /\n\s*[-•*]\s+([^\n]+)|\n\s*\d+\.\s+([^\n]+)/g;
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

// Extract Teams meeting metadata (Meeting ID, Passcode, Need help link) from invitation description
const extractTeamsMeetingMetadata = (
  rawHtml: string,
  decoded: string
): { meetingId?: string; passcode?: string; needHelpUrl?: string } => {
  const out: { meetingId?: string; passcode?: string; needHelpUrl?: string } = {};

  // Strip all HTML tags and normalize whitespace so values wrapped in <strong>/<span> still match
  const plain = decoded
    .replace(/<[^>]+>/g, " ")
    .replace(/ /g, " ")
    .replace(/[ \t]+/g, " ");

  const idMatch = plain.match(/Meeting ID:\s*(\d[\d\s]*?)(?=\s*Passcode|[\r\n]|$)/i);
  if (idMatch?.[1]) out.meetingId = idMatch[1].replace(/\s+/g, " ").trim();

  const passMatch = plain.match(/Passcode:\s*(\S+)/i);
  if (passMatch?.[1]) out.passcode = passMatch[1].trim();

  const helpMatch = rawHtml.match(/<a\b[^>]*href=["']([^"']+)["'][^>]*>\s*Need\s+help\??\s*<\/a>/i);
  if (helpMatch?.[1]) out.needHelpUrl = helpMatch[1];

  return out;
};

// Collapsible HTML block — used by the meeting description fallback. When
// `defaultHidden` is true, the content is hidden entirely until the user clicks
// "Show more"; the toggle is always visible if there is any HTML content.
const CollapsibleHtmlBlock = ({
  html,
  onLinkClick,
  defaultHidden = false,
}: {
  html: string;
  onLinkClick?: (e: React.MouseEvent<HTMLDivElement>) => void;
  defaultHidden?: boolean;
}) => {
  const [expanded, setExpanded] = useState(false);
  // Use the same DOM-based extraction we use for rendering, so the visibility check
  // matches what the user would actually see if they expanded. This is critical for
  // truncated/broken HTML (e.g. unclosed <span>): the regex sees tag bytes as text and
  // would falsely show a toggle, but textContent gives an empty string.
  const domTextLength = (() => {
    if (typeof document === "undefined" || !html) return 0;
    const tmp = document.createElement("div");
    tmp.innerHTML = html;
    return (tmp.textContent || "")
      .replace(/_{3,}/g, "")
      .replace(/[-=*]{3,}/g, "")
      .replace(/[|·•—]+/g, "")
      .replace(/https?:\/\/\S+/gi, "")
      .replace(/\s+/g, "")
      .trim().length;
  })();
  if (domTextLength < 3) return null;
  // Legacy regex-based stripping kept for backwards-compat — unused for the gating decision.
  const visibleText = (html || "")
    .replace(/<[^>]+>/g, " ")
    .replace(/ |&nbsp;/gi, " ")
    .replace(/_{3,}/g, " ")
    .replace(/[-=*]{3,}/g, " ")
    .replace(/https?:\/\/\S+/gi, " ")
    .replace(/[|·•—]+/g, " ")
    .replace(/\s+/g, " ")
    .trim();
  const hasContent = visibleText.length >= 3;

  if (!hasContent) return null;

  if (!defaultHidden) {
    return (
      <div
        className="text-xs text-muted-foreground mt-3 meeting-description overflow-hidden break-words"
        dangerouslySetInnerHTML={{ __html: html }}
        onClick={onLinkClick}
      />
    );
  }

  // Build a plain-text view using the browser's HTML parser so we get actual rendered
  // text content (not literal tag strings that show up when descriptions contain escaped HTML).
  const plainText = (() => {
    if (typeof document === "undefined" || !html) return "";
    const tmp = document.createElement("div");
    tmp.innerHTML = html;
    tmp.querySelectorAll("br").forEach((br) => br.replaceWith("\n"));
    tmp.querySelectorAll("div, p, li, tr, h1, h2, h3, h4, h5, h6").forEach((el) => {
      el.append("\n");
    });
    const text = (tmp.textContent || "").replace(/ /g, " ");
    return text
      .replace(/[ \t]+/g, " ")
      .replace(/\n[ \t]+/g, "\n")
      .replace(/\n{3,}/g, "\n\n")
      .trim();
  })();

  return (
    <div className="mt-3">
      {expanded && (
        <div className="text-xs text-muted-foreground whitespace-pre-line break-words mb-1">
          {plainText}
        </div>
      )}
      <button
        type="button"
        onClick={() => setExpanded((v) => !v)}
        className="inline-flex items-center gap-1 text-[11px] text-teams-icon-DEFAULT hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded"
      >
        {expanded ? (
          <>
            <ChevronUp className="w-3 h-3" />
            Show less
          </>
        ) : (
          <>
            <ChevronDown className="w-3 h-3" />
            Show more
          </>
        )}
      </button>
    </div>
  );
};

// Strip a sender-signature preamble (name / title / company / phone) that often
// sits at the top of an invite description before the Teams/Zoom/etc. block.
// Only strips when the content after the first <hr> or underscore-divider clearly
// belongs to a meeting block — otherwise leaves the description untouched.
const stripSignaturePreamble = (html: string): string => {
  const dividerRegex = /<hr\b[^>]*>|_{5,}/i;
  const match = html.match(dividerRegex);
  let result = html;
  if (match && match.index !== undefined) {
    const after = html.slice(match.index + match[0].length);
    if (/Microsoft\s*Teams|Meeting\s*ID|Passcode|Zoom\s*Meeting|Google\s*Meet|Webex|Join\s*on\s*your/i.test(after)) {
      result = after;
    }
  }
  // Also strip leading "Microsoft Teams meeting" / "Microsoft Teams Need help?…" header line(s)
  result = result.replace(
    /^\s*(?:<[^>]+>\s*)*Microsoft\s+Teams(?:\s+meeting)?(?:\s+Need\s+help\??)?\s*(?:<\/[^>]+>\s*)*(?:<br\s*\/?>\s*)*/i,
    ""
  );
  return result;
};

// Strip meeting join links from description HTML so they can be replaced with a button
const stripMeetingJoinLinks = (html: string): string => {
  // Remove <a> tags whose href contains meeting provider domains
  let result = html.replace(
    /<a\b[^>]*href=["'][^"']*(?:teams\.microsoft\.com|zoom\.us|meet\.google\.com|webex|gotomeeting|chime\.aws)[^"']*["'][^>]*>[\s\S]*?<\/a>/gi,
    ""
  );
  // Remove bare meeting URLs not wrapped in an anchor
  result = result.replace(
    /https?:\/\/(?:teams\.microsoft\.com|[^\s]*?zoom\.us|meet\.google\.com|[^\s]*?webex[^\s]*|[^\s]*?gotomeeting[^\s]*|[^\s]*?chime\.aws)[^\s<>"]*/gi,
    ""
  );
  // Clean up "Join:" label lines left behind
  result = result.replace(/Join:\s*(<br\s*\/?>)*/gi, "");
  return result;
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
  const formattedEndTime = meeting.end
    ? (() => {
        try {
          const d = new Date(meeting.end);
          return isNaN(d.getTime())
            ? ""
            : d.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit", hour12: true });
        } catch {
          return "";
        }
      })()
    : "";

  return (
    <div
      className="p-3 rounded-lg bg-[#292929] border border-input hover:border-teams-icon-DEFAULT transition-colors cursor-pointer"
      onClick={onClick}
    >
      <div className="flex items-center justify-between mb-2">
        <h3 className="font-medium text-sm">{meeting.subject}</h3>
        <span className="text-xs text-muted-foreground">{formattedDate}</span>
      </div>

      <div className="flex items-center gap-2 text-xs text-muted-foreground mb-2">
        <Clock className="w-3 h-3" />
        <span>{formattedTime}{formattedEndTime ? ` – ${formattedEndTime}` : ""}</span>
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

function CompanyCard({ company, onClick }: { company: CompanyModel; onClick: () => void }) {
  const { data: logo } = useCompanyLogo(company.domain, company.linkedin);
  return (
    <div
      className="flex items-center gap-3 p-3 rounded-lg bg-muted border border-input hover:border-teams-icon-DEFAULT transition-colors group cursor-pointer"
      onClick={onClick}
    >
      <div className="w-10 h-10 rounded-md bg-teams-hover flex items-center justify-center overflow-hidden flex-shrink-0 shadow-sm">
        {logo ? (
          <img
            src={logo}
            alt={company.name}
            className="w-full h-full object-contain"
            onError={(e) => { (e.currentTarget as HTMLImageElement).style.display = 'none'; }}
          />
        ) : (
          <Building2 className="w-5 h-5" />
        )}
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-xs font-medium leading-none group-hover:text-teams-icon-DEFAULT transition-colors truncate">
          {company.name}
        </p>
        {company.domain && (
          <div className="flex items-center gap-1 text-xs text-muted-foreground mt-0.5">
            <span className="truncate">{company.domain}</span>
          </div>
        )}
      </div>
    </div>
  );
}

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
  const [meetingCards, setMeetingCards] = useState<Card[]>([]);
  const navigate = useNavigate();
  const { meetingId: routeMeetingId } = useParams();
  const meetingId = meetingIdOverride || routeMeetingId;

  // ===== Cache hook =====
  const {
    meetingDetails: meetingDetailsState,
    meetingSummary: meetingSummaryState,
    meetingDeals: meetingDealsState,
    meetingDealsHasMultiple,
    meetingDealsDefaultId,
    selectedDealId,
    setSelectedDealId,
    companies: companiesState,
    pastMeetings: pastMeetingsState,
    pastPlaybooks: pastPlaybooksState,
    isCachedVisit,
    refreshMeetingSection,
    refreshSummary,
    setSummaryData,
  } = useMeetingCache(meetingId, selectedMeeting);

  // Aliases for backward compatibility with existing JSX — memoized to prevent child re-renders
  const meetingData = meetingDetailsState.data;
  const loading = meetingDetailsState.loading && !meetingDetailsState.data;
  const companies = useMemo(() => companiesState.data || [], [companiesState.data]);
  const meetingSummaryData = meetingSummaryState.data;
  const summaryLoading = meetingSummaryState.loading && !meetingSummaryState.data;
  const meetingDeals = useMemo(() => meetingDealsState.data || [], [meetingDealsState.data]);
  const meetingDealsLoading = meetingDealsState.loading && !meetingDealsState.data;

  // Counter that bumps whenever the user confirms (or cancels) a deal association.
  // Used as a dep of the `associatedDealId` memo so it re-reads localStorage, and
  // as a `key` on the dropdown so a cancelled pick doesn't stay highlighted.
  const [dealAssocVersion, setDealAssocVersion] = useState(0);

  // Whether this meeting has a confirmed deal association in localStorage.
  // Returns the stored deal id only if it still exists in the candidate list.
  const associatedDealId = useMemo(() => {
    if (!meetingId || typeof window === "undefined") return null;
    const stored = localStorage.getItem(`meetingDealAssociation_${meetingId}`);
    if (!stored) return null;
    return meetingDeals.some((d) => d.id === stored) ? stored : null;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [meetingId, meetingDeals, dealAssocVersion]);
  const isDealAssociated = !!associatedDealId;
  const pastMeetings = useMemo(() => pastMeetingsState.data || [], [pastMeetingsState.data]);
  const pastPlaybooks = useMemo(() => pastPlaybooksState.data || [], [pastPlaybooksState.data]);
  const pastPlaybooksLoading = pastPlaybooksState.loading && !pastPlaybooksState.data;

  // Enrich meeting attendees with profile images from pastMeetings eventAttendees
  const enrichedAttendees = useMemo<MeetingAttendee[]>(() => {
    const meeting = selectedMeeting || meetingData;
    if (!meeting?.attendees) return [];

    // Build email → profileimage map from all pastMeetings eventAttendees
    const profileMap = new Map<string, string>();
    for (const pm of pastMeetings) {
      for (const ea of pm.eventAttendees || []) {
        if (ea.profileimage && ea.email) {
          profileMap.set(ea.email.toLowerCase(), ea.profileimage);
        }
      }
    }

    return meeting.attendees.map((att) => ({
      attendeeId: att.attendeeId,
      attendeeName: att.attendeeName,
      attendeeEmail: att.attendeeEmail,
      attendeeRole: att.attendeeRole,
      profileImage: profileMap.get(att.attendeeEmail?.toLowerCase()) || null,
    }));
  }, [selectedMeeting, meetingData, pastMeetings]);

  const [playbookAnswersDirty, setPlaybookAnswersDirty] = useState(false);
  const [showPlaybookAnswerErrors, setShowPlaybookAnswerErrors] = useState(false);
  const navigationContext = useContext(UNSAFE_NavigationContext);

  const [isPlaybookDropdownOpen, setIsPlaybookDropdownOpen] = useState(false);
  const [isDealDropdownOpen, setIsDealDropdownOpen] = useState(false);
  const [selectedPlaybook, setSelectedPlaybook] =
    useState<PlaybookModel | null>(null);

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

  const handleRecordingStatusUpdate = useCallback((payload: RecordingStatusUpdatePayload) => {
    if (payload.changeType !== 'stopped') return;

    const activeCallId = localStorage.getItem('callId');
    if (!activeCallId || payload.callId !== activeCallId) return;
    if (!isRecording) return;

    const id = selectedMeeting?.id || meetingId;
    setIsRecording(false);
    if (id) {
      localStorage.setItem(`recording_${id}`, 'false');
    }
    localStorage.removeItem('callId');

    toast({
      title: 'Recording stopped',
      description: 'Recording was stopped automatically.',
    });
  }, [isRecording, selectedMeeting, meetingId]);

  useWebSocket({ onRecordingStatusUpdate: handleRecordingStatusUpdate });

  // Derive CRM redirect URL and provider icon from the first associated deal that has one
  const meetingCrmDeal = useMemo(() => {
    const dealWithUrl = meetingDeals.find((d) => d.crmRedirectUrl);
    if (!dealWithUrl) return null;
    return { crmRedirectUrl: dealWithUrl.crmRedirectUrl, providerId: dealWithUrl.providerId };
  }, [meetingDeals]);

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

    // Retrieve auth token once  - abort if missing
    const authToken = localStorage.getItem("authToken");
    if (!authToken) {
      toast({
        title: "Auth error",
        description: "Auth token not found  - please login again.",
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
  // State for selected past meeting to display in popup
  const [selectedPastMeeting, setSelectedPastMeeting] =
    useState<PastMeetingEvent | null>(null);
  // State for past meeting summary data
  const [pastMeetingSummaryData, setPastMeetingSummaryData] =
    useState<MeetingSummaryData | null>(null);
  // State for past meeting summary loading
  const [pastMeetingSummaryLoading, setPastMeetingSummaryLoading] =
    useState(false);
  // State for deal creation modal
  const [showDealModal, setShowDealModal] = useState(false);
  const [copiedUrl, setCopiedUrl] = useState(false);
  const [prepModalOpen, setPrepModalOpen] = useState(false);

  // Deal-association (multi-deal meetings): user must pick which deal scopes the prep summary.
  // Persisted to localStorage so the choice survives reloads. "Cannot be undone" — once
  // confirmed for a meeting, the dropdown is replaced by a read-only label.
  // (`dealAssocVersion` is declared above the `associatedDealId` memo.)
  const [dealConfirmOpen, setDealConfirmOpen] = useState(false);
  const [pendingDealId, setPendingDealId] = useState<string | null>(null);
  const [dealAssocSaving, setDealAssocSaving] = useState(false);

  // Meeting Preparation summary (AI-generated). Source: GET {CORE}/B2E4C812?deal_id={dealId}
  // Response: { status, message, data: { id, version, source, summary: PrepSummary, created_at } }
  type PrepActionItem = { text: string; owner: "rep" | "customer"; due_date: string | null };
  type PrepSummary = {
    overview?: string[];
    open_action_items?: PrepActionItem[];
    unanswered_questions?: string[];
    talking_points?: string[];
    watch_outs?: string[];
  };
  const [prepSummary, setPrepSummary] = useState<PrepSummary | null>(null);
  const [prepLoading, setPrepLoading] = useState(false);
  const [extraAgendaItems, setExtraAgendaItems] = useState<string[]>([]);
  const [agendaInput, setAgendaInput] = useState("");
  const [showAgendaInput, setShowAgendaInput] = useState(false);
  const agendaInputWrapperRef = useRef<HTMLDivElement>(null);
  type HighlightItem = { id: string; description: string; timestamp?: string };
  type HighlightsData = {
    decisions_made?: HighlightItem[];
    customer_requirements?: HighlightItem[];
    pricing_discussed?: HighlightItem[];
    risks_and_objections?: HighlightItem[];
    other_key_signals?: HighlightItem[];
  };
  const [apiHighlights, setApiHighlights] = useState<HighlightsData | null>(null);
  const [apiAgendaLoading, setApiAgendaLoading] = useState(false);

  // Close the inline agenda input when the user clicks outside it
  useEffect(() => {
    if (!showAgendaInput) return;
    const handler = (e: MouseEvent) => {
      if (agendaInputWrapperRef.current && !agendaInputWrapperRef.current.contains(e.target as Node)) {
        setShowAgendaInput(false);
        setAgendaInput("");
      }
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, [showAgendaInput]);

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

  // State for My Contacts / People You Know cards
  const [meetingPeopleData, setMeetingPeopleData] = useState<Personnel[] | null>(null);
  const [isMeetingPeopleLoading, setIsMeetingPeopleLoading] = useState(false);
  const [meetingPeopleError, setMeetingPeopleError] = useState<string | null>(null);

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
          next_steps: summaryData.data.next_steps || { my_actions: [], customer_actions: [], unknown_actions: [] },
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

  // Meeting deals are now fetched by useMeetingCache hook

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
        description: "Auth token not found  - please login again.",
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

      // Close modal and refresh meeting -deal association via cache hook
      setShowDealModal(false);
      await refreshMeetingSection("meeting_deals", null);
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
        description: "Auth token not found  - please login again.",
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

  // Meeting summary is now fetched by useMeetingCache hook

  // Fetch My Contacts / People You Know data for the meeting's company domain
  useEffect(() => {
    const domain = companies[0]?.domain;
    if (!domain) return;

    const authToken = localStorage.getItem("authToken") || "";
    if (!authToken) return;

    setIsMeetingPeopleLoading(true);
    setMeetingPeopleError(null);

    fetch(`${GoLang_API_BASE_URL}/43EDAF7F?domain=${encodeURIComponent(domain)}&x-client=saleslife`, {
      headers: { authToken },
    })
      .then((res) => res.json())
      .then((json) => {
        const contacts: Personnel[] = json?.data?.contacts ?? json?.contacts ?? [];
        setMeetingPeopleData(contacts);
      })
      .catch(() => {
        setMeetingPeopleError("Could not load contacts");
      })
      .finally(() => {
        setIsMeetingPeopleLoading(false);
      });
  }, [companies[0]?.domain]);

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
      // Props already supply playbooks (meetings page)  - no need to fetch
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

  // Meeting data and URL change detection are now handled by useMeetingCache hook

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
   * The helper `getPlaybookAnalysisForEvent` is kept completely side-effect free  - it just
   * returns the parsed `PlaybookAnalysisItem[]` so we can compose the data easily.
   */
  // Past playbooks data & company data are now fetched by useMeetingCache hook.
  // When pastPlaybooks arrive, fetch per-event analysis for the UI.
  useEffect(() => {
    if (!pastPlaybooks || pastPlaybooks.length === 0) {
      return;
    }

    let cancelled = false;

    const fetchAllAnalysis = async () => {
      const allAnswers = (
        await Promise.all(
          pastPlaybooks.map(async (event) => {
            try {
              const result = await getPlaybookAnalysisForEvent(event.eventId);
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

      if (!cancelled) {
        setPlaybookAnalysis(allAnswers);
      }
    };

    fetchAllAnalysis();

    return () => {
      cancelled = true;
    };
  }, [pastPlaybooks]);

  const handleRecordClick = async () => {
    const meetingIdForWebSocket = selectedMeeting?.id || meetingId;
    const playbookToUse = selectedPlaybook || (playbooks.length > 0 ? playbooks[0] : null);

    console.log('[recorder deeplink] handleRecordClick entered', { isRecording, hasPlaybook: !!playbookToUse, meetingIdForWebSocket });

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
        // encodeURIComponent on email: gmail-style `+` aliases become spaces in the protocol handler otherwise, silently corrupting auth.
        const url = `saleslifeaiapp://start?email=${encodeURIComponent(
          localStorage.getItem("email") || ""
        )}&token=${authToken}&env=${envCode}`;
        console.log('[recorder deeplink] MeetingDetail Start Listening →', url.replace(/token=[^&]+/, 'token=<redacted>'));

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

        // Clear callId so late WebSocket "stopped" events from the just-ended
        // session can't match localStorage.callId after the user clicks Start
        // again — that race was silently killing the second start.
        localStorage.removeItem("callId");

        // When stopping, we don't close the playbook panel
        // Just update the recording state in localStorage
        const id = selectedMeeting?.id || meetingId;
        if (id) {
          localStorage.setItem(`recording_${id}`, "false");

          // Refresh meeting summary via the cache hook after stopping recording
          refreshMeetingSection("meeting_summary", null).catch((error) => {
            console.error("Error refreshing meeting summary:", error);
          });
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
  const handleMeetingPersonClick = (person: Personnel) => {
    if (person.id) {
      navigate(`/c/${person.id}`);
    }
  };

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

  // Determine if this is a past meeting (hide Join Meeting + Playbook cards)
  const isPastMeeting = meeting?.endtime
    ? new Date(meeting.endtime) < new Date()
    : meeting?.starttime
    ? new Date(meeting.starttime) < new Date()
    : false;

  // Fetch meeting highlights (Agenda data) for past meetings only.
  // GET {CORE}/A3F72B01?callID={meetingId}
  // Response: { success, status_code, message, data: { decisions_made, customer_requirements, pricing_discussed, risks_and_objections, other_key_signals } }
  useEffect(() => {
    if (!isPastMeeting || !meetingId) {
      setApiHighlights(null);
      return;
    }
    const token = localStorage.getItem("authToken") || "";
    if (!token) return;
    const controller = new AbortController();
    setApiAgendaLoading(true);
    fetch(`${CORE_API_BASE_URL}/A3F72B01?callID=${meetingId}`, {
      method: "GET",
      headers: { accept: "application/json", authToken: token },
      signal: controller.signal,
    })
      .then((r) => (r.ok ? r.json() : null))
      .then((res) => {
        const d = (res && res.data) || {};
        setApiHighlights({
          decisions_made: Array.isArray(d.decisions_made) ? d.decisions_made : [],
          customer_requirements: Array.isArray(d.customer_requirements) ? d.customer_requirements : [],
          pricing_discussed: Array.isArray(d.pricing_discussed) ? d.pricing_discussed : [],
          risks_and_objections: Array.isArray(d.risks_and_objections) ? d.risks_and_objections : [],
          other_key_signals: Array.isArray(d.other_key_signals) ? d.other_key_signals : [],
        });
      })
      .catch(() => {
        setApiHighlights({});
      })
      .finally(() => setApiAgendaLoading(false));
    return () => controller.abort();
  }, [isPastMeeting, meetingId]);

  // Fetch AI Meeting Preparation summary for upcoming/in-progress meetings.
  // GET {CORE}/B2E4C812?deal_id={selectedDealId}
  // Response: { status, message, data: { id, version, source, summary: PrepSummary, created_at } }
  useEffect(() => {
    if (isPastMeeting || !selectedDealId) {
      setPrepSummary(null);
      return;
    }
    const token = localStorage.getItem("authToken") || "";
    if (!token) return;
    const controller = new AbortController();
    setPrepLoading(true);
    fetch(`${CORE_API_BASE_URL}/B2E4C812?deal_id=${selectedDealId}`, {
      method: "GET",
      headers: { accept: "application/json", authToken: token },
      signal: controller.signal,
    })
      .then((r) => (r.ok ? r.json() : null))
      .then((res) => {
        const summary = (res && res.data && res.data.summary) || null;
        setPrepSummary(summary);
      })
      .catch(() => {
        setPrepSummary(null);
      })
      .finally(() => setPrepLoading(false));
    return () => controller.abort();
  }, [isPastMeeting, selectedDealId]);

  // Derive the meeting join URL from description / onlineMeetingLink
  const meetingJoinUrl = extractMeetingUrl(
    meeting?.description || "",
    meeting?.onlineMeetingLink
  );
  const meetingProviderInfo = meetingJoinUrl ? getMeetingProviderInfo(meetingJoinUrl) : null;

  // SAL-102: only enable join buttons within 15 min of meeting start through meeting end
  const joinable = isWithin15MinWindow(meeting?.starttime, meeting?.endtime);
  const joinTooltip = joinable ? undefined : getJoinAvailableTooltip(meeting?.starttime);

  // Meeting status badge (computed once at page load)
  const meetingStatus = getMeetingStatus(meeting?.starttime, meeting?.endtime);
  const statusBadgeClass: Record<MeetingStatus, string> = {
    upcoming: "bg-muted text-muted-foreground border-muted-foreground/20",
    "starting-soon": "bg-yellow-500/20 text-yellow-600 border-yellow-500/30",
    live: "bg-green-500/20 text-green-600 border-green-500/30",
    completed: "bg-[#444491] text-white border-[#444491]",
  };
  const statusLabel: Record<MeetingStatus, string> = {
    upcoming: "Upcoming",
    "starting-soon": "Starting Soon",
    live: "Live",
    completed: "Completed",
  };

  // Pre-compute agenda items for use in header and standalone Agenda card
  const agendaItems = meeting ? extractAgendaItems(meeting.description) : [];

  // "Join Meeting and Start Listening" – opens meeting URL, triggers deep link + backend APIs
  const handleJoinMeetingAndListen = async (playbookOverride?: PlaybookModel, skipJoin?: boolean) => {
    const playbookToUse = playbookOverride || selectedPlaybook || (effectivePlaybooks.length === 1 ? effectivePlaybooks[0] : null);

    console.log('[recorder deeplink] handleJoinMeetingAndListen entered', {
      isRecording,
      hasPlaybookOverride: !!playbookOverride,
      hasSelectedPlaybook: !!selectedPlaybook,
      effectivePlaybooksCount: effectivePlaybooks.length,
      resolvedPlaybook: playbookToUse?.id ?? null,
      skipJoin: !!skipJoin,
    });

    // If user has >1 playbook and none selected yet, show picker
    if (!playbookToUse && effectivePlaybooks.length > 1) {
      console.log('[recorder deeplink] → showing playbook picker, no deeplink fired');
      setShowJoinPlaybookPicker(true);
      return;
    }

    if (!playbookToUse) {
      console.log('[recorder deeplink] → no playbook available, no deeplink fired');
      toast({
        title: "No playbooks available",
        description: "Please add or load a playbook before starting listening.",
        variant: "destructive",
      });
      return;
    }

    // Open the meeting URL in a popup window (skipped for "Listen only" mode)
    if (!skipJoin && meetingJoinUrl) {
      const w = 900, h = 700;
      const left = Math.round(window.screenX + (window.outerWidth - w) / 2);
      const top = Math.round(window.screenY + (window.outerHeight - h) / 2);
      window.open(meetingJoinUrl, "meeting_join", `width=${w},height=${h},left=${left},top=${top},resizable=yes,scrollbars=yes`);
    }

    // Select the playbook if not already selected
    if (!selectedPlaybook || selectedPlaybook.id !== playbookToUse.id) {
      setSelectedPlaybook(playbookToUse);
      const id = selectedMeeting?.id || meetingId;
      if (id) localStorage.setItem(`playbook_${id}`, playbookToUse.id);
    }

    // Re-fire the deeplink + setup unconditionally. The previous `if (!isRecording)`
    // guard silently blocked recovery when the recorder app failed to open: the user
    // clicks once → isRecording flips true → recorder doesn't actually launch → next
    // click no-ops because isRecording is still true. setIsRecording/setItem/window.open
    // are idempotent; trackEvent + API call running twice is acceptable noise compared
    // to leaving the user stranded.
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
      skip_join: !!skipJoin,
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
    // encodeURIComponent on email: gmail-style `+` aliases become spaces in the protocol handler otherwise, silently corrupting auth.
    const deepLinkUrl = `saleslifeaiapp://start?email=${encodeURIComponent(
      localStorage.getItem("email") || ""
    )}&token=${authToken}&env=${envCode}`;
    console.log('[recorder deeplink] MeetingDetail Join & Listen →', deepLinkUrl.replace(/token=[^&]+/, 'token=<redacted>'));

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
      const w = 900, h = 700;
      const left = Math.round(window.screenX + (window.outerWidth - w) / 2);
      const top = Math.round(window.screenY + (window.outerHeight - h) / 2);
      window.open(meetingJoinUrl, "meeting_join", `width=${w},height=${h},left=${left},top=${top},resizable=yes,scrollbars=yes`);
    }
  };

  // Log the resolved meeting data
  console.log(
    `MeetingDetail - Resolved meeting: ${meeting ? `id=${meeting.id}, subject=${meeting.subject}` : "undefined"
    }`
  );

  // Show loading state — mirrors the live layout (page heading → full-width hero → 3 flex columns)
  if (loading) {
    const card = "w-full min-w-0 bg-card rounded-lg p-4 border border-input";
    return (
      <div className="flex-1 flex flex-col h-full bg-teams overflow-hidden">
        <ChatHeader
          chatName="Loading Meeting..."
          onToggleDetails={onToggleDetails}
          onToggleMeetingList={onToggleMeetingList}
          isMeetingListCollapsed={isMeetingListCollapsed}
        />
        <div className="flex-1 overflow-y-auto p-4 min-w-0">
          <div className="w-full min-w-0">
            {/* Page heading: "Meeting Preparation: <subject>" */}
            <Skeleton className="h-6 w-72 mb-4 rounded" />

            {/* Full-width hero card */}
            <div className={`${card} mb-4`}>
              <div className="flex items-center justify-between gap-4 flex-wrap">
                <div className="flex-1 min-w-0 space-y-2">
                  <div className="flex items-center gap-2 flex-wrap">
                    <Skeleton className="h-5 w-80 rounded" />
                    <Skeleton className="h-4 w-16 rounded-full" />
                  </div>
                  <Skeleton className="h-9 w-full max-w-xl rounded-md" />
                </div>
                <div className="flex flex-col gap-1.5 flex-shrink-0 min-w-[130px]">
                  <Skeleton className="h-8 w-full rounded-md" />
                  <div className="flex gap-1.5">
                    <Skeleton className="h-7 flex-1 rounded-md" />
                    <Skeleton className="h-7 flex-1 rounded-md" />
                  </div>
                </div>
                <Skeleton className="h-7 w-7 rounded-md flex-shrink-0" />
              </div>
            </div>

            {/* 3 flex columns: narrow | wide | narrow */}
            <div className="flex flex-col lg:flex-row gap-4 items-start w-full min-w-0">
              {/* Left column — Agenda + Attendees */}
              <div className="lg:basis-[22%] lg:flex-shrink-0 w-full flex flex-col gap-4 min-w-0">
                {/* Agenda skeleton */}
                <div className={card}>
                  <div className="flex items-center gap-2 mb-3">
                    <Skeleton className="h-4 w-4 rounded" />
                    <Skeleton className="h-3 w-16" />
                  </div>
                  <div className="space-y-2">
                    <Skeleton className="h-3 w-full" />
                    <Skeleton className="h-3 w-4/5" />
                    <Skeleton className="h-3 w-3/5" />
                  </div>
                </div>
                {/* Attendees skeleton */}
                <div className={card}>
                  <div className="flex items-center gap-2 mb-3">
                    <Skeleton className="h-4 w-4 rounded" />
                    <Skeleton className="h-3 w-20" />
                    <Skeleton className="h-3 w-12 ml-auto" />
                  </div>
                  <div className="flex flex-col gap-2">
                    {Array.from({ length: 2 }).map((_, i) => (
                      <div key={`att-skel-${i}`} className="flex items-center gap-3 p-3 rounded-lg bg-muted border border-input">
                        <Skeleton className="w-10 h-10 rounded-full" />
                        <div className="flex-1 space-y-2">
                          <Skeleton className="h-3 w-2/3" />
                          <Skeleton className="h-2.5 w-5/6" />
                        </div>
                      </div>
                    ))}
                  </div>
                  <Skeleton className="h-6 w-24 mt-3 rounded-md" />
                </div>
              </div>

              {/* Middle column — Meeting Prep / Summary + Playbook Answers */}
              <div className="lg:flex-1 lg:min-w-0 w-full flex flex-col gap-4">
                {/* Meeting Preparation / Summary skeleton */}
                <div className={card}>
                  <div className="flex items-center gap-2 mb-3">
                    <Skeleton className="h-4 w-4 rounded" />
                    <Skeleton className="h-3 w-32" />
                  </div>
                  <div className="space-y-2">
                    <Skeleton className="h-4 w-1/2 rounded" />
                    <Skeleton className="h-3 w-full" />
                    <Skeleton className="h-3 w-11/12" />
                    <Skeleton className="h-3 w-10/12" />
                    <Skeleton className="h-3 w-8/12" />
                  </div>
                </div>
                {/* Playbook Answers skeleton */}
                <div className={card}>
                  <div className="flex items-center justify-between mb-3">
                    <Skeleton className="h-4 w-32" />
                    <Skeleton className="h-3 w-24" />
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    <div className="space-y-2">
                      {Array.from({ length: 4 }).map((_, i) => (
                        <Skeleton key={`pb-stage-${i}`} className="h-7 w-full rounded-md" />
                      ))}
                    </div>
                    <div className="space-y-3">
                      <Skeleton className="h-4 w-1/3" />
                      <div className="space-y-2 p-3 rounded-md border border-input">
                        <Skeleton className="h-3 w-3/4" />
                        <Skeleton className="h-8 w-full rounded-md" />
                      </div>
                      <div className="space-y-2 p-3 rounded-md border border-input">
                        <Skeleton className="h-3 w-2/3" />
                        <Skeleton className="h-8 w-full rounded-md" />
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Right column — Deals, Past Meetings, Similar deals */}
              <div className="lg:basis-[22%] lg:flex-shrink-0 w-full flex flex-col gap-4 min-w-0">
                <div className={card}>
                  <Skeleton className="h-3 w-12 mb-3" />
                  <Skeleton className="h-8 w-full rounded-md" />
                </div>
                <div className={card}>
                  <div className="flex items-center gap-2 mb-3">
                    <Skeleton className="h-4 w-4 rounded" />
                    <Skeleton className="h-3 w-24" />
                  </div>
                  <div className="space-y-3">
                    {Array.from({ length: 2 }).map((_, i) => (
                      <div key={`pm-skel-${i}`} className="space-y-2 p-3 rounded-md border border-input">
                        <Skeleton className="h-3 w-3/4" />
                        <Skeleton className="h-2.5 w-1/2" />
                      </div>
                    ))}
                  </div>
                </div>
                <div className={card}>
                  <Skeleton className="h-3 w-32 mb-3" />
                  <Skeleton className="h-3 w-full" />
                </div>
                <div className={card}>
                  <Skeleton className="h-3 w-32 mb-3" />
                  <Skeleton className="h-3 w-full" />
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
            {meetingId ? (
              <p className="text-sm font-medium text-muted-foreground">Meeting not found</p>
            ) : (
              <div className="flex flex-col items-center justify-center gap-4">
                <Calendar className="w-12 h-12 text-muted-foreground opacity-50" />
                <h3 className="text-xs font-medium">No Meeting Selected</h3>
                <p className="text-muted-foreground max-w-md">
                  Please select a meeting from the list to view its details.
                </p>
              </div>
            )}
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
          subtitle={
            companies && companies.length > 0 ? (
              <div className="flex items-center gap-2 text-[11px] text-muted-foreground flex-wrap">
                {companies.slice(0, 3).map((company, idx) => (
                  <Fragment key={`${company.id || company.name}-${idx}`}>
                    {idx > 0 && <span className="opacity-40">·</span>}
                    <button
                      type="button"
                      onClick={() => handleCompanyClick(company)}
                      className="hover:text-teams-icon-DEFAULT hover:underline whitespace-nowrap"
                    >
                      {company.name}
                    </button>
                    {company.domain && (
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          const url = company.domain!.startsWith("http") ? company.domain! : `https://${company.domain}`;
                          window.open(url, "company_window", "noopener,noreferrer,width=1024,height=768");
                        }}
                        className="inline-flex items-center gap-1 text-[10px] text-muted-foreground hover:text-teams-icon-DEFAULT transition-colors whitespace-nowrap"
                        title={`Open ${company.domain}`}
                      >
                        <Globe className="w-3 h-3" />
                        {company.domain}
                      </button>
                    )}
                  </Fragment>
                ))}
                {companies.length > 3 && (
                  <span className="text-muted-foreground/70">+{companies.length - 3} more</span>
                )}
              </div>
            ) : undefined
          }
          rightContent={
            meetingCrmDeal?.crmRedirectUrl && meetingCrmDeal?.providerId ? (
              <button
                onClick={() => window.open(meetingCrmDeal.crmRedirectUrl!, "_blank", "noopener,noreferrer,width=1200,height=800,left=100,top=100")}
                className="flex items-center justify-center h-8 w-8 rounded-md hover:bg-teams-hover teams-transition"
                title="View in CRM"
              >
                <img
                  src={`https://wcst01.blob.core.windows.net/provider/${meetingCrmDeal.providerId}.png`}
                  alt="CRM"
                  className="w-4 h-4 object-contain"
                />
              </button>
            ) : undefined
          }
        />
        <div className="flex-1 overflow-y-auto p-4 min-w-0">
          <div className="w-full min-w-0">
            {/* Full-width hero header card (outside the masonry) */}
            {meetingCards &&
              meetingCards.some((card) => card.name === "Meeting Detail") && (
                <div className="mb-4 w-full bg-card rounded-lg p-4 border border-input hover:border-teams-icon-DEFAULT transition-colors">
                  <div className="flex items-center justify-between gap-4 flex-wrap">
                        {/* Left: title + status badge + compact metadata */}
                        <div className="flex-1 min-w-0">
                          {meeting?.subject && (
                            <h1 className="text-lg font-semibold text-foreground mb-2 break-words">
                              Meeting Preparation: <span className="font-bold">{meeting.subject}</span>
                            </h1>
                          )}
                          <div className="text-base font-semibold text-foreground leading-snug break-words flex flex-wrap items-center gap-x-2 gap-y-1">
                            {(() => {
                              const start = new Date(meeting.starttime);
                              const end = meeting.endtime ? new Date(meeting.endtime) : null;
                              const dateStr = start.toLocaleDateString("en-US", {
                                weekday: "long",
                                month: "long",
                                day: "numeric",
                                year: "numeric",
                              });
                              const startTime = start.toLocaleTimeString("en-US", {
                                hour: "numeric",
                                minute: "2-digit",
                                hour12: true,
                              });
                              const endTime = end?.toLocaleTimeString("en-US", {
                                hour: "numeric",
                                minute: "2-digit",
                                hour12: true,
                              });
                              const tzLong =
                                new Intl.DateTimeFormat("en-US", { timeZoneName: "long" })
                                  .formatToParts(start)
                                  .find((p) => p.type === "timeZoneName")?.value || "";
                              const tzClean = tzLong.replace(/\s*(Daylight|Standard)\s+/, " ");
                              return (
                                <>
                                  <span>{dateStr}</span>
                                  {endTime && (
                                    <>
                                      <span className="text-muted-foreground font-normal">|</span>
                                      <span>{startTime} - {endTime}</span>
                                    </>
                                  )}
                                  {tzClean && (
                                    <span className="text-muted-foreground font-normal">({tzClean})</span>
                                  )}
                                </>
                              );
                            })()}
                            <Badge className={cn("text-[10px] px-1.5 py-0 gap-1 ml-1", statusBadgeClass[meetingStatus])}>
                              {meetingStatus === "live" && (
                                <span className="inline-block w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse" />
                              )}
                              {statusLabel[meetingStatus]}
                            </Badge>
                          </div>
                          {/* Inline Teams meeting row (lives inside the left column so it aligns with the date row) */}
                          {(() => {
                            const rawHtml = meeting.description ?? "";
                            const decoded = decodeHtml(rawHtml);
                            const meta = extractTeamsMeetingMetadata(rawHtml, decoded);
                            if (meta.meetingId || meta.passcode) {
                              return (
                                <div className="mt-3 px-3 py-2 rounded-md border border-input/50 bg-muted/30 text-xs text-muted-foreground flex flex-wrap items-center gap-x-2 gap-y-1">
                                  <span className="text-foreground font-medium">Microsoft Teams Meeting:</span>
                                  {meta.meetingId && <span>ID {meta.meetingId}</span>}
                                  {meta.meetingId && meta.passcode && <span className="opacity-50">|</span>}
                                  {meta.passcode && <span>Passcode: {meta.passcode}</span>}
                                  {meta.needHelpUrl && (
                                    <>
                                      <span className="opacity-50">|</span>
                                      <a
                                        href={meta.needHelpUrl}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="text-teams-icon-DEFAULT hover:underline"
                                      >
                                        Need help?
                                      </a>
                                    </>
                                  )}
                                </div>
                              );
                            }
                            return (
                              <CollapsibleHtmlBlock
                                defaultHidden
                                html={(() => {
                                  const trimmed = stripSignaturePreamble(decoded);
                                  return meetingJoinUrl ? stripMeetingJoinLinks(trimmed) : trimmed;
                                })()}
                                onLinkClick={(e) => {
                                  const target = (e.target as HTMLElement).closest("a");
                                  if (target?.href) {
                                    e.preventDefault();
                                    const w = 900, h = 700;
                                    const left = Math.round(window.screenX + (window.outerWidth - w) / 2);
                                    const top = Math.round(window.screenY + (window.outerHeight - h) / 2);
                                    window.open(target.href, "meeting_link", `width=${w},height=${h},left=${left},top=${top},resizable=yes,scrollbars=yes`);
                                  }
                                }}
                              />
                            );
                          })()}
                        </div>
                        {/* Right: 3 action buttons — hidden for completed meetings or when no join URL */}
                        {!isPastMeeting && meetingJoinUrl && (() => {
                          const playbooksReady = !isPlaybooksLoading && !localPlaybooksLoading;
                          const recordingActionDisabled = !playbooksReady;
                          const recordingTooltip = !playbooksReady
                            ? "Loading playbooks…"
                            : undefined;
                          return (
                            <div className="flex flex-col gap-1.5 flex-shrink-0 min-w-[130px]">
                              <button
                                onClick={() => handleJoinMeetingAndListen()}
                                disabled={recordingActionDisabled}
                                title={recordingTooltip}
                                className="w-full inline-flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-md bg-[#6264A7] text-white text-xs font-medium hover:bg-[#4f5196] transition-colors disabled:opacity-50 disabled:cursor-not-allowed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6264A7]"
                              >
                                {recordingActionDisabled ? (
                                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                                ) : (
                                  <Mic className="w-3.5 h-3.5" />
                                )}
                                Join with Recording
                              </button>
                              <div className="flex gap-1.5">
                                <button
                                  onClick={() => handleJoinMeetingAndListen(undefined, true)}
                                  disabled={recordingActionDisabled}
                                  title={recordingTooltip}
                                  className="flex-1 inline-flex items-center justify-center gap-1 px-2 py-1.5 rounded-md border border-[#6264A7] text-[#6264A7] text-xs font-medium hover:bg-[#6264A7]/10 transition-colors disabled:opacity-50 disabled:cursor-not-allowed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6264A7]"
                                >
                                  {recordingActionDisabled ? (
                                    <Loader2 className="w-3 h-3 animate-spin" />
                                  ) : (
                                    <Headphones className="w-3 h-3" />
                                  )}
                                  Listen
                                </button>
                                <button
                                  onClick={handleJoinMeetingOnly}
                                  disabled={!joinable}
                                  title={joinTooltip}
                                  className="flex-1 inline-flex items-center justify-center gap-1 px-2 py-1.5 rounded-md border border-input text-xs font-medium hover:bg-muted transition-colors disabled:opacity-50 disabled:cursor-not-allowed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                                >
                                  <ExternalLink className="w-3 h-3" />
                                  Join
                                </button>
                              </div>
                            </div>
                          );
                        })()}
                        {/* Copy link button (preserved) */}
                        {!isPastMeeting && meetingJoinUrl && (
                          <button
                            onClick={() => {
                              navigator.clipboard.writeText(meetingJoinUrl);
                              setCopiedUrl(true);
                              setTimeout(() => setCopiedUrl(false), 2000);
                            }}
                            className={`p-1.5 rounded-md hover:bg-muted transition-colors flex-shrink-0 ${copiedUrl ? "text-green-500" : "text-muted-foreground"}`}
                            title={copiedUrl ? "Copied!" : "Copy meeting link"}
                          >
                            {copiedUrl ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                          </button>
                        )}
                      </div>
                </div>
              )}
            {/* 3 flex columns: narrow | wide middle | narrow — header card lives above as a full-width hero */}
            <div className="flex flex-col lg:flex-row gap-3 items-start w-full min-w-0">
              {/* Left column — Agenda + Attendees */}
              <div className="lg:basis-[22%] lg:flex-shrink-0 w-full flex flex-col gap-4 min-w-0">
                {/* Agenda Card (standalone) — commented out, kept in source as reference */}
                {false && meetingCards?.some((card) => card.name === "Meeting Detail") && (() => {
                  const allAgendaItems = [...agendaItems, ...extraAgendaItems];
                  return (
                    <div className="mb-0 w-full min-w-0 bg-card rounded-lg p-4 border border-input hover:border-teams-icon-DEFAULT transition-colors">
                      <div className="flex items-center gap-2 mb-3">
                        <ListChecks className="w-4 h-4 text-teams-icon-DEFAULT" />
                        <h2 className="text-xs font-semibold">Agenda</h2>
                      </div>
                      {allAgendaItems.length > 0 ? (
                        <ul className="list-disc pl-5 space-y-1 text-xs text-muted-foreground">
                          {allAgendaItems.map((item, index) => (
                            <li key={`agenda-item-${index}`} className="leading-relaxed break-words overflow-wrap-anywhere">
                              {makeLinksClickable(item)}
                            </li>
                          ))}
                        </ul>
                      ) : (
                        <div className="flex flex-col items-center py-4 gap-2 text-muted-foreground">
                          <ListChecks className="w-6 h-6 opacity-40" />
                          <p className="text-xs italic">No agenda items found</p>
                        </div>
                      )}
                      {isPastMeeting ? null : showAgendaInput ? (
                        <div ref={agendaInputWrapperRef} className="mt-3 flex gap-2">
                          <input
                            type="text"
                            autoFocus
                            value={agendaInput}
                            onChange={(e) => setAgendaInput(e.target.value)}
                            onKeyDown={(e) => {
                              if (e.key === "Enter" && agendaInput.trim()) {
                                setExtraAgendaItems([...extraAgendaItems, agendaInput.trim()]);
                                setAgendaInput("");
                                setShowAgendaInput(false);
                              } else if (e.key === "Escape") {
                                setAgendaInput("");
                                setShowAgendaInput(false);
                              }
                            }}
                            placeholder="New agenda item…"
                            className="flex-1 text-xs px-2 py-1 rounded-md border border-input bg-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                          />
                          <button
                            onClick={() => {
                              if (agendaInput.trim()) {
                                setExtraAgendaItems([...extraAgendaItems, agendaInput.trim()]);
                                setAgendaInput("");
                                setShowAgendaInput(false);
                              }
                            }}
                            className="text-xs px-2 py-1 rounded-md bg-[#6264A7] text-white hover:bg-[#4f5196]"
                          >
                            Add
                          </button>
                        </div>
                      ) : (
                        <button
                          onClick={() => setShowAgendaInput(true)}
                          className="mt-2 inline-flex items-center gap-1 text-xs text-teams-icon-DEFAULT hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded"
                        >
                          <Plus className="w-3 h-3" />
                          Add Item
                        </button>
                      )}
                      <CardActions cardName="Agenda" />
                    </div>
                  );
                })()}
                {/* Attendees Card (moved up — left col, below Agenda) */}
                {meetingCards &&
                  meetingCards.some((card) => card.name === "Attendees") && (() => {
                    const renderAttendeeRow = (attendee: typeof meeting.attendees[number], keyPrefix: string) => {
                      const initials = getInitials(attendee.attendeeName);
                      const avatarColor = getAvatarColor(attendee.attendeeName);
                      const isOrganizer = attendee.attendeeRole.toLowerCase() === "organizer";
                      return (
                        <div
                          key={`${keyPrefix}-${attendee.attendeeId}`}
                          className="flex items-center gap-3 p-3 rounded-lg bg-muted border border-input hover:border-teams-icon-DEFAULT transition-colors group cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                          onClick={() => handleAttendeeClick(attendee)}
                          tabIndex={0}
                          onKeyDown={(e) => e.key === "Enter" && handleAttendeeClick(attendee)}
                        >
                          <div className={`w-10 h-10 rounded-full ${avatarColor} flex items-center justify-center text-white font-medium shadow-sm`}>
                            {initials}
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-1">
                              <p className="text-xs font-medium leading-none group-hover:text-teams-icon-DEFAULT transition-colors truncate">
                                {attendee.attendeeName?.trim() ? attendee.attendeeName : "no name"}
                              </p>
                              {isOrganizer && (
                                <span className="text-xs bg-teams-icon-DEFAULT/10 text-teams-icon-DEFAULT px-2 py-0.5 rounded-full">
                                  Organizer
                                </span>
                              )}
                            </div>
                            <div className="flex items-center gap-1 text-xs text-muted-foreground mt-0.5">
                              <Mail className="w-3 h-3" />
                              <span className="truncate">{attendee.attendeeEmail}</span>
                            </div>
                          </div>
                        </div>
                      );
                    };
                    return (
                      <div className="mb-0 w-full min-w-0 bg-card rounded-lg p-4 border border-input hover:border-teams-icon-DEFAULT transition-colors">
                        <div className="flex items-center gap-2 mb-3">
                          <Users className="w-4 h-4 text-teams-icon-DEFAULT" />
                          <h2 className="text-xs font-semibold">Attendees</h2>
                          <span className="text-xs text-muted-foreground ml-auto">
                            {meeting.attendees.length} {meeting.attendees.length === 1 ? "person" : "people"}
                          </span>
                        </div>
                        {meeting.attendees.length === 0 ? (
                          <div className="flex flex-col items-center py-4 gap-2 text-muted-foreground">
                            <Users className="w-6 h-6 opacity-40" />
                            <p className="text-xs italic">No attendees found</p>
                          </div>
                        ) : (
                          <div className="flex flex-col gap-2">
                            {meeting.attendees.slice(0, 2).map((attendee) => renderAttendeeRow(attendee, "list"))}
                          </div>
                        )}
                        <div className="mt-3 flex justify-between items-center">
                          <CardActions cardName="Attendees" />
                          {meeting.attendees.length > 2 && (
                            <Dialog>
                              <DialogTrigger asChild>
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  className="text-teams-icon-DEFAULT hover:text-teams-icon-hover h-7 text-xs"
                                >
                                  <MoreHorizontal className="w-4 h-4 mr-1" />
                                  Show more ({meeting.attendees.length})
                                </Button>
                              </DialogTrigger>
                              <DialogContent className="max-w-md">
                                <DialogHeader>
                                  <DialogTitle>Attendees</DialogTitle>
                                </DialogHeader>
                                <div className="max-h-[60vh] overflow-y-auto pr-2 scrollbar-thin scrollbar-thumb-teams-scrollbar scrollbar-track-transparent">
                                  <div className="flex flex-col gap-2">
                                    {meeting.attendees.map((attendee) => renderAttendeeRow(attendee, "dialog"))}
                                  </div>
                                </div>
                              </DialogContent>
                            </Dialog>
                          )}
                        </div>
                      </div>
                    );
                  })()}
                {/* Domain-based Past Meetings Card — moved here to sit below Attendees */}
                {companies[0]?.domain && (
                  <div className="break-inside-avoid w-full min-w-0">
                    <PastMeetingsCard domain={companies[0].domain} className="bg-[#292929] rounded-lg shadow-md p-4 border border-teams-divider" itemClassName="p-3 bg-[#292929] border border-input hover:border-teams-icon-DEFAULT transition-colors rounded-lg cursor-pointer" />
                  </div>
                )}

                {/* Playbook Card — below Attendees (commented out — deal functionality moved to standalone Deals card above Similar Lost Deals) */}
                {false && meetingCards && !isPastMeeting &&
                  meetingCards.some((card) => card.name === "Meeting Playbook") && (
                    <div className="w-full min-w-0 bg-card rounded-lg p-4 border border-input hover:border-teams-icon-DEFAULT transition-colors">
                      <h2 className="text-xs font-semibold mb-3">Playbook</h2>
                      <div className="relative">
                        <button
                          onClick={() =>
                            effectivePlaybooks.length > 1 && setIsPlaybookDropdownOpen(!isPlaybookDropdownOpen)
                          }
                          disabled={effectivePlaybooks.length <= 1}
                          className="w-full flex items-center justify-between gap-2 px-3 py-2 rounded-lg bg-muted border border-input transition-colors disabled:cursor-default disabled:opacity-80"
                        >
                          <span className="text-xs text-muted-foreground flex items-center gap-1">
                            {selectedPlaybook ? selectedPlaybook.name : "Select a playbook"}
                            {selectedPlaybook && effectivePlaybooks.length === 1 && (
                              <span className="text-muted-foreground/60">(default)</span>
                            )}
                          </span>
                          {isPlaybooksLoading || localPlaybooksLoading ? (
                            <Loader2 className="w-4 h-4 animate-spin flex-shrink-0" />
                          ) : effectivePlaybooks.length > 1 ? (
                            isPlaybookDropdownOpen ? (
                              <ChevronUp className="w-4 h-4 flex-shrink-0" />
                            ) : (
                              <ChevronDown className="w-4 h-4 flex-shrink-0" />
                            )
                          ) : null}
                        </button>
                        {isPlaybookDropdownOpen && effectivePlaybooks.length > 1 && (
                          <div className="absolute top-full left-0 right-0 mt-1 bg-card border border-input rounded-lg overflow-hidden z-10 shadow-lg">
                            {isPlaybooksLoading || localPlaybooksLoading ? (
                              <div className="p-3 flex justify-center items-center">
                                <Loader2 className="w-4 h-4 animate-spin text-teams-icon-DEFAULT" />
                                <span className="ml-2 text-xs">Loading playbooks...</span>
                              </div>
                            ) : effectivePlaybooks.length === 0 ? (
                              <div className="p-3 text-center text-xs text-muted-foreground">
                                No playbooks available
                              </div>
                            ) : (
                              <div
                                id="playbook-dropdown"
                                className="max-h-48 overflow-y-auto py-1 scrollbar-thin scrollbar-thumb-muted-foreground/20 scrollbar-track-transparent"
                              >
                                {effectivePlaybooks.map((playbook) => (
                                  <button
                                    key={playbook.id}
                                    className="w-full text-left px-3 py-2 text-xs hover:bg-muted transition-colors"
                                    onClick={() => {
                                      handlePlaybookSelect(playbook);
                                      setIsPlaybookDropdownOpen(false);
                                    }}
                                  >
                                    {playbook.name}
                                  </button>
                                ))}
                              </div>
                            )}
                          </div>
                        )}
                      </div>
                      {/* Deal / CRM sync */}
                      {companies.length > 0 && (
                        <div className="mt-3 space-y-2">
                          {companies.some(c => c.hasDeal === true && c.isDealSyncedToCrm === true) ? (
                            <div className="flex items-center gap-2 text-xs text-green-600">
                              <CheckCircle2 className="w-4 h-4" />
                              <span className="font-medium">Synced to CRM</span>
                            </div>
                          ) : companies.some(c => c.hasDeal === true && !c.isDealSyncedToCrm) ? (
                            <Button variant="outline" size="sm" className="w-full flex items-center justify-center gap-2 text-xs" onClick={handleSyncToCRM} disabled={isSyncingToCRM}>
                              {isSyncingToCRM ? (<><Loader2 className="w-3.5 h-3.5 animate-spin" />Syncing...</>) : (<><ExternalLink className="w-3.5 h-3.5" />Sync to CRM</>)}
                            </Button>
                          ) : (
                            <Button variant="outline" size="sm" className="w-full flex items-center justify-center gap-2 text-xs" onClick={handleOpenDealModal}>
                              <Plus className="w-3.5 h-3.5" />Create Deal
                            </Button>
                          )}
                        </div>
                      )}
                      <div className="mt-3">
                        <button
                          onClick={handleRecordClick}
                          disabled={!selectedPlaybook && playbooks.length === 0}
                          className={`w-full flex items-center justify-center gap-2 p-3 rounded-lg ${isRecording ? "bg-red-600" : "bg-teams-icon-hover"} text-white hover:opacity-90 transition-colors disabled:opacity-50 disabled:cursor-not-allowed`}
                        >
                          <Mic className="w-5 h-5" />
                          <span className="font-medium text-sm">{isRecording ? "Stop Listening" : "Start Listening"}</span>
                        </button>
                      </div>
                    </div>
                  )}
              </div>
              {/* Middle column — Meeting Prep (upcoming) or Summary (past) + Playbook Answers */}
              <div className="lg:flex-1 lg:min-w-0 w-full flex flex-col gap-4">
                {/* Meeting Preparation Card — only for upcoming/in-progress meetings.
                    Card body stays compact (preview); the full AI prep summary lives
                    behind a Maximize2 expand icon, opened in a Dialog. Source of truth:
                    `prepSummary` state — null until the API is wired. */}
                {!isPastMeeting && (() => {
                  const overview = prepSummary?.overview ?? [];
                  const openActionItems = prepSummary?.open_action_items ?? [];
                  const unansweredQuestions = prepSummary?.unanswered_questions ?? [];
                  const talkingPoints = prepSummary?.talking_points ?? [];
                  const watchOuts = prepSummary?.watch_outs ?? [];
                  const formatDue = (iso: string | null) => {
                    if (!iso) return null;
                    const d = new Date(iso);
                    if (isNaN(d.getTime())) return iso;
                    return d.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
                  };
                  const hasPrep =
                    overview.length > 0 ||
                    openActionItems.length > 0 ||
                    unansweredQuestions.length > 0 ||
                    talkingPoints.length > 0 ||
                    watchOuts.length > 0;

                  const PrepSummarySections = () => (
                    <div className="space-y-4">
                      {overview.length > 0 && (
                        <div>
                          <div className="flex items-center gap-1.5 mb-1.5">
                            <BookOpen className="w-3.5 h-3.5 text-teams-icon-DEFAULT" />
                            <span className="text-xs font-semibold">Overview</span>
                          </div>
                          <ul className="space-y-1">
                            {overview.map((item, i) => (
                              <li key={i} className="text-xs text-muted-foreground leading-relaxed flex gap-2">
                                <span className="text-teams-icon-DEFAULT mt-0.5 shrink-0">•</span>
                                <span>{item}</span>
                              </li>
                            ))}
                          </ul>
                        </div>
                      )}

                      {openActionItems.length > 0 && (
                        <div>
                          <div className="flex items-center gap-1.5 mb-1.5">
                            <ListChecks className="w-3.5 h-3.5 text-teams-icon-DEFAULT" />
                            <span className="text-xs font-semibold">Open Action Items</span>
                          </div>
                          <ul className="space-y-2">
                            {openActionItems.map((it, i) => (
                              <li key={i} className="text-xs text-muted-foreground leading-relaxed flex flex-wrap items-start gap-2 px-3 py-2 rounded-md border border-input/50 bg-muted/30">
                                <span className="text-teams-icon-DEFAULT mt-0.5 shrink-0">•</span>
                                <span className="flex-1 min-w-0 break-words">{it.text}</span>
                                <span
                                  className={cn(
                                    "text-[10px] font-medium px-1.5 py-0.5 rounded-full",
                                    it.owner === "rep"
                                      ? "bg-[#6264A7]/15 text-[#6264A7]"
                                      : "bg-muted text-muted-foreground"
                                  )}
                                >
                                  {it.owner === "rep"
                                    ? (typeof window !== "undefined" && localStorage.getItem("userName")) || "Rep"
                                    : "Customer"}
                                </span>
                                {it.due_date && (
                                  <span className="text-[10px] text-muted-foreground whitespace-nowrap">
                                    Due {formatDue(it.due_date)}
                                  </span>
                                )}
                              </li>
                            ))}
                          </ul>
                        </div>
                      )}

                      {unansweredQuestions.length > 0 && (
                        <div>
                          <div className="flex items-center gap-1.5 mb-1.5">
                            <HelpCircle className="w-3.5 h-3.5 text-teams-icon-DEFAULT" />
                            <span className="text-xs font-semibold">Unanswered Questions</span>
                          </div>
                          <ul className="space-y-1">
                            {unansweredQuestions.map((q, i) => (
                              <li key={i} className="text-xs text-muted-foreground leading-relaxed flex gap-2">
                                <span className="text-teams-icon-DEFAULT mt-0.5 shrink-0">•</span>
                                <span>{q}</span>
                              </li>
                            ))}
                          </ul>
                        </div>
                      )}

                      {talkingPoints.length > 0 && (
                        <div>
                          <div className="flex items-center gap-1.5 mb-1.5">
                            <MessageSquare className="w-3.5 h-3.5 text-teams-icon-DEFAULT" />
                            <span className="text-xs font-semibold">Talking Points</span>
                          </div>
                          <ul className="space-y-1">
                            {talkingPoints.map((p, i) => (
                              <li key={i} className="text-xs text-muted-foreground leading-relaxed flex gap-2">
                                <span className="text-teams-icon-DEFAULT mt-0.5 shrink-0">•</span>
                                <span>{p}</span>
                              </li>
                            ))}
                          </ul>
                        </div>
                      )}

                      {watchOuts.length > 0 && (
                        <div>
                          <div className="flex items-center gap-1.5 mb-1.5">
                            <AlertTriangle className="w-3.5 h-3.5 text-amber-500" />
                            <span className="text-xs font-semibold">Watch Outs</span>
                          </div>
                          <ul className="space-y-1.5">
                            {watchOuts.map((w, i) => (
                              <li
                                key={i}
                                className="text-xs leading-relaxed flex gap-2 px-3 py-2 rounded-md border border-amber-500/30 bg-amber-500/10 text-amber-700 dark:text-amber-400"
                              >
                                <AlertTriangle className="w-3.5 h-3.5 mt-0.5 shrink-0 text-amber-500" />
                                <span className="flex-1 break-words">{w}</span>
                              </li>
                            ))}
                          </ul>
                        </div>
                      )}
                    </div>
                  );

                  return (
                    <>
                      <div className="mb-0 w-full min-w-0 bg-card rounded-lg p-4 border border-input hover:border-teams-icon-DEFAULT transition-colors">
                        <div className="flex items-center gap-2 mb-3">
                          <FileText className="w-4 h-4 text-teams-icon-DEFAULT" />
                          <h2 className="text-xs font-semibold flex-1">Meeting Preparation</h2>
                          {hasPrep && (
                            <button
                              onClick={() => setPrepModalOpen(true)}
                              className="p-1 rounded-md hover:bg-muted transition-colors"
                              aria-label="Open meeting preparation"
                              title="Open full preparation summary"
                            >
                              <Maximize2 className="w-4 h-4 text-teams-icon-DEFAULT" />
                            </button>
                          )}
                        </div>
                        {prepLoading ? (
                          <div className="space-y-2">
                            <Skeleton className="h-3 w-1/3 rounded" />
                            <Skeleton className="h-3 w-full rounded" />
                            <Skeleton className="h-3 w-5/6 rounded" />
                            <Skeleton className="h-3 w-1/4 rounded mt-3" />
                            <Skeleton className="h-3 w-3/4 rounded" />
                          </div>
                        ) : hasPrep ? (
                          <div className="space-y-3">
                            {overview.length > 0 && (
                              <div>
                                <div className="flex items-center gap-1.5 mb-1.5">
                                  <BookOpen className="w-3.5 h-3.5 text-teams-icon-DEFAULT" />
                                  <span className="text-xs font-semibold">Overview</span>
                                </div>
                                <ul className="space-y-1">
                                  {overview.slice(0, 2).map((item, i) => (
                                    <li key={i} className="text-xs text-muted-foreground leading-relaxed flex gap-2 line-clamp-2">
                                      <span className="text-teams-icon-DEFAULT mt-0.5 shrink-0">•</span>
                                      <span>{item}</span>
                                    </li>
                                  ))}
                                </ul>
                              </div>
                            )}
                            {openActionItems.length > 0 && (
                              <div>
                                <div className="flex items-center gap-1.5 mb-1.5">
                                  <ListChecks className="w-3.5 h-3.5 text-teams-icon-DEFAULT" />
                                  <span className="text-xs font-semibold">Action Items</span>
                                </div>
                                <ul className="space-y-1">
                                  {openActionItems.slice(0, 2).map((it, i) => (
                                    <li key={i} className="text-xs text-muted-foreground leading-relaxed flex gap-2 line-clamp-1">
                                      <span className="text-teams-icon-DEFAULT mt-0.5 shrink-0">•</span>
                                      <span>{it.text}</span>
                                    </li>
                                  ))}
                                </ul>
                              </div>
                            )}
                            <button
                              onClick={() => setPrepModalOpen(true)}
                              className="text-xs text-teams-icon-DEFAULT hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded"
                            >
                              View full preparation summary…
                            </button>
                          </div>
                        ) : (
                          <p className="text-xs text-muted-foreground italic">
                            No preparation summary available yet.
                          </p>
                        )}
                      </div>

                      {/* Full prep summary modal */}
                      <Dialog open={prepModalOpen} onOpenChange={setPrepModalOpen}>
                        <DialogContent className="max-w-3xl max-h-[85vh] overflow-y-auto">
                          <DialogHeader>
                            <DialogTitle className="flex items-center gap-2 text-sm font-semibold">
                              <FileText className="w-4 h-4 text-teams-icon-DEFAULT" />
                              Meeting Preparation
                            </DialogTitle>
                          </DialogHeader>
                          <div className="pt-2">
                            <PrepSummarySections />
                          </div>
                        </DialogContent>
                      </Dialog>
                    </>
                  );
                })()}
                {/* Meeting Media Card (Summary) — only for past meetings */}
                {isPastMeeting && (
                  <div className="mb-0 w-full min-w-0">
                    <MeetingMediaCard
                      meetingId={selectedMeeting?.id || meetingId}
                      meetingTitle={meeting?.subject}
                      meetingStartTime={meeting?.starttime}
                      meetingEndTime={meeting?.endtime}
                      attendees={enrichedAttendees}
                      summaryData={meetingSummaryData}
                      summaryLoading={summaryLoading}
                      onListenClick={meetingJoinUrl && !isPastMeeting ? handleJoinMeetingAndListen : undefined}
                      onSummaryUpdate={setSummaryData}
                      highlights={apiHighlights}
                      highlightsLoading={apiAgendaLoading}
                    />
                  </div>
                )}
                {/* Playbook Scorecard Card */}
                <div className="mb-0 w-full min-w-0">
                  <PlaybookScorecardCard
                    companyId={companies[0]?.id}
                    dealId={selectedDealId}
                    meetingId={selectedMeeting?.id || meetingId}
                  />
                </div>
              </div>
              {/* Right column — all remaining cards stack vertically */}
              <div className="lg:basis-[22%] lg:flex-shrink-0 w-full flex flex-col gap-4 min-w-0">
                {/* Past Meetings Card (data-based) */}
                {meetingCards &&
                  meetingCards.some((card) => card.name === "Past Meetings") &&
                  pastMeetings.length > 0 && (
                    <div className="break-inside-avoid mb-4 w-full min-w-0 bg-card rounded-lg p-4 border border-input hover:border-teams-icon-DEFAULT transition-colors">
                      <div className="flex items-center gap-2 mb-3">
                        <Clock className="w-4 h-4 text-teams-icon-DEFAULT" />
                        <h2 className="text-xs font-semibold">Past Meetings</h2>
                        <span className="text-xs text-muted-foreground ml-auto">
                          ({pastMeetings.length})
                        </span>
                      </div>

                      <div className="space-y-3">
                        {pastMeetings.slice(0, 2).map((meeting, index) => (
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
                        {pastMeetings.length > 2 && (
                          <Dialog>
                            <DialogTrigger asChild>
                              <Button
                                variant="ghost"
                                size="sm"
                                className="text-teams-icon-DEFAULT hover:text-teams-icon-hover h-7 text-xs"
                              >
                                <MoreHorizontal className="w-4 h-4 mr-1" />
                                Show more ({pastMeetings.length})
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
                                    •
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
                                    •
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
                        (meetingSummaryData.next_steps.my_actions?.length > 0 ||
                          meetingSummaryData.next_steps.customer_actions?.length > 0 ||
                          meetingSummaryData.next_steps.unknown_actions?.length > 0) && (
                          <div className="mb-4">
                            <div className="flex items-center gap-2 mb-2">
                              <ListChecks className="w-4 h-4 text-teams-icon-DEFAULT" />
                              <h3 className="text-xs font-medium">
                                Next Steps
                              </h3>
                            </div>
                            <div className="pl-6 space-y-3">
                              {[
                                { label: "My Actions", items: meetingSummaryData.next_steps.my_actions },
                                { label: "Customer Actions", items: meetingSummaryData.next_steps.customer_actions },
                                { label: "Unknown Actions", items: meetingSummaryData.next_steps.unknown_actions },
                              ]
                                .filter(({ items }) => items?.length > 0)
                                .map(({ label, items }) => (
                                  <div key={label}>
                                    <span className={`inline-block text-xs font-medium px-2 py-0.5 rounded-full mb-1 ${label === "My Actions" ? "bg-blue-100 text-blue-700" : label === "Customer Actions" ? "bg-amber-100 text-amber-700" : "bg-muted text-muted-foreground"}`}>{label}</span>
                                    <ul className="space-y-1">
                                      {items.map((action, index) => (
                                        <li
                                          key={`${label}-${index}`}
                                          className="flex items-start gap-2"
                                        >
                                          <CheckSquare className="w-4 h-4 text-teams-icon-DEFAULT mt-0.5 flex-shrink-0" />
                                          <div>
                                            <p className="text-xs text-muted-foreground">
                                              {action.description}
                                            </p>
                                            {action.due_date && (
                                              <span className="text-xs text-muted-foreground/70">
                                                Due: {action.due_date}
                                              </span>
                                            )}
                                          </div>
                                        </li>
                                      ))}
                                    </ul>
                                  </div>
                                ))}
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

                {/* Deals Card — Create / Sync deal actions (extracted from old Playbook card) */}
                {companies.length > 0 && (
                  <div className="w-full min-w-0 bg-card rounded-lg p-4 border border-input hover:border-teams-icon-DEFAULT transition-colors">
                    <h2 className="text-xs font-semibold mb-3">Deals</h2>

                    {/* Multi-deal meeting with no server-side default: user must pick.
                        Hidden when a defaultDealId is returned (server already knows the choice)
                        or once the user has confirmed locally. */}
                    {meetingDealsHasMultiple && !meetingDealsDefaultId && !isDealAssociated && (
                      <div className="mb-3">
                        <label className="text-[11px] font-medium text-muted-foreground mb-1.5 block">
                          Select deal for this meeting
                        </label>
                        <Select
                          key={`deal-select-${dealAssocVersion}`}
                          onValueChange={(value) => {
                            setPendingDealId(value);
                            setDealConfirmOpen(true);
                          }}
                        >
                          <SelectTrigger className="h-8 text-xs">
                            <SelectValue placeholder="Choose a deal..." />
                          </SelectTrigger>
                          <SelectContent>
                            {meetingDeals.map((d) => (
                              <SelectItem key={d.id} value={d.id} className="text-xs">
                                {d.name}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>
                    )}

                    {/* Selected deal intelligence panel — logo · name/domain · stage · size.
                        Shown only when a deal is genuinely resolved (defaultDealId, single-deal
                        auto-pick, or user-confirmed multi-deal pick). For the multi-deal-not-yet-picked
                        case the dropdown above is the only thing shown — no misleading "first deal" preview. */}
                    {(() => {
                      const activeDealId = associatedDealId ?? selectedDealId ?? meetingDealsDefaultId;
                      const activeDeal = activeDealId
                        ? meetingDeals.find((d) => d.id === activeDealId)
                        : meetingDeals.length === 1
                          ? meetingDeals[0]
                          : null;
                      if (!activeDeal) {
                        // Multi-deal but no pick yet — dropdown above is asking the user to choose.
                        if (meetingDealsHasMultiple && !meetingDealsDefaultId && !isDealAssociated) {
                          return (
                            <div className="mb-3 text-[11px] text-muted-foreground italic">
                              Pick a deal above to see its details.
                            </div>
                          );
                        }
                        return null;
                      }
                      const matchedCompany = activeDeal.companyId
                        ? companies.find((c) => c.id === activeDeal.companyId)
                        : null;
                      const dealCompanyDomain =
                        activeDeal.companyDomain ?? matchedCompany?.domain ?? companies[0]?.domain ?? null;
                      const dealCompanyName =
                        matchedCompany?.name ?? companies[0]?.name ?? null;
                      const dealSize = formatDealSize(activeDeal.amount);
                      const dealStage = activeDeal.stage ? formatStage(activeDeal.stage) : null;
                      const headerLabel = activeDeal.name ?? dealCompanyDomain ?? dealCompanyName;
                      return (
                        <div className="mb-3 space-y-2">
                          {/* Logo + name/domain row */}
                          <div className="flex items-center gap-2.5">
                            {dealCompanyDomain ? (
                              <img
                                src={`https://logo.clearbit.com/${dealCompanyDomain}`}
                                alt={dealCompanyName ?? dealCompanyDomain}
                                className="w-8 h-8 rounded-md object-contain bg-teams-icon-hover p-0.5 flex-shrink-0"
                                onError={(e) => {
                                  const t = e.currentTarget as HTMLImageElement;
                                  if (t.src.includes("clearbit")) {
                                    t.src = `https://www.google.com/s2/favicons?domain=${dealCompanyDomain}&sz=128`;
                                  } else {
                                    t.style.display = "none";
                                  }
                                }}
                              />
                            ) : (
                              <div className="w-8 h-8 rounded-md bg-teams-icon-hover flex items-center justify-center text-[11px] font-semibold text-white flex-shrink-0">
                                {(dealCompanyName ?? activeDeal.name ?? "?").charAt(0).toUpperCase()}
                              </div>
                            )}
                            <div className="min-w-0 flex-1">
                              <div className="text-xs font-semibold text-foreground truncate">
                                {headerLabel}
                              </div>
                              {dealCompanyDomain && headerLabel !== dealCompanyDomain && (
                                <button
                                  type="button"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    const url = dealCompanyDomain.startsWith("http")
                                      ? dealCompanyDomain
                                      : `https://${dealCompanyDomain}`;
                                    window.open(url, "company_window", "noopener,noreferrer,width=1024,height=768");
                                  }}
                                  className="inline-flex items-center gap-1 text-[10px] text-muted-foreground hover:text-teams-icon-DEFAULT transition-colors whitespace-nowrap truncate"
                                  title={`Open ${dealCompanyDomain}`}
                                >
                                  <Globe className="w-3 h-3 flex-shrink-0" />
                                  <span className="truncate">{dealCompanyDomain}</span>
                                </button>
                              )}
                            </div>
                          </div>

                          {/* Key/value rows: Deal Stage · Deal Size */}
                          {(dealStage || dealSize) && (
                            <div className="space-y-0.5 text-[11px]">
                              {dealStage && (
                                <div>
                                  <span className="text-muted-foreground">Deal Stage: </span>
                                  <span className="text-foreground font-medium">{dealStage}</span>
                                </div>
                              )}
                              {dealSize && (
                                <div>
                                  <span className="text-muted-foreground">Deal Size: </span>
                                  <span className="text-foreground font-medium">{dealSize}</span>
                                </div>
                              )}
                            </div>
                          )}
                        </div>
                      );
                    })()}

                    <div className="space-y-2">
                      {companies.some(c => c.hasDeal === true && c.isDealSyncedToCrm === true) ? (
                        <div className="flex items-center gap-2 text-xs text-green-600">
                          <CheckCircle2 className="w-4 h-4" />
                          <span className="font-medium">Synced to CRM</span>
                        </div>
                      ) : companies.some(c => c.hasDeal === true && !c.isDealSyncedToCrm) ? (
                        <Button
                          variant="outline"
                          size="sm"
                          className="w-full flex items-center justify-center gap-2 text-xs"
                          onClick={handleSyncToCRM}
                          disabled={isSyncingToCRM}
                        >
                          {isSyncingToCRM ? (
                            <>
                              <Loader2 className="w-3.5 h-3.5 animate-spin" />
                              Syncing...
                            </>
                          ) : (
                            <>
                              <ExternalLink className="w-3.5 h-3.5" />
                              Sync to CRM
                            </>
                          )}
                        </Button>
                      ) : meetingDeals.length === 0 ? (
                        <Button
                          variant="outline"
                          size="sm"
                          className="w-full flex items-center justify-center gap-2 text-xs"
                          onClick={handleOpenDealModal}
                        >
                          <Plus className="w-3.5 h-3.5" />
                          Create Deal
                        </Button>
                      ) : null}
                    </div>
                  </div>
                )}

                {/* Similar Lost Deals */}
                <div className="w-full min-w-0">
                  <SimilarLostDealsCard
                    dealId={selectedDealId ?? ""}
                    domain={companies[0]?.domain}
                  />
                </div>
                {/* Similar Won Deals */}
                <div className="w-full min-w-0">
                  <SimilarWonDealsCard
                    domain={companies[0]?.domain || meetingData?.companies?.[0]?.domain || null}
                  />
                </div>
                {/* Join Meeting Card */}
                {/* {meetingJoinUrl && !isPastMeeting && (
                  <div className="break-inside-avoid mb-4 w-full min-w-0 bg-card rounded-lg p-6 border border-input hover:border-teams-icon-DEFAULT transition-colors">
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
                      <button
                        onClick={handleJoinMeetingOnly}
                        className="w-full flex items-center justify-center gap-2 p-3 rounded-lg bg-muted border border-input text-foreground hover:bg-muted/80 transition-colors"
                      >
                        <ExternalLink className="w-4 h-4" />
                        <span className="font-medium text-sm">Join Meeting</span>
                      </button>
                    </div>
                  </div>
                )} */}

                {/* Playbook Card — rendered in left column instead */}
                {false && meetingCards && !isPastMeeting &&
                  meetingCards.some(
                    (card) => card.name === "Meeting Playbook"
                  ) && (
                    <div className="break-inside-avoid mb-4 w-full min-w-0 bg-card rounded-lg p-6 border border-input hover:border-teams-icon-DEFAULT transition-colors">
                      <h2 className="text-xs font-semibold mb-4">
                        Playbook
                      </h2>
                      <div className="relative">
                        <button
                          onClick={() =>
                            effectivePlaybooks.length > 1 && setIsPlaybookDropdownOpen(!isPlaybookDropdownOpen)
                          }
                          disabled={effectivePlaybooks.length <= 1}
                          className="w-full flex items-center justify-between gap-2 px-3 py-2 rounded-lg bg-muted border border-input transition-colors disabled:cursor-default disabled:opacity-80"
                        >
                          <span className="text-xs text-muted-foreground flex items-center gap-1">
                            {selectedPlaybook ? selectedPlaybook.name : "Select a playbook"}
                            {selectedPlaybook && effectivePlaybooks.length === 1 && (
                              <span className="text-muted-foreground/60">(default)</span>
                            )}
                          </span>
                          {isPlaybooksLoading || localPlaybooksLoading ? (
                            <Loader2 className="w-4 h-4 animate-spin flex-shrink-0" />
                          ) : effectivePlaybooks.length > 1 ? (
                            isPlaybookDropdownOpen ? (
                              <ChevronUp className="w-4 h-4 flex-shrink-0" />
                            ) : (
                              <ChevronDown className="w-4 h-4 flex-shrink-0" />
                            )
                          ) : null}
                        </button>
                        {isPlaybookDropdownOpen && effectivePlaybooks.length > 1 && (
                          <div className="absolute top-full left-0 right-0 mt-1 bg-card border border-input rounded-lg overflow-hidden z-10 shadow-lg">
                            {isPlaybooksLoading || localPlaybooksLoading ? (
                              <div className="p-3 flex justify-center items-center">
                                <Loader2 className="w-4 h-4 animate-spin text-teams-icon-DEFAULT" />
                                <span className="ml-2 text-xs">
                                  Loading playbooks...
                                </span>
                              </div>
                            ) : effectivePlaybooks.length === 0 ? (
                              <div className="p-3 text-center text-xs text-muted-foreground">
                                No playbooks available
                              </div>
                            ) : (
                              <div
                                id="playbook-dropdown"
                                className="max-h-48 overflow-y-auto py-1 scrollbar-thin scrollbar-thumb-muted-foreground/20 scrollbar-track-transparent"
                              >
                                {effectivePlaybooks.map((playbook) => (
                                  <button
                                    key={playbook.id}
                                    className="w-full text-left px-3 py-2 text-xs hover:bg-muted transition-colors"
                                    onClick={() => {
                                      handlePlaybookSelect(playbook);
                                      setIsPlaybookDropdownOpen(false);
                                    }}
                                  >
                                    {playbook.name}
                                  </button>
                                ))}
                              </div>
                            )}
                          </div>
                        )}
                      </div>
                      {/* Deal selector / Create Deal */}
                      {companies.length > 0 && (
                        <div className="mt-4 space-y-2">
                          {meetingDealsLoading ? (
                            <div className="h-8 bg-muted rounded animate-pulse" />
                          ) : meetingDeals.length > 0 ? (
                            <>
                              <div className="relative">
                                <button
                                  onClick={() =>
                                    meetingDeals.length > 1 && setIsDealDropdownOpen(!isDealDropdownOpen)
                                  }
                                  disabled={meetingDeals.length <= 1}
                                  className="w-full flex items-center justify-between gap-2 px-3 py-2 rounded-lg bg-muted border border-input transition-colors disabled:cursor-default disabled:opacity-80"
                                >
                                  <span className="text-xs text-muted-foreground truncate">
                                    {meetingDeals.find(d => d.id === selectedDealId)?.name
                                      ?? meetingDeals[0]?.name
                                      ?? "Select a deal"}
                                  </span>
                                  {meetingDeals.length > 1 ? (
                                    isDealDropdownOpen ? (
                                      <ChevronUp className="w-4 h-4 flex-shrink-0" />
                                    ) : (
                                      <ChevronDown className="w-4 h-4 flex-shrink-0" />
                                    )
                                  ) : null}
                                </button>
                                {isDealDropdownOpen && meetingDeals.length > 1 && (
                                  <div className="absolute top-full left-0 right-0 mt-1 bg-card border border-input rounded-lg overflow-hidden z-10 shadow-lg">
                                    <div className="max-h-48 overflow-y-auto py-1 scrollbar-thin scrollbar-thumb-muted-foreground/20 scrollbar-track-transparent">
                                      {meetingDeals.map((deal) => (
                                        <button
                                          key={deal.id}
                                          className="w-full text-left px-3 py-2 text-xs hover:bg-muted transition-colors"
                                          onClick={() => {
                                            setSelectedDealId(deal.id);
                                            setIsDealDropdownOpen(false);
                                          }}
                                        >
                                          {deal.name}
                                        </button>
                                      ))}
                                    </div>
                                  </div>
                                )}
                              </div>
                              <Button
                                variant="outline"
                                size="sm"
                                className="w-full flex items-center justify-center gap-2 text-xs"
                                onClick={handleSyncToCRM}
                                disabled={isSyncingToCRM}
                              >
                                {isSyncingToCRM ? (
                                  <>
                                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                                    Syncing...
                                  </>
                                ) : (
                                  <>
                                    <ExternalLink className="w-3.5 h-3.5" />
                                    Sync to CRM
                                  </>
                                )}
                              </Button>
                            </>
                          ) : (
                            <Button
                              variant="outline"
                              size="sm"
                              className="w-full flex items-center justify-center gap-2 text-xs"
                              onClick={handleOpenDealModal}
                            >
                              <Plus className="w-3.5 h-3.5" />
                              Create Deal
                            </Button>
                          )}
                        </div>
                      )}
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
                  ) && (
                    <div className="break-inside-avoid mb-4 w-full min-w-0">
                      <SuccessStoriesCard companies={companies} />
                    </div>
                  )}
                {meetingCards &&
                  meetingCards.some((card) => card.name === "Sound Bites") && (
                    <div className="break-inside-avoid mb-4 w-full min-w-0">
                      <SoundBitesCard companies={companies} />
                    </div>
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
                                  •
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
                                  •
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

              {/* Similar Lost Deals Card */}
              <SimilarLostDealsCard
                dealId={selectedDealId ?? ""}
                domain={companies[0]?.domain}
              />

              {/* Past Meetings Card */}
              {companies[0]?.domain && (
                <PastMeetingsCard domain={companies[0].domain} className="bg-[#292929] rounded-lg shadow-md p-4 border border-teams-divider" itemClassName="p-3 bg-[#292929] border border-input hover:border-teams-icon-DEFAULT transition-colors rounded-lg cursor-pointer" />
              )}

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

      {/* Deal Association Confirmation — irreversible link between meeting and chosen deal */}
      <Dialog
        open={dealConfirmOpen}
        onOpenChange={(open) => {
          if (dealAssocSaving) return; // don't allow dismiss mid-flight
          setDealConfirmOpen(open);
          if (!open) {
            setPendingDealId(null);
            // Force the dropdown to remount so a cancelled pick doesn't stay highlighted.
            setDealAssocVersion((v) => v + 1);
          }
        }}
      >
        <DialogContent className="max-w-sm">
          <DialogHeader>
            <DialogTitle className="text-sm">Associate deal with meeting?</DialogTitle>
            <DialogDescription className="text-xs">
              Once you associate{" "}
              <span className="font-medium text-foreground">
                {meetingDeals.find((d) => d.id === pendingDealId)?.name ?? "this deal"}
              </span>{" "}
              with this meeting, it cannot be undone.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter className="gap-2 sm:gap-2">
            <Button
              variant="outline"
              size="sm"
              disabled={dealAssocSaving}
              onClick={() => {
                setDealConfirmOpen(false);
                setPendingDealId(null);
              }}
            >
              Cancel
            </Button>
            <Button
              size="sm"
              disabled={dealAssocSaving || !pendingDealId || !meetingId}
              className="bg-teams-selected text-white hover:bg-teams-selected/90"
              onClick={async () => {
                if (!pendingDealId || !meetingId) return;
                const authToken = localStorage.getItem("authToken") || "";
                if (!authToken) {
                  toast({
                    title: "Auth error",
                    description: "Auth token not found - please login again.",
                    variant: "destructive",
                  });
                  return;
                }
                try {
                  setDealAssocSaving(true);
                  const response = await fetch(`${API_BASE_URL}/B7E3A2D9`, {
                    method: "POST",
                    headers: {
                      authToken,
                      "Content-Type": "application/json",
                    },
                    body: JSON.stringify({
                      meetingId,
                      dealId: pendingDealId,
                    }),
                  });
                  if (!response.ok) {
                    throw new Error(`Failed to associate deal: ${response.status}`);
                  }
                  localStorage.setItem(
                    `meetingDealAssociation_${meetingId}`,
                    pendingDealId
                  );
                  // Re-fires the B2E4C812 prep-summary fetch (skeleton handled by prepLoading).
                  setSelectedDealId(pendingDealId);
                  setDealAssocVersion((v) => v + 1);
                  setDealConfirmOpen(false);
                  setPendingDealId(null);
                } catch (err) {
                  console.error("Deal association failed:", err);
                  toast({
                    title: "Could not associate deal",
                    description: "Please try again.",
                    variant: "destructive",
                  });
                } finally {
                  setDealAssocSaving(false);
                }
              }}
            >
              {dealAssocSaving ? (
                <>
                  <Loader2 className="w-3.5 h-3.5 animate-spin mr-1" />
                  Saving...
                </>
              ) : (
                "Confirm"
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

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

