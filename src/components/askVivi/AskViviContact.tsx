import { useState, useRef, useEffect, useCallback } from "react";
import {
  Loader2,
  Send,
  Plus,
  Paperclip,
  X,
  ChevronLeft,
  ChevronRight,
  MessageSquare,
  Trash2,
  Copy,
  Star,
} from "lucide-react";
import { API_BASE_URL, cn, Person_enrichment_GoLang_API_BASE_URL } from "@/lib/utils";
import { trackEvent } from "@/utils/analytics";
import viviLogo from "@/assets/vivi-logo.png";
import promptIcon from "@/assets/prompt.png";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";

// Simple function to convert markdown to HTML
const renderMarkdown = (text: string) => {
  if (!text) return "";

  // Replace markdown syntax with HTML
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
    )
    // Links in [text](url) format - display full URL text
    .replace(
      /\[([^\]]+)\]\(([^)]+)\)/g,
      '<a href="$2" target="_blank" rel="noreferrer" class="text-blue-600 dark:text-blue-400 hover:underline">$1</a>'
    )
    // Handle (URL: https://...) pattern
    .replace(
      /\(URL:\s*(https?:\/\/[^\s)\n]+)\s*\)/g,
      '(URL: <a href="$1" target="_blank" rel="noreferrer" class="text-blue-600 dark:text-blue-400 hover:underline break-all">$1</a>)'
    )
    // Line breaks
    .replace(/\n/g, "<br />");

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

