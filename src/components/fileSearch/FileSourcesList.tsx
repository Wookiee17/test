import type { FileSource } from './fileSearchTypes';
import { FileText } from 'lucide-react';
import { cn } from '@/lib/utils';

interface FileSourcesListProps {
  sources: FileSource[];
  onFileSelect: (file: FileSource) => void;
}

export function FileSourcesList({ sources, onFileSelect }: FileSourcesListProps) {
  if (!sources || sources.length === 0) {
    return (
      <div className="text-sm text-muted-foreground italic py-2">
        No files referenced
      </div>
    );
  }

  // Sort by similarity score (highest first)
  const sortedSources = [...sources].sort((a, b) => b.similarity_score - a.similarity_score);

  return (
    <div className="space-y-2">
      {sortedSources.map((file) => (
        <div
          key={file.file_id}
          className="border border-border rounded-lg p-3 hover:bg-muted/50 cursor-pointer transition-colors"
          onClick={() => onFileSelect(file)}
        >
          <div className="flex items-start gap-3">
            <FileText className="h-4 w-4 mt-1 flex-shrink-0 text-muted-foreground" />
            <div className="flex-1 min-w-0">
              <div className="flex items-center justify-between gap-2 mb-1">
                <p className="font-medium text-sm truncate">{file.filename}</p>
                <span className={cn(
                  "text-xs font-semibold px-2 py-1 rounded whitespace-nowrap",
                  file.similarity_score >= 90 ? "bg-green-100 text-green-700" :
                  file.similarity_score >= 70 ? "bg-yellow-100 text-yellow-700" :
                  file.similarity_score >= 50 ? "bg-orange-100 text-orange-700" :
                  "bg-red-100 text-red-700"
                )}>
                  {Math.round(file.similarity_score)}%
                </span>
              </div>
              {file.page_number && (
                <p className="text-xs text-muted-foreground mb-2">
                  Page {file.page_number}
                </p>
              )}
              <p className="text-xs text-muted-foreground line-clamp-2">
                {file.excerpt}
              </p>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
