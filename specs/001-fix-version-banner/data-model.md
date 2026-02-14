# Data Model: Fix Version Check Banner

**Date**: 2026-02-10  
**Feature**: Fix version check banner to not show when versions are the same

## Version Check State

### Core Entities

#### VersionString
```typescript
type VersionString = string; // Format: "X.Y.Z-environment"
// Examples: "1.3.3-production", "1.3.3-staging", "1.3.4-production"
```

#### VersionCheckState
```typescript
interface VersionCheckState {
  currentVersion: VersionString;    // From src/version.ts
  liveVersion: VersionString;       // From API response
  previousLiveVersion: VersionString | null;  // From localStorage
  isClientOutdated: boolean;        // Comparison result
  serverVersionChanged: boolean;    // Change detection
  shouldRefresh: boolean;           // Banner display decision
}
```

#### BannerDisplayState
```typescript
interface BannerDisplayState {
  isVisible: boolean;
  currentVersion: string;
  liveVersion: string;
  promptFlag: string | null;        // Session storage flag
}
```

## Storage Schema

### localStorage Keys
```typescript
const VERSION_KEY = 'app_version';           // Current client version
const LIVE_VERSION_KEY = 'live_app_version'; // Last known live version
```

### sessionStorage Keys
```typescript
const PROMPT_FLAG_KEY = 'version_refresh_in_progress'; // Prevent duplicate prompts
```

## Data Flow

### Version Check Process
```mermaid
graph TD
    A[Load Current Version] --> B[Fetch Live Version]
    B --> C[Compare Full Strings]
    C --> D{Exact Match?}
    D -->|Yes| E[Clear Banner State]
    D -->|No| F[Normalize Versions]
    F --> G[Compare Normalized]
    G --> H{Different?}
    H -->|Yes| I[Check Server Change]
    H -->|No| J[Clear Banner State]
    I --> K{Server Changed?}
    K -->|Yes| L[Show Banner]
    K -->|No| M[Clear Banner State]
    E --> N[End]
    J --> N
    L --> O[Prompt User]
    M --> N
```

## Validation Rules

### Version String Format
- Must follow semantic versioning: `MAJOR.MINOR.PATCH-environment`
- Environment suffix is required for production
- Valid environments: `development`, `staging`, `production`

### Comparison Logic
1. **Exact Match Check**: Full string comparison including environment
2. **Normalization**: Strip environment suffix for base version comparison
3. **Change Detection**: Compare current live version with previous stored version

## Error States

### API Failure States
```typescript
interface VersionCheckError {
  type: 'API_FAILURE' | 'INVALID_RESPONSE' | 'NETWORK_ERROR';
  message: string;
  shouldShowBanner: false; // Never show banner on error
}
```

### Storage Corruption
```typescript
interface StorageCorruptionState {
  localStorageCorrupted: boolean;
  sessionStorageCorrupted: boolean;
  fallbackBehavior: 'NO_BANNER' | 'RESET_STATE';
}
```

## State Transitions

### Banner Display States
```typescript
type BannerState = 
  | 'HIDDEN'      // No banner shown
  | 'VISIBLE'     // Banner currently displayed
  | 'DISMISSED'   // User acknowledged, waiting for refresh
  | 'ERROR'       // Version check failed
```

### State Transition Table
| Current State | Trigger | Next State | Action |
|---------------|---------|------------|--------|
| HIDDEN | Versions identical | HIDDEN | Clear any existing banner |
| HIDDEN | Versions differ | VISIBLE | Show banner |
| VISIBLE | User refreshes | HIDDEN | Clear banner state |
| VISIBLE | API error | ERROR | Hide banner, log error |
| ERROR | Retry succeeds | HIDDEN/VISIBLE | Based on version comparison |

## Performance Considerations

### Caching Strategy
- localStorage persists version state across sessions
- sessionStorage prevents duplicate prompts within same session
- API calls limited to once per page load

### Memory Usage
- Minimal state storage (few strings)
- No large objects or arrays
- Stateless comparison operations

This data model provides the foundation for implementing the version check fix while maintaining existing functionality and performance characteristics.
