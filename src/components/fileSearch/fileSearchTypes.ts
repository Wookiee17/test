/**
 * File Search API Type Definitions
 */

export interface SearchResponse {
  session_id: string;
  file_ids: string[];
  messages: Message[];
}

export interface Message {
  role: 'user' | 'assistant';
  content: string;
  created_at: string;
  sources: FileSource[] | null;
}

export interface FileSource {
  file_id: string;
  filename: string;
  page_number: number | null;
  excerpt: string;
  similarity_score: number;
  download_url: string;
}

export interface UIState {
  selectedFile: FileSource | null;
  isLoading: boolean;
  error: string | null;
}
