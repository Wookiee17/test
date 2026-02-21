import { useState, useRef, useEffect, useCallback } from "react";
import {
  Search,
  Paperclip,
  Loader2,
  Send,
  Calendar,
  Users,
  Clock,
  ChevronDown,
  ChevronUp,
  FileText,
  Plus,
  X,
  Maximize2,
  Minimize2,
  Eye,
  PanelLeft,
  PanelRight,
  Copy,
  Check,
  ArrowDown,
  Star,
} from "lucide-react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import {
  API_BASE_URL,
  cn,
  GoLang_Company_Url,
  GoLang_Person_Url,
  ViviAgent_API_URL,
} from "@/lib/utils";
import { trackEvent } from "@/utils/analytics";
import { trackEvent as trackEventObj } from "@/utils/tracking";
import { getEventsApiUrl, shouldFetchEventsOnline } from "@/lib/eventCache";
import { shouldForceRefresh } from "@/utils/weeklyRefresh";
import { useNavigate, useLocation, useParams } from "react-router-dom";
import viviLogo from "@/assets/vivi-logo.png";
import promptIcon from "@/assets/prompt.png";
import { MeetingModel } from "@/types";
import { ChatHistorySidebar, ChatSession } from "./ChatHistorySidebar";
import { FilesSidebar } from "./FilesSidebar";
import { uploadFile } from "@/api/filesApi";
import { useToast } from "@/hooks/use-toast";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";

import { chatApi, Message, Source } from "@/api/chatApi";
import { SelectedFilesDisplay } from "./SelectedFilesDisplay";
import { generateMessageId } from "@/utils/uuidHelper";

// Event API response types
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

// Card API response types
interface CardFeature {
  id: string;
  name: string;
  moduleId: string;
  description: string;
  first: boolean;
  second: boolean;
  third: boolean;
  fourth: boolean;
  isAdmin: boolean;
  createdDate: string;
  modifiedDate: string;
  isActive: boolean;
  showSequence: number;
  hasSecondaryView: boolean;
  orgId: string;
}

interface CardCustomer {
  id: string;
  orgId: string;
  name: string;
  email: string;
  domain: string;
  phone: string;
  isPaid: boolean;
  isTrial: boolean | null;
  createdDate: string;
  modifiedDate: string;
  isActive: boolean;
}

interface Card {
  id: string;
  name: string;
  description: string;
  featureId: string;
  feature: CardFeature;
  showCounter: boolean;
  showMore: boolean;
  hasActions: boolean;
  showHeader: boolean;
  showFooter: boolean;
  isActive: boolean;
  showSequence: number;
  createdDate: string;
  modifiedDate: string;
  customerId: string;
  customer: CardCustomer;
  orgId: string;
}

