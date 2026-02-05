# Quick Start: File Search API Integration

**Feature**: 009-file-search-api-integration  
**Date**: 2026-01-27  
**Status**: Complete

## Overview

This quick start guide shows how to integrate the File Search Results component into your SalesLife application.

## Installation

### 1. Copy Component Files

The following files will be created during implementation:

```
src/
├── components/fileSearch/
│   ├── FileSearchResults.tsx
│   ├── ConversationHistory.tsx
│   ├── FileSourcesList.tsx
│   ├── FileDetailsPanel.tsx
│   ├── FileDownloadButton.tsx
│   ├── useFileSearch.ts
│   └── fileSearchTypes.ts
├── api/
│   └── fileSearchApi.ts
└── hooks/
    └── useFileSearch.ts
```

### 2. Dependencies

Ensure the following are installed in your project:

```json
{
  "react": "^18.0.0",
  "axios": "^1.6.0",
  "date-fns": "^2.30.0",
  "lucide-react": "^0.263.0",
  "tailwindcss": "^3.3.0"
}
```

All dependencies are already available in the SalesLife project.

## Basic Usage

### Simple Implementation

```typescript
import { FileSearchResults } from '@/components/fileSearch/FileSearchResults';

export function SearchPage() {
  const sessionId = '56b3b655-e986-4b16-b8ee-0c3388d6cdcb';
  const fileId = '47cf96eb-16ae-4cb6-94df-2ea819fe711c';

  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold mb-6">File Search Results</h1>
      <FileSearchResults 
        sessionId={sessionId} 
        fileId={fileId}
      />
    </div>
  );
}
```

### With Event Handlers

```typescript
import { FileSearchResults } from '@/components/fileSearch/FileSearchResults';
import { FileSource } from '@/components/fileSearch/fileSearchTypes';

export function SearchPage() {
  const sessionId = '56b3b655-e986-4b16-b8ee-0c3388d6cdcb';
  const fileId = '47cf96eb-16ae-4cb6-94df-2ea819fe711c';

  const handleFileSelect = (file: FileSource) => {
    console.log('Selected file:', file.filename);
    // Handle file selection - e.g., open in viewer, log analytics
  };

  const handleError = (error: string) => {
    console.error('Search error:', error);
    // Handle error - e.g., show toast notification
  };

  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold mb-6">File Search Results</h1>
      <FileSearchResults 
        sessionId={sessionId} 
        fileId={fileId}
        onFileSelect={handleFileSelect}
        onError={handleError}
      />
    </div>
  );
}
```

## Component Props

### FileSearchResults

Main component that displays search results with conversation history and file sources.

```typescript
interface FileSearchResultsProps {
  sessionId: string;           // Required: Search session ID
  fileId: string;              // Required: File ID for the search
  onFileSelect?: (file: FileSource) => void;  // Optional: Callback when file is selected
  onError?: (error: string) => void;          // Optional: Callback when error occurs
}
```

**Example**:
```typescript
<FileSearchResults 
  sessionId="56b3b655-e986-4b16-b8ee-0c3388d6cdcb"
  fileId="47cf96eb-16ae-4cb6-94df-2ea819fe711c"
  onFileSelect={(file) => console.log(file)}
  onError={(error) => alert(error)}
/>
```

## Styling

The component uses TailwindCSS for styling. Customize appearance by:

### 1. Using TailwindCSS Classes

Components accept standard TailwindCSS classes:

```typescript
<FileSearchResults 
  sessionId={sessionId}
  fileId={fileId}
  className="max-w-4xl mx-auto"
/>
```

### 2. Overriding Component Styles

Modify component files to adjust colors, spacing, etc.:

```typescript
// In FileSourcesList.tsx
<div className="bg-blue-50 border-l-4 border-blue-500 p-4">
  {/* File source item */}
</div>
```

### 3. Dark Mode Support

Components support dark mode via TailwindCSS dark mode:

```typescript
<div className="dark:bg-slate-900 dark:text-white">
  <FileSearchResults sessionId={sessionId} fileId={fileId} />
</div>
```

## API Integration

### Using the File Search API

The `fileSearchApi.ts` module provides the API client:

```typescript
import { fetchSearchResults } from '@/api/fileSearchApi';

async function getResults() {
  try {
    const response = await fetchSearchResults(sessionId, fileId);
    console.log('Search results:', response);
  } catch (error) {
    console.error('API error:', error);
  }
}
```

### API Endpoint

```
GET https://saleslife-file-search-dev.azurewebsites.net/{session_id}/{file_id}
```

**Response Format**:
```json
{
  "session_id": "56b3b655-e986-4b16-b8ee-0c3388d6cdcb",
  "file_ids": ["47cf96eb-16ae-4cb6-94df-2ea819fe711c"],
  "messages": [
    {
      "role": "user",
      "content": "Territory Buying Signals",
      "created_at": "2026-01-24T04:06:11.805608",
      "sources": null
    },
    {
      "role": "assistant",
      "content": "The organization follows a 6-day work week...",
      "created_at": "2026-01-24T04:06:14.993603",
      "sources": [
        {
          "file_id": "47cf96eb-16ae-4cb6-94df-2ea819fe711c",
          "filename": "Holiday_and_Working_Calendar_2026.pdf",
          "page_number": null,
          "excerpt": "Holiday & Working Calendar – 2026...",
          "similarity_score": 100.0,
          "download_url": "https://s3.saleslife.ai/..."
        }
      ]
    }
  ]
}
```

