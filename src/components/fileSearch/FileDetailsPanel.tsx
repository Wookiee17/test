import type { FileSource } from './fileSearchTypes';
import { Download, X, FileText } from 'lucide-react';
import { cn } from '@/lib/utils';

interface FileDetailsPanelProps {
  file: FileSource | null;
  onClose: () => void;
}

export function FileDetailsPanel({ file, onClose }: FileDetailsPanelProps) {
  if (!file) return null;

  const handleDownload = () => {
    // Use hidden iframe to trigger Chrome's native download manager
    const iframe = document.createElement('iframe');
    iframe.style.display = 'none';
    iframe.src = file.download_url;
    document.body.appendChild(iframe);
    setTimeout(() => iframe.remove(), 10000);
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-background rounded-lg shadow-lg max-w-2xl w-full max-h-[90vh] overflow-y-auto">
        <div className="sticky top-0 bg-background border-b border-border p-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <FileText className="h-5 w-5 text-muted-foreground" />
            <h2 className="text-lg font-semibold truncate">{file.filename}</h2>
          </div>
          <button
            onClick={onClose}
            className="p-1 hover:bg-muted rounded-lg transition-colors"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="p-6 space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <p className="text-xs text-muted-foreground uppercase tracking-wider mb-1">
                Relevance Score
              </p>
              <div className="flex items-center gap-2">
                <span className={cn(
                  "text-2xl font-bold",
                  file.similarity_score >= 90 ? "text-green-600" :
                  file.similarity_score >= 70 ? "text-yellow-600" :
                  file.similarity_score >= 50 ? "text-orange-600" :
                  "text-red-600"
                )}>
                  {Math.round(file.similarity_score)}%
                </span>
              </div>
            </div>

            {file.page_number && (
              <div>
                <p className="text-xs text-muted-foreground uppercase tracking-wider mb-1">
                  Page Number
                </p>
                <p className="text-lg font-semibold">{file.page_number}</p>
              </div>
            )}
          </div>

          <div>
            <p className="text-xs text-muted-foreground uppercase tracking-wider mb-2">
              Excerpt
            </p>
            <div className="bg-muted/50 rounded-lg p-4 text-sm whitespace-pre-wrap text-foreground border border-border">
              {file.excerpt}
            </div>
          </div>

          <button
            onClick={handleDownload}
            className={cn(
              "w-full flex items-center justify-center gap-2 px-4 py-2 rounded-lg",
              "bg-primary text-primary-foreground hover:bg-primary/90",
              "transition-colors font-medium"
            )}
          >
            <Download className="h-4 w-4" />
            Download File
          </button>
        </div>
      </div>
    </div>
  );
}