// Copy Button Component
const CopyButton = ({ text, className }: { text: string; className?: string }) => {
  const [isCopied, setIsCopied] = useState(false);

  const handleCopy = async (e: React.MouseEvent) => {
    e.stopPropagation();
    try {
      await navigator.clipboard.writeText(text);
      setIsCopied(true);
      setTimeout(() => setIsCopied(false), 2000);
    } catch (err) {
      console.error("Failed to copy:", err);
    }
  };

  return (
    <button
      type="button"
      onClick={handleCopy}
      className={cn(
        "p-1.5 rounded-md transition-all duration-200 opacity-0 group-hover:opacity-100 focus:opacity-100",
        "hover:bg-background/20 text-inherit",
        className
      )}
      title={isCopied ? "Copied" : "Copy"}
    >
      {isCopied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
    </button>
  );
};

const buildAssistantCopyText = (message: Message, includeCrmSection: boolean): string | null => {
  // User messages should be copyable - return their text directly
  if (message.isUser) {
    return message.text?.trim() && message.text.length > 0 ? message.text.trim() : null;
  }

  const fileText = message.text?.trim() ?? "";
  const viviText = message.viviAgentResponse?.trim() ?? "";
  const hasFileAnswer = message.fileSearchAnswerFound === true && fileText.length > 0;
  const hasViviAnswer = message.viviAgentAnswerFound === true && viviText.length > 0;
  const shouldShowCrmSection = includeCrmSection && hasViviAnswer;

  // Legacy responses without viviAgentResponse should still be copyable when we have text
  if (message.viviAgentResponse === undefined && fileText.length > 0) {
    return fileText;
  }

  // Show copy button if there's meaningful content, regardless of answer_found flags
  // This handles cases where APIs return content but don't set answer_found properly
  const hasContent = fileText.length > 0 || viviText.length > 0;
  const isDefaultMessage = fileText === "I'm sorry, I couldn't find an answer to that." || 
                           fileText === "Search service is temporarily unavailable.";

  if (!hasContent || isDefaultMessage) {
    return null;
  }

  if (hasFileAnswer && shouldShowCrmSection) {
    return [`From your files:`, fileText, "", "From your CRM:", viviText].filter(Boolean).join("\n");
  }

  if (fileText.length > 0) {
    return fileText;
  }

  if (shouldShowCrmSection) {
    return viviText;
  }

  return null;
};

export function AskVivi() {
  const navigate = useNavigate();
  const location = useLocation();
  const { sessionId } = useParams();
  const [question, setQuestion] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [messages, setMessages] = useState<Message[]>([]);
  const [displayEvents, setDisplayEvents] = useState<Event[]>([]);
  const [isLoadingEvents, setIsLoadingEvents] = useState(false);
  const [isFetchingOnline, setIsFetchingOnline] = useState(false);
  const [eventsError, setEventsError] = useState<string | null>(null);
  const [isLoadingCards, setIsLoadingCards] = useState(false);
  const [loadingMessageIndex, setLoadingMessageIndex] = useState(0);
  const [hasCrmChatCard, setHasCrmChatCard] = useState(false);

  const computeHasCrmChatCard = useCallback((cardsFromApi?: Card[]): boolean => {
    try {
      const cardsSource = cardsFromApi ?? JSON.parse(localStorage.getItem("askViviCards") || "[]");
      if (!Array.isArray(cardsSource)) return false;
      return cardsSource.some((card) => card?.name?.trim().toLowerCase() === "crm chat");
    } catch {
      return false;
    }
  }, []);

  // Saved Prompts State
  type SavedPrompt = {
    id: string;
    name: string;
    promptText: string;
    isFavourite: boolean;
  };

  const [savedPrompts, setSavedPrompts] = useState<SavedPrompt[]>([]);
  const [savedPromptsLoading, setSavedPromptsLoading] = useState(false);
  const [isSavedPromptsOpen, setIsSavedPromptsOpen] = useState(false);
  const [isInputSavedPromptsOpen, setIsInputSavedPromptsOpen] = useState(false);
  const [savedPromptsFavouriteLoadingById, setSavedPromptsFavouriteLoadingById] = useState<Record<string, boolean>>({});

  useEffect(() => {
    const COMPANY_PROMPT_TYPE_ID = "7003143b-9a59-4e44-bf31-75bba8b36992";

    const fetchSavedPrompts = async () => {
      try {
        setSavedPromptsLoading(true);
        const authToken = localStorage.getItem("authToken") || "";
        if (!authToken) {
          setSavedPrompts([]);
          return;
        }

        const response = await fetch(
          `${API_BASE_URL}/6B956087?promptTypeId=${encodeURIComponent(COMPANY_PROMPT_TYPE_ID)}`,
          {
            method: "GET",
            headers: {
              accept: "application/json",
              authToken,
            },
          }
        );

        if (!response.ok) {
          setSavedPrompts([]);
          return;
        }

        const raw = await response.json();
        const items = (raw?.prompts ?? raw?.Prompts ?? []) as unknown;

        const mapped = Array.isArray(items)
          ? items
            .map((it) => {
              if (!it || typeof it !== "object") return null;
              const obj = it as Record<string, unknown>;

              const id = typeof obj.id === "string" ? obj.id : typeof obj.Id === "string" ? obj.Id : "";
              const name = typeof obj.name === "string" ? obj.name : typeof obj.Name === "string" ? obj.Name : "";
              const promptText =
                (typeof obj.promptText === "string" ? obj.promptText : undefined) ??
                (typeof obj.PromptText === "string" ? obj.PromptText : undefined) ??
                "";
              const isFavourite =
                (typeof obj.isFavourite === "boolean" ? obj.isFavourite : undefined) ??
                (typeof obj.IsFavourite === "boolean" ? obj.IsFavourite : undefined) ??
                false;

              if (!id || !promptText) return null;
              return { id, name: name || promptText, promptText, isFavourite } satisfies SavedPrompt;
            })
            .filter((x): x is SavedPrompt => !!x)
          : [];

        setSavedPrompts(mapped);
      } catch (e) {
        console.error("Failed to fetch company sample prompts:", e);
        setSavedPrompts([]);
      } finally {
        setSavedPromptsLoading(false);
      }
    };

    fetchSavedPrompts();
  }, [computeHasCrmChatCard]);

  const toggleSavedPromptFavourite = async (promptId: string, isFavourite: boolean) => {
    const authToken = localStorage.getItem("authToken") || "";
    if (!authToken) return;

    setSavedPromptsFavouriteLoadingById((prev) => ({ ...prev, [promptId]: true }));

    let prevFavourite = false;
    setSavedPrompts((prev) =>
      prev.map((p) => {
        if (p.id !== promptId) return p;
        prevFavourite = p.isFavourite;
        return { ...p, isFavourite };
      })
    );

    try {
      const response = await fetch(`${API_BASE_URL}/BA0C4881`, {
        method: "POST",
        headers: {
          accept: "*/*",
          "Content-Type": "application/json",
          authToken,
        },
        body: JSON.stringify({ promptId, isFavourite }),
      });

      if (!response.ok) {
        throw new Error(`Failed to update favourite: ${response.status}`);
      }
    } catch (e) {
      console.error("Error updating favourite:", e);
      setSavedPrompts((prev) => prev.map((p) => (p.id === promptId ? { ...p, isFavourite: prevFavourite } : p)));
    } finally {
      setSavedPromptsFavouriteLoadingById((prev) => ({ ...prev, [promptId]: false }));
    }
  };

  // Chat history state
  const [chatSessions, setChatSessions] = useState<ChatSession[]>([]);
  const [sessionsOffset, setSessionsOffset] = useState(0);
  const [sessionsHasMore, setSessionsHasMore] = useState(true);
  const [isSessionsLoading, setIsSessionsLoading] = useState(false);
  const [sessionsSearchQuery, setSessionsSearchQuery] = useState("");
  const [sessionToDelete, setSessionToDelete] = useState<string | null>(null);
  const SESSIONS_LIMIT = 50;

  const loadSessions = async (reset: boolean = false, query: string = "") => {
    setIsSessionsLoading(true);
    try {
      const offset = reset ? 0 : sessionsOffset;
      const { sessions: newSessions } = await chatApi.getSessions(
        localStorage.getItem("authToken") || "",
        query,
        SESSIONS_LIMIT,
        offset
      );

      setChatSessions(prev => reset ? newSessions : [...prev, ...newSessions]);
      setSessionsOffset(prev => (reset ? 0 : prev) + newSessions.length);
      setSessionsHasMore(newSessions.length === SESSIONS_LIMIT);
      if (reset) setSessionsSearchQuery(query);

    } catch (error) {
      console.error("Failed to load sessions:", error);
    } finally {
      setIsSessionsLoading(false);
    }
  };

  // Fetch sessions on mount
  useEffect(() => {
    loadSessions(true);
  }, []);

  const handleSearchSessions = (query: string) => {
    loadSessions(true, query);
  };

  const handleLoadMoreSessions = () => {
    if (sessionsHasMore && !isSessionsLoading) {
      loadSessions(false, sessionsSearchQuery);
    }
  };

  const initiateDeleteSession = (sessionId: string) => {
    setSessionToDelete(sessionId);
  };

  const executeDeleteSession = async () => {
    if (!sessionToDelete) return;

    const sessionId = sessionToDelete;

    try {
      await chatApi.deleteSession(localStorage.getItem("authToken") || "", sessionId);

      setChatSessions(prev => prev.filter(s => s.id !== sessionId));

      // If deleted session was active, clear view
      if (currentSessionId === sessionId) {
        setCurrentSessionId(null);
        setMessages([]);
        setQuestion("");
        navigate('/vivi');
      }

      toast({
        title: "Chat deleted",
        description: "The chat session has been permanently removed.",
      });
    } catch (error) {
      console.error("Failed to delete session:", error);
      toast({
        title: "Error",
        description: "Failed to delete chat session.",
        variant: "destructive",
      });
    } finally {
      setSessionToDelete(null);
    }
  };
  const [currentSessionId, setCurrentSessionId] = useState<string | null>(null);

  // Sync state with URL param
  useEffect(() => {
    if (sessionId && sessionId !== currentSessionId) {
      // Trying to load a specific session
      const loadSessionData = async () => {
        try {
          const authToken = localStorage.getItem("authToken") || "";
          const fullSession = await chatApi.getSession(authToken, sessionId);

          if (fullSession) {
            setCurrentSessionId(sessionId);
            setMessages(fullSession.messages);

            // Use session-level file_ids only
            if (fullSession.file_ids && fullSession.file_ids.length > 0) {
              setSelectedFileIds(fullSession.file_ids);
            } else {
              setSelectedFileIds([]);
            }
          } else {
            // Session not found, redirect to new chat
            navigate('/vivi', { replace: true });
          }
        } catch (error) {
          console.error("Failed to load session:", error);
          navigate('/vivi', { replace: true });
        }
      };

      loadSessionData();
    } else if (!sessionId && currentSessionId) {
      // URL is /vivi but we have a session ID in state -> Clear it (New Chat)
      setCurrentSessionId(null);
      setMessages([]);
      setQuestion("");
      setSelectedFileIds([]);
    }
  }, [sessionId, navigate]);

  // File Preview State
  const [previewFile, setPreviewFile] = useState<{ url: string; name: string; type: string } | null>(null);
  const [isPreviewFullscreen, setIsPreviewFullscreen] = useState(false);

  // File selection state
  const [selectedFileIds, setSelectedFileIds] = useState<string[]>([]);

  // Attach menu and files sidebar visibility
  const [showAttachMenu, setShowAttachMenu] = useState(false);
  const [showFilesSidebar, setShowFilesSidebar] = useState(false);
  const [showHistorySidebar, setShowHistorySidebar] = useState(true);
  const lastSessionIdRef = useRef<string | null>(null);
  const preSessionSidebarStateRef = useRef(true);
  const sidebarStateRef = useRef(true);

  useEffect(() => {
    sidebarStateRef.current = showHistorySidebar;
  }, [showHistorySidebar]);

  useEffect(() => {
    const previousSessionId = lastSessionIdRef.current;

    if (currentSessionId && currentSessionId !== previousSessionId) {
      preSessionSidebarStateRef.current = sidebarStateRef.current;
      setShowHistorySidebar(false);
      lastSessionIdRef.current = currentSessionId;
    } else if (!currentSessionId && previousSessionId) {
      setShowHistorySidebar(preSessionSidebarStateRef.current);
      lastSessionIdRef.current = null;
    }
  }, [currentSessionId]);

  // New Features State
  const [showScrollBottom, setShowScrollBottom] = useState(false);

  // Auto-save draft
  useEffect(() => {
    const savedDraft = localStorage.getItem("vivi_draft_question");
    if (savedDraft) {
      setQuestion(savedDraft);
    }
  }, []);

  useEffect(() => {
    localStorage.setItem("vivi_draft_question", question);
  }, [question]);

  // Scroll tracking
  const handleScroll = useCallback(() => {
    if (chatContainerRef.current) {
      const { scrollTop, scrollHeight, clientHeight } = chatContainerRef.current;
      const isNearBottom = scrollHeight - scrollTop - clientHeight < 100;
      setShowScrollBottom(!isNearBottom);
    }
  }, []);

  useEffect(() => {
    const container = chatContainerRef.current;
    if (container) {
      container.addEventListener('scroll', handleScroll);
      // Check initial scroll position
      handleScroll();
      return () => container.removeEventListener('scroll', handleScroll);
    }
  }, [handleScroll, messages.length]);

  // Attach menu ref for click outside
  const attachMenuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (attachMenuRef.current && !attachMenuRef.current.contains(event.target as Node)) {
        setShowAttachMenu(false);
      }
    };

    if (showAttachMenu) {
      document.addEventListener("mousedown", handleClickOutside);
    }
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [showAttachMenu]);

  // Response files dialog state
  const [showFilesDialog, setShowFilesDialog] = useState(false);
  const [responseFiles, setResponseFiles] = useState<Source[]>([]);
  const [expandedSources, setExpandedSources] = useState<Set<string>>(new Set());

  // File upload state
  const { toast } = useToast();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isUploading, setIsUploading] = useState(false);

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      setIsUploading(true);
      // Upload as "My File" (true)
      await uploadFile(file, true);

      toast({
        title: "Success",
        description: "File uploaded successfully",
      });

      // If Files Sidebar is open, we might want to refresh it
      // For now, we'll just open it so the user can see the new file
      setShowFilesSidebar(true);

    } catch (error) {
      console.error("Upload error:", error);
      toast({
        title: "Error",
        description: "Failed to upload file",
        variant: "destructive",
      });
    } finally {
      setIsUploading(false);
      setShowAttachMenu(false); // Close menu after selection
      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
    }
  };

  // Track if user has started typing (for dynamic UI)
  const hasUserInput = question.trim().length > 0;
  const showPrompts = !hasUserInput && messages.length === 0;

  // Get user initial from localStorage (matching AppHeader)
  const getUserInitial = () => {
    try {
      const email = localStorage.getItem("email");
      if (email && email.length > 0) {
        return email[0].toUpperCase();
      }
    } catch {
      // ignore
    }
    return "U";
  };
  const userInitials = getUserInitial();

  // Track component mount and make silent API calls
  useEffect(() => {
    trackEvent("ask_vivi_opened", {
      timestamp: new Date().toISOString(),
    });

    // Also track dashboard visit with standard page/element/pageAction schema
    try {
      trackEventObj({
        page: "Sidebar",
        element: "Ask Vivi",
        pageAction: "Open",
      });
    } catch (e) {
      console.debug("trackEvent failed (AskVivi Open)", e);
    }

    // Function to fetch all pages for a given API endpoint until hasMore = false
    const fetchAllPagesForAPI = async (
      endpoint: string,
      forceRefresh: boolean,
      authToken: string
    ) => {
      let page = 1;
      const pageSize = 30;
      const filter = "alphabetical";
      let hasMore = true;
      let totalRecords = 0;
      let serverTotalCount = null;

      console.log(
        `[${endpoint}] Starting paginated fetch with forceRefresh=${forceRefresh}`
      );

      try {
        while (hasMore) {
          const url = `${API_BASE_URL}${endpoint}?page=${page}&pageSize=${pageSize}&filter=${filter}&forceRefresh=${forceRefresh}`;
          console.log(`[${endpoint}] Fetching page ${page}: ${url}`);

          const response = await fetch(url, {
            method: "GET",
            headers: {
              authToken: authToken,
              "Content-Type": "application/json",
            },
          });

          if (!response.ok) {
            console.error(
              `[${endpoint}] API call failed for page ${page}: ${response.status}`
            );
            break;
          }

          const data = await response.json();
          console.log(`[${endpoint}] Page ${page} response:`, data);

          // Handle different response formats
          let currentPageRecords = 0;
          let totalCount = null;
          let cached = null;

          if (Array.isArray(data)) {
            // Legacy format - direct array
            currentPageRecords = data.length;
            hasMore = data.length === pageSize;
            console.log(
              `[${endpoint}] Page ${page}: Legacy format, ${currentPageRecords} records, hasMore estimated: ${hasMore}`
            );
          } else if (data && typeof data === "object") {
            // Extract common fields
            totalCount = data.TotalCount || data.totalCount || null;
            cached =
              data.Cached !== undefined
                ? data.Cached
                : data.cached !== undefined
                  ? data.cached
                  : null;

            // Store server total count for final logging (only update if we get a valid value)
            if (totalCount !== null && serverTotalCount === null) {
              serverTotalCount = totalCount;
            }

            // New format - object with data and HasMore properties
            if (data.Contacts && Array.isArray(data.Contacts)) {
              currentPageRecords = data.Contacts.length;
              hasMore = data.HasMore === true;
              console.log(
                `[${endpoint}] Page ${page}: Contacts format, ${currentPageRecords} records, hasMore: ${hasMore}, totalCount: ${totalCount}, cached: ${cached}`
              );
            } else if (data.contacts && Array.isArray(data.contacts)) {
              // Alternative casing (lowercase)
              currentPageRecords = data.contacts.length;
              hasMore = data.hasMore === true || data.HasMore === true;
              console.log(
                `[${endpoint}] Page ${page}: contacts format, ${currentPageRecords} records, hasMore: ${hasMore}, totalCount: ${totalCount}, cached: ${cached}`
              );
            } else if (data.Companies && Array.isArray(data.Companies)) {
              currentPageRecords = data.Companies.length;
              hasMore = data.HasMore === true;
              console.log(
                `[${endpoint}] Page ${page}: Companies format, ${currentPageRecords} records, hasMore: ${hasMore}, totalCount: ${totalCount}, cached: ${cached}`
              );
            } else if (data.companies && Array.isArray(data.companies)) {
              // Alternative casing (lowercase)
              currentPageRecords = data.companies.length;
              hasMore = data.hasMore === true || data.HasMore === true;
              console.log(
                `[${endpoint}] Page ${page}: companies format, ${currentPageRecords} records, hasMore: ${hasMore}, totalCount: ${totalCount}, cached: ${cached}`
              );
            } else {
              console.error(
                `[${endpoint}] Unexpected response format for page ${page}:`,
                data
              );
              hasMore = false;
            }
          } else {
            console.error(
              `[${endpoint}] Invalid response for page ${page}:`,
              data
            );
            hasMore = false;
          }

          totalRecords += currentPageRecords;

          // Only increment page if we have more data to fetch
          if (hasMore) {
            page++;
          }

          // Safety check to prevent infinite loops
          if (page > 1000) {
            console.warn(
              `[${endpoint}] Safety limit reached at page ${page}, stopping pagination`
            );
            break;
          }
        }

        console.log(
          `[${endpoint}] Pagination complete. Total pages: ${page}, Total records fetched: ${totalRecords}${serverTotalCount !== null
            ? `, Server total count: ${serverTotalCount}`
            : ""
          }`
        );
      } catch (error) {
        console.error(`[${endpoint}] Error during paginated fetch:`, error);
      }
    };

    // Silent API calls to /47D7D715 and /F4012DB6
    // Guard to ensure we only invoke once per component mount
    const hasInvokedRef = { current: false } as { current: boolean };
    const makeSilentApiCalls = async () => {
      try {
        // Get authToken from localStorage
        const authToken = localStorage.getItem("authToken");
        // If there's no auth token, skip making any silent calls
        if (!authToken) {
          console.debug("Skipping silent API calls: missing authToken");
          return;
        }
        // Prevent duplicate invocations within the same mount lifecycle
        if (hasInvokedRef.current) return;
        hasInvokedRef.current = true;

        // Call /47D7D715 endpoint silently with daily refresh logic and pagination
        const shouldRefresh47D7D715 = shouldForceRefresh("/47D7D715");
        fetchAllPagesForAPI("/47D7D715", shouldRefresh47D7D715, authToken);

        // Call /F4012DB6 endpoint silently with daily refresh logic and pagination
        const shouldRefreshF4012DB6 = shouldForceRefresh("/F4012DB6");
        fetchAllPagesForAPI("/F4012DB6", shouldRefreshF4012DB6, authToken);

        // Call /7B1D8B3E endpoint (Deals) silently with daily refresh logic and pagination
        const shouldRefresh7B1D8B3E = shouldForceRefresh("/7B1D8B3E");
        fetchAllPagesForAPI("/7B1D8B3E", shouldRefresh7B1D8B3E, authToken);

        try {
          trackEventObj({
            page: "Contact api for cache",
            element: "Contact api from Ask Vivi",
            pageAction: "F4012DB6 called",
          });
        } catch (e) {
          console.debug("trackEvent failed (AskVivi Open)", e);
        }

        // Call /F1AAFC2C endpoint silently
        fetch(`${API_BASE_URL}/F1AAFC2C`, {
          method: "GET",
          headers: {
            authToken: authToken,
            "Content-Type": "application/json",
          },
        }).catch((err) =>
          console.error("Silent API call to /F1AAFC2C failed:", err)
        );

        // Call /health endpoint silently
        fetch(`${GoLang_Person_Url}/health`, {
          method: "GET",
          headers: {
            "Content-Type": "application/json",
          },
        }).catch((err) =>
          console.error("Silent API call to /health failed:", err)
        );

        // Call /health endpoint silently
        fetch(`${GoLang_Company_Url}/health`, {
          method: "GET",
          headers: {
            "Content-Type": "application/json",
          },
        }).catch((err) =>
          console.error("Silent API call to /health failed:", err)
        );
      } catch (err) {
        // Silently log errors without affecting UI
        console.error("Error in silent API calls:", err);
      }
    };

    // Execute the silent API calls only when AskVivi mounts
    makeSilentApiCalls();
  }, []);

  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const chatContainerRef = useRef<HTMLDivElement>(null);
  const mainContainerRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  // Maintain focus on input when layout switches
  useEffect(() => {
    if (hasUserInput && inputRef.current) {
      inputRef.current.focus();
    }
  }, [showPrompts]);

  // Function to adjust content based on screen height
  const adjustContentToScreen = useCallback(() => {
    if (mainContainerRef.current) {
      // This component is rendered inside Dashboard's fixed-height layout.
      // Avoid forcing viewport height here, which can cause a page scroll.
      mainContainerRef.current.style.height = "100%";
      mainContainerRef.current.style.maxHeight = "100%";
    }
  }, []);

  // Loading messages to cycle through
  const loadingMessages = [
    "Fetching calendar events...",
    "Checking Google Calendar...",
    "Looking up your schedule...",
    "Almost there, just a moment...",
    "This may take up to a minute...",
  ] as const;

  // Skeleton loader for calendar cards in three columns
  const SkeletonLoader = () => (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2 sm:gap-3">
      {[1, 2, 3].map((i) => (
        <div
          key={i}
          className="p-3 border rounded-lg dark:border-gray-700 h-full"
        >
          <div className="flex justify-between items-start gap-2">
            <div className="w-3/4 h-5 sm:h-6 bg-gray-200 dark:bg-gray-700 rounded animate-pulse"></div>
            <div className="w-12 sm:w-16 h-4 sm:h-5 bg-gray-200 dark:bg-gray-700 rounded animate-pulse flex-shrink-0"></div>
          </div>
          <div className="mt-2 h-3 sm:h-4 w-1/2 bg-gray-200 dark:bg-gray-700 rounded animate-pulse"></div>
          <div className="mt-3 flex items-center space-x-2">
            <div className="h-3 w-3 bg-gray-200 dark:bg-gray-700 rounded-full animate-pulse flex-shrink-0"></div>
            <div className="h-3 w-16 sm:w-20 bg-gray-200 dark:bg-gray-700 rounded animate-pulse"></div>
          </div>
        </div>
      ))}
    </div>
  );

  // Update loading message every 3 seconds when fetching online
  useEffect(() => {
    if (isFetchingOnline) {
      const interval = setInterval(() => {
        setLoadingMessageIndex((prev) => (prev + 1) % loadingMessages.length);
      }, 3000);
      return () => clearInterval(interval);
    }
  }, [isFetchingOnline, loadingMessages.length]);

  // Function to fetch events from the API
  const fetchEvents = useCallback(async () => {
    setIsLoadingEvents(true);
    setEventsError(null);

    trackEvent("ask_vivi_fetch_events", {
      timestamp: new Date().toISOString(),
    });

    try {
      // Get authToken from localStorage
      const authToken =
        localStorage.getItem("authToken") ||
        "4105eac7-99f6-4133-8a98-4bdb9ac6e150"; // Default token as fallback

      // Check if we'll be fetching online
      const willFetchOnline = shouldFetchEventsOnline();
      setIsFetchingOnline(willFetchOnline);

      // Use the utility function to get the API URL with appropriate fetchOnline parameter
      const apiUrl = getEventsApiUrl(API_BASE_URL);

      // Make the API call
      const response = await fetch(apiUrl, {
        method: "POST",
        headers: {
          authToken: authToken,
          "Content-Type": "application/json",
        },
      });

      if (!response.ok) {
        if (response.status === 400) {
          // For 400 errors, return empty events array instead of throwing
          return [];
        }
        throw new Error(`API error: ${response.status}`);
      }

      const data: EventReturnModel = await response.json();

      // Combine today and tomorrow events
      const todayEvents = data.todayList || [];
      const tomorrowEvents = data.tomorrowList || [];

      // Combine and limit to only 3 items
      const combinedEvents = [...todayEvents, ...tomorrowEvents].slice(0, 3);
      setDisplayEvents(combinedEvents);
    } catch (err) {
      console.error("Error fetching events:", err);
      setEventsError(
        err instanceof Error ? err.message : "Failed to fetch events"
      );
    } finally {
      setIsLoadingEvents(false);
      setIsFetchingOnline(false);
    }
  }, []);

  // Function to fetch cards from the API
  const fetchCards = useCallback(async () => {
    setIsLoadingCards(true);

    trackEvent("ask_vivi_fetch_cards", {
      timestamp: new Date().toISOString(),
    });

    try {
      // Get authToken from localStorage
      const authToken =
        localStorage.getItem("authToken") ||
        "4105eac7-99f6-4133-8a98-4bdb9ac6e150"; // Default token as fallback

      // Make the API call
      const response = await fetch(`${API_BASE_URL}/2EAE28A9`, {
        method: "GET",
        headers: {
          authToken: authToken,
          "Content-Type": "application/json",
        },
      });

      if (!response.ok) {
        throw new Error(`Cards API error: ${response.status}`);
      }

      const cards: Card[] = await response.json();

      // Store cards in localStorage
      localStorage.setItem("askViviCards", JSON.stringify(cards));

      setHasCrmChatCard(computeHasCrmChatCard(cards));

      console.log("Cards fetched and stored in localStorage:", cards.length);
    } catch (err) {
      console.error("Error fetching cards:", err);
    } finally {
      setIsLoadingCards(false);
    }
  }, []);

  // Initial setup
  useEffect(() => {
    adjustTextareaHeight();
    fetchEvents();
    fetchCards(); // Fetch cards when component mounts
    setHasCrmChatCard((prev) => computeHasCrmChatCard() || prev);
    adjustContentToScreen();
    window.addEventListener("resize", adjustContentToScreen);
    return () => {
      window.removeEventListener("resize", adjustContentToScreen);
    };
  }, [fetchEvents, fetchCards, adjustContentToScreen, computeHasCrmChatCard]);

  // Format date for display
  const formatDate = (dateString?: Date) => {
    if (!dateString) return "";

    const date = new Date(dateString);
    const today = new Date();
    const tomorrow = new Date();
    tomorrow.setDate(today.getDate() + 1);

    if (date.toDateString() === today.toDateString()) {
      return "Today";
    } else if (date.toDateString() === tomorrow.toDateString()) {
      return "Tomorrow";
    } else {
      return date.toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
      });
    }
  };

  // Format time for display
  const formatTime = (dateString?: Date) => {
    if (!dateString) return "";

    const date = new Date(dateString);
    return date.toLocaleTimeString("en-US", {
      hour: "numeric",
      minute: "2-digit",
      hour12: true,
    });
  };

  const handleMeetingClick = (event: Event) => {
    // Format date for tracking and meeting model
    const formatDate = (dateValue: Date | string | undefined): string => {
      if (!dateValue) return new Date().toISOString();

      if (dateValue instanceof Date) {
        return dateValue.toISOString();
      } else {
        // If it's a string, return it directly as it's likely already formatted
        return String(dateValue);
      }
    };

    // Track meeting click
    trackEvent("ask_vivi_meeting_click", {
      meeting_id: event.id,
      meeting_title: event.subject || "Untitled Meeting",
      meeting_date: formatDate(event.start),
      attendee_count: event.eventAttendees?.length || 0,
      is_organizer: event.isorganizer || false,
      timestamp: new Date().toISOString(),
    });

    // Convert the event to a MeetingModel format
    const meeting: MeetingModel = {
      id: event.id,
      subject: event.subject || "Untitled Meeting",
      starttime: formatDate(event.start),
      endtime: formatDate(event.end),
      description: event.description || "",
      attendees:
        event.eventAttendees?.map((a) => ({
          attendeeId: a.id,
          attendeeName: a.name || "",
          attendeeEmail: a.email || "",
          attendeeRole: a.isorganizer ? "Organizer" : "Attendee",
        })) || [],
    };

    // Use eventid if available as it's more likely to be in the correct GUID format
    // expected by the Dashboard component
    const meetingId = event.id;

    console.log(`Navigating to meeting with ID: ${meetingId}`);
    // Navigate to the new meeting detail route
    navigate(`/m/${meetingId}`);
  };

  const scrollToBottom = () => {
    // Use requestAnimationFrame to ensure DOM has updated before scrolling
    requestAnimationFrame(() => {
      messagesEndRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
    });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const adjustTextareaHeight = () => {
    const textarea = textareaRef.current;
    if (textarea) {
      textarea.style.height = "auto";
      textarea.style.height = `${Math.min(textarea.scrollHeight, 120)}px`;
    }
  };

  const formatTimestamp = (date: Date) => {
    const now = new Date();
    const diffInDays = Math.floor(
      (now.getTime() - date.getTime()) / (1000 * 60 * 60 * 24)
    );

    if (diffInDays === 0) {
      return date.toLocaleTimeString("en-US", {
        hour: "numeric",
        minute: "2-digit",
        hour12: true,
      });
    } else if (diffInDays === 1) {
      return "Yesterday";
    } else {
      return `${diffInDays} days ago`;
    }
  };

  // Legacy local storage effect removed

  const handleSidebarToggle = useCallback(() => {
    setShowHistorySidebar((prev) => !prev);
  }, []);

  const handleNewChat = () => {
    navigate('/vivi');
  };

  const handleSelectSession = async (sessionId: string) => {
    navigate(`/vivi/${sessionId}`);
    try {
      const session = await chatApi.getSession(localStorage.getItem("authToken") || "", sessionId);
      if (session) {
        setMessages(session.messages);
        // Also update selected files from session
        if (session.file_ids && session.file_ids.length > 0) {
          setSelectedFileIds(session.file_ids);
        } else {
          setSelectedFileIds([]);
        }
      }
    } catch (error) {
      console.error("Failed to fetch session", error);
    }
  };

  const submitQuestion = async (rawQuestion: string) => {
    const trimmed = rawQuestion.trim();
    if (!trimmed || isLoading) return;

    const userMessage: Message = {
      id: Date.now().toString(),
      text: trimmed,
      isUser: true,
      timestamp: new Date(),
    };

    setMessages((prev) => [...prev, userMessage]);
    setQuestion("");
    setIsLoading(true);
    adjustTextareaHeight();

    trackEvent("ask_vivi_question", {
      question_length: trimmed.length,
      question_text: trimmed,
      timestamp: new Date().toISOString(),
    });

    try {
      let activeSessionId = currentSessionId;

      if (!activeSessionId) {
        // Create new server session
        activeSessionId = await chatApi.createSession();

        // Create local session object
        const now = new Date();
        const newSession: ChatSession = {
          id: activeSessionId,
          title: trimmed.length > 50 ? trimmed.slice(0, 47) + "..." : trimmed,
          messages: [userMessage],
          createdAt: now,
          updatedAt: now,
        };

        // Update local state (API sync happens on refresh, but we update local state for immediate feedback)
        setChatSessions((prev) => {
          return [newSession, ...prev];
        });

        // Fetch fresh list from server and merge with new session
        chatApi.getSessions().then(response => {
          setChatSessions((prev) => {
            // Check if the new session is already in the fetched list
            const sessionExists = response.sessions.some(s => s.id === activeSessionId);
            // If not, prepend it to ensure it stays visible
            return sessionExists ? response.sessions : [newSession, ...response.sessions];
          });
        }).catch(err => console.error("Failed to refresh sessions after creation", err));

        setCurrentSessionId(activeSessionId);

        // Navigate to new URL
        navigate(`/vivi/${activeSessionId}`, { replace: true });
      }

      const authToken = localStorage.getItem("authToken") || "";

      const shouldCallCrmChat = hasCrmChatCard;

      // Prepare Vivi Agent API URL
      const viviAgentApiUrl = `${ViviAgent_API_URL}/BB176C3D`;
      const messageId = generateMessageId();
      const viviAgentRequestBody = {
        query: trimmed,
      };

      console.log("Making parallel API requests:", {
        fileSearch: { query: trimmed, sessionId: activeSessionId },
        viviAgentApi: shouldCallCrmChat ? { url: viviAgentApiUrl, body: viviAgentRequestBody } : "skipped",
      });

      const fileSearchPromise = chatApi.searchFiles(trimmed, activeSessionId, selectedFileIds, messageId);
      const viviAgentPromise = shouldCallCrmChat
        ? fetch(viviAgentApiUrl, {
            method: "POST",
            headers: {
              accept: "application/json",
              authToken: authToken,
              "Content-Type": "application/json",
              "X-Session-Id": activeSessionId,
              "X-Message-Id": messageId,
            },
            body: JSON.stringify(viviAgentRequestBody),
          }).then(async (res) => {
            if (!res.ok) {
              const errorText = await res.text();
              console.error("Vivi Agent API error response:", errorText);
              throw new Error(`Failed to get response: ${res.status}`);
            }
            return res.json();
          })
        : Promise.resolve(null);

      // Call APIs in parallel with same messageId, conditionally skipping Vivi Agent
      const [fileSearchResult, viviAgentApiResult] = await Promise.allSettled([
        fileSearchPromise,
        viviAgentPromise,
      ]);

      // Extract File Search response
      let responseText = "I'm sorry, I couldn't find an answer to that.";
      let citations: any[] = [];
      let fileSearchAnswerFound = false;

      if (fileSearchResult.status === "fulfilled") {
        const data = fileSearchResult.value;
        console.log("File Search response:", data);
        if (data.answer) {
          responseText = data.answer;
        }
        if (data.sources) {
          citations = data.sources;
        }
        // Check answer_found from API response
        fileSearchAnswerFound = data.answer_found === true;
      } else {
        console.error("File Search API failed:", fileSearchResult.reason);
        responseText = "Search service is temporarily unavailable.";
      }

      // Extract Vivi Agent API response
      let viviAgentResponseText: string | undefined = undefined;
      let viviAgentAnswerFound = false;

      if (shouldCallCrmChat && viviAgentApiResult.status === "fulfilled" && viviAgentApiResult.value) {
        const viviData = viviAgentApiResult.value;
        console.log("Vivi Agent API response:", viviData);

        let rawContent: string | undefined;

        if (viviData.ok && viviData.result?.success && viviData.result?.data?.content) {
          rawContent = viviData.result.data.content;
        } else if (viviData.result?.data?.content) {
          rawContent = viviData.result.data.content;
        } else if (viviData.content) {
          rawContent = viviData.content;
        }

        // Check answer_found from API response
        viviAgentAnswerFound = viviData.result?.data?.answer_found === true;

        if (rawContent) {
          try {
            // Check if content is a JSON string containing an error
            if (rawContent.trim().startsWith('{')) {
              const parsed = JSON.parse(rawContent);
              if (parsed.error && parsed.error.message) {
                viviAgentResponseText = `⚠️ **Error**: ${parsed.error.message}`;
              } else {
                viviAgentResponseText = rawContent;
              }
            } else {
              viviAgentResponseText = rawContent;
            }
          } catch (e) {
            // Not JSON or failed to parse, use original content
            viviAgentResponseText = rawContent;
          }
        }
      } else if (shouldCallCrmChat && viviAgentApiResult.status === "rejected") {
        console.error("Vivi Agent API failed:", viviAgentApiResult.reason);
        viviAgentResponseText = "Vivi Agent is temporarily unavailable.";
      }

      const aiMessage: Message = {
        id: Date.now().toString(),
        text: responseText,
        isUser: false,
        timestamp: new Date(),
        sources: citations,
        viviAgentResponse: viviAgentResponseText,
        fileSearchAnswerFound,
        viviAgentAnswerFound,
      };

      setMessages((prev) => [...prev, aiMessage]);

      // Store response files for the files button
      if (citations && citations.length > 0) {
        setResponseFiles(citations);
      }

      trackEvent("ask_vivi_response", {
        response_length: aiMessage.text.length,
        has_answer: !!responseText,
        has_vivi_agent: shouldCallCrmChat && !!viviAgentResponseText,
        response_time_ms:
          Date.now() - new Date(userMessage.timestamp).getTime(),
        timestamp: new Date().toISOString(),
      });
    } catch (error) {
      console.error("Error fetching answer:", error);
      const errorMessage: Message = {
        id: Date.now().toString(),
        text: "Sorry, there was an error processing your request. Please try again.",
        isUser: false,
        timestamp: new Date(),
      };
      setMessages((prev) => [...prev, errorMessage]);

      trackEvent("ask_vivi_error", {
        error_type: "fetch_error",
        error_message: error instanceof Error ? error.message : "Unknown error",
        timestamp: new Date().toISOString(),
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await submitQuestion(question);
  };

  const handleDealPrompt = async (promptText: string) => {
    await submitQuestion(promptText);
  };



  return (
    <div
      ref={mainContainerRef}
      className="flex w-full h-full max-h-full bg-background text-foreground overflow-hidden"
    >
      {/* Left Sidebar - Chat History with animated collapse */}
      <div
        className={cn(
          "h-full transition-[width,opacity] duration-300 ease-in-out overflow-hidden flex-shrink-0",
          showHistorySidebar ? "w-[250px] opacity-100" : "w-0 opacity-0 pointer-events-none"
        )}
        aria-hidden={!showHistorySidebar}
      >
        <ChatHistorySidebar
          sessions={chatSessions}
          currentSessionId={currentSessionId}
          onNewChat={handleNewChat}
          onSelectSession={handleSelectSession}
          onDeleteSession={initiateDeleteSession}
          onSearch={handleSearchSessions}
          onLoadMore={handleLoadMoreSessions}
          hasMore={sessionsHasMore}
          isLoading={isSessionsLoading}
        />
      </div>

      {/* Main Chat Area */}
      <div className="flex-1 flex flex-col overflow-hidden h-full">
        {showPrompts ? (
          /* Welcome Screen - Centered Layout */
          <div className="flex-1 flex flex-col items-center px-3 sm:px-4 py-6 animate-in fade-in relative overflow-y-auto w-full">
            {/* Sidebar Toggles */}
            <div className="absolute top-4 left-4 z-10">
              <button
                onClick={handleSidebarToggle}
                className="p-2 rounded-md hover:bg-muted text-muted-foreground hover:text-foreground transition-colors bg-background/50 backdrop-blur-sm border border-border/50 shadow-sm"
                title={showHistorySidebar ? "Close Sidebar" : "Open Sidebar"}
              >
                <PanelLeft className="w-5 h-5" />
              </button>
            </div>
            <div className="absolute top-4 right-4 z-10">
              <button
                onClick={() => setShowFilesSidebar(!showFilesSidebar)}
                className={cn(
                  "p-2 rounded-md hover:bg-muted transition-colors bg-background/50 backdrop-blur-sm border border-border/50 shadow-sm",
                  showFilesSidebar ? "bg-muted text-foreground" : "text-muted-foreground hover:text-foreground"
                )}
                title={showFilesSidebar ? "Close Files" : "Open Files"}
              >
                <PanelRight className="w-5 h-5" />
              </button>
            </div>

            <div className="w-full flex flex-col items-center my-auto">
              <div className="flex flex-col items-center justify-center text-muted-foreground mb-8">
                <img
                  src={viviLogo}
                  alt="Vivi"
                  className="w-24 h-24 sm:w-32 sm:h-32 mb-6 sm:mb-8 object-contain"
                />
                <h2 className="text-xs sm:text-3xl font-semibold mb-3 sm:mb-4 text-foreground text-center">
                  Hello from Vivi
                </h2>
                <p className="text-xs sm:text-lg text-center">
                  Designed by Closers. Powered by AI.
                </p>
              </div>

              <form onSubmit={handleSubmit} className="w-full max-w-2xl">
                {/* Prompt Buttons */}
                <div className="mb-4 flex flex-wrap justify-center gap-2">
                  {/* Files Button - Shows when response has files */}
                  {responseFiles.length > 0 && (
                    <button
                      type="button"
                      onClick={() => setShowFilesDialog(true)}
                      className="px-4 py-2 rounded-full border border-input bg-[#6264A7]/10 hover:bg-[#6264A7]/20 text-[#6264A7] text-sm flex items-center gap-2"
                    >
                      <FileText className="w-4 h-4" />
                      Files ({responseFiles.length})
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() =>
                      handleDealPrompt(
                        "Territory Buying Signals"
                      )
                    }
                    className="px-4 py-2 rounded-full border border-input bg-muted/30 teams-transition hover:bg-muted text-sm"
                  >
                    Territory Buying Signals
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      handleDealPrompt(
                        "Top & Focus Account Validation: Validate my top and focus accounts for ICP fit, engagement quality, and deal readiness. Recommend which accounts to prioritize next and why."
                      )
                    }
                    className="px-4 py-2 rounded-full border border-input bg-muted/30 teams-transition hover:bg-muted text-sm"
                  >
                    Top & Focus Account Validation
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      handleDealPrompt(
                        "Investor Network Mapping: Map the investor network around this account/deal. Identify key investors, portfolio links, and potential introduction paths through shared connections."
                      )
                    }
                    className="px-4 py-2 rounded-full border border-input bg-muted/30 teams-transition hover:bg-muted text-sm"
                  >
                    Investor Network Mapping
                  </button>


                </div>

                {/* Selected Files Display */}
                {selectedFileIds.length > 0 && (
                  <div className="mb-4">
                    <SelectedFilesDisplay
                      selectedFileIds={selectedFileIds}
                      onRemoveFile={(fileId) => {
                        setSelectedFileIds(selectedFileIds.filter(id => id !== fileId));
                      }}
                      onSelectionChange={(fileIds) => {
                        setSelectedFileIds(fileIds);
                      }}
                    />
                  </div>
                )}

                {/* Chat Input */}
                <div className="rounded-2xl border border-input bg-card/60 backdrop-blur px-4 py-3">
                  <div className="flex items-center gap-3">
                    <button
                      type="button"
                      className="h-9 w-9 rounded-lg bg-muted/60 flex items-center justify-center teams-transition hover:bg-muted"
                      title="Search"
                    >
                      <Search className="h-4 w-4" />
                    </button>
                    <div className="flex-1">
                      <input
                        ref={inputRef}
                        value={question}
                        onChange={(e) => setQuestion(e.target.value)}
                        placeholder="Ask anything..."
                        className="w-full bg-transparent outline-none text-sm text-foreground placeholder:text-muted-foreground"
                        disabled={isLoading}
                      />
                    </div>
                    <div className="flex items-center gap-2">
                      {/* Attach Menu */}
                      <div className="relative" ref={attachMenuRef}>
                        <button
                          type="button"
                          onClick={() => setShowAttachMenu(!showAttachMenu)}
                          className={cn(
                            "h-9 w-9 rounded-lg flex items-center justify-center teams-transition",
                            showAttachMenu ? "bg-muted" : "hover:bg-muted"
                          )}
                          title="Attach"
                        >
                          {showAttachMenu ? (
                            <X className="h-4 w-4" />
                          ) : (
                            <Plus className="h-4 w-4" />
                          )}
                        </button>

                        {/* Dropdown Menu */}
                        {showAttachMenu && (
                          <div className="absolute bottom-full mb-2 right-0 w-48 bg-card border border-border rounded-lg shadow-lg py-2 z-[100]">
                            <button
                              type="button"
                              className="w-full flex items-center gap-2 px-3 py-2 text-sm text-foreground hover:bg-muted teams-transition"
                              onClick={() => {
                                // Handle attach file action
                                // Don't close immediately so file picker can open
                                fileInputRef.current?.click();
                              }}
                            >
                              <Paperclip className="h-4 w-4" />
                              Attach
                            </button>
                            <div className="border-t border-border my-1" />
                            <div className="flex items-center justify-between px-3 py-2">
                              <span className="text-xs text-foreground">Attach Files</span>
                              <button
                                type="button"
                                onClick={() => setShowFilesSidebar(!showFilesSidebar)}
                                className={cn(
                                  "relative w-11 h-6 rounded-full transition-colors flex-shrink-0",
                                  showFilesSidebar ? "bg-[#6264A7]" : "bg-gray-300"
                                )}
                              >
                                <span
                                  className={cn(
                                    "absolute top-1 left-1 w-4 h-4 bg-white rounded-full shadow-md transition-all duration-200",
                                    showFilesSidebar && "translate-x-5"
                                  )}
                                />
                              </button>
                            </div>
                          </div>
                        )}
                      </div>

                      <button
                        type="submit"
                        disabled={!question.trim() || isLoading}
                        className={cn(
                          "h-9 w-9 rounded-lg bg-[#6264A7] text-white flex items-center justify-center teams-transition",
                          "disabled:opacity-50 disabled:cursor-not-allowed"
                        )}
                        title="Send"
                      >
                        {isLoading ? (
                          <Loader2 className="h-4 w-4 animate-spin" />
                        ) : (
                          <Send className="h-4 w-4" />
                        )}
                      </button>
                    </div>
                  </div>
                </div>

                {/* Upcoming Meetings */}
                <div className="mt-8">
                  <h3 className="text-xs font-semibold mb-2 text-foreground text-center">
                    Upcoming Meetings
                  </h3>
                  {isLoadingEvents ? (
                    <div className="w-full">
                      <div className="flex items-center justify-center space-x-2 mb-2">
                        <Loader2 className="h-4 w-4 animate-spin text-blue-500 flex-shrink-0" />
                        <p className="text-xs text-gray-600 dark:text-gray-300">
                          {loadingMessages[loadingMessageIndex]}
                        </p>
                      </div>
                      <SkeletonLoader />
                      {isFetchingOnline && (
                        <p className="mt-2 text-xs text-gray-500 dark:text-gray-400 text-center px-2">
                          This may take up to a minute while we sync with your calendar...
                        </p>
                      )}
                    </div>
                  ) : eventsError ? (
                    <div className="p-3 text-xs text-red-500 bg-red-50 rounded-lg">
                      {eventsError}
                    </div>
                  ) : displayEvents.length === 0 ? (
                    <div className="p-3 text-xs text-muted-foreground bg-muted/30 rounded-lg text-center">
                      No upcoming meetings found.
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
                      {displayEvents.map((event) => (
                        <button
                          key={event.id}
                          onClick={() => handleMeetingClick(event)}
                          className="bg-muted/50 rounded-lg p-3 text-left teams-transition hover:bg-muted w-full"
                        >
                          <div className="flex items-start justify-between mb-2 gap-2">
                            <h4 className="font-medium text-sm line-clamp-2 flex-1 min-w-0">
                              {event.subject || "Untitled Meeting"}
                            </h4>
                            <span className="text-xs text-muted-foreground px-2 py-1 rounded-full bg-muted/50 flex-shrink-0">
                              <span className="hidden sm:inline">
                                {event.isorganizer ? "Organizer" : "Attendee"}
                              </span>
                              <span className="sm:hidden">
                                {event.isorganizer ? "Org" : "Att"}
                              </span>
                            </span>
                          </div>
                          <div className="space-y-1 text-xs text-muted-foreground">
                            <div className="flex items-center gap-2">
                              <Calendar className="w-3 h-3 flex-shrink-0" />
                              <span className="truncate">{formatDate(event.start)}</span>
                            </div>
                            <div className="flex items-center gap-2">
                              <Clock className="w-3 h-3 flex-shrink-0" />
                              <span className="truncate">{formatTime(event.start)}</span>
                            </div>
                            <div className="flex items-center gap-2">
                              <Users className="w-3 h-3 flex-shrink-0" />
                              <span className="truncate">
                                {event.eventAttendees?.length || 0} attendees
                              </span>
                            </div>
                          </div>
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              </form>
            </div>
          </div>
        ) : (
          /* Chat Mode - Input at Bottom */
          <div className="flex-1 flex flex-col h-full animate-in fade-in slide-in-from-bottom-4 duration-300 relative">
            {/* Chat Title Header */}
            <div className="flex-shrink-0 px-3 sm:px-4 py-4 border-b border-border bg-background flex items-center justify-between gap-4">
              <button
                onClick={handleSidebarToggle}
                className="p-1.5 rounded-md hover:bg-muted text-muted-foreground hover:text-foreground transition-colors"
                title={showHistorySidebar ? "Close Sidebar" : "Open Sidebar"}
              >
                <PanelLeft className="w-5 h-5" />
              </button>

              <h2 className="text-xs sm:text-lg font-semibold text-foreground text-center truncate flex-1 min-w-0">
                {currentSessionId
                  ? chatSessions.find(s => s.id === currentSessionId)?.title || "Chat"
                  : "New Chat"}
              </h2>

              <div className="flex items-center gap-1">
                <button
                  onClick={() => setShowFilesSidebar(!showFilesSidebar)}
                  className={cn(
                    "p-1.5 rounded-md hover:bg-muted transition-colors",
                    showFilesSidebar ? "bg-muted text-foreground" : "text-muted-foreground hover:text-foreground"
                  )}
                  title={showFilesSidebar ? "Close Files" : "Open Files"}
                >
                  <PanelRight className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* Messages Area - Scrollable */}
            <div
              ref={chatContainerRef}
              className="flex-1 overflow-y-auto px-3 sm:px-4 py-6"
            >
              <div className="w-full space-y-4 sm:space-y-6">
                {/* Empty State Placeholder with Prompts */}
                {messages.length === 0 && (
                  <div className="flex flex-col items-center justify-center py-12 h-full animate-in fade-in zoom-in-95 duration-500">
                    <img
                      src={viviLogo}
                      alt="Vivi"
                      className="w-20 h-20 mb-4"
                    />
                    <p className="text-xs font-medium text-muted-foreground mb-6">
                      Ask Vivi anything...
                    </p>

                    {/* Prompt Buttons in Chat */}

                  </div>
                )}

                {messages.map((message) => {
                  const copyableText = buildAssistantCopyText(message, hasCrmChatCard);

                  return (
                    <div key={message.id} className="space-y-2">
                      <div
                        className={cn(
                          "flex gap-3 sm:gap-4 items-start w-full",
                          message.isUser ? "flex-row-reverse" : "flex-row"
                        )}
                      >
                        <div
                          className={cn(
                            "w-8 h-8 sm:w-10 sm:h-10 rounded-full flex items-center justify-center flex-shrink-0 text-sm font-medium",
                            message.isUser ? "bg-[#6264A7] text-white" : "bg-muted text-muted-foreground"
                          )}
                        >
                          {message.isUser ? (
                            userInitials
                          ) : (
                            <img
                              src={viviLogo}
                              alt="Vivi"
                              className="w-6 h-6 sm:w-8 sm:h-8 object-contain"
                            />
                          )}
                        </div>
                        <div
                          className={cn(
                            "rounded-lg p-3 sm:p-4 min-w-0 bg-teams-card text-foreground relative group",
                            "max-w-[60%]"
                          )}
                        >
                          {message.isUser ? (
                            <p className="text-sm mb-1 break-words">{message.text}</p>
                          ) : message.viviAgentResponse !== undefined ? (
                            <div className="border rounded-lg p-4 bg-teams-card max-w-full">
                              <div className="text-sm break-words prose prose-sm dark:prose-invert max-w-none prose-p:my-1 prose-ul:my-1 prose-headings:my-2">
                                {/* Helper function to check if response indicates no data using answer_found flags */}
                                {(() => {
                                  const hasFileSearchData = message.fileSearchAnswerFound === true;
                                  const hasViviAgentData = message.viviAgentAnswerFound === true;
                                  const hasCrmSection = hasCrmChatCard && hasViviAgentData;

                                  // If both have no data, show single appropriate message
                                  if (!hasFileSearchData && !hasCrmSection) {
                                    return (
                                      <ReactMarkdown
                                        remarkPlugins={[remarkGfm]}
                                        components={{
                                          a: ({ node, ...props }) => (
                                            <a {...props} target="_blank" rel="noopener noreferrer" className="text-blue-600 dark:text-blue-400 hover:underline break-all" />
                                          )
                                        }}
                                      >
                                        I couldn't find any information matching your query. Please try rephrasing your question or check your search terms.
                                      </ReactMarkdown>
                                    );
                                  }

                                  // If only one has data, show that one
                                  if (hasFileSearchData && !hasCrmSection) {
                                    return (
                                      <ReactMarkdown
                                        remarkPlugins={[remarkGfm]}
                                        components={{
                                          a: ({ node, ...props }) => (
                                            <a {...props} target="_blank" rel="noopener noreferrer" className="text-blue-600 dark:text-blue-400 hover:underline break-all" />
                                          )
                                        }}
                                      >
                                        {message.text.replace(/\(URL:\s*(https?:\/\/[^\s)\n]+)\s*\)/g, '(URL: [$1]($1))')}
                                      </ReactMarkdown>
                                    );
                                  }

                                  if (!hasFileSearchData && hasCrmSection) {
                                    return (
                                      <ReactMarkdown
                                        remarkPlugins={[remarkGfm]}
                                        components={{
                                          a: ({ node, ...props }) => (
                                            <a {...props} target="_blank" rel="noopener noreferrer" className="text-blue-600 dark:text-blue-400 hover:underline break-all" />
                                          )
                                        }}
                                      >
                                        {message.viviAgentResponse?.replace(/\(URL:\s*(https?:\/\/[^\s)\n]+)\s*\)/g, '(URL: [$1]($1))')}
                                      </ReactMarkdown>
                                    );
                                  }

                                  if (hasFileSearchData && hasCrmSection) {
                                    return (
                                      <div className="space-y-4">
                                        <div>
                                          <h4 className="font-medium mb-2 text-xs text-muted-foreground uppercase tracking-wide">From your files</h4>
                                          <ReactMarkdown
                                            remarkPlugins={[remarkGfm]}
                                            components={{
                                              a: ({ node, ...props }) => (
                                                <a {...props} target="_blank" rel="noopener noreferrer" className="text-blue-600 dark:text-blue-400 hover:underline break-all" />
                                              )
                                            }}
                                          >
                                            {message.text.replace(/\(URL:\s*(https?:\/\/[^\s)\n]+)\s*\)/g, '(URL: [$1]($1))')}
                                          </ReactMarkdown>
                                        </div>
                                        <div className="border-t pt-4">
                                          <h4 className="font-medium mb-2 text-xs text-muted-foreground uppercase tracking-wide">From your CRM</h4>
                                          <ReactMarkdown
                                            remarkPlugins={[remarkGfm]}
                                            components={{
                                              a: ({ node, ...props }) => (
                                                <a {...props} target="_blank" rel="noopener noreferrer" className="text-blue-600 dark:text-blue-400 hover:underline break-all" />
                                              )
                                            }}
                                          >
                                            {message.viviAgentResponse?.replace(/\(URL:\s*(https?:\/\/[^\s)\n]+)\s*\)/g, '(URL: [$1]($1))')}
                                          </ReactMarkdown>
                                        </div>
                                      </div>
                                    );
                                  }

                                  return null;
                                })()}
                              </div>
                            </div>
                          ) : (
                            <div className="text-xs mb-1 break-words prose prose-sm dark:prose-invert max-w-none prose-p:my-1 prose-ul:my-1 prose-headings:my-2">
                              <ReactMarkdown
                                remarkPlugins={[remarkGfm]}
                                components={{
                                  a: ({ node, ...props }) => (
                                    <a {...props} target="_blank" rel="noopener noreferrer" className="text-blue-600 dark:text-blue-400 hover:underline break-all" />
                                  )
                                }}
                              >
                                {message.text.replace(/\(URL:\s*(https?:\/\/[^\s)\n]+)\s*\)/g, '(URL: [$1]($1))')}
                              </ReactMarkdown>
                            </div>
                          )}
                          <div className="flex items-center justify-between gap-3 mt-1">
                            <p className="text-xs text-muted-foreground">
                              {formatTimestamp(message.timestamp)}
                            </p>
                            {copyableText && <CopyButton text={copyableText} />}
                          </div>
                        </div>
                      </div>

                      {/* Sources Section - Only for AI messages with sources */}
                      {!message.isUser && message.sources && message.sources.length > 0 && (
                        <div className="ml-11 sm:ml-14">
                          <button
                            onClick={() => {
                              setExpandedSources((prev) => {
                                const newSet = new Set(prev);
                                if (newSet.has(message.id)) {
                                  newSet.delete(message.id);
                                } else {
                                  newSet.add(message.id);
                                }
                                return newSet;
                              });
                            }}
                            className="flex items-center gap-2 text-xs text-muted-foreground hover:text-foreground teams-transition"
                          >
                            {expandedSources.has(message.id) ? (
                              <ChevronUp className="w-4 h-4" />
                            ) : (
                              <ChevronDown className="w-4 h-4" />
                            )}
                            <span>
                              {expandedSources.has(message.id) ? "Hide" : "Show"} Sources ({message.sources.length})
                            </span>
                          </button>

                          {expandedSources.has(message.id) && (
                            <div className="mt-2 space-y-2">
                              {message.sources.map((source, idx) => {
                                // Calculate color based on similarity score (0-100)
                                // Green for high scores, yellow for medium, red for low
                                const getScoreColor = (score: number) => {
                                  if (score >= 80) return { bg: 'bg-green-100', border: 'border-green-300', text: 'text-green-700' };
                                  if (score >= 60) return { bg: 'bg-lime-100', border: 'border-lime-300', text: 'text-lime-700' };
                                  if (score >= 40) return { bg: 'bg-yellow-100', border: 'border-yellow-300', text: 'text-yellow-700' };
                                  if (score >= 20) return { bg: 'bg-orange-100', border: 'border-orange-300', text: 'text-orange-700' };
                                  return { bg: 'bg-red-100', border: 'border-red-300', text: 'text-red-700' };
                                };
                                const scoreColors = getScoreColor(source.similarity_score);

                                return (
                                  <div
                                    key={`${source.file_id}-${idx}`}
                                    className={cn(
                                      "rounded-lg border-2 bg-card p-3 relative group",
                                      scoreColors.border,
                                      source.download_url && "cursor-pointer hover:shadow-md transition-shadow"
                                    )}
                                    onClick={() => {
                                      if (source.download_url) {
                                        const ext = source.filename.split('.').pop()?.toLowerCase() || 'unknown';
                                        setPreviewFile({
                                          url: source.download_url,
                                          name: source.filename,
                                          type: ext
                                        });
                                      }
                                    }}
                                  >
                                    {source.download_url && (
                                      <div className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity z-10">
                                        <div className="flex items-center justify-center w-6 h-6 bg-background/90 backdrop-blur rounded-full shadow-sm border border-border" title="Preview">
                                          <Eye className="w-3.5 h-3.5 text-primary" />
                                        </div>
                                      </div>
                                    )}
                                    <div className="flex items-start gap-2 mb-2">
                                      <FileText className="w-4 h-4 text-muted-foreground flex-shrink-0 mt-0.5" />
                                      <div className="flex-1 min-w-0">
                                        <p className="text-xs font-medium truncate">
                                          {source.filename}
                                        </p>
                                        <p className="text-xs text-muted-foreground">
                                          {source.page_number && `Page ${source.page_number} •`}
                                          <span className={cn("font-medium ml-1 px-1.5 py-0.5 rounded", scoreColors.bg, scoreColors.text)}>
                                            {source.similarity_score.toFixed(1)}% match
                                          </span>
                                        </p>
                                      </div>
                                    </div>
                                    <p className="text-xs text-muted-foreground line-clamp-3">
                                      {source.excerpt}
                                    </p>
                                  </div>
                                );
                              })}
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  );
                })}
                {isLoading && (
                  <div className="flex gap-3 sm:gap-4 items-start w-full">
                    <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-full bg-muted flex items-center justify-center flex-shrink-0">
                      <img
                        src={viviLogo}
                        alt="Vivi"
                        className="w-6 h-6 sm:w-8 sm:h-8 object-contain"
                      />
                    </div>
                    <div className="rounded-lg p-3 sm:p-4 bg-muted">
                      <Loader2 className="w-5 h-5 sm:w-6 sm:h-6 animate-spin text-foreground" />
                    </div>
                  </div>
                )}
                <div ref={messagesEndRef} />
              </div>
            </div>

            {/* Scroll to Bottom Button */}
            {showScrollBottom && (
              <button
                onClick={() => {
                  messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
                  setShowScrollBottom(false);
                }}
                className="absolute bottom-24 right-6 p-2 bg-[#6264A7] text-white rounded-full shadow-lg hover:bg-[#53558F] transition-all animate-in fade-in zoom-in z-20"
                title="Scroll to bottom"
              >
                <ArrowDown className="w-5 h-5" />
              </button>
            )}

            {/* Input Area - Pinned at Bottom */}
            <div className="flex-shrink-0 px-3 sm:px-4 py-4 border-t border-border bg-background">
              <form onSubmit={handleSubmit} className="max-w-2xl mx-auto">
                {/* Selected Files Display */}
                {selectedFileIds.length > 0 && (
                  <SelectedFilesDisplay
                    selectedFileIds={selectedFileIds}
                    onRemoveFile={(fileId) => {
                      setSelectedFileIds(selectedFileIds.filter(id => id !== fileId));
                    }}
                    onSelectionChange={(fileIds) => {
                      setSelectedFileIds(fileIds);
                    }}
                  />
                )}

                {/* Saved Prompts Chips Row */}
                {isInputSavedPromptsOpen && (
                  <div className="mb-3 flex flex-wrap gap-2 animate-in fade-in slide-in-from-bottom-2">
                    {savedPromptsLoading ? (
                      <div className="flex items-center gap-2 text-xs text-muted-foreground px-2">
                        <Loader2 className="w-3 h-3 animate-spin" /> Loading prompts...
                      </div>
                    ) : (
                      savedPrompts.map((p) => (
                        <button
                          key={p.id}
                          type="button"
                          onClick={() => {
                            setQuestion(p.name);
                            // Optional: hide after selection
                            // setIsInputSavedPromptsOpen(false);
                          }}
                          className="px-3 py-1.5 rounded-full border border-border bg-card hover:bg-muted text-xs font-medium text-foreground transition-colors flex items-center gap-2"
                        >
                          {p.name}
                        </button>
                      ))
                    )}
                    <button
                      type="button"
                      onClick={() => {
                        // Logic to manage prompts could go here, for now just a placeholder icon
                      }}
                      title="Manage prompts"
                      className="w-7 h-7 rounded-full border border-dashed border-muted-foreground/30 flex items-center justify-center hover:bg-muted text-muted-foreground transition-colors"
                    >
                      <div className="relative w-3 h-3">
                        <img
                          src={promptIcon}
                          alt="Manage"
                          className="w-full h-full object-contain grayscale opacity-50"
                        />
                      </div>
                    </button>
                  </div>
                )}
                <div className="rounded-2xl border border-input bg-card/60 backdrop-blur px-4 py-3">
                  <div className="flex items-center gap-3">
                    {/* Saved Prompts Button */}
                    {/* Saved Prompts Chips Row - Moved outside input container, but checking logic here for context */}
                    <div className="flex-1">
                      <input
                        ref={inputRef}
                        value={question}
                        onChange={(e) => setQuestion(e.target.value)}
                        placeholder="Ask anything..."
                        className="w-full bg-transparent outline-none text-sm text-foreground placeholder:text-muted-foreground"
                        disabled={isLoading}
                      />
                    </div>
                    <div className="flex items-center gap-2">
                      {/* Attach Menu */}
                      <div className="relative" ref={attachMenuRef}>
                        <button
                          type="button"
                          onClick={() => setShowAttachMenu(!showAttachMenu)}
                          className={cn(
                            "h-9 w-9 rounded-lg flex items-center justify-center teams-transition",
                            showAttachMenu ? "bg-muted" : "hover:bg-muted"
                          )}
                          title="Attach"
                        >
                          {showAttachMenu ? (
                            <X className="h-4 w-4" />
                          ) : (
                            <Plus className="h-4 w-4" />
                          )}
                        </button>

                        {/* Dropdown Menu */}
                        {showAttachMenu && (
                          <div className="absolute bottom-full mb-2 right-0 w-48 bg-card border border-border rounded-lg shadow-lg py-2 z-50">
                            <button
                              type="button"
                              className="w-full flex items-center gap-2 px-3 py-2 text-sm text-foreground hover:bg-muted teams-transition"
                              onClick={() => {
                                // Handle attach file action
                                // Don't close immediately so file picker can open
                                fileInputRef.current?.click();
                              }}
                            >
                              <Paperclip className="h-4 w-4" />
                              Attach
                            </button>
                            <div className="border-t border-border my-1" />
                            <div className="flex items-center justify-between px-3 py-2">
                              <span className="text-xs text-foreground">Attach Files</span>
                              <button
                                type="button"
                                onClick={() => setShowFilesSidebar(!showFilesSidebar)}
                                className={cn(
                                  "relative w-11 h-6 rounded-full transition-colors flex-shrink-0",
                                  showFilesSidebar ? "bg-[#6264A7]" : "bg-gray-300"
                                )}
                              >
                                <span
                                  className={cn(
                                    "absolute top-1 left-1 w-4 h-4 bg-white rounded-full shadow-md transition-all duration-200",
                                    showFilesSidebar && "translate-x-5"
                                  )}
                                />
                              </button>
                            </div>
                          </div>
                        )}
                      </div>

                      {/* Prompt Toggle Button - Moved to Right */}
                      <button
                        type="button"
                        onClick={() => setIsInputSavedPromptsOpen(!isInputSavedPromptsOpen)}
                        className={cn(
                          "h-9 w-9 rounded-lg flex items-center justify-center teams-transition",
                          isInputSavedPromptsOpen ? "bg-muted" : "hover:bg-muted"
                        )}
                        title="Show prompts"
                      >
                        <img
                          src={promptIcon}
                          alt="Prompts"
                          className="h-4 w-4 object-contain dark:brightness-0 dark:invert"
                        />
                      </button>

                      <button
                        type="submit"
                        disabled={!question.trim() || isLoading}
                        className={cn(
                          "h-9 w-9 rounded-lg bg-[#6264A7] text-white flex items-center justify-center teams-transition",
                          "disabled:opacity-50 disabled:cursor-not-allowed"
                        )}
                        title="Send"
                      >
                        {isLoading ? (
                          <Loader2 className="h-4 w-4 animate-spin" />
                        ) : (
                          <Send className="h-4 w-4" />
                        )}
                      </button>
                    </div>
                  </div>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>

      {/* Right Sidebar - Files (conditionally shown) */}
      {showFilesSidebar && (
        <div className="animate-in slide-in-from-right duration-300">
          <FilesSidebar
            selectedFileIds={selectedFileIds}
            onSelectionChange={setSelectedFileIds}
          />
        </div>
      )}


      {/* File Preview Modal */}
      <Dialog
        open={!!previewFile}
        onOpenChange={(open) => {
          if (!open) {
            setPreviewFile(null);
            setIsPreviewFullscreen(false);
          }
        }}
      >
        <DialogContent
          className={cn(
            "flex flex-col p-0 gap-0 bg-background transition-all duration-200",
            isPreviewFullscreen
              ? "w-screen h-screen max-w-none rounded-none border-0"
              : "max-w-5xl w-[90vw] h-[85vh]"
          )}
        >
          <DialogHeader className="px-4 py-3 border-b flex-shrink-0 flex-row items-center justify-between space-y-0">
            <DialogTitle className="truncate pr-4 text-base font-semibold flex-1">{previewFile?.name}</DialogTitle>
            <button
              onClick={() => setIsPreviewFullscreen(!isPreviewFullscreen)}
              className="p-1 rounded-md hover:bg-muted transition-colors mr-6"
              title={isPreviewFullscreen ? "Exit Fullscreen" : "Fullscreen"}
            >
              {isPreviewFullscreen ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
            </button>
          </DialogHeader>
          <div className="flex-1 w-full h-full bg-muted/10 relative overflow-hidden">
            {previewFile && (
              (() => {
                const { type, url } = previewFile;
                const cleanType = type.toLowerCase();

                if (['pdf', 'txt'].includes(cleanType)) {
                  return <iframe src={url} className="w-full h-full border-none" title="Preview" />;
                }
                if (['jpg', 'jpeg', 'png', 'gif', 'svg', 'webp'].includes(cleanType)) {
                  return <img src={url} alt="Preview" className="w-full h-full object-contain" />;
                }
                if (['doc', 'docx', 'xls', 'xlsx', 'ppt', 'pptx'].includes(cleanType)) {
                  const viewerUrl = `https://view.officeapps.live.com/op/embed.aspx?src=${encodeURIComponent(url)}`;
                  // Alternative: Google Docs Viewer
                  // const viewerUrl = `https://docs.google.com/viewer?url=${encodeURIComponent(url)}&embedded=true`;
                  return <iframe src={viewerUrl} className="w-full h-full border-none" title="Preview" />;
                }
                return (
                  <div className="flex flex-col items-center justify-center h-full text-muted-foreground p-4">
                    <FileText className="w-16 h-16 mb-4 opacity-20" />
                    <p className="mb-2">Preview not available for this file type.</p>
                    <a
                      href={url}
                      target="_blank"
                      rel="noreferrer"
                      className="px-4 py-2 bg-primary text-primary-foreground rounded-md hover:bg-primary/90 transition-colors"
                    >
                      Download File
                    </a>
                  </div>
                );
              })()
            )}
          </div>
        </DialogContent>
      </Dialog>

      {/* Files Dialog - Shows all files from response */}
      <Dialog open={showFilesDialog} onOpenChange={setShowFilesDialog}>
        <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <FileText className="w-5 h-5" />
              Files ({responseFiles.length})
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-3 mt-4">
            {responseFiles.map((source, idx) => {
              const getScoreColor = (score: number) => {
                if (score >= 80) return { bg: 'bg-green-100', border: 'border-green-300', text: 'text-green-700' };
                if (score >= 60) return { bg: 'bg-lime-100', border: 'border-lime-300', text: 'text-lime-700' };
                if (score >= 40) return { bg: 'bg-yellow-100', border: 'border-yellow-300', text: 'text-yellow-700' };
                if (score >= 20) return { bg: 'bg-orange-100', border: 'border-orange-300', text: 'text-orange-700' };
                return { bg: 'bg-red-100', border: 'border-red-300', text: 'text-red-700' };
              };
              const scoreColors = getScoreColor(source.similarity_score);

              return (
                <div
                  key={`${source.file_id}-${idx}`}
                  className={cn(
                    "rounded-lg border-2 bg-card p-3 relative group cursor-pointer hover:shadow-md transition-shadow",
                    scoreColors.border,
                    source.download_url && "cursor-pointer"
                  )}
                  onClick={() => {
                    if (source.download_url) {
                      const ext = source.filename.split('.').pop()?.toLowerCase() || 'unknown';
                      setPreviewFile({
                        url: source.download_url,
                        name: source.filename,
                        type: ext
                      });
                      setShowFilesDialog(false);
                    }
                  }}
                >
                  {source.download_url && (
                    <div className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity z-10">
                      <div className="flex items-center justify-center w-6 h-6 bg-background/90 backdrop-blur rounded-full shadow-sm border border-border" title="Preview">
                        <Eye className="w-3.5 h-3.5 text-primary" />
                      </div>
                    </div>
                  )}
                  <div className="flex items-start gap-2 mb-2">
                    <FileText className="w-4 h-4 text-muted-foreground flex-shrink-0 mt-0.5" />
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium truncate">
                        {source.filename}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {source.page_number && `Page ${source.page_number} •`}
                        <span className={cn("font-medium ml-1 px-1.5 py-0.5 rounded", scoreColors.bg, scoreColors.text)}>
                          {source.similarity_score.toFixed(1)}% match
                        </span>
                      </p>
                    </div>
                  </div>
                  <p className="text-xs text-muted-foreground line-clamp-3">
                    {source.excerpt}
                  </p>
                </div>
              );
            })}
          </div>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation Modal */}
      <AlertDialog open={!!sessionToDelete} onOpenChange={() => setSessionToDelete(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Are you sure?</AlertDialogTitle>
            <AlertDialogDescription>
              This action cannot be undone. This will permanently delete the chat session.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={executeDeleteSession} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Hidden File Input */}
      <input
        type="file"
        ref={fileInputRef}
        onChange={handleFileUpload}
        className="hidden"
        accept=".pdf,.docx,.xlsx,.ppt,.txt,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet,application/vnd.openxmlformats-officedocument.presentationml.presentation,text/plain"
      />
    </div>
  );
}

