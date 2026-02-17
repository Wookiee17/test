# Data Model: File Search API Integration

**Feature**: 009-file-search-api-integration  
**Date**: 2026-01-27  
**Status**: Complete

## Entity Definitions

### 1. SearchSession

**Purpose**: Represents a complete file search session with conversation history and available files.

**Fields**:
| Field | Type | Required | Description |
|-------|------|----------|-------------|
| session_id | string | Yes | Unique identifier for the search session |
| file_ids | string[] | Yes | Array of file identifiers available in this session |
| messages | Message[] | Yes | Conversation history in chronological order |
| created_at | ISO8601 string | No | Session creation timestamp |

**Validation Rules**:
- `session_id` must be non-empty string
- `file_ids` must be non-empty array
- `messages` must be array (can be empty initially)
- `created_at` must be valid ISO8601 format if provided

**State Transitions**:
- INITIAL → LOADING (when fetching from API)
- LOADING → LOADED (when API returns data)
- LOADING → ERROR (when API call fails)
- LOADED → SELECTING_FILE (when user clicks on file)

---

### 2. Message

**Purpose**: Represents a single message in the conversation between user and assistant.

**Fields**:
| Field | Type | Required | Description |
|-------|------|----------|-------------|
| role | "user" \| "assistant" | Yes | Who sent the message |
| content | string | Yes | Message text content |
| created_at | ISO8601 string | Yes | When message was created |
| sources | FileSource[] \| null | No | Files referenced in this message |

**Validation Rules**:
- `role` must be exactly "user" or "assistant"
- `content` must be non-empty string
- `created_at` must be valid ISO8601 format
- `sources` can be null or empty array
- If `sources` is provided, must be array of valid FileSource objects

**Display Rules**:
- User messages: Display with user icon/badge on left
- Assistant messages: Display with assistant icon/badge on right
- Timestamps: Format using date-fns (relative for <24h, absolute for older)
- Content: Preserve line breaks, escape HTML

**Relationships**:
- Many messages belong to one SearchSession
- Each message can have zero or more FileSource references

---

### 3. FileSource

**Purpose**: Represents a file reference in search results with metadata and relevance information.

**Fields**:
| Field | Type | Required | Description |
|-------|------|----------|-------------|
| file_id | string | Yes | Unique file identifier |
| filename | string | Yes | Display name of the file |
| page_number | number \| null | No | Page number if applicable |
| excerpt | string | Yes | Text excerpt from file matching query |
| similarity_score | number | Yes | Relevance score (0-100) |
| download_url | string | Yes | URL to download the file |

**Validation Rules**:
- `file_id` must be non-empty string
- `filename` must be non-empty string
- `page_number` must be positive integer or null
- `excerpt` must be non-empty string
- `similarity_score` must be number between 0-100
- `download_url` must be valid URL format

**Display Rules**:
- Sort by `similarity_score` descending (highest relevance first)
- Truncate long filenames with ellipsis if needed
- Truncate long excerpts with "..." suffix
- Display page_number only if not null
- Highlight similarity_score with color coding:
  - 90-100: Green (highly relevant)
  - 70-89: Yellow (relevant)
  - 50-69: Orange (somewhat relevant)
  - <50: Red (low relevance)

**Relationships**:
- Many FileSource objects belong to one Message
- Each FileSource references one file via file_id

---

### 4. UIState

**Purpose**: Manages component-level UI state for the file search feature.

**Fields**:
| Field | Type | Required | Description |
|-------|------|----------|-------------|
| selectedFile | FileSource \| null | Yes | Currently selected file for detail view |
| isLoading | boolean | Yes | Whether API call is in progress |
| error | string \| null | Yes | Error message if API call failed |
| expandedMessageId | string \| null | No | ID of expanded message (for accordion) |
| retryCount | number | No | Number of retry attempts made |

