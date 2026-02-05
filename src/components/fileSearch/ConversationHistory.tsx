import type { Message, FileSource } from './fileSearchTypes';
import { FileSourcesList } from './FileSourcesList';
import { format, formatDistanceToNow } from 'date-fns';
import { cn } from '@/lib/utils';

interface ConversationHistoryProps {
  messages: Message[];
  onFileSelect: (file: FileSource) => void;
}

function formatTimestamp(dateString: string): string {
  try {
    const date = new Date(dateString);
    const now = new Date();
    const diffInHours = (now.getTime() - date.getTime()) / (1000 * 60 * 60);

    if (diffInHours < 24) {
      return formatDistanceToNow(date, { addSuffix: true });
    }

    return format(date, "MMM d, yyyy 'at' h:mm a");
  } catch (error) {
    return dateString;
  }
}

export function ConversationHistory({ messages, onFileSelect }: ConversationHistoryProps) {
  if (!messages || messages.length === 0) {
    return (
      <div className="text-center text-muted-foreground py-8">
        No messages yet
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {messages.map((message, index) => (
        <div
          key={index}
          className={cn(
            "flex gap-3",
            message.role === 'user' ? 'justify-end' : 'justify-start'
          )}
        >
          <div
            className={cn(
              "max-w-[80%] rounded-lg p-4",
              message.role === 'user'
                ? 'bg-primary text-primary-foreground'
                : 'bg-muted border border-border'
            )}
          >
            <p className="text-sm whitespace-pre-wrap">{message.content}</p>

            {message.role === 'assistant' && message.sources && message.sources.length > 0 && (
              <div className="mt-4 pt-4 border-t border-border/50">
                <p className="text-xs font-semibold mb-3 opacity-75">
                  Sources ({message.sources.length})
                </p>
                <FileSourcesList
                  sources={message.sources}
                  onFileSelect={onFileSelect}
                />
              </div>
            )}

            <p className={cn(
              "text-xs mt-2 opacity-70",
              message.role === 'user' ? 'text-primary-foreground' : 'text-muted-foreground'
            )}>
              {formatTimestamp(message.created_at)}
            </p>
          </div>
        </div>
      ))}
    </div>
  );
}
