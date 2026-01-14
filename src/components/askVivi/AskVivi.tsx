import { useState, useRef, useEffect, useCallback } from "react";
import {
  Search,
  Settings,
  Image,
  Globe,
  Paperclip,
  Mic,
  Loader2,
  Send,
  Calendar,
  Users,
  Clock,
} from "lucide-react";
import {
  API_BASE_URL,
  cn,
  GoLang_Company_Url,
  GoLang_Person_Url,
} from "@/lib/utils";
import { trackEvent } from "@/utils/analytics";
import { trackEvent as trackEventObj } from "@/utils/tracking";
import { getEventsApiUrl, shouldFetchEventsOnline } from "@/lib/eventCache";
import { shouldForceRefresh } from "@/utils/weeklyRefresh";
import { useNavigate } from "react-router-dom";
import viviLogo from "@/assets/vivi-logo.png";
import { MeetingModel } from "@/types";

interface Message {
  id: string;
  text: string;
  isUser: boolean;
  timestamp: Date;
}

interface CalendarCard {
  id: string;
  title: string;
  date: string;
  time: string;
  attendees: number;
  type: string;
  description: string;
}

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

export function AskVivi() {
  const navigate = useNavigate();
  const [question, setQuestion] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [messages, setMessages] = useState<Message[]>([]);
  const [displayEvents, setDisplayEvents] = useState<Event[]>([]);
  const [isLoadingEvents, setIsLoadingEvents] = useState(false);
  const [isFetchingOnline, setIsFetchingOnline] = useState(false);
  const [eventsError, setEventsError] = useState<string | null>(null);
  const [isLoadingCards, setIsLoadingCards] = useState(false);
  const [loadingMessageIndex, setLoadingMessageIndex] = useState(0);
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
    adjustContentToScreen();
    window.addEventListener("resize", adjustContentToScreen);
    return () => {
      window.removeEventListener("resize", adjustContentToScreen);
    };
  }, [fetchEvents, fetchCards, adjustContentToScreen]);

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
    if (chatContainerRef.current) {
      chatContainerRef.current.scrollTop =
        chatContainerRef.current.scrollHeight;
    }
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
      const authToken = localStorage.getItem("authToken") || "";
      const response = await fetch(
        "https://saleslife-file-search-dev-811039469089.europe-north1.run.app/2FFCDDD8",
        {
          method: "POST",
          headers: {
            "accept": "application/json",
            "authToken": authToken,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            query: trimmed,
          }),
        }
      );

      if (!response.ok) {
        if (response.status === 400) {
          throw new Error(
            "Unexpected error occurred. Please contact administrator."
          );
        }
        throw new Error(`API request failed with status ${response.status}`);
      }

      const data = await response.json();
      const aiMessage: Message = {
        id: Date.now().toString(),
        text: data.answer || "I'm sorry, I couldn't find an answer to that.",
        isUser: false,
        timestamp: new Date(),
      };

      setMessages((prev) => [...prev, aiMessage]);

      trackEvent("ask_vivi_response", {
        response_length: aiMessage.text.length,
        has_answer: !!data.answer,
        response_time_ms:
          Date.now() - new Date(userMessage.timestamp).getTime(),
        timestamp: new Date().toISOString(),
      });
    } catch (error) {
      console.error("Error fetching answer:", error);

      const errorMessage: Message = {
        id: Date.now().toString(),
        text:
          error instanceof Error &&
            error.message ===
            "Unexpected error occurred. Please contact administrator."
            ? error.message
            : "Sorry, there was an error processing your request. Please try again.",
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
      className="flex-1 h-full max-h-full bg-background text-foreground flex flex-col items-center overflow-hidden"
    >
      <div className="flex flex-col w-full max-w-3xl px-3 sm:px-4 py-6 h-full">
        <div className="flex-1 min-h-0 overflow-y-auto scrollbar-none">
          <div className="flex flex-col items-center justify-start gap-6">
            {messages.length === 0 ? (
              <div className="flex flex-col items-center justify-center text-muted-foreground">
                <img
                  src={viviLogo}
                  alt="Vivi"
                  className="w-24 h-24 sm:w-32 sm:h-32 mb-6 sm:mb-8 object-contain"
                />
                <h2 className="text-2xl sm:text-3xl font-semibold mb-3 sm:mb-4 text-foreground text-center">
                  Hello from Vivi
                </h2>
                <p className="text-base sm:text-lg text-center">
                  Designed by Closers. Powered by AI.
                </p>
              </div>
            ) : (
              <div ref={chatContainerRef} className="w-full max-w-2xl overflow-hidden">
                <div className="space-y-4 sm:space-y-6">
                  {messages.slice(-6).map((message) => (
                    <div
                      key={message.id}
                      className={cn(
                        "flex gap-3 sm:gap-4 items-start max-w-2xl mx-auto w-full",
                        message.isUser ? "flex-row-reverse" : "flex-row"
                      )}
                    >
                      <div
                        className={cn(
                          "w-8 h-8 sm:w-10 sm:h-10 rounded-full flex items-center justify-center flex-shrink-0",
                          message.isUser ? "bg-teams-icon-DEFAULT" : "bg-muted"
                        )}
                      >
                        {message.isUser ? (
                          "U"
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
                          "rounded-lg p-3 sm:p-4 flex-1 min-w-0",
                          message.isUser
                            ? "bg-teams-icon-DEFAULT text-white"
                            : "bg-muted text-foreground"
                        )}
                      >
                        <p className="text-sm mb-1 break-words">{message.text}</p>
                        <p className="text-xs opacity-70">
                          {formatTimestamp(message.timestamp)}
                        </p>
                      </div>
                    </div>
                  ))}
                  {isLoading && (
                    <div className="flex gap-3 sm:gap-4 items-start max-w-2xl mx-auto w-full">
                      <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-full bg-muted flex items-center justify-center flex-shrink-0">
                        <img
                          src={viviLogo}
                          alt="Vivi"
                          className="w-6 h-6 sm:w-8 sm:h-8 object-contain"
                        />
                      </div>
                      <div className="flex-1 rounded-lg p-3 sm:p-4 bg-muted">
                        <Loader2 className="w-5 h-5 sm:w-6 sm:h-6 animate-spin text-foreground" />
                      </div>
                    </div>
                  )}
                </div>
              </div>
            )}

            <form onSubmit={handleSubmit} className="w-full max-w-2xl">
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
                      value={question}
                      onChange={(e) => setQuestion(e.target.value)}
                      placeholder="Ask anything..."
                      className="w-full bg-transparent outline-none text-sm text-foreground placeholder:text-muted-foreground"
                      disabled={isLoading}
                    />
                  </div>
                  <div className="flex items-center gap-2">
                    {/* <button
                    type="button"
                    className="h-9 w-9 rounded-lg flex items-center justify-center teams-transition hover:bg-muted"
                    title="Web"
                  >
                    <Globe className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    className="h-9 w-9 rounded-lg flex items-center justify-center teams-transition hover:bg-muted"
                    title="Settings"
                  >
                    <Settings className="h-4 w-4" />
                  </button> */}
                    <button
                      type="button"
                      className="h-9 w-9 rounded-lg flex items-center justify-center teams-transition hover:bg-muted"
                      title="Attach"
                    >
                      <Paperclip className="h-4 w-4" />
                    </button>
                    {/* <button
                    type="button"
                    className="h-9 w-9 rounded-lg flex items-center justify-center teams-transition hover:bg-muted"
                    title="Voice"
                  >
                    <Mic className="h-4 w-4" />
                  </button> */}
                    <button
                      type="submit"
                      disabled={!question.trim() || isLoading}
                      className={cn(
                        "h-9 w-9 rounded-lg bg-teams-icon-DEFAULT text-white flex items-center justify-center teams-transition",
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

              <div className="mt-4 flex flex-wrap justify-center gap-2">
                <button
                  type="button"
                  onClick={() =>
                    handleDealPrompt(
                      "Territory Buying Signals Monitor: Summarize recent buying signals, intent, and engagement changes across my focus territory and accounts. Highlight the strongest triggers and who is showing intent."
                    )
                  }
                  className="px-4 py-2 rounded-full border border-input bg-muted/30 teams-transition hover:bg-muted text-sm"
                >
                  Territory Buying Signals Monitor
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

              <div className="mt-20">
                <h3 className="text-sm font-semibold mb-2 text-foreground text-center">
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
      </div>
    </div>
  );
}
