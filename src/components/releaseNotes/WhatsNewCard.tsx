import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import type { ReleaseNote } from '@/types';
import { RELEASE_NOTES_CALENDLY_URL } from './releaseNotes.constants';

interface WhatsNewCardProps {
  note: ReleaseNote;
}

export default function WhatsNewCard({ note }: WhatsNewCardProps) {
  return (
    <div className="p-4 border rounded-lg mb-3 mx-3">
      <div className="flex items-start justify-between gap-2 mb-2">
        <h4 className="text-sm font-semibold leading-snug">{note.title}</h4>
        {note.version && (
          <span className="shrink-0 text-xs bg-primary/10 text-primary px-2 py-0.5 rounded-full">
            {note.version}
          </span>
        )}
      </div>
      <div className="text-sm text-muted-foreground markdown-content prose prose-sm max-w-none">
        <ReactMarkdown remarkPlugins={[remarkGfm]}>{note.body}</ReactMarkdown>
      </div>
      <a
        href={RELEASE_NOTES_CALENDLY_URL}
        target="_blank"
        rel="noopener noreferrer"
        className="mt-3 inline-block text-xs text-primary hover:underline"
      >
        Talk to Success Team
      </a>
    </div>
  );
}
