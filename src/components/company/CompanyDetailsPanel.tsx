import React, { useState, useRef, useEffect } from 'react';
import { Send, Loader2, GripVertical } from 'lucide-react';
import { GoLang_API_BASE_URL2 } from '@/lib/utils';
import { handleAuthFailure } from '@/utils/authUtils';
import { TranslateIcon } from '@/components/common/TranslateIcon';

interface Message {
  id: string;
  content: string;
  isUser: boolean;
  timestamp: Date;
}

const MIN_WIDTH = 384; // w-96
const MAX_WIDTH_PERCENTAGE = 50;

const formatMessageTime = (timestamp: Date) => {
  const now = new Date('2025-03-10T18:46:53+05:30');
  const diffInDays = Math.floor((now.getTime() - timestamp.getTime()) / (1000 * 60 * 60 * 24));
  
  if (diffInDays > 0) {
    return diffInDays === 1 ? '1 day ago' : `${diffInDays} days ago`;
}

  return timestamp.toLocaleTimeString('en-US', {
    hour: 'numeric',
    minute: '2-digit',
    hour12: true
  });
};

const CompanyDetailsPanel = () => {
  const [messages, setMessages] = useState<Message[]>([]);
  const [inputValue, setInputValue] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [width, setWidth] = useState(MIN_WIDTH);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const isDraggingRef = useRef(false);
  const startXRef = useRef(0);
  const startWidthRef = useRef(0);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleMouseDown = (e: React.MouseEvent) => {
    isDraggingRef.current = true;
    startXRef.current = e.clientX;
    startWidthRef.current = width;
    document.addEventListener('mousemove', handleMouseMove);
    document.addEventListener('mouseup', handleMouseUp);
    document.body.style.cursor = 'ew-resize';
    document.body.style.userSelect = 'none';
    };

  const handleMouseMove = (e: MouseEvent) => {
    if (!isDraggingRef.current) return;
    
    const parentWidth = containerRef.current?.parentElement?.clientWidth || 0;
    const maxWidth = Math.min((parentWidth * MAX_WIDTH_PERCENTAGE) / 100, 800);
    const delta = startXRef.current - e.clientX;
    const newWidth = Math.min(
      Math.max(startWidthRef.current + delta, MIN_WIDTH),
      maxWidth
    );
    setWidth(newWidth);
  };

  const handleMouseUp = () => {
    isDraggingRef.current = false;
    document.removeEventListener('mousemove', handleMouseMove);
    document.removeEventListener('mouseup', handleMouseUp);
    document.body.style.cursor = '';
    document.body.style.userSelect = '';
  };

  const handleSendMessage = async () => {
    if (!inputValue.trim()) return;

    const userMessage: Message = {
      id: Date.now().toString(),
      content: inputValue,
      isUser: true,
      timestamp: new Date(),
    };

    setMessages(prev => [...prev, userMessage]);
    setInputValue('');
    setIsLoading(true);

    try {
      const response = await fetch(
        `${GoLang_API_BASE_URL2}/query`,
        {
          method: 'POST',
          headers: {
            accept: 'application/json',
            authToken: localStorage.getItem('authToken') || '',
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            company_id: localStorage.getItem('orgId') || '',
            question: inputValue
          })
        }
      );

      if (!response.ok) {
        if (response.status === 401) {
          handleAuthFailure();
          return;
        }
        throw new Error('Failed to get response');
      }

      const data = await response.json();
      if (!data.answer) {
        throw new Error('No answer received from the server');
      }

      const botMessage: Message = {
        id: (Date.now() + 1).toString(),
        content: data.answer || 'Sorry, I could not process your request.',
        isUser: false,
        timestamp: new Date(),
      };

      setMessages(prev => [...prev, botMessage]);
    } catch (error) {
      console.error('Error:', error);
      const errorMessage: Message = {
        id: (Date.now() + 1).toString(),
        content: 'Sorry, there was an error processing your request.',
        isUser: false,
        timestamp: new Date(),
      };
      setMessages(prev => [...prev, errorMessage]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  return (
    <div 
      ref={containerRef}
      style={{ width: `${width}px` }}
      className="flex flex-col h-full bg-teams border-l border-teams-divider relative"
    >
        <div
        className="absolute left-0 top-0 bottom-0 w-1 cursor-ew-resize hover:bg-teams-hover flex items-center justify-center z-10"
          onMouseDown={handleMouseDown}
        >
          <GripVertical className="w-4 h-4 text-muted-foreground" />
        </div>

      <div className="h-14 border-b border-teams-divider px-4 flex items-center">
        <h2 className="font-semibold">Chat</h2>
      </div>

      <div className="flex-1 overflow-y-auto p-4 flex flex-col-reverse">
        <div className="space-y-4">
          {messages.map((message) => (
            <div
              key={message.id}
              className={`flex ${message.isUser ? 'justify-end' : 'justify-start'}`}
            >
              <div
                className={`max-w-[70%] rounded-lg p-3 ${
                  message.isUser
                    ? 'bg-teams-icon-hover text-white'
                    : 'bg-teams-hover text-foreground'
                }`}
              >
                <div className="flex items-start gap-1">
                  <p className="whitespace-pre-wrap break-words flex-1">{message.content}</p>
                  {!message.isUser && <TranslateIcon text={message.content} />}
                </div>
                <div
                  className={`text-xs mt-1 ${
                    message.isUser ? 'text-white/70' : 'text-muted-foreground'
                  }`}
                >
                  {formatMessageTime(message.timestamp)}
                </div>
              </div>
            </div>
          ))}
          {isLoading && (
            <div className="flex justify-start">
              <div className="bg-teams-hover rounded-lg p-4">
                <Loader2 className="w-5 h-5 animate-spin text-primary" />
              </div>
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>
        {messages.length === 0 && !isLoading && (
          <div className="flex-1 flex items-center justify-center text-muted-foreground text-lg">
            How can I help you?
          </div>
        )}
      </div>

      <div className="p-4 border-t border-teams-divider">
        <div className="relative">
          <textarea
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            onKeyDown={handleKeyPress}
            placeholder="What do you want to know?"
            className="w-full pr-12 pl-4 py-3 bg-teams-input rounded-lg resize-none focus:outline-none focus:ring-1 focus:ring-primary min-h-[44px] max-h-[120px] overflow-y-auto"
            rows={1}
          />
          <button
            onClick={handleSendMessage}
            disabled={!inputValue.trim() || isLoading}
            className="absolute right-2 top-1/2 -translate-y-1/2 p-2 text-primary hover:text-primary/80 disabled:text-muted-foreground disabled:cursor-not-allowed"
          >
            <Send className="w-5 h-5" />
          </button>
        </div>
      </div>
    </div>
  );
};

export default CompanyDetailsPanel;
