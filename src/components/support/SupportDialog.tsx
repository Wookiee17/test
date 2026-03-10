import { useState, useRef, useEffect } from 'react';
import { Paperclip, Send, Loader2, X as XIcon } from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { toast } from '@/hooks/use-toast';
import { API_BASE_URL } from '@/lib/utils';

const ALLOWED_FILE_TYPES = [
  '.pdf', '.doc', '.docx', '.xls', '.xlsx',
  '.png', '.jpg', '.gif', '.txt', '.csv',
];
const ALLOWED_MIME_TYPES = [
  'application/pdf',
  'application/msword',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  'application/vnd.ms-excel',
  'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  'image/png', 'image/jpeg', 'image/gif',
  'text/plain', 'text/csv',
];
const MAX_FILE_SIZE_MB = 10;
const MAX_FILE_SIZE_BYTES = MAX_FILE_SIZE_MB * 1024 * 1024;

interface SupportDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  displayName?: string;
  userEmail?: string | null;
}

const SupportDialog = ({ open, onOpenChange, displayName, userEmail }: SupportDialogProps) => {
  const name = displayName || 'User';
  const [subject, setSubject] = useState('');
  const [body, setBody] = useState('');
  const [attachment, setAttachment] = useState<File | null>(null);
  const [isSending, setIsSending] = useState(false);
  const [bodyError, setBodyError] = useState('');
  const [fileError, setFileError] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);
  const previousUrlRef = useRef<string>('');

  // Reset form when dialog opens/closes and manage URL
  useEffect(() => {
    if (open) {
      setSubject('');
      setBody('');
      setAttachment(null);
      setBodyError('');
      setFileError('');

      // Save current URL and push /support
      previousUrlRef.current = window.location.pathname + window.location.search;
      if (window.location.pathname !== '/support') {
        window.history.pushState({ supportDialog: true }, '', '/support');
      }
    } else {
      // Revert URL when closing
      if (window.location.pathname === '/support') {
        const fallbackUrl = previousUrlRef.current && previousUrlRef.current !== '/support' ? previousUrlRef.current : '/';
        window.history.replaceState(null, '', fallbackUrl);
      }
    }
  }, [open, name]);

  // Handle browser back button
  useEffect(() => {
    const handlePopState = () => {
      if (open && window.location.pathname !== '/support') {
        onOpenChange(false);
      }
    };

    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, [open, onOpenChange]);

  const validateFile = (file: File): string | null => {
    if (file.size > MAX_FILE_SIZE_BYTES) {
      return `File size exceeds ${MAX_FILE_SIZE_MB}MB limit. Please choose a smaller file.`;
    }
    const ext = '.' + file.name.split('.').pop()?.toLowerCase();
    if (!ALLOWED_FILE_TYPES.includes(ext) && !ALLOWED_MIME_TYPES.includes(file.type)) {
      return `File type not supported. Allowed types: ${ALLOWED_FILE_TYPES.join(', ')}`;
    }
    return null;
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const error = validateFile(file);
    if (error) {
      setFileError(error);
      setAttachment(null);
      if (fileInputRef.current) fileInputRef.current.value = '';
      return;
    }

    setFileError('');
    setAttachment(file);
  };

  const handleRemoveAttachment = () => {
    setAttachment(null);
    setFileError('');
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handleSend = async () => {
    // Validate body
    if (!body.trim()) {
      setBodyError('Message body is required.');
      return;
    }
    setBodyError('');

    setIsSending(true);
    try {
      const formData = new FormData();
      formData.append('subject', subject);
      formData.append('body', body);
      if (attachment) {
        formData.append('attachments', attachment);
      }

      const authToken = localStorage.getItem('authToken');
      const response = await fetch(`${API_BASE_URL}/B3E7F2A1`, {
        method: 'POST',
        headers: {
          authToken: authToken || '',
          accept: 'application/json',
        },
        body: formData,
      });

      if (!response.ok) {
        let errorMessage = 'Failed to send';
        try {
          const errorData = await response.json();
          errorMessage = errorData.message || errorData.error || errorMessage;
        } catch (e) { /* ignore parse error */ }
        throw new Error(errorMessage);
      }

      toast({
        title: 'Message sent',
        description: 'Your support message has been sent.',
      });
      onOpenChange(false);
    } catch (error) {
      toast({
        title: 'Failed to send',
        description: error instanceof Error ? error.message : 'Something went wrong. Please try again.',
        variant: 'destructive',
      });
    } finally {
      setIsSending(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg bg-teams-header border-teams-divider">
        <DialogHeader>
          <DialogTitle className="text-foreground">Contact Support</DialogTitle>
          <DialogDescription className="text-muted-foreground">
            Send a message to the support team. You will receive an autoresponder confirmation.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 mt-2">
          {/* To field - read-only */}
          <div>
            <label className="block text-sm font-medium text-muted-foreground mb-1">To</label>
            <div className="text-sm text-foreground bg-background px-3 py-2 rounded-md border border-teams-divider">
              support@saleslife.ai
            </div>
          </div>

          {/* Subject field */}
          <div>
            <label className="block text-sm font-medium text-muted-foreground mb-1">Subject</label>
            <input
              type="text"
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              maxLength={200}
              className="w-full text-sm text-foreground bg-background px-3 py-2 rounded-md border border-teams-divider focus:outline-none focus:ring-1 focus:ring-primary"
              placeholder="Subject"
            />
            {userEmail && (
              <p className="text-xs text-muted-foreground mt-1">Reply-to: {userEmail}</p>
            )}
          </div>

          {/* Body textarea */}
          <div>
            <label className="block text-sm font-medium text-muted-foreground mb-1">Message</label>
            <textarea
              value={body}
              onChange={(e) => {
                setBody(e.target.value);
                if (e.target.value.trim()) setBodyError('');
              }}
              maxLength={5000}
              rows={5}
              className="w-full text-sm text-foreground bg-background px-3 py-2 rounded-md border border-teams-divider focus:outline-none focus:ring-1 focus:ring-primary resize-none"
              placeholder="Describe your issue or question..."
            />
            {bodyError && (
              <p className="text-xs text-red-500 mt-1">{bodyError}</p>
            )}
          </div>

          {/* File attachment */}
          <div>
            <input
              ref={fileInputRef}
              type="file"
              accept={ALLOWED_FILE_TYPES.join(',')}
              onChange={handleFileChange}
              className="hidden"
            />
            <div className="flex items-center gap-2">
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={() => fileInputRef.current?.click()}
                className="text-muted-foreground hover:text-foreground hover:bg-teams-hover"
              >
                <Paperclip className="w-4 h-4 mr-1" />
                Attach file
              </Button>
              {attachment && (
                <div className="flex items-center gap-1 text-sm text-foreground bg-background px-2 py-1 rounded border border-teams-divider">
                  <span className="truncate max-w-[200px]">{attachment.name}</span>
                  <button
                    onClick={handleRemoveAttachment}
                    className="p-0.5 rounded hover:bg-teams-hover"
                  >
                    <XIcon className="w-3 h-3 text-muted-foreground" />
                  </button>
                </div>
              )}
            </div>
            {fileError && (
              <p className="text-xs text-red-500 mt-1">{fileError}</p>
            )}
          </div>

        </div>

        {/* Send button */}
        <div className="flex justify-end mt-4">
          <Button
            onClick={handleSend}
            disabled={isSending}
            className="bg-[#444791] text-white hover:bg-[#3b3f7d]"
          >
            {isSending ? (
              <Loader2 className="w-4 h-4 mr-2 animate-spin" />
            ) : (
              <Send className="w-4 h-4 mr-2" />
            )}
            {isSending ? 'Sending...' : 'Send'}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default SupportDialog;
