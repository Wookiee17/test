/**
 * File Search API Type Definitions
 * 
 * This file contains all TypeScript interfaces and type definitions for the file search feature.
 * These types are used throughout the application for type safety and validation.
 */

// ============================================================================
// API Response Types
// ============================================================================

/**
 * Complete API response from the file search endpoint
 */
export interface SearchResponse {
  session_id: string;
  file_ids: string[];
  messages: Message[];
}

/**
 * Single message in the conversation history
 */
export interface Message {
  role: 'user' | 'assistant';
  content: string;
  created_at: string; // ISO8601 format
  sources: FileSource[] | null;
}

/**
 * File reference in search results
 */
export interface FileSource {
  file_id: string;
  filename: string;
  page_number: number | null;
  excerpt: string;
  similarity_score: number;
  download_url: string;
}

// ============================================================================
// UI State Types
// ============================================================================

/**
 * Component-level UI state for file search feature
 */
export interface UIState {
  selectedFile: FileSource | null;
  isLoading: boolean;
  error: string | null;
  expandedMessageId: string | null;
  retryCount: number;
}

/**
 * Context type for file search feature
 */
export interface FileSearchContextType {
  session: SearchResponse | null;
  uiState: UIState;
  setSelectedFile: (file: FileSource | null) => void;
  setError: (error: string | null) => void;
  retry: () => Promise<void>;
}

// ============================================================================
// Component Props Types
// ============================================================================

/**
 * Props for FileSearchResults main component
 */
export interface FileSearchResultsProps {
  sessionId: string;
  fileId: string;
  onFileSelect?: (file: FileSource) => void;
  onError?: (error: string) => void;
  className?: string;
}

/**
 * Props for ConversationHistory component
 */
export interface ConversationHistoryProps {
  messages: Message[];
  onMessageSelect?: (messageId: string) => void;
  expandedMessageId?: string | null;
  className?: string;
}

/**
 * Props for individual Message component
 */
export interface MessageProps {
  message: Message;
  isExpanded?: boolean;
  onExpand?: (messageId: string) => void;
  className?: string;
}

/**
 * Props for FileSourcesList component
 */
export interface FileSourcesListProps {
  sources: FileSource[];
  onFileSelect: (file: FileSource) => void;
  className?: string;
}

/**
 * Props for individual FileSourceItem component
 */
export interface FileSourceItemProps {
  file: FileSource;
  onSelect: (file: FileSource) => void;
  className?: string;
}

/**
 * Props for FileDetailsPanel component
 */
export interface FileDetailsPanelProps {
  file: FileSource;
  onDownload?: (file: FileSource) => void;
  onClose?: () => void;
  className?: string;
}

/**
 * Props for FileDownloadButton component
 */
export interface FileDownloadButtonProps {
  downloadUrl: string;
  filename: string;
  onDownloadStart?: () => void;
  onDownloadError?: (error: string) => void;
  className?: string;
}

// ============================================================================
// Hook Types
// ============================================================================

/**
 * Return type for useFileSearch hook
 */
export interface UseFileSearchReturn {
  session: SearchResponse | null;
  isLoading: boolean;
  error: string | null;
  refetch: () => Promise<void>;
  retry: () => Promise<void>;
}

// ============================================================================
// API Error Types
// ============================================================================

/**
 * API error response structure
 */
export interface ApiError {
  status: number;
  message: string;
  timestamp: string;
  code?: string;
}

/**
 * API error response from server
 */
export interface ApiErrorResponse {
  error: string;
  message: string;
  timestamp?: string;
}

// ============================================================================
// Type Guards
// ============================================================================

/**
 * Type guard to check if object is a FileSource
 */
export const isFileSource = (obj: unknown): obj is FileSource => {
  if (typeof obj !== 'object' || obj === null) return false;
  const file = obj as Record<string, unknown>;
  return (
    typeof file.file_id === 'string' &&
    typeof file.filename === 'string' &&
    (file.page_number === null || typeof file.page_number === 'number') &&
    typeof file.excerpt === 'string' &&
    typeof file.similarity_score === 'number' &&
    typeof file.download_url === 'string'
  );
};

/**
 * Type guard to check if object is a Message
 */
export const isMessage = (obj: unknown): obj is Message => {
  if (typeof obj !== 'object' || obj === null) return false;
  const msg = obj as Record<string, unknown>;
  return (
    (msg.role === 'user' || msg.role === 'assistant') &&
    typeof msg.content === 'string' &&
    typeof msg.created_at === 'string' &&
    (msg.sources === null || Array.isArray(msg.sources))
  );
};

/**
 * Type guard to check if object is a SearchResponse
 */
export const isSearchResponse = (obj: unknown): obj is SearchResponse => {
  if (typeof obj !== 'object' || obj === null) return false;
  const resp = obj as Record<string, unknown>;
  return (
    typeof resp.session_id === 'string' &&
    Array.isArray(resp.file_ids) &&
    Array.isArray(resp.messages) &&
    resp.messages.every(isMessage)
  );
};

/**
 * Type guard to check if object is an ApiErrorResponse
 */
