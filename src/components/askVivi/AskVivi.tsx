import { useState, useRef, useEffect } from "react";
import { Settings, Image, Loader2, Send, Calendar, Users, Clock } from "lucide-react";
import { cn } from "@/lib/utils";
import { useNavigate } from "react-router-dom";
import viviLogo from "@/assets/vivi-logo.png";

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

export function AskVivi() {
  const navigate = useNavigate();
  const [question, setQuestion] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [messages, setMessages] = useState<Message[]>([]);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const chatContainerRef = useRef<HTMLDivElement>(null);

  const dummyCalendarData: CalendarCard[] = [
    {
      id: "1",
      title: "Sales Team Weekly Sync",
      date: "Today",
      time: "2:00 PM",
      attendees: 12,
      type: "Virtual",
      description: "Weekly sync to discuss sales pipeline, targets, and upcoming opportunities"
    },
    {
      id: "2",
      title: "Client Presentation: ABC Corp",
      date: "Tomorrow",
      time: "11:30 AM",
      attendees: 8,
      type: "In-Person",
      description: "Product demo and solution presentation for ABC Corp's executive team"
    },
    {
      id: "3",
      title: "Q1 Performance Review",
      date: "Mar 15",
      time: "3:45 PM",
      attendees: 4,
      type: "Virtual",
      description: "Quarterly performance review and goal setting for Q2"
    }
  ];

  const handleMeetingClick = (meetingId: string) => {
    navigate(`/meeting/${meetingId}`);
  };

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

  const formatTimestamp = (date: Date) => {
    const now = new Date();
    const diffInDays = Math.floor((now.getTime() - date.getTime()) / (1000 * 60 * 60 * 24));
    
    if (diffInDays === 0) {
      return date.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', hour12: true });
    } else if (diffInDays === 1) {
      return 'Yesterday';
    } else {
      return `${diffInDays} days ago`;
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!question.trim() || isLoading) return;

    const newMessage: Message = {
      id: crypto.randomUUID(),
      text: question,
      isUser: true,
      timestamp: new Date()
    };

    setMessages(prev => [...prev, newMessage]);
    setIsLoading(true);

    try {
      const response = await fetch(`https://d92bc054.1pageplus.com/query?question=${encodeURIComponent(question)}`, {
        method: "GET",
      });

      if (!response.ok) {
        throw new Error("Failed to get response");
      }

      const data = await response.json();
      const aiMessage: Message = {
        id: crypto.randomUUID(),
        text: data.answer || "I apologize, but I couldn't process your request at the moment.",
        isUser: false,
        timestamp: new Date()
      };

      setMessages(prev => [...prev, aiMessage]);
    } catch (error) {
      console.error("Error:", error);
      const errorMessage: Message = {
        id: crypto.randomUUID(),
        text: "I apologize, but I encountered an error. Please try again.",
        isUser: false,
        timestamp: new Date()
      };
      setMessages(prev => [...prev, errorMessage]);
    } finally {
      setIsLoading(false);
      setQuestion("");
      if (textareaRef.current) {
        textareaRef.current.style.height = "auto";
      }
    }
  };

  return (
    <div className="flex-1 h-full bg-background text-foreground flex flex-col">
      <div className="flex-1 flex flex-col items-center justify-center max-w-7xl mx-auto w-full px-4 py-8">
        <div 
          ref={chatContainerRef}
          className="flex-1 w-full overflow-y-auto flex flex-col-reverse"
        >
          <div className="space-y-6">
            {messages.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center text-muted-foreground py-16">
                <img src={viviLogo} alt="Vivi" className="w-32 h-32 mb-8 object-contain" />
                <h2 className="text-3xl font-semibold mb-4 text-foreground">How can I help you?</h2>
                <p className="text-lg">Ask me anything about your work, tasks, or general questions.</p>
              </div>
            ) : (
              <>
                {messages.map((message) => (
                  <div
                    key={message.id}
                    className={cn(
                      "flex gap-4 items-start max-w-2xl mx-auto w-full",
                      message.isUser ? "flex-row-reverse" : "flex-row"
                    )}
                  >
                    <div className={cn(
                      "w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0",
                      message.isUser ? "bg-teams-icon-DEFAULT" : "bg-muted"
                    )}>
                      {message.isUser ? "U" : <img src={viviLogo} alt="Vivi" className="w-8 h-8 object-contain" />}
                    </div>
                    <div className={cn(
                      "rounded-lg p-4 flex-1",
                      message.isUser ? "bg-teams-icon-DEFAULT text-white" : "bg-muted text-foreground"
                    )}>
                      <p className="text-sm mb-1">{message.text}</p>
                      <p className="text-xs opacity-70">{formatTimestamp(message.timestamp)}</p>
                    </div>
                  </div>
                ))}
                {isLoading && (
                  <div className="flex gap-4 items-start max-w-2xl mx-auto w-full">
                    <div className="w-10 h-10 rounded-full bg-muted flex items-center justify-center flex-shrink-0">
                      <img src={viviLogo} alt="Vivi" className="w-8 h-8 object-contain" />
                    </div>
                    <div className="flex-1 rounded-lg p-4 bg-muted">
                      <Loader2 className="w-6 h-6 animate-spin text-foreground" />
                    </div>
                  </div>
                )}
              </>
            )}
          </div>
        </div>

        <div className="w-full max-w-2xl mt-8">
          <div className="mb-8">
            <h3 className="text-lg font-semibold mb-4">Upcoming Meetings</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {dummyCalendarData.map((meeting) => (
                <button
                  key={meeting.id}
                  onClick={() => handleMeetingClick(meeting.id)}
                  className="bg-muted/50 rounded-lg p-4 text-left teams-transition"
                >
                  <div className="flex items-start justify-between mb-2">
                    <h4 className="font-medium text-sm line-clamp-2">{meeting.title}</h4>
                    <span className="text-xs text-muted-foreground px-2 py-1 rounded-full bg-muted/50">
                      {meeting.type}
                    </span>
                  </div>
                  <div className="space-y-2 text-sm text-muted-foreground">
                    <div className="flex items-center gap-2">
                      <Calendar className="w-4 h-4" />
                      <span>{meeting.date}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Clock className="w-4 h-4" />
                      <span>{meeting.time}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Users className="w-4 h-4" />
                      <span>{meeting.attendees} attendees</span>
                    </div>
                  </div>
                </button>
              ))}
            </div>
          </div>

          <form onSubmit={handleSubmit} className="relative">
            <textarea
              ref={textareaRef}
              value={question}
              onChange={(e) => {
                setQuestion(e.target.value);
                adjustTextareaHeight();
              }}
              placeholder="Ask me anything..."
              className="w-full rounded-lg pl-4 pr-12 py-3 bg-card border border-input focus:outline-none focus:ring-1 focus:ring-ring resize-none text-foreground"
              rows={1}
              style={{ minHeight: '44px' }}
            />
            <button
              type="submit"
              disabled={!question.trim() || isLoading}
              className={cn(
                "absolute right-2 top-1/2 -translate-y-1/2 p-2 rounded-md bg-muted teams-transition",
                "disabled:opacity-50 disabled:cursor-not-allowed"
              )}
            >
              <Send className="w-5 h-5 text-teams-icon-hover" />
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}