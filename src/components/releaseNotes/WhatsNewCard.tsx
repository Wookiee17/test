import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import type { ReleaseNote } from '@/types';

interface WhatsNewCardProps {
  note: ReleaseNote;
}

export default function WhatsNewCard({ note }: WhatsNewCardProps) {
  const formattedDate = note.createdDate
    ? new Date(note.createdDate).toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' })
    : null;

  return (
    <div className="p-4 border rounded-lg mb-3 mx-3">
      <div className="flex items-start justify-between gap-2 mb-2">
        <h4 className="text-sm font-semibold leading-snug">{note.title}</h4>
        {formattedDate && (
          <span className="shrink-0 text-xs text-muted-foreground">{formattedDate}</span>
        )}
      </div>
      <div className="text-sm text-muted-foreground markdown-content prose prose-sm max-w-none">
        <ReactMarkdown remarkPlugins={[remarkGfm]}>{note.body}</ReactMarkdown>
      </div>
    </div>
  );
}