**Validation Rules**:
- `selectedFile` can be null or valid FileSource
- `isLoading` must be boolean
- `error` can be null or non-empty string
- `expandedMessageId` can be null or valid message ID
- `retryCount` must be non-negative integer

**State Transitions**:
```
Initial: { selectedFile: null, isLoading: false, error: null }
         ↓
Fetching: { selectedFile: null, isLoading: true, error: null }
         ↓
Success: { selectedFile: null, isLoading: false, error: null, messages: [...] }
         ↓
FileSelected: { selectedFile: FileSource, isLoading: false, error: null }
         ↓
Error: { selectedFile: null, isLoading: false, error: "Error message" }
```

---

## Type Definitions (TypeScript)

```typescript
// API Response Types
export interface SearchResponse {
  session_id: string;
  file_ids: string[];
  messages: Message[];
}

export interface Message {
  role: 'user' | 'assistant';
  content: string;
  created_at: string; // ISO8601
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

// UI State Types
export interface UIState {
  selectedFile: FileSource | null;
  isLoading: boolean;
  error: string | null;
  expandedMessageId: string | null;
  retryCount: number;
}

export interface FileSearchContextType {
  session: SearchResponse | null;
  uiState: UIState;
  setSelectedFile: (file: FileSource | null) => void;
  setError: (error: string | null) => void;
  retry: () => Promise<void>;
}

// Component Props Types
export interface FileSearchResultsProps {
  sessionId: string;
  fileId: string;
  onFileSelect?: (file: FileSource) => void;
  onError?: (error: string) => void;
}

export interface ConversationHistoryProps {
  messages: Message[];
  onMessageSelect?: (messageId: string) => void;
  expandedMessageId?: string | null;
}

export interface FileSourcesListProps {
  sources: FileSource[];
  onFileSelect: (file: FileSource) => void;
}

export interface FileDetailsPanelProps {
  file: FileSource;
  onDownload?: (file: FileSource) => void;
  onClose?: () => void;
}

export interface FileDownloadButtonProps {
  downloadUrl: string;
  filename: string;
  onDownloadStart?: () => void;
  onDownloadError?: (error: string) => void;
}
```

---

## Data Flow Diagram

```
API Call
  ↓
SearchResponse (session_id, file_ids, messages[])
  ↓
FileSearchResults Component
  ├── ConversationHistory
  │   ├── Message (role: user)
  │   ├── Message (role: assistant)
  │   │   └── FileSourcesList
  │   │       ├── FileSourceItem (similarity_score: 95)
  │   │       ├── FileSourceItem (similarity_score: 87)
  │   │       └── FileSourceItem (similarity_score: 72)
  │   └── Message (role: user)
  └── FileDetailsPanel (when file selected)
      ├── File metadata display
      └── FileDownloadButton
```

---

## Validation Functions

```typescript
// Type guards for runtime validation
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
```

---

## Edge Cases & Handling

| Edge Case | Data State | Handling |
|-----------|-----------|----------|
| No sources | sources: null | Display "No files referenced" message |
| Empty sources | sources: [] | Display "No files referenced" message |
| No page number | page_number: null | Omit page number from display |
| Very long excerpt | excerpt: "..." | Truncate with ellipsis, show full in tooltip |
| Very long filename | filename: "..." | Truncate with ellipsis, show full in tooltip |
| Low similarity | similarity_score: 15 | Display with red indicator, show warning |
| Invalid URL | download_url: "invalid" | Disable download button, show error on click |
| Empty message content | content: "" | Display placeholder or skip message |
| Duplicate files | Multiple FileSource with same file_id | Display all instances (may appear in multiple messages) |

---

## Summary

**Total Entities**: 4 (SearchSession, Message, FileSource, UIState)  
**Total Fields**: 19 across all entities  
**Type Safety**: Full TypeScript coverage with type guards  
**Validation**: Runtime validation functions provided  
**Relationships**: Properly defined with cardinality  

Data model is complete and ready for component implementation.
