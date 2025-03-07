
import { useState, useRef, useEffect } from 'react';
import { Paperclip, Smile, Mic, Send, Image, Gift } from 'lucide-react';
import { cn } from '@/lib/utils';

interface MessageInputProps {
  onSendMessage: (text: string) => void;
}

const MessageInput = ({ onSendMessage }: MessageInputProps) => {
  const [message, setMessage] = useState('');
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  
  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
      textareaRef.current.style.height = `${Math.min(textareaRef.current.scrollHeight, 100)}px`;
    }
  }, [message]);
  
  const handleSendMessage = () => {
    if (message.trim()) {
      onSendMessage(message);
      setMessage('');
    }
  };
  
  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };
  
  return (
    <div className="p-4 border-t border-teams-divider">
      <div className="bg-teams-input rounded-md">
        <div className="flex items-center p-2 gap-1">
          <button className="w-8 h-8 rounded-md flex items-center justify-center hover:bg-teams-hover teams-transition">
            <Paperclip className="w-5 h-5 text-muted-foreground" />
          </button>
          <button className="w-8 h-8 rounded-md flex items-center justify-center hover:bg-teams-hover teams-transition">
            <Image className="w-5 h-5 text-muted-foreground" />
          </button>
          <button className="w-8 h-8 rounded-md flex items-center justify-center hover:bg-teams-hover teams-transition">
            <Gift className="w-5 h-5 text-muted-foreground" />
          </button>
        </div>
        
        <div className="px-3 pb-3">
          <textarea
            ref={textareaRef}
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Type a message"
            className="w-full bg-transparent border-0 resize-none focus:ring-0 text-sm placeholder:text-muted-foreground"
            rows={1}
          />
        </div>
        
        <div className="flex justify-between items-center px-2 pb-2">
          <div className="flex items-center gap-1">
            <button className="w-8 h-8 rounded-md flex items-center justify-center hover:bg-teams-hover teams-transition">
              <Smile className="w-5 h-5 text-muted-foreground" />
            </button>
            <button className="w-8 h-8 rounded-md flex items-center justify-center hover:bg-teams-hover teams-transition">
              <Mic className="w-5 h-5 text-muted-foreground" />
            </button>
          </div>
          
          <button 
            onClick={handleSendMessage}
            disabled={!message.trim()}
            className={cn(
              "rounded-md p-2 teams-transition", 
              message.trim() 
                ? "bg-teams-selected text-white hover:bg-teams-selected/90" 
                : "bg-teams-hover text-muted-foreground cursor-not-allowed"
            )}
          >
            <Send className="w-5 h-5" />
          </button>
        </div>
      </div>
    </div>
  );
};

export default MessageInput;