interface Message {
  id: string;
  text: string;
  isUser: boolean;
  timestamp: Date;
  citations?: string[];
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

interface AskViviContactProps {
  contactName?: string;
  contactEmail?: string;
  contactId?: string;
  personId?: string;
}

export function AskViviContact({
  contactName,
  contactEmail,
  contactId,
  personId,
}: AskViviContactProps) {
  const [question, setQuestion] = useState("");
  const [promptTitle, setPromptTitle] = useState<string>("");
  const [promptQueryText, setPromptQueryText] = useState<string>("");
  const [isLoading, setIsLoading] = useState(false);
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [conversations, setConversations] = useState<Conversation[]>([
    {
      id: "default",
      title: `Chat about ${contactName || "Contact"
        } - ${new Date().toLocaleDateString()}`,
      messages: [],
      timestamp: new Date(),
    },
  ]);
  const [activeConversationId, setActiveConversationId] =
    useState<string>("default");
  const [sessionId, setSessionId] = useState<string>("");

  // Fetch chat history function
  const fetchChatHistory = useCallback(async (sessionId: string) => {
    try {
      const authToken =
        localStorage.getItem("authToken") ||
        "bef101cd-4eeb-4418-ae6f-660a51f6407d";
      const response = await fetch(
        `${Person_enrichment_GoLang_API_BASE_URL}/E3449D18?x-client=saleslife&session_id=${sessionId}`,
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
      if (data.data && Array.isArray(data.data.messages)) {
        return data.data.messages.map((msg) => ({
          id: Date.now() + Math.random().toString(),
          text: msg.content,
          isUser: msg.role === "user",
          timestamp: new Date(msg.timestamp),
        }));
      }
      return [];
    } catch (error) {
      console.error("Error fetching chat history:", error);
      return [];
    }
  }, []);

  // Get or create a chat session when the component mounts or contactId changes
  useEffect(() => {
    const getOrCreateChatSession = async () => {
      if (!contactId) return;

      try {
        const authToken =
          localStorage.getItem("authToken") ||
          "bef101cd-4eeb-4418-ae6f-660a51f6407d";

        const response = await fetch(
          `${Person_enrichment_GoLang_API_BASE_URL}/1552FDE4?x-client=saleslife&contact_id=${contactId}`,
          {
            method: "GET",
            headers: {
              accept: "application/json",
              authToken: authToken,
            },
          }
        );

        if (!response.ok) {
          throw new Error("Failed to get/create chat session");
        }

        const sessionData = await response.json();
        const newSessionId = sessionData.data;
        setSessionId(newSessionId);
        console.log("Chat session ID:", newSessionId);

        const history = await fetchChatHistory(newSessionId);
        const newConversation: Conversation = {
          id: newSessionId,
          title: `Chat about ${contactName}`,
          messages: history,
          timestamp: new Date(),
        };
        setConversations([newConversation]);
        setActiveConversationId(newSessionId);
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
    };

    getOrCreateChatSession();
  }, [contactId, contactName, fetchChatHistory]);

  // Get active conversation messages
  const activeConversation =
    conversations.find((c) => c.id === activeConversationId) ||
    conversations[0];
  const messages = activeConversation.messages;

  // Track component mount
  useEffect(() => {
    trackEvent("ask_vivi_simple_opened", {
      timestamp: new Date().toISOString(),
    });
  }, []);

  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const chatContainerRef = useRef<HTMLDivElement>(null);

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

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!question.trim() || isLoading) return;

    const queryText = promptQueryText || question.trim();
    const titleText = promptQueryText ? promptTitle || "" : "";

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
    // Capture files before clearing state so they can be sent with the API call
    const filesToSend = [...attachedFiles];
    setQuestion("");
    setAttachedFiles([]);
    setIsLoading(true);
    adjustTextareaHeight();

    // Track user question
    trackEvent("ask_vivi_question", {
      question_length: queryText.length,
      question_text: queryText,
      domain: contactId || "unknown",
      timestamp: new Date().toISOString(),
      has_files: filesToSend.length > 0,
      file_count: filesToSend.length,
    });

    // Scroll to bottom after adding user message
    scrollToBottom();

    // Get auth token from localStorage or use default
    const authToken =
      localStorage.getItem("authToken") ||
      "bef101cd-4eeb-4418-ae6f-660a51f6407d";

    try {
      // Use the existing session ID or generate a fallback if not available
      const currentSessionId = sessionId || Date.now().toString();

      // Make the main API call with the session ID
      const apiUrl = `${Person_enrichment_GoLang_API_BASE_URL}/C5305E35?x-client=saleslife`;

      // Prepare the request body with the session ID
      const requestBody = {
        person_id: personId,
        query: queryText,
        title: titleText,
        session_id: currentSessionId,
      };

      console.log("Making API request with:", {
        url: apiUrl,
        body: requestBody,
        headers: { authToken },
        files: filesToSend.map((f) => f.name),
      });

      // Call API — use FormData when files are attached, JSON otherwise
      let response: Response;
      if (filesToSend.length > 0) {
        const formData = new FormData();
        formData.append("person_id", personId);
        formData.append("query", queryText);
        formData.append("title", titleText);
        formData.append("session_id", currentSessionId);
        filesToSend.forEach((file) => {
          formData.append("files", file, file.name);
        });
        response = await fetch(apiUrl, {
          method: "POST",
          headers: {
            accept: "application/json",
            authToken: authToken,
          },
          body: formData,
        });
      } else {
        response = await fetch(apiUrl, {
          method: "POST",
          headers: {
            accept: "application/json",
            authToken: authToken,
            "Content-Type": "application/json",
          },
          body: JSON.stringify(requestBody),
        });
      }

      if (!response.ok) {
        const errorText = await response.text();
        console.error("API error response:", errorText);
        throw new Error(`Failed to get response: ${response.status}`);
      }

      const data = await response.json();
      console.log("API response:", data);

      // Extract the message from the response structure
      let responseText = "I'm sorry, I couldn't find an answer to that.";
      let citations: string[] = [];

      if (data.success && data.data && data.data.message) {
        responseText = data.data.message;
        if (data.data.citations) {
          citations = data.data.citations;
        }
      } else if (data.answer) {
        responseText = data.answer;
      } else if (data.response) {
        responseText = data.response;
      }
      const aiMessage: Message = {
        id: Date.now().toString(),
        text: responseText,
        isUser: false,
        citations: citations.length > 0 ? citations : undefined,
        timestamp: new Date(),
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
        domain: contactId || "unknown",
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
        domain: contactId || "unknown",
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
    const CONTACT_PROMPT_TYPE_ID = "cadcd07d-66cf-48de-b5dd-8fea414cbbee";

    const fetchSavedPrompts = async () => {
      try {
        setSavedPromptsLoading(true);
        const authToken = localStorage.getItem("authToken") || "";
        if (!authToken) {
          setSavedPrompts([]);
          return;
        }

        const response = await fetch(
          `${API_BASE_URL}/6B956087?promptTypeId=${encodeURIComponent(CONTACT_PROMPT_TYPE_ID)}`,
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
        console.error("Failed to fetch contact sample prompts:", e);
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

      if (!contactId) {
        console.error("Contact ID is required to start a new chat session");
        return null;
      }

      const response = await fetch(
        `${Person_enrichment_GoLang_API_BASE_URL}/1552FDE4?x-client=saleslife&contact_id=${contactId}`,
        {
          method: "GET",
          headers: {
            accept: "application/json",
            authToken: authToken,
          },
        }
      );

      if (!response.ok) {
        throw new Error(`Failed to get/create chat session: ${response.status}`);
      }

      const data = await response.json();
      const newSessionId =
        data.data.session_id || Date.now().toString();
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
    if (!newSessionId) return;

    const newConversation: Conversation = {
      id: newSessionId,
      title: `Chat about ${contactName} - ${new Date().toLocaleDateString()}`,
      messages: [],
      timestamp: new Date(),
    };

    setConversations((prev) => [newConversation, ...prev]);
    setActiveConversationId(newConversation.id);
  };

  const handleSelectConversation = (id: string) => {
    setActiveConversationId(id);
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
  const samplePrompts = [
    `Out-of-box Quote-Based Outreach`,
    `Out-of-box Book-Based Outreach`,
    `List the latest 3 LinkedIn posts of this person`, // This might need a specific API
    // `List the top 3 highest commented posts of this person`, // This might need a specific API
  ];

  return (
    <div className="flex flex-col h-full w-full overflow-hidden">
      {/* Main content area */}
      <div
        className="flex flex-1 overflow-hidden relative"
        style={{ height: "calc(100vh - 320px)" }}
      >
        {/* Left sidebar - Fixed */}
        {/* <div 
          className={`h-full bg-teams-sidebar border-r border-teams-divider transition-all duration-300 flex-shrink-0 ${isSidebarOpen ? 'w-64' : 'w-12'}`}
        >
          <div className="flex flex-col h-full">
            <div className="flex items-center justify-between p-4 border-b border-teams-divider">
              {isSidebarOpen && (
                <h3 className="font-medium text-sm text-teams-foreground">Conversations</h3>
              )}
              <button 
                onClick={() => setIsSidebarOpen(!isSidebarOpen)}
                className="p-1 rounded-md hover:bg-teams-sidebar-hover transition-colors"
              >
                {isSidebarOpen ? <ChevronLeft size={16} className="text-teams-foreground" /> : <ChevronRight size={16} className="text-teams-foreground" />}
              </button>
            </div>
            
            <div className="p-3">
              <button
                onClick={handleNewChat}
                className="flex items-center gap-2 p-2 rounded-md bg-teams-icon-DEFAULT text-teams-foreground hover:bg-teams-icon-hover transition-colors w-full"
              >
                <Plus size={16} />
                {isSidebarOpen && <span className="text-teams-foreground">New chat</span>}
              </button>
            </div>
            
            <div className="overflow-y-auto flex-1 px-2">
              {isSidebarOpen ? (
                conversations.map(conv => (
                  <div 
                    key={conv.id}
                    onClick={() => handleSelectConversation(conv.id)}
                    className={`p-2 rounded-md mb-1 flex items-center justify-between cursor-pointer hover:bg-teams-sidebar-hover transition-colors ${activeConversationId === conv.id ? 'bg-teams-sidebar-hover' : ''}`}
                  >
                    <div className="flex items-center gap-2 overflow-hidden">
                      <MessageSquare size={16} className="text-teams-foreground" />
                      <span className="text-xs truncate text-teams-foreground">{conv.title}</span>
                    </div>
                    <button 
                      onClick={(e) => handleDeleteConversation(conv.id, e)}
                      className="opacity-0 hover:opacity-100 p-1 rounded-md hover:bg-teams-sidebar-hover transition-opacity"
                    >
                      <Trash2 size={14} className="text-teams-foreground" />
                    </button>
                  </div>
                ))
              ) : (
                <div className="flex flex-col items-center gap-2 mt-2">
                  {conversations.map(conv => (
                    <button
                      key={conv.id}
                      onClick={() => handleSelectConversation(conv.id)}
                      className={`p-1 rounded-md hover:bg-teams-sidebar-hover transition-colors ${activeConversationId === conv.id ? 'bg-teams-sidebar-hover' : ''}`}
                    >
                      <MessageSquare size={16} className="text-teams-foreground" />
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div> */}

        {/* Middle section - Scrollable chat area */}
        <div className="flex-1 flex flex-col bg-teams overflow-hidden">
          <div
            className="overflow-y-auto px-8 py-4 h-full pb-4"
            ref={chatContainerRef}
            style={{
              scrollBehavior: "smooth",
              WebkitOverflowScrolling: "touch",
            }}
          >
            <div className=" p-4">
              {messages.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center text-teams-foreground-muted py-16">
                  <h2 className="text-xs font-semibold mb-4 text-teams-foreground">
                    Ask Vivi about {contactName || "this contact"}
                  </h2>
                  <p className="text-xs mb-6">
                    Ask me anything about contact's details
                  </p>
                </div>
              ) : (
                <div className="space-y-6">
                  {messages.map((message) => (
                    <div
                      key={message.id}
                      className={cn(
                        "flex gap-4 items-start w-full",
                        message.isUser ? "flex-row-reverse" : "flex-row"
                      )}
                    >
                      <div className="rounded-xl overflow-hidden shadow-sm border border-teams-divider max-w-[60%]">
                        <div className="flex items-start">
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
                              "p-4 flex-1 max-w-[90%]",
                              message.isUser
                                ? "bg-teams-primary text-white"
                                : "bg-teams-card text-teams-foreground"
                            )}
                          >
                            {message.isUser ? (
                              <p className="text-xs mb-1">{message.text}</p>
                            ) : (
                              <div
                                className="text-xs mb-1 markdown-content"
                                dangerouslySetInnerHTML={{
                                  __html: renderMarkdown(message.text),
                                }}
                              />
                            )}
                            <div className="flex items-center justify-between mt-2">
                              <p className="text-xs opacity-70">
                                {formatTimestamp(message.timestamp)}
                              </p>
                              {!message.isUser && (
                                <button
                                  onClick={() => {
                                    navigator.clipboard.writeText(message.text);
                                    // You can add a toast notification here
                                  }}
                                  className="p-1 rounded-md hover:bg-teams-card-hover"
                                  title="Copy response"
                                >
                                  <Copy size={14} className="text-teams-foreground-muted" />
                                </button>
                              )}
                            </div>

                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                  {isLoading && (
                    <div className="flex gap-4 items-start w-full">
                      <div className="rounded-xl overflow-hidden shadow-sm border border-teams-divider">
                        <div className="flex items-start">
                          <div className="w-10 h-10 bg-teams-card flex items-center justify-center flex-shrink-0">
                            <img
                              src={viviLogo}
                              alt="Vivi"
                              className="w-8 h-8 object-contain"
                            />
                          </div>
                          <div className="flex-1 p-4 bg-teams-card max-w-[60%]">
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
        <div className="max-w-7xl mx-auto">
          <div className="max-w-7xl mx-auto">
            {favouritePrompts.length > 0 && (
              <div className="mb-4">
                <h3 className="text-xs font-medium mb-2 text-teams-foreground-muted">
                  Try asking:
                </h3>
                <div className="flex flex-wrap gap-2">
                  {favouritePrompts.map((p) => (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => {
                        setQuestion(p.name);
                        setPromptTitle(p.name);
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
                                  setPromptTitle(p.name);
                                  setPromptQueryText(p.promptText);
                                  adjustTextareaHeight();
                                  setIsSavedPromptsOpen(false);
                                }}
                                className="w-full text-left rounded-lg px-3 py-2 hover:bg-teams-card-hover teams-transition flex items-start justify-between gap-3"
                              >
                                <div className="min-w-0">
                                  <div className="text-xs font-semibold text-teams-foreground truncate">{p.name}</div>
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
                        setPromptTitle("");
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
                      placeholder="Ask me anything about this contact..."
                      className="w-full rounded-lg pl-12 pr-12 py-3 bg-teams-card border border-teams-divider focus:outline-none focus:ring-1 focus:ring-teams-icon-DEFAULT resize-none text-teams-foreground disabled:opacity-50"
                      rows={1}
                      style={{ minHeight: "44px", maxHeight: "120px" }}
                      disabled={isLoading}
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
  );
}

