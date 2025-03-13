import { useState, useRef, useEffect } from "react";
import { Bot, Settings, Image, Loader2, Send, Calendar, Users, Clock } from "lucide-react";
import { cn } from "@/lib/utils";
import { useNavigate } from "react-router-dom";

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
   // navigate(`/meeting/${meetingId}`);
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
    <div className="flex-1 h-full bg-gradient-to-b from-[#2A2A2A] via-[#222222] to-[#1A1A1A] text-white flex flex-col">
      <div className="flex-1 flex flex-col items-center justify-center max-w-7xl mx-auto w-full px-4 py-8">
        <div 
          ref={chatContainerRef}
          className="flex-1 w-full overflow-y-auto flex flex-col-reverse"
        >
          <div className="space-y-6">
            {messages.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center text-gray-400 py-16">
                <Bot className="w-20 h-20 mb-8 text-primary" />
                <h2 className="text-3xl font-semibold mb-4">How can I help you?</h2>
                <p className="text-lg text-gray-400">Ask me anything about your work, tasks, or general questions.</p>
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
                      message.isUser ? "bg-primary" : "bg-[#2A2A2A]"
                    )}>
                      {message.isUser ? "U" : <Bot className="w-6 h-6" />}
                    </div>
                    <div className={cn(
                      "rounded-lg p-4 flex-1",
                      message.isUser ? "bg-primary" : "bg-[#2A2A2A]"
                    )}>
                      <p className="text-sm mb-1">{message.text}</p>
                      <p className="text-xs text-gray-400">{formatTimestamp(message.timestamp)}</p>
                    </div>
                  </div>
                ))}
                {isLoading && (
                  <div className="flex gap-4 items-start max-w-2xl mx-auto w-full">
                    <div className="w-10 h-10 rounded-full bg-[#2A2A2A] flex items-center justify-center flex-shrink-0">
                      <Bot className="w-6 h-6" />
                    </div>
                    <div className="flex-1 rounded-lg p-4 bg-[#2A2A2A]">
                      <Loader2 className="w-6 h-6 animate-spin" />
                    </div>
                  </div>
                )}
              </>
            )}
          </div>
        </div>

        <div className="w-full max-w-2xl mt-8">
          <form onSubmit={handleSubmit} className="relative">
            <textarea
              ref={textareaRef}
              value={question}
              onChange={(e) => {
                setQuestion(e.target.value);
                adjustTextareaHeight();
              }}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                  e.preventDefault();
                  handleSubmit(e);
                }
              }}
              placeholder="Ask anything..."
              className="w-full bg-[#2A2A2A] text-white rounded-lg py-3 px-4 pr-24 border border-[#3A3A3A] focus:outline-none focus:border-primary placeholder-gray-500 resize-none min-h-[44px] max-h-[120px]"
              rows={1}
              disabled={isLoading}
            />
            <div className="absolute right-2 top-1/2 -translate-y-1/2 flex items-center gap-3">
              {/* <button
                type="button"
                className="p-2 hover:bg-[#3A3A3A] rounded-md transition-colors"
                title="Settings"
                disabled={isLoading}
              >
                <Settings className="w-5 h-5 text-gray-400" />
              </button> */}
              {/* <button
                type="button"
                className="p-2 hover:bg-[#3A3A3A] rounded-md transition-colors"
                title="Upload Image"
                disabled={isLoading}
              >
                <Image className="w-5 h-5 text-gray-400" />
              </button> */}
              <button
                type="submit"
                className="p-2 hover:bg-[#3A3A3A] rounded-md transition-colors"
                disabled={isLoading || !question.trim()}
              >
                {isLoading ? (
                  <Loader2 className="w-5 h-5 text-primary animate-spin" />
                ) : (
                  <Send className="w-5 h-5 text-primary" />
                )}
              </button>
            </div>
          </form>
        </div>

        <div className="w-full mt-16">
          <div className="max-w-6xl mx-auto">
            <div className="flex items-center justify-between mb-8">
              <h3 className="text-xl font-semibold">Upcoming Calendar Events</h3>
              <button className="text-sm text-primary hover:text-primary/80 transition-colors">
                View All Events
              </button>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {dummyCalendarData.map((card) => (
                <div
                  key={card.id}
                  onClick={() => handleMeetingClick(card.id)}
                  className="bg-[#2A2A2A] rounded-lg p-6 border border-[#3A3A3A] hover:border-primary transition-all duration-200 cursor-pointer group hover:shadow-lg hover:-translate-y-1"
                >
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex items-center gap-3">
                      <Calendar className="w-6 h-6 text-primary" />
                      <span className="text-sm text-primary px-3 py-1 rounded-full bg-primary/10">
                        {card.type}
                      </span>
                    </div>
                  </div>
                  <h3 className="text-lg font-semibold mb-2 group-hover:text-primary transition-colors line-clamp-1">
                    {card.title}
                  </h3>
                  <p className="text-sm text-gray-400 mb-4 line-clamp-2">{card.description}</p>
                  <div className="flex items-center gap-4 text-sm text-gray-400">
                    <div className="flex items-center gap-2">
                      <Clock className="w-4 h-4" />
                      <span>{card.date} at {card.time}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Users className="w-4 h-4" />
                      <span>{card.attendees} attendees</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}