
import { useRef, useEffect } from 'react';
import { format } from 'date-fns';
import { cn } from '@/lib/utils';

interface Message {
  id: string;
  sender: {
    id: string;
    name: string;
    avatar: string;
  };
  text: string;
  timestamp: Date;
  isCurrentUser: boolean;
}

interface MessageListProps {
  messages: Message[];
}

const MessageList = ({ messages }: MessageListProps) => {
  const messagesEndRef = useRef<HTMLDivElement>(null);
  
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);
  
  return (
    <div className="flex-1 overflow-y-auto p-4">
      <div className="space-y-4">
        {messages.map((message, index) => {
          const showAvatar = index === 0 || 
            messages[index - 1].sender.id !== message.sender.id || 
            message.timestamp.getTime() - messages[index - 1].timestamp.getTime() > 5 * 60 * 1000;
          
          const showDate = index === 0 || 
            new Date(message.timestamp).toDateString() !== new Date(messages[index - 1].timestamp).toDateString();
          
          return (
            <div key={message.id}>
              {showDate && (
                <div className="text-center my-4">
                  <span className="text-xs bg-teams-divider text-muted-foreground px-3 py-1 rounded-full">
                    {format(message.timestamp, 'MMMM d, yyyy')}
                  </span>
                </div>
              )}
              
              <div className={cn(
                "flex items-start message-appear", 
                message.isCurrentUser && "justify-end",
                !showAvatar && "pl-10"
              )}>
                {!message.isCurrentUser && showAvatar && (
                  <div className="teams-avatar w-8 h-8 mr-2 flex-shrink-0">
                    <span>{message.sender.avatar}</span>
                  </div>
                )}
                <div className={cn(
                  "max-w-[70%]",
                  !showAvatar && !message.isCurrentUser && "ml-10"
                )}>
                  {showAvatar && (
                    <div className="flex items-baseline mb-1">
                      <span className="font-medium text-sm">{message.sender.name}</span>
                      <span className="text-xs text-muted-foreground ml-2">
                        {format(message.timestamp, 'h:mm a')}
                      </span>
                    </div>
                  )}
                  <div className={cn(
                    "teams-message-bubble", 
                    message.isCurrentUser ? "bg-teams-selected text-white" : "bg-teams-message"
                  )}>
                    <p className="text-xs whitespace-pre-wrap break-words">{message.text}</p>
                  </div>
                </div>
              </div>
            </div>
          );
        })}
        <div ref={messagesEndRef} />
      </div>
    </div>
  );
};

export default MessageList;