## Error Handling

### Common Errors

| Error | Cause | Solution |
|-------|-------|----------|
| "Invalid session ID" | Session doesn't exist | Verify session_id is correct |
| "File not found" | File ID invalid | Verify file_id is correct |
| "Unable to connect" | Network issue | Check internet connection |
| "Server error" | API server error | Retry after a few seconds |

### Error Handling Example

```typescript
<FileSearchResults 
  sessionId={sessionId}
  fileId={fileId}
  onError={(error) => {
    if (error.includes('session')) {
      // Handle session error
      redirectToNewSearch();
    } else if (error.includes('network')) {
      // Handle network error
      showRetryButton();
    } else {
      // Handle generic error
      showErrorNotification(error);
    }
  }}
/>
```

## Testing

### Unit Tests

Test individual components:

```typescript
import { render, screen } from '@testing-library/react';
import { FileSourcesList } from '@/components/fileSearch/FileSourcesList';

describe('FileSourcesList', () => {
  it('displays files sorted by similarity score', () => {
    const sources = [
      { file_id: '1', filename: 'file1.pdf', similarity_score: 85 },
      { file_id: '2', filename: 'file2.pdf', similarity_score: 95 },
    ];
    
    render(<FileSourcesList sources={sources} onFileSelect={() => {}} />);
    
    const files = screen.getAllByRole('button');
    expect(files[0]).toHaveTextContent('file2.pdf'); // Highest score first
  });
});
```

### Integration Tests

Test API integration:

```typescript
import { fetchSearchResults } from '@/api/fileSearchApi';

describe('File Search API', () => {
  it('fetches search results successfully', async () => {
    const results = await fetchSearchResults(sessionId, fileId);
    
    expect(results.session_id).toBe(sessionId);
    expect(results.messages).toBeInstanceOf(Array);
    expect(results.file_ids).toBeInstanceOf(Array);
  });
});
```

### E2E Tests

Test user workflows:

```typescript
import { test, expect } from '@playwright/test';

test('user can view and select files from search results', async ({ page }) => {
  await page.goto('/search');
  
  // Wait for results to load
  await page.waitForSelector('[data-testid="file-sources"]');
  
  // Click on a file
  await page.click('[data-testid="file-item-0"]');
  
  // Verify details panel opens
  await expect(page.locator('[data-testid="file-details"]')).toBeVisible();
});
```

## Performance Tips

### 1. Memoize Components

Prevent unnecessary re-renders:

```typescript
import { memo } from 'react';

const FileSourceItem = memo(({ file, onSelect }) => {
  return <button onClick={() => onSelect(file)}>{file.filename}</button>;
});
```

### 2. Lazy Load Large Lists

Use virtualization for 50+ messages:

```typescript
import { FixedSizeList } from 'react-window';

<FixedSizeList
  height={600}
  itemCount={messages.length}
  itemSize={100}
>
  {({ index, style }) => (
    <div style={style}>
      <Message message={messages[index]} />
    </div>
  )}
</FixedSizeList>
```

### 3. Optimize API Calls

Cache results when possible:

```typescript
const cache = new Map();

async function fetchSearchResults(sessionId, fileId) {
  const key = `${sessionId}-${fileId}`;
  if (cache.has(key)) {
    return cache.get(key);
  }
  
  const result = await api.get(`/file-search/${sessionId}/${fileId}`);
  cache.set(key, result);
  return result;
}
```

## Troubleshooting

### Component Not Rendering

**Problem**: FileSearchResults component doesn't appear

**Solutions**:
1. Verify sessionId and fileId are correct
2. Check browser console for errors
3. Ensure API endpoint is accessible
4. Verify TailwindCSS is properly configured

### Files Not Displaying

**Problem**: Search results show but no files appear

**Solutions**:
1. Check API response includes sources
2. Verify similarity_score is valid number
3. Check browser console for parsing errors
4. Ensure FileSourcesList component is imported correctly

### Download Not Working

**Problem**: Download button doesn't download file

**Solutions**:
1. Verify download_url is valid
2. Check browser console for CORS errors
3. Ensure URL is publicly accessible
4. Try opening URL directly in browser

## Next Steps

1. Copy component files to your project
2. Import FileSearchResults in your page/component
3. Pass sessionId and fileId props
4. Test with real API endpoint
5. Customize styling as needed
6. Add error handling and callbacks
7. Write unit and integration tests
8. Deploy to staging for testing

## Support

For issues or questions:
1. Check the troubleshooting section above
2. Review the specification: `spec.md`
3. Check the data model: `data-model.md`
4. Review component tests for usage examples

---

**Ready to implement?** Run `/speckit.tasks` to generate detailed implementation tasks.
