import { useState, useRef, useEffect, useCallback } from "react";
import {
  Loader2,
  Send,
  Plus,
  Paperclip,
  ChevronLeft,
  ChevronRight,
  MessageSquare,
  Trash2,
  X,
  Mail,
  Linkedin,
  Star,
} from "lucide-react";
import { cn, GoLang_Company_Url, ViviAgent_API_URL } from "@/lib/utils";
import { trackEvent } from "@/utils/analytics";
import viviLogo from "@/assets/vivi-logo.png";
import promptIcon from "@/assets/prompt.png";
import { API_BASE_URL, Person_enrichment_GoLang_API_BASE_URL } from "@/lib/utils";
import { ContactApiResponse } from "@/types";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";

// Simple function to convert markdown to HTML
const renderMessageContent = (
  text: string,
  messageId: string, // Added messageId
  navigatingToContactId: string | null,
  mentioned_people?: MentionedPerson[]
) => {
  if (!text) return "";

  let processedText = text;

  if (mentioned_people && mentioned_people.length > 0) {
    mentioned_people.forEach((person, index) => { // Added index parameter
      // Use a regex to avoid replacing parts of words and handle special characters.
      const escapedName = person.name.replace(/[-/\\^$*+?.()|[\]{}]/g, "\\$&");
      const regex = new RegExp(`\\b(${escapedName})\\b`, "g");

      const isNavigating = navigatingToContactId === person.name;

      // Check if both email and LinkedIn are empty
      const hasNoContactInfo = !person.email && !person.linked_in;

      const spinner = isNavigating
        ? ` <span class="animate-spin inline-block w-4 h-4 border-2 border-current border-t-transparent rounded-full ml-2" role="status"></span>`
        : '';

      if (hasNoContactInfo) {
        // If no contact info, just show the name without a link
        processedText = processedText.replace(regex, person.name);
      } else {
        const linkClass = isNavigating
          ? "mentioned-person-trigger font-semibold text-teams-accent cursor-wait"
          : "mentioned-person-trigger font-semibold text-teams-accent hover:underline cursor-pointer";

        processedText = processedText.replace(
          regex,
          `<u class="${linkClass}" title="${person.title}" data-message-id="${messageId}" data-person-index="${index}">${person.name}${spinner}</u>`
        );
      }
    });
  }

  return renderMarkdown(processedText);
};

