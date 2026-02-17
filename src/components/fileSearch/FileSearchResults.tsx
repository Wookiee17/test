import { useState } from 'react';
import type { SearchResponse, FileSource } from './fileSearchTypes';
import { ConversationHistory } from './ConversationHistory';
import { FileDetailsPanel } from './FileDetailsPanel';

interface FileSearchResultsProps {
  data: SearchResponse | null;
  isLoading?: boolean;
  error?: string | null;
}

export function FileSearchResults({ data, isLoading, error }: FileSearchResultsProps) {
  const [selectedFile, setSelectedFile] = useState<FileSource | null>(null);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-8">
        <div className="text-muted-foreground">Loading search results...</div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-destructive/10 border border-destructive/20 rounded-lg p-4 text-sm text-destructive">
        {error}
      </div>
    );
  }

  if (!data || !data.messages || data.messages.length === 0) {
    return (
      <div className="text-center text-muted-foreground py-8">
        No search results available
      </div>
    );
  }

  return (
    <>
      <ConversationHistory
        messages={data.messages}
        onFileSelect={setSelectedFile}
      />
      <FileDetailsPanel
        file={selectedFile}
        onClose={() => setSelectedFile(null)}
      />
    </>
  );
}