export const isApiErrorResponse = (obj: unknown): obj is ApiErrorResponse => {
  if (typeof obj !== 'object' || obj === null) return false;
  const err = obj as Record<string, unknown>;
  return (
    typeof err.error === 'string' &&
    typeof err.message === 'string'
  );
};

// ============================================================================
// Utility Types
// ============================================================================

/**
 * Partial version of FileSource for updates
 */
export type PartialFileSource = Partial<FileSource>;

/**
 * Partial version of Message for updates
 */
export type PartialMessage = Partial<Message>;

/**
 * Partial version of UIState for updates
 */
export type PartialUIState = Partial<UIState>;

/**
 * Async function that returns search results
 */
export type FetchSearchResultsFn = (
  sessionId: string,
  fileId: string
) => Promise<SearchResponse>;

/**
 * Callback for file selection
 */
export type OnFileSelectCallback = (file: FileSource) => void;

/**
 * Callback for error handling
 */
export type OnErrorCallback = (error: string) => void;

/**
 * Callback for message selection
 */
export type OnMessageSelectCallback = (messageId: string) => void;

// ============================================================================
// Constants
// ============================================================================

/**
 * Similarity score thresholds for color coding
 */
export const SIMILARITY_THRESHOLDS = {
  HIGH: 90,      // Green
  MEDIUM: 70,    // Yellow
  LOW: 50,       // Orange
  VERY_LOW: 0,   // Red
} as const;

/**
 * Error messages for common scenarios
 */
export const ERROR_MESSAGES = {
  INVALID_SESSION: 'Invalid search session. Please start a new search.',
  FILE_NOT_FOUND: 'The requested file was not found.',
  NETWORK_ERROR: 'Unable to connect. Please check your internet connection.',
  SERVER_ERROR: 'Server error. Please try again later.',
  INVALID_URL: 'Invalid download URL. Please try again.',
  UNAUTHORIZED: 'Your session has expired. Please log in again.',
} as const;

/**
 * API response status codes
 */
export const HTTP_STATUS = {
  OK: 200,
  BAD_REQUEST: 400,
  UNAUTHORIZED: 401,
  NOT_FOUND: 404,
  SERVER_ERROR: 500,
  SERVICE_UNAVAILABLE: 503,
} as const;

// ============================================================================
// Enums
// ============================================================================

/**
 * Message roles
 */
export enum MessageRole {
  USER = 'user',
  ASSISTANT = 'assistant',
}

/**
 * Loading states
 */
export enum LoadingState {
  IDLE = 'idle',
  LOADING = 'loading',
  SUCCESS = 'success',
  ERROR = 'error',
}

/**
 * Similarity score levels
 */
export enum SimilarityLevel {
  VERY_HIGH = 'very_high',  // 90-100
  HIGH = 'high',            // 70-89
  MEDIUM = 'medium',        // 50-69
  LOW = 'low',              // <50
}

// ============================================================================
// Helper Functions
// ============================================================================

/**
 * Get similarity level based on score
 */
export const getSimilarityLevel = (score: number): SimilarityLevel => {
  if (score >= SIMILARITY_THRESHOLDS.HIGH) return SimilarityLevel.VERY_HIGH;
  if (score >= SIMILARITY_THRESHOLDS.MEDIUM) return SimilarityLevel.HIGH;
  if (score >= SIMILARITY_THRESHOLDS.LOW) return SimilarityLevel.MEDIUM;
  return SimilarityLevel.LOW;
};

/**
 * Get color class for similarity score
 */
export const getSimilarityColorClass = (score: number): string => {
  const level = getSimilarityLevel(score);
  switch (level) {
    case SimilarityLevel.VERY_HIGH:
      return 'text-green-600 bg-green-50';
    case SimilarityLevel.HIGH:
      return 'text-yellow-600 bg-yellow-50';
    case SimilarityLevel.MEDIUM:
      return 'text-orange-600 bg-orange-50';
    case SimilarityLevel.LOW:
      return 'text-red-600 bg-red-50';
  }
};

/**
 * Truncate text to specified length
 */
export const truncateText = (text: string, maxLength: number): string => {
  if (text.length <= maxLength) return text;
  return text.substring(0, maxLength) + '...';
};

/**
 * Sort files by similarity score (descending)
 */
export const sortBySimilarityScore = (files: FileSource[]): FileSource[] => {
  return [...files].sort((a, b) => b.similarity_score - a.similarity_score);
};

/**
 * Filter messages by role
 */
export const filterMessagesByRole = (
  messages: Message[],
  role: MessageRole
): Message[] => {
  return messages.filter((msg) => msg.role === role);
};

/**
 * Get all unique files from messages
 */
export const getAllFilesFromMessages = (messages: Message[]): FileSource[] => {
  const files = new Map<string, FileSource>();
  messages.forEach((msg) => {
    if (msg.sources) {
      msg.sources.forEach((file) => {
        files.set(file.file_id, file);
      });
    }
  });
  return Array.from(files.values());
};

/**
 * Check if message has sources
 */
export const hasSourcesInMessage = (message: Message): boolean => {
  return message.sources !== null && message.sources.length > 0;
};