const renderMarkdown = (text: string) => {
  if (!text) return "";

  // First, handle all non-link markdown formatting
  let html = text
    // Bold
    .replace(/\*\*(.*?)\*\*/g, "<strong>$1</strong>")
    // Italic
    .replace(/\*(.*?)\*/g, "<em>$1</em>")
    // Headers
    .replace(/^### (.*?)$/gm, '<h3 class="text-lg font-bold mt-3 mb-1">$1</h3>')
    .replace(/^## (.*?)$/gm, '<h2 class="text-xl font-bold mt-4 mb-2">$1</h2>')
    .replace(/^# (.*?)$/gm, '<h1 class="text-2xl font-bold mt-4 mb-2">$1</h1>')
    // Lists
    .replace(/^- (.*?)$/gm, '<li class="ml-4">$1</li>')
    .replace(/^\d+\. (.*?)$/gm, '<li class="ml-4 list-decimal">$1</li>')
    // Code blocks
    .replace(
      /```([\s\S]*?)```/g,
      '<pre class="bg-teams-card-hover p-2 rounded my-2 overflow-x-auto"><code>$1</code></pre>'
    )
    // Inline code
    .replace(
      /`([^`]+)`/g,
      '<code class="bg-teams-card-hover px-1 rounded">$1</code>'
    );

  // Create a temporary DOM element to safely process links
  const tempDiv = document.createElement('div');
  tempDiv.innerHTML = html;

  // Check if the content already has HTML links
  const existingLinks = tempDiv.querySelectorAll('a');

  // Only process links if there are no existing HTML links
  if (existingLinks.length === 0) {
    // Process markdown links
    html = html.replace(
      /\[([^\]]+)\]\(([^)]+)\)/g,
      '<a href="$2" class="text-teams-primary underline" target="_blank" rel="noopener noreferrer">$1</a>'
    );

    // Process plain URLs - use a safer approach without negative lookbehind
    // First, create another temporary element with the current HTML
    const urlTempDiv = document.createElement('div');
    urlTempDiv.innerHTML = html;

    // Find all text nodes
    const textNodes = [];
    const walker = document.createTreeWalker(
      urlTempDiv,
      NodeFilter.SHOW_TEXT,
      null
    );

    let node;
    // eslint-disable-next-line no-cond-assign
    while (node = walker.nextNode()) {
      textNodes.push(node);
    }

    // Process each text node to find and replace URLs
    textNodes.forEach(textNode => {
      const urlRegex = /(https?:\/\/[^\s"<>]+)/g;
      const text = textNode.nodeValue;
      const matches = text.match(urlRegex);

      if (matches) {
        const fragment = document.createDocumentFragment();
        let lastIndex = 0;

        matches.forEach(url => {
          const urlIndex = text.indexOf(url, lastIndex);

          // Add text before the URL
          if (urlIndex > lastIndex) {
            fragment.appendChild(
              document.createTextNode(text.substring(lastIndex, urlIndex))
            );
          }

          // Create link element
          const link = document.createElement('a');
          link.href = url;
          link.className = 'text-teams-primary underline';
          link.target = '_blank';
          link.rel = 'noopener noreferrer';
          link.textContent = url;
          fragment.appendChild(link);

          lastIndex = urlIndex + url.length;
        });

        // Add remaining text
        if (lastIndex < text.length) {
          fragment.appendChild(
            document.createTextNode(text.substring(lastIndex))
          );
        }

        // Replace the text node with the fragment
        textNode.parentNode.replaceChild(fragment, textNode);
      }
    });

    // Get the processed HTML
    html = urlTempDiv.innerHTML;
  }

  // Line breaks
  html = html.replace(/\n/g, "<br />");

  // Wrap lists in ul tags
  if (html.includes("<li")) {
    html = html.replace(
      /(<li[^>]*>.*?<\/li>)/gs,
      '<ul class="list-disc ml-4 my-2">$1</ul>'
    );
    // Remove nested uls
    html = html.replace(/<\/ul><ul[^>]*>/g, "");
  }

  return html;
};

interface MentionedPerson {
  id: string;
  name: string;
  email: string;
  linked_in: string;
  title: string;
  profile_pic: string;
  is_contact: boolean;
}

interface Message {
  id: string;
  text: string;
  isUser: boolean;
  timestamp: Date;
  mentioned_people?: MentionedPerson[];
  citations?: string[];
  viviAgentResponse?: string; // Response from Vivi Agent API
}

interface Conversation {
  id: string;
  title: string;
  messages: Message[];
  timestamp: Date;
}

interface ChatSession {
  id: string;
  user_id: string;
  company_id: string;
  file_path: string | null;
  is_active: boolean;
  created_date: string;
  modified_date: string;
}

interface ChatHistoryMessage {
  role: "user" | "assistant";
  content: string;
  timestamp: string;
  mentioned_people?: MentionedPerson[];
  citations?: string[];
}

interface ChatHistoryResponse {
  success: boolean;
  status_code: number;
  message: string;
  data: {
    messages: ChatHistoryMessage[];
    created_at: string;
    updated_at: string;
  };
}

interface ChatSessionsResponse {
  success: boolean;
  status_code: number;
  message: string;
  data: ChatSession[];
}

interface AskViviSimpleProps {
  companyName?: string;
  companyDomain?: string;
  companyId?: string;
  onContactClick2?: (personId: string, personName: string, personEmail?: string, personLinkedinUrl?: string) => void;
}

export function AskViviSimple({
  companyName,
  companyDomain,
  companyId,
  onContactClick2,
}: AskViviSimpleProps) {
  const [question, setQuestion] = useState("");
  const [promptQueryText, setPromptQueryText] = useState<string>("");
  const [isLoading, setIsLoading] = useState(false);
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [conversations, setConversations] = useState<Conversation[]>([
    {
      id: "default",
      title: `Chat about ${companyName || "Company"
        } - ${new Date().toLocaleDateString()}`,
      messages: [],
      timestamp: new Date(),
    },
  ]);
  const [activeConversationId, setActiveConversationId] =
    useState<string>("default");
  const [sessionId, setSessionId] = useState<string>("");
  const [navigatingToContactId, setNavigatingToContactId] = useState<string | null>(null);

  const chatContainerRef = useRef<HTMLDivElement>(null);

  const handleMentionNavigation = useCallback(async (person: MentionedPerson) => {
    setNavigatingToContactId(person.name); // Use name as a temporary unique ID
    try {
      const [firstName, ...lastNameParts] = person.name.split(' ');
      const lastName = lastNameParts.join(' ');

      const response = await fetch(`${API_BASE_URL}/8D1FD405`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'authToken': localStorage.getItem('authToken') || ''
        },
        body: JSON.stringify({
          FirstName: firstName,
          LastName: lastName,
          Email: person.email,
          Linkedin: person.linked_in || '',
          Designation: person.title || ''
        })
      });

      if (!response.ok) {
        throw new Error('Failed to create or identify contact');
      }

      const data = await response.json();
      const contactId = data.contactId;
      const contactName = data.name;

      if (contactId) {
        const selectContactEvent = new CustomEvent('selectContact', {
          detail: {
            id: contactId,
            name: contactName,
            email: person.email,
            linkedin: person.linked_in
          }
        });
        // document.dispatchEvent(selectContactEvent);
        console.log("Contact created:", contactId, person.name, person.email, person.linked_in);
        onContactClick2?.(contactId, person.name, person.email, person.linked_in);
      }

    } catch (error) {
      console.error('Error handling mention navigation:', error);
      // Optionally, show a toast notification for the error
    } finally {
      setNavigatingToContactId(null);
    }
  }, [onContactClick2]);

  // Fetch chat history function at component level
  const fetchChatHistory = useCallback(async (sessionId: string) => {
    try {
      console.log("Fetching chat history for session ID:", sessionId);
      const authToken = localStorage.getItem("authToken") || "bef101cd-4eeb-4418-ae6f-660a51f6407d";

      const response = await fetch(
        `${GoLang_Company_Url}/api/v1/AB4C96F0?x-client=saleslife&session_id=${sessionId}`,
        {
          method: "GET",
          headers: {
            accept: "application/json",
            authToken: authToken,
          },
        }
      );

      if (!response.ok) {
        throw new Error(`Failed to fetch chat history: ${response.status}`);
      }

      const data: ChatHistoryResponse = await response.json();
      console.log("Chat history API response:", data);

      // First check if data.data exists and has messages
      if (data.data && Array.isArray(data.data.messages) && data.data.messages.length > 0) {
        console.log("Found messages in data.data.messages", data.data.messages.length);

        // Convert the API response format to our Message format
        const messages: Message[] = data.data.messages.map((msg) => {
          const message: Message = {
            id: Date.now() + Math.random().toString(),
            text: msg.content,
            isUser: msg.role === "user",
            timestamp: new Date(msg.timestamp),
            mentioned_people: msg.mentioned_people,
            citations:
              msg.citations && msg.citations.length > 0
                ? msg.citations
                : undefined,
          };
          return message;
        });

        console.log("Converted messages for UI:", messages);
        return messages;
      } else {
        console.warn("No chat history found in data.data.messages");
        return [];
      }
    } catch (error) {
      console.error("Error fetching chat history:", error);
      return [];
    }
  }, []);

  // Create chat session function at component level
  const createChatSession = useCallback(async () => {
    try {
      const authToken =
        localStorage.getItem("authToken") ||
        "bef101cd-4eeb-4418-ae6f-660a51f6407d";

      // First, fetch existing sessions
      //   await fetchSessions(authToken);
      const user_id = localStorage.getItem("userId");
      // Then create a new session if needed
      const response = await fetch(
        `${GoLang_Company_Url}/api/v1/1C1E4A46?x-client=saleslife&user_id=${user_id}&company_id=${companyId}`,
        {
          method: "GET",
          headers: {
            accept: "application/json",
            authToken: authToken,
            "Content-Type": "application/json",
          },
        }
      );

      if (!response.ok) {
        throw new Error("Failed to create chat session");
      }

      const sessionData = await response.json();
      const newSessionId = sessionData.data;
      setSessionId(newSessionId);
      console.log("New chat session created:", newSessionId);

      // Immediately fetch chat history for the new session
      const chatHistory = await fetchChatHistory(newSessionId);
      console.log("Fetched chat history for new session:", chatHistory);

      // Add the new session to conversations if it doesn't exist
      setConversations((prev) => {
        if (!prev.some((c) => c.id === newSessionId)) {
          return [
            {
              id: newSessionId,
              title: chatHistory.length > 0
                ? chatHistory[0].text.substring(0, 30) + (chatHistory[0].text.length > 30 ? "..." : "")
                : `New chat - ${new Date().toLocaleTimeString()}`,
              messages: chatHistory, // Use the fetched chat history
              timestamp: new Date(),
            },
            ...prev,
          ];
        }
        return prev;
      });

      // Switch to the new session if it has chat history
      if (chatHistory.length > 0) {
        setActiveConversationId(newSessionId);
      }
    } catch (error) {
      console.error("Error in chat session setup:", error);
      // Fallback to a generated session ID if API call fails
      const fallbackId = "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx"
        .replace(/[xy]/g, function (c) {
          const r = (Math.random() * 16) | 0,
            v = c === "x" ? r : (r & 0x3) | 0x8;
          return v.toString(16);
        })
        .toUpperCase();
      setSessionId(fallbackId);
    }
  }, [companyId, fetchChatHistory]);

  // Fetch sessions function
  useEffect(() => {
    const fetchSessions = async (authToken: string) => {
      try {
        const user_id = localStorage.getItem("userId");
        const response = await fetch(
          `${GoLang_Company_Url}/api/v1/E2F4G6H8?x-client=saleslife&user_id=${user_id}&company_id=${companyId || companyDomain || "unknown"
          }`,
          {
            method: "GET",
            headers: {
              accept: "application/json",
              authToken: authToken,
            },
          }
        );

        if (response.ok) {
          const data: ChatSessionsResponse = await response.json();
          console.log("Fetched sessions:", data);

          // Transform API response to conversations format
          if (data.data && Array.isArray(data.data)) {
            const sessionConversations = data.data.map(
              (session: ChatSession) => ({
                id: session.id || Date.now().toString(),
                title:
                  session.id ||
                  `Chat - ${new Date(
                    session.created_date || Date.now()
                  ).toLocaleString()}`,
                messages: [],
                timestamp: new Date(session.created_date || Date.now()),
              })
            );

            // setConversations(prev => {
            //   // Merge existing conversations with fetched sessions, avoiding duplicates
            //   const existingIds = new Set(prev.map(c => c.id));
            //   const newSessions = sessionConversations.filter((c: any) => !existingIds.has(c.id));
            //   return [...newSessions, ...prev];
            // });
          }
        }
      } catch (error) {
        console.error("Error fetching sessions:", error);
      }
    };

    createChatSession();
  }, [companyId, companyDomain, createChatSession]);

  // Get active conversation messages
  const activeConversation =
    conversations.find((c) => c.id === activeConversationId) ||
    conversations[0];
  const messages = activeConversation.messages;

  // Track component mount and initialize chat session
  useEffect(() => {
    trackEvent("ask_vivi_simple_opened", {
      timestamp: new Date().toISOString(),
    });

    // Create chat session on component mount to load existing chat history
    createChatSession();
  }, [createChatSession]);

  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const [attachedFiles, setAttachedFiles] = useState<File[]>([]);
  const [isDragActive, setIsDragActive] = useState(false);

  const addFiles = useCallback((files: FileList | File[]) => {
    const list = Array.isArray(files) ? files : Array.from(files);
    const allowedExtensions = new Set(["pdf", "docx", "pptx"]);

    const valid = list.filter((f) => {
      const ext = f.name.split(".").pop()?.toLowerCase();
      return !!ext && allowedExtensions.has(ext);
    });

    if (valid.length === 0) return;

    setAttachedFiles((prev) => {
      const combined = [...prev, ...valid];
      return combined.slice(0, 5);
    });
  }, []);

  const removeAttachedFile = useCallback((index: number) => {
    setAttachedFiles((prev) => prev.filter((_, i) => i !== index));
  }, []);

  const handleAttachClick = useCallback(() => {
    fileInputRef.current?.click();
  }, []);

  const handleDragOver = useCallback((e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragActive(true);
  }, []);

  const handleDragLeave = useCallback((e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragActive(false);
  }, []);

  const handleDrop = useCallback((e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      addFiles(e.dataTransfer.files);
    }
  }, [addFiles]);

  const scrollToBottom = () => {
    if (chatContainerRef.current) {
      chatContainerRef.current.scrollTop = chatContainerRef.current.scrollHeight;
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

  useEffect(() => {
    adjustTextareaHeight();
  }, [question]);

  // Effect to handle clicks on mentioned people
  useEffect(() => {
    const handleMentionClick = async (event: MouseEvent) => {
      const target = (event.target as HTMLElement).closest('.mentioned-person-trigger');

      // Only prevent default for mentioned person triggers
      if (target) {
        event.preventDefault();
        const messageId = target.getAttribute("data-message-id");
        const personIndexStr = target.getAttribute("data-person-index");
        const personIndex = personIndexStr ? parseInt(personIndexStr, 10) : -1;

        const message = messages.find((m) => m.id === messageId);

        if (message && message.mentioned_people && personIndex !== -1) {
          const person = message.mentioned_people[personIndex];
          await handleMentionNavigation(person);
        }
      }
      // Let regular links work normally without interference
    };

    const chatContainer = chatContainerRef.current;
    if (chatContainer) {
      chatContainer.addEventListener("click", handleMentionClick);
    }

    return () => {
      chatContainer?.removeEventListener("click", handleMentionClick);
    };
  }, [messages, handleMentionNavigation]);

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

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!question.trim() || isLoading) return;

    const queryText = promptQueryText || question.trim();

    // Add user message to the chat
    const userMessage: Message = {
      id: Date.now().toString(),
      text: question.trim(),
      isUser: true,
      timestamp: new Date(),
    };

    // Update conversation with new message
    setConversations((prev) => {
      return prev.map((conv) => {
        if (conv.id === activeConversationId) {
          // If this is the first message, update the title
          const updatedTitle =
            conv.messages.length === 0
              ? question.trim().substring(0, 30) +
              (question.trim().length > 30 ? "..." : "")
              : conv.title;

          return {
            ...conv,
            title: updatedTitle,
            messages: [...conv.messages, userMessage],
            timestamp: new Date(),
          };
        }
        return conv;
      });
    });
    setQuestion("");
    setAttachedFiles([]);
    setIsLoading(true);
    adjustTextareaHeight();

    // Track user question
    trackEvent("ask_vivi_question", {
      question_length: queryText.length,
      question_text: queryText,
      domain: companyDomain || "unknown",
      timestamp: new Date().toISOString(),
    });

    // Scroll to bottom after adding user message
    scrollToBottom();

    // Get auth token from localStorage or use default
    const authToken =
      localStorage.getItem("authToken") ||
      "bef101cd-4eeb-4418-ae6f-660a51f6407d";

    try {
      // Use the active conversation ID as the session ID
      // This ensures messages are associated with the correct conversation
      const currentSessionId = activeConversationId !== "default" ? activeConversationId : sessionId || Date.now().toString();

      // Prepare API URLs
      const companyApiUrl = `${GoLang_Company_Url}/api/v1/3DCF6AFA?x-client=saleslife`;
      const viviAgentApiUrl = `${ViviAgent_API_URL}/BB176C3D`;

      // Prepare the request bodies
      const companyRequestBody = {
        domain: companyDomain || "unknown.com",
        query: queryText,
        session_id: currentSessionId,
      };

      const viviAgentRequestBody = {
        session_id: currentSessionId,
        query: queryText,
      };

      console.log("Making parallel API requests:", {
        companyApi: { url: companyApiUrl, body: companyRequestBody },
        viviAgentApi: { url: viviAgentApiUrl, body: viviAgentRequestBody },
      });

      // Call both APIs in parallel
      const [companyApiResult, viviAgentApiResult] = await Promise.allSettled([
        // Company Data API
        fetch(companyApiUrl, {
          method: "POST",
          headers: {
            accept: "application/json",
            authToken: authToken,
            "Content-Type": "application/json",
          },
          body: JSON.stringify(companyRequestBody),
        }).then(async (res) => {
          if (!res.ok) {
            const errorText = await res.text();
            console.error("Company API error response:", errorText);
            throw new Error(`Failed to get response: ${res.status}`);
          }
          return res.json();
        }),
        // Vivi Agent API
        fetch(viviAgentApiUrl, {
          method: "POST",
          headers: {
            accept: "application/json",
            authToken: authToken,
            "Content-Type": "application/json",
          },
          body: JSON.stringify(viviAgentRequestBody),
        }).then(async (res) => {
          if (!res.ok) {
            const errorText = await res.text();
            console.error("Vivi Agent API error response:", errorText);
            throw new Error(`Failed to get response: ${res.status}`);
          }
          return res.json();
        }),
      ]);

      // Extract Company API response
      let responseText = "I'm sorry, I couldn't find an answer to that.";
      let mentioned_people: MentionedPerson[] = [];
      let citations: string[] = [];

      if (companyApiResult.status === "fulfilled") {
        const data = companyApiResult.value;
        console.log("Company API response:", data);
        if (data.success && data.data) {
          if (data.data.message) {
            responseText = data.data.message;
          }
          if (data.data.mentioned_people) {
            mentioned_people = data.data.mentioned_people;
          }
          if (data.data.citations) {
            citations = data.data.citations;
          }
        } else if (data.answer) {
          responseText = data.answer;
        } else if (data.response) {
          responseText = data.response;
        }
      } else {
        console.error("Company API failed:", companyApiResult.reason);
        responseText = "Company data is temporarily unavailable.";
      }

      // Extract Vivi Agent API response
      let viviAgentResponseText: string | undefined = undefined;

      if (viviAgentApiResult.status === "fulfilled") {
        const viviData = viviAgentApiResult.value;
        console.log("Vivi Agent API response:", viviData);
        if (viviData.ok && viviData.result?.success && viviData.result?.data?.content) {
          viviAgentResponseText = viviData.result.data.content;
        } else if (viviData.result?.data?.content) {
          viviAgentResponseText = viviData.result.data.content;
        } else if (viviData.content) {
          viviAgentResponseText = viviData.content;
        }
      } else {
        console.error("Vivi Agent API failed:", viviAgentApiResult.reason);
        viviAgentResponseText = "Vivi Agent is temporarily unavailable.";
      }

      const aiMessage: Message = {
        id: Date.now().toString(),
        text: responseText,
        isUser: false,
        timestamp: new Date(),
        mentioned_people: mentioned_people,
        citations: citations.length > 0 ? citations : undefined,
        viviAgentResponse: viviAgentResponseText,
      };

      // Update conversation with AI response
      setConversations((prev) => {
        return prev.map((conv) => {
          if (conv.id === activeConversationId) {
            return {
              ...conv,
              messages: [...conv.messages, aiMessage],
              timestamp: new Date(),
            };
          }
          return conv;
        });
      });

      // Track bot response
      trackEvent("ask_vivi_response", {
        response_length: aiMessage.text.length,
        has_answer: !!aiMessage.text,
        has_vivi_agent: !!viviAgentResponseText,
        domain: companyDomain || "unknown",
        timestamp: new Date().toISOString(),
      });
    } catch (error) {
      console.error("Error fetching answer:", error);

      // Add error message to the chat
      const errorMessage: Message = {
        id: Date.now().toString(),
        text: "Sorry, there was an error processing your request. Please try again.",
        isUser: false,
        timestamp: new Date(),
      };

      // Update conversation with error message
      setConversations((prev) => {
        return prev.map((conv) => {
          if (conv.id === activeConversationId) {
            return {
              ...conv,
              messages: [...conv.messages, errorMessage],
              timestamp: new Date(),
            };
          }
          return conv;
        });
      });

      // Track error
      trackEvent("ask_vivi_error", {
        error_type: "fetch_error",
        error_message: error instanceof Error ? error.message : "Unknown error",
        domain: companyDomain || "unknown",
        timestamp: new Date().toISOString(),
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleSamplePromptClick = (prompt: string) => {
    setQuestion(prompt);
    adjustTextareaHeight();
  };

  type SavedPrompt = {
    id: string;
    name: string;
    promptText: string;
    isFavourite: boolean;
  };

  const [savedPrompts, setSavedPrompts] = useState<SavedPrompt[]>([]);
  const [savedPromptsLoading, setSavedPromptsLoading] = useState(false);
  const [isSavedPromptsOpen, setIsSavedPromptsOpen] = useState(false);
  const [savedPromptsFavouriteLoadingById, setSavedPromptsFavouriteLoadingById] = useState<Record<string, boolean>>({});

  const favouritePrompts = savedPrompts.filter((p) => p.isFavourite);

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
  }, []);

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

  const startNewChatSession = async () => {
    try {
      const userId = localStorage.getItem("userId") || "";
      const authToken =
        localStorage.getItem("authToken") ||
        "bef101cd-4eeb-4418-ae6f-660a51f6407d";

      if (!companyDomain && !companyId) {
        console.error("Company domain or ID is required");
        return null;
      }

      // Using the new API endpoint for creating chat sessions
      const response = await fetch(
        `${GoLang_Company_Url}/api/v1/1C1E4A46?x-client=saleslife&user_id=${userId}&company_id=${companyId || companyDomain || "unknown"}`,
        {
          method: "GET", // Changed from POST to GET based on the curl example
          headers: {
            accept: "application/json",
            authToken: authToken,
          },
        }
      );

      if (!response.ok) {
        throw new Error(`Failed to start chat session: ${response.status}`);
      }

      const data = await response.json();

      // The new API returns session_id in the data field
      if (!data.success || !data.data) {
        throw new Error("Failed to get valid session ID from API");
      }

      const newSessionId = data.data; // This is the session_id from the new API response
      setSessionId(newSessionId);
      console.log("New chat session started:", newSessionId);
      return newSessionId;
    } catch (error) {
      console.error("Error starting new chat session:", error);
      const fallbackId = Date.now().toString();
      setSessionId(fallbackId);
      return fallbackId;
    }
  };



  const handleNewChat = async () => {
    const newSessionId = await startNewChatSession();

    if (!newSessionId) {
      console.error("Failed to create a new session");
      return;
    }

    // Fetch chat history for the new session
    const chatHistory = await fetchChatHistory(newSessionId);

    const newConversation: Conversation = {
      id: newSessionId,
      title: chatHistory.length > 0
        ? chatHistory[0].text.substring(0, 30) + (chatHistory[0].text.length > 30 ? "..." : "")
        : `New chat - ${new Date().toLocaleTimeString()}`,
      messages: chatHistory,
      timestamp: new Date(),
    };

    setConversations((prev) => [newConversation, ...prev]);
    setActiveConversationId(newConversation.id);
  };

  const handleSelectConversation = async (id: string) => {
    setActiveConversationId(id);

    try {
      // Always fetch fresh chat history for this conversation
      const chatHistory = await fetchChatHistory(id);

      if (chatHistory.length > 0) {
        // Directly update the conversation with fetched history
        setConversations(prev => prev.map(conv => {
          if (conv.id === id) {
            // Create a completely new conversation object
            const updatedConv = {
              ...conv,
              messages: chatHistory,
              title: conv.title.startsWith('New chat') && chatHistory.length > 0
                ? chatHistory[0].text.substring(0, 30) + (chatHistory[0].text.length > 30 ? '...' : '')
                : conv.title
            };
            return updatedConv;
          }
          return conv;
        }));
      }
    } catch (error) {
      console.error("Error fetching chat history for conversation:", error);
    }
  };

  const handleDeleteConversation = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();

    setConversations((prev) => {
      const filtered = prev.filter((conv) => conv.id !== id);

      // If we're deleting the active conversation, select another one
      if (id === activeConversationId && filtered.length > 0) {
        setActiveConversationId(filtered[0].id);
      }

      // If this was the last conversation, create a new empty one
      if (filtered.length === 0) {
        const newConversation: Conversation = {
          id: Date.now().toString(),
          title: `New chat - ${new Date().toLocaleTimeString()}`,
          messages: [],
          timestamp: new Date(),
        };
        setActiveConversationId(newConversation.id);
        return [newConversation];
      }

      return filtered;
    });
  };

  // Sample prompts related to company research
  const samplePrompts: string[] = [];

  return (
    <>
      <div className="flex flex-col h-full w-full overflow-hidden">
        {/* Main content area */}
        <div
          className="flex flex-1 overflow-hidden relative"
          style={{ height: "calc(100vh - 320px)" }}
        >
          {/* Middle section - Scrollable chat area */}
          <div className="flex-1 flex flex-col bg-teams overflow-hidden">
            <div
              className="flex-1 overflow-y-auto p-3 space-y-6 scroll-smooth"
              ref={chatContainerRef}
              style={{ scrollBehavior: "smooth" }}
            >
              <div className="w-full max-w-7xl mx-auto px-2">
                {messages.length === 0 ? (
                  <div className="h-full flex flex-col items-center justify-center text-teams-foreground-muted py-16">
                    <h2 className="text-2xl font-semibold mb-4 text-teams-foreground">
                      Ask Vivi about {companyName || "this company"}
                    </h2>
                    <p className="text-lg mb-6">
                      Ask me anything about company details, market information,
                      or competitive analysis.
                    </p>
                  </div>
                ) : (
                  <div className="space-y-6">
                    {messages.map((message) => (
                      <div
                        key={message.id}
                        className={cn(
                          "flex w-full",
                          message.isUser ? "justify-end" : "justify-start"
                        )}
                      >
                        {!message.isUser && message.viviAgentResponse ? (
                          // Dual Card View for AI Response with Vivi Agent Data
                          <div className="w-full max-w-full mr-auto">
                            <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
                              {/* Card 1: Company Data */}
                              <div className="rounded-xl overflow-hidden shadow-sm border border-teams-divider bg-teams-card">
                                <div className="bg-teams-card-hover px-4 py-3 border-b border-teams-divider flex items-center gap-2">
                                  <div className="w-6 h-6 flex items-center justify-center bg-teams-card rounded-full border border-teams-divider">
                                    <img
                                      src={viviLogo}
                                      alt="Vivi"
                                      className="w-4 h-4 object-contain"
                                    />
                                  </div>
                                  <span className="font-semibold text-sm text-teams-foreground">Company Data</span>
                                </div>
                                <div className="p-4 text-teams-foreground">
                                  <div
                                    className="text-sm mb-1 markdown-content"
                                    dangerouslySetInnerHTML={{
                                      __html: renderMessageContent(
                                        message.text,
                                        message.id,
                                        navigatingToContactId,
                                        message.mentioned_people
                                      ),
                                    }}
                                  />
                                  {message.citations && message.citations.length > 0 && (
                                    <div className="mt-4 pt-3 border-t border-teams-divider">
                                      <p className="text-xs font-medium mb-2 text-teams-foreground-muted">Sources:</p>
                                      <ul className="text-xs space-y-1.5">
                                        {message.citations.map((citation, index) => (
                                          <li key={index}>
                                            <a
                                              href={citation}
                                              target="_blank"
                                              rel="noopener noreferrer"
                                              className="text-teams-primary hover:underline flex items-center gap-1.5"
                                            >
                                              <span className="bg-teams-card-hover px-1.5 rounded text-[10px] border border-teams-divider">{index + 1}</span>
                                              <span className="truncate">{citation}</span>
                                            </a>
                                          </li>
                                        ))}
                                      </ul>
                                    </div>
                                  )}
                                  <p className="text-xs opacity-70 mt-3">
                                    {formatTimestamp(message.timestamp)}
                                  </p>
                                </div>
                              </div>

                              {/* Card 2: Vivi Agent */}
                              <div className="rounded-xl overflow-hidden shadow-sm border border-teams-divider bg-teams-card">
                                <div className="bg-teams-card-hover px-4 py-3 border-b border-teams-divider flex items-center gap-2">
                                  <div className="w-6 h-6 flex items-center justify-center bg-indigo-100 rounded-full border border-indigo-200">
                                    <span className="text-sm">🤖</span>
                                  </div>
                                  <span className="font-semibold text-sm text-teams-foreground">Vivi Agent</span>
                                </div>
                                <div className="p-4 text-teams-foreground">
                                  <div
                                    className="text-sm mb-1 markdown-content"
                                    dangerouslySetInnerHTML={{
                                      __html: renderMarkdown(message.viviAgentResponse || ""),
                                    }}
                                  />
                                  <p className="text-xs opacity-70 mt-3">
                                    {formatTimestamp(message.timestamp)}
                                  </p>
                                </div>
                              </div>
                            </div>
                          </div>
                        ) : (
                          // Standard View (User message or Single AI response)
                          <div
                            className={cn(
                              "max-w-[80%] rounded-xl overflow-hidden shadow-sm border border-teams-divider",
                              message.isUser ? "ml-auto" : "mr-auto"
                            )}
                          >
                            <div className={cn(
                              "flex items-start",
                              message.isUser ? "flex-row-reverse" : "flex-row"
                            )}>
                              <div
                                className={cn(
                                  "w-10 h-10 flex items-center justify-center flex-shrink-0",
                                  message.isUser
                                    ? "bg-teams-primary"
                                    : "bg-teams-card"
                                )}
                              >
                                {message.isUser ? (
                                  <span className="text-white font-medium"></span>
                                ) : (
                                  <img
                                    src={viviLogo}
                                    alt="Vivi"
                                    className="w-8 h-8 object-contain"
                                  />
                                )}
                              </div>
                              <div
                                className={cn(
                                  "p-4 flex-1",
                                  message.isUser
                                    ? "bg-teams-primary text-white"
                                    : "bg-teams-card text-teams-foreground"
                                )}
                              >
                                {message.isUser ? (
                                  <p className="text-sm mb-1">{message.text}</p>
                                ) : (
                                  <>
                                    <div
                                      className="text-sm mb-1 markdown-content"
                                      dangerouslySetInnerHTML={{
                                        __html: renderMessageContent(
                                          message.text,
                                          message.id, // Pass messageId
                                          navigatingToContactId,
                                          message.mentioned_people
                                        ),
                                      }}
                                    />
                                    {message.citations && message.citations.length > 0 && (
                                      <div className="mt-2 pt-2 border-t border-teams-divider">
                                        <p className="text-xs font-medium mb-1 text-teams-foreground-muted">Sources:</p>
                                        <ul className="text-xs space-y-1">
                                          {message.citations.map((citation, index) => (
                                            <li key={index}>
                                              <a
                                                href={citation}
                                                target="_blank"
                                                rel="noopener noreferrer"
                                                className="text-teams-primary hover:underline"
                                              >
                                                [{index + 1}] {citation}
                                              </a>
                                            </li>
                                          ))}
                                        </ul>
                                      </div>
                                    )}
                                  </>
                                )}
                                <p className="text-xs opacity-70">
                                  {formatTimestamp(message.timestamp)}
                                </p>
                              </div>
                            </div>
                          </div>
                        )}
                      </div>
                    ))}
                    {isLoading && (
                      <div className="flex w-full justify-start">
                        <div className="max-w-[80%] rounded-xl overflow-hidden shadow-sm border border-teams-divider">
                          <div className="flex items-start">
                            <div className="w-10 h-10 bg-teams-card flex items-center justify-center flex-shrink-0">
                              <img
                                src={viviLogo}
                                alt="Vivi"
                                className="w-8 h-8 object-contain"
                              />
                            </div>
                            <div className="flex-1 p-4 bg-teams-card">
                              <Loader2 className="w-6 h-6 animate-spin text-teams-foreground" />
                            </div>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Bottom section - Fixed */}
        <div
          className="bg-teams border-t border-teams-divider shadow-lg px-4 py-3"
          style={{ position: "sticky", bottom: 0, left: 0, right: 0, zIndex: 10 }}
        >
          <div className="w-full max-w-5xl mx-auto">
            <div className="w-full">
              {/* Sample prompts */}
              {(favouritePrompts.length > 0 || samplePrompts.length > 0) && (
                <div className="mb-4">
                  {favouritePrompts.length > 0 ? (
                    <>
                      <h3 className="text-sm font-medium mb-2 text-teams-foreground-muted">
                        Try asking:
                      </h3>
                      <div className="flex flex-wrap gap-2">
                        {favouritePrompts.map((p) => (
                          <button
                            key={p.id}
                            type="button"
                            onClick={() => {
                              setQuestion(p.name);
                              setPromptQueryText(p.promptText);
                              adjustTextareaHeight();
                            }}
                            className="bg-teams-card hover:bg-teams-card-hover border border-teams-divider text-teams-foreground text-sm font-normal px-3 py-1.5 rounded-full transition-all duration-200
                                     hover:shadow-sm hover:-translate-y-0.5 hover:border-teams-primary/30 focus:outline-none focus:ring-2 focus:ring-teams-primary/20 focus:ring-offset-1"
                          >
                            {p.name}
                          </button>
                        ))}
                      </div>
                    </>
                  ) : (
                    <>
                      <h3 className="text-sm font-medium mb-2 text-teams-foreground-muted">
                        Try asking:
                      </h3>
                      <div className="flex flex-wrap gap-2">
                        {samplePrompts.map((prompt, index) => (
                          <button
                            key={index}
                            type="button"
                            onClick={() => handleSamplePromptClick(prompt)}
                            className="bg-teams-card hover:bg-teams-card-hover border border-teams-divider text-teams-foreground text-sm font-normal px-3 py-1.5 rounded-full transition-all duration-200
                                     hover:shadow-sm hover:-translate-y-0.5 hover:border-teams-primary/30 focus:outline-none focus:ring-2 focus:ring-teams-primary/20 focus:ring-offset-1"
                          >
                            {prompt}
                          </button>
                        ))}
                      </div>
                    </>
                  )}
                </div>
              )}

              <div className="max-w-3xl mx-auto mb-5">
                <input
                  ref={fileInputRef}
                  type="file"
                  className="hidden"
                  accept=".pdf,.docx,.xlsx,.ppt,.txt,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet,application/vnd.openxmlformats-officedocument.presentationml.presentation,text/plain"
                  multiple
                  onChange={(e) => {
                    if (e.target.files && e.target.files.length > 0) {
                      addFiles(e.target.files);
                      e.target.value = "";
                    }
                  }}
                />

                {attachedFiles.length > 0 && (
                  <div className="mb-2 flex flex-wrap gap-2">
                    {attachedFiles.map((file, idx) => (
                      <div
                        key={`${file.name}-${file.size}-${idx}`}
                        className="flex items-center gap-2 max-w-full rounded-full border border-teams-divider bg-teams-card px-3 py-1 text-sm text-teams-foreground"
                        title={file.name}
                      >
                        <span className="truncate max-w-[260px]">{file.name}</span>
                        <button
                          type="button"
                          onClick={() => removeAttachedFile(idx)}
                          className="p-0.5 rounded hover:bg-teams-card-hover"
                          aria-label={`Remove ${file.name}`}
                        >
                          <X className="w-4 h-4" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}

                <div
                  className="relative"
                  onDragOver={handleDragOver}
                  onDragLeave={handleDragLeave}
                  onDrop={handleDrop}
                >
                  {isDragActive && (
                    <div className="absolute inset-0 z-10 flex items-center justify-center rounded-lg border-2 border-dashed border-teams-primary bg-teams-card/80 text-sm text-teams-foreground">
                      Drop files to attach (.pdf, .docx, .pptx)
                    </div>
                  )}

                  {/* Input form */}
                  <div className="flex items-center gap-2">
                    <Popover open={isSavedPromptsOpen} onOpenChange={setIsSavedPromptsOpen}>
                      <PopoverTrigger asChild>
                        <button
                          type="button"
                          title="Saved prompts"
                          className="h-[44px] w-[44px] flex-shrink-0 rounded-lg bg-teams-card flex items-center justify-center hover:bg-teams-card-hover transition-colors"
                        >
                          <span className="relative inline-flex">
                            <img
                              src={promptIcon}
                              alt="Saved prompts"
                              className="h-5 w-5 object-contain dark:brightness-0 dark:invert"
                            />
                          </span>
                        </button>
                      </PopoverTrigger>
                      <PopoverContent align="start" className="w-96 p-0">
                        <div className="p-3 border-b border-teams-divider flex items-center justify-between">
                          <div className="font-semibold text-sm text-teams-foreground">Saved prompts</div>
                        </div>
                        <div className="max-h-72 overflow-auto">
                          {savedPromptsLoading ? (
                            <div className="p-4 flex items-center gap-2 text-sm text-teams-foreground-muted">
                              <Loader2 className="w-4 h-4 animate-spin" />
                              Loading...
                            </div>
                          ) : savedPrompts.length === 0 ? (
                            <div className="p-4 text-sm text-teams-foreground-muted">No prompts found</div>
                          ) : (
                            <div className="p-2">
                              {savedPrompts.map((p) => (
                                <button
                                  key={p.id}
                                  type="button"
                                  onClick={() => {
                                    setQuestion(p.name);
                                    setPromptQueryText(p.promptText);
                                    adjustTextareaHeight();
                                    setIsSavedPromptsOpen(false);
                                  }}
                                  className="w-full text-left rounded-lg px-3 py-2 hover:bg-teams-card-hover teams-transition flex items-start justify-between gap-3"
                                >
                                  <div className="min-w-0">
                                    <div className="text-sm font-semibold text-teams-foreground truncate">{p.name}</div>
                                    <div className="text-xs text-teams-foreground-muted truncate">{p.promptText}</div>
                                  </div>
                                  <button
                                    type="button"
                                    onClick={(e) => {
                                      e.preventDefault();
                                      e.stopPropagation();
                                      toggleSavedPromptFavourite(p.id, !p.isFavourite);
                                    }}
                                    disabled={!!savedPromptsFavouriteLoadingById[p.id]}
                                    className="w-7 h-7 rounded-md flex items-center justify-center bg-transparent hover:bg-teams-card teams-transition shrink-0 disabled:opacity-50 disabled:cursor-not-allowed"
                                    aria-label={p.isFavourite ? `Remove ${p.name} from favourites` : `Add ${p.name} to favourites`}
                                    title={p.isFavourite ? "Remove from favourites" : "Add to favourites"}
                                  >
                                    {savedPromptsFavouriteLoadingById[p.id] ? (
                                      <Loader2 className="w-4 h-4 animate-spin text-teams-foreground-muted" />
                                    ) : (
                                      <Star
                                        className={cn(
                                          "w-4 h-4",
                                          p.isFavourite ? "fill-yellow-400 text-yellow-400" : "text-teams-foreground-muted"
                                        )}
                                      />
                                    )}
                                  </button>
                                </button>
                              ))}
                            </div>
                          )}
                        </div>
                      </PopoverContent>
                    </Popover>

                    <form onSubmit={handleSubmit} className="relative flex-1">
                      <textarea
                        ref={textareaRef}
                        value={question}
                        onChange={(e) => {
                          setQuestion(e.target.value);
                          setPromptQueryText("");
                          adjustTextareaHeight();
                        }}
                        onKeyDown={(e) => {
                          if (e.key === "Enter" && !e.shiftKey) {
                            e.preventDefault();
                            if (question.trim() && !isLoading) {
                              handleSubmit(e);
                            }
                          }
                        }}
                        placeholder="Ask me anything about this company..."
                        className="w-full rounded-lg pl-12 pr-12 py-3 bg-teams-card border border-teams-divider focus:outline-none focus:ring-1 focus:ring-teams-icon-DEFAULT resize-none text-teams-foreground"
                        rows={1}
                        style={{ minHeight: "44px", maxHeight: "120px" }}
                      />

                      <button
                        type="button"
                        onClick={handleAttachClick}
                        disabled={isLoading}
                        className="absolute left-2 top-1/2 -translate-y-1/2 p-2 rounded-full text-teams-foreground hover:bg-teams-card-hover disabled:opacity-50 disabled:cursor-not-allowed"
                        aria-label="Attach files"
                      >
                        <Paperclip className="w-5 h-5" />
                      </button>

                      <button
                        type="submit"
                        disabled={isLoading || !question.trim()}
                        className="absolute right-2 top-1/2 -translate-y-1/2 p-2 rounded-full bg-teams-primary text-teams-card disabled:opacity-50 disabled:cursor-not-allowed"
                      >
                        {isLoading ? (
                          <Loader2 className="w-5 h-5 animate-spin" />
                        ) : (
                          <Send className="w-5 h-5" />
                        )}
                      </button>
                    </form>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}

