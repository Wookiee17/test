# Research: File Search API Integration

**Feature**: 009-file-search-api-integration  
**Date**: 2026-01-27  
**Status**: Complete

## 1. API Response Structure Validation

### Decision
Use the exact API response structure provided in the specification without modification.

### Rationale
The API response structure is well-defined and validated against the actual API endpoint. The response includes:
- `session_id`: Unique session identifier
- `file_ids`: Array of file identifiers in the session
- `messages`: Array of conversation messages with optional sources

### API Response Schema
```typescript
interface SearchResponse {
  session_id: string;
  file_ids: string[];
  messages: Message[];
}

interface Message {
  role: "user" | "assistant";
  content: string;
  created_at: string; // ISO8601 format
  sources: FileSource[] | null;
}

interface FileSource {
  file_id: string;
  filename: string;
  page_number: number | null;
  excerpt: string;
  similarity_score: number;
  download_url: string;
}
```

### Alternatives Considered
- Custom response transformation: Rejected because the API response is already well-structured and transformation would add unnecessary complexity
- Response caching: Out of scope per specification

---

## 2. File Download Handling

### Decision
Implement downloads as direct link opens in new tab using standard HTML anchor element with `target="_blank"`.

### Rationale
- Simple and reliable approach that works across all browsers
- Respects user's browser download preferences
- No additional dependencies required
- Handles CORS automatically (browser handles the request)
- Users can choose to save or open the file

### Implementation Approach
```typescript
const handleDownload = (downloadUrl: string, filename: string) => {
  const link = document.createElement('a');
  link.href = downloadUrl;
  link.download = filename;
  link.target = '_blank';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
};
```

### Alternatives Considered
- Fetch and blob download: More complex, requires handling CORS headers, unnecessary for this use case
- Server-side proxy: Out of scope, API already provides download URLs
- Download progress tracking: Not required by specification

### Edge Cases Handled
- Invalid or expired URLs: Browser will show download error
- CORS issues: Handled by browser; user sees appropriate error
- Large files: Browser handles streaming automatically

---

## 3. Timestamp Formatting

### Decision
Use `date-fns` library for timestamp formatting (already available in SalesLife project).

### Rationale
- `date-fns` is lightweight and modular
- Already used in SalesLife project (no new dependency)
- Excellent timezone support
- User-friendly formatting with relative time support

### Formatting Strategy
- Display format: `MMM d, yyyy 'at' h:mm a` (e.g., "Jan 27, 2026 at 11:23 AM")
- Relative format for recent messages: "2 minutes ago", "1 hour ago"
- Timezone: Use browser's local timezone (user's system timezone)
- Fallback: ISO8601 if formatting fails

### Implementation
```typescript
import { format, formatDistanceToNow } from 'date-fns';

const formatTimestamp = (dateString: string): string => {
  try {
    const date = new Date(dateString);
    const now = new Date();
    const diffInHours = (now.getTime() - date.getTime()) / (1000 * 60 * 60);
    
    // Use relative format for messages within last 24 hours
    if (diffInHours < 24) {
      return formatDistanceToNow(date, { addSuffix: true });
    }
    
    // Use absolute format for older messages
    return format(date, "MMM d, yyyy 'at' h:mm a");
  } catch (error) {
    return dateString; // Fallback to original string
  }
};
```

### Alternatives Considered
- Moment.js: Heavier, deprecated in favor of date-fns
- Native Date formatting: Limited options, less user-friendly
- Custom formatting: Reinventing the wheel, error-prone

---

## 4. Error Handling Patterns

### Decision
Implement three-tier error handling: API errors, component errors, and user-facing messages.

### Rationale
- Graceful degradation ensures application doesn't crash
- User-friendly messages help users understand what went wrong
- Logging enables debugging and monitoring
- Retry logic improves reliability for transient failures

### Error Handling Strategy

#### API Layer Errors
```typescript
interface ApiError {
  status: number;
  message: string;
  timestamp: string;
}

const handleApiError = (error: unknown): ApiError => {
  if (axios.isAxiosError(error)) {
    return {
      status: error.response?.status || 500,
      message: error.response?.data?.message || error.message,
      timestamp: new Date().toISOString(),
    };
  }
  return {
    status: 500,
    message: 'An unexpected error occurred',
    timestamp: new Date().toISOString(),
  };
};
```

#### User-Friendly Messages
| Error Type | User Message | Action |
|-----------|--------------|--------|
| 400 Bad Request | "Invalid search parameters. Please try again." | Show form validation |
| 401 Unauthorized | "Your session has expired. Please log in again." | Redirect to login |
| 404 Not Found | "The search session was not found. Please start a new search." | Reset state |
| 500 Server Error | "Server error. Please try again later." | Show retry button |
| Network Error | "Unable to connect. Check your internet connection." | Show retry button |

#### Retry Logic
- Implement exponential backoff for transient failures (500, 503, network errors)
- Maximum 3 retry attempts with delays: 1s, 2s, 4s
- Don't retry for client errors (400, 401, 404)

### Alternatives Considered
- Silent failure: Poor UX, users don't know what happened
- Generic error messages: Unhelpful, users can't take action
- No retry logic: Frustrating for users with unstable connections

---

## 5. Component Architecture

### Decision
Use React hooks and functional components with custom `useFileSearch` hook for API integration.

### Rationale
- Aligns with modern React best practices
- Easier to test and reuse logic
- Cleaner separation of concerns
- Better performance with React.memo for optimization

### Component Hierarchy
```
FileSearchResults (main container)
├── ConversationHistory (messages display)
│   └── Message (individual message)
│       └── FileSourcesList (sources for message)
│           └── FileSourceItem (individual file)
├── FileDetailsPanel (file details view)
│   └── FileDownloadButton (download action)
└── ErrorBoundary (error handling)
```

### State Management
- Use React `useState` for component-level state
- Use custom `useFileSearch` hook for API calls and data fetching
- No global state management needed (feature is isolated)

---

## 6. Performance Optimization

### Decision
Implement lazy loading, memoization, and virtualization for large message lists.

### Rationale
- Specification requires 2-second response display
- Large conversation histories could impact performance
- Memoization prevents unnecessary re-renders
- Virtualization handles long lists efficiently

### Optimization Strategies
1. **React.memo** for components that receive same props
2. **useMemo** for expensive calculations (sorting sources)
3. **useCallback** for event handlers
4. **Virtualization** for message lists with 50+ messages (using react-window)
5. **Code splitting** for component lazy loading

### Alternatives Considered
- No optimization: Could cause performance issues with large datasets
- Over-optimization: Premature optimization adds complexity without benefit

---

## Summary of Decisions

| Area | Decision | Confidence |
|------|----------|-----------|
| API Response | Use as-is from specification | High |
| Downloads | Direct link in new tab | High |
| Timestamps | date-fns with relative/absolute format | High |
| Error Handling | Three-tier with user messages | High |
| Architecture | React hooks + custom hook | High |
| Performance | Memoization + virtualization | Medium |

All research tasks completed. Ready for Phase 1 design implementation.
