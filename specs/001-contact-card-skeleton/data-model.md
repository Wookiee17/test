# Data Model: Contact Card Skeleton Loading

**Date**: 2025-02-10  
**Purpose**: Define data structures and state management for card loading

## Core Types

### Card Loading State

```typescript
interface CardLoadingState {
  id: string;
  status: 'loading' | 'success' | 'error' | 'hidden';
  startTime: number;
  endTime?: number;
  error?: string;
  retryCount?: number;
}
```

### Card Configuration

```typescript
interface CardConfig {
  id: string;
  name: string;
  type: 'api' | 'static' | 'conditional';
  apiEndpoint?: string;
  requiredFields: string[];
  fallbackBehavior: 'hide' | 'show-error' | 'show-basic';
  skeletonType: 'basic' | 'detailed' | 'custom';
}
```

### Loading Context

```typescript
interface ContactLoadingContext {
  contactId: string;
  cardStates: Record<string, CardLoadingState>;
  globalStatus: 'initial' | 'loading' | 'partial' | 'complete' | 'failed';
  startTime: number;
  apisFailed: boolean;
}
```

## State Transitions

### Loading State Flow

```
initial → loading → success/error
    ↓         ↓        ↓
   reset   retry    hide/show-error
```

### Global Status Logic

```typescript
const getGlobalStatus = (cardStates: CardLoadingState[]): GlobalStatus => {
  const allComplete = cardStates.every(s => s.status === 'success' || s.status === 'hidden');
  const anyLoading = cardStates.some(s => s.status === 'loading');
  const anySuccess = cardStates.some(s => s.status === 'success');
  const allFailed = cardStates.every(s => s.status === 'error' || s.status === 'hidden');
  
  if (anyLoading) return 'loading';
  if (allFailed) return 'failed';
  if (allComplete) return 'complete';
  if (anySuccess) return 'partial';
  return 'initial';
};
```

## Card Categories

### Basic Information Cards (Always Visible)
- ContactBasicInfoCard
- ContactInfoCard

### API-Dependent Cards (Skeleton → Content/Error)
- ContactDMsCard
- ContactWorkCard
- ContactEducationCard
- ContactPersonalityCard
- ContactInterestsCard
- ContactPastMeetingsCard
- ContactEmailsCard
- LinkedInPostsCard

### Conditional Cards (Based on Data Availability)
- ContactLanguagesCard
- ContactLocationsCard
- ContactCertificationsCard
- ContactProjectsCard
- ContactVolunteeringCard

## Validation Rules

### Card State Validation

```typescript
const validateCardState = (state: CardLoadingState): boolean => {
  // Required fields
  if (!state.id || !state.status || !state.startTime) return false;
  
  // Status consistency
  if (state.status === 'error' && !state.error) return false;
  if (state.status === 'success' && state.error) return false;
  
  // Time consistency
  if (state.endTime && state.endTime < state.startTime) return false;
  
  return true;
};
```

### API Response Validation

```typescript
const validateApiResponse = (response: unknown, cardConfig: CardConfig): boolean => {
  if (!response || typeof response !== 'object') return false;
  
  // Check required fields
  return cardConfig.requiredFields.every(field => {
    return field in response;
  });
};
```

## Error Handling

### Error Types

```typescript
enum CardErrorType {
  NETWORK_ERROR = 'network_error',
  API_ERROR = 'api_error',
  TIMEOUT_ERROR = 'timeout_error',
  VALIDATION_ERROR = 'validation_error',
  MISSING_DATA = 'missing_data'
}

interface CardError {
  type: CardErrorType;
  message: string;
  retryable: boolean;
  timestamp: number;
}
```

### Error Recovery Strategy

```typescript
const getErrorRecoveryAction = (error: CardError): RecoveryAction => {
  switch (error.type) {
    case CardErrorType.NETWORK_ERROR:
      return { action: 'retry', delay: 2000, maxRetries: 3 };
    case CardErrorType.TIMEOUT_ERROR:
      return { action: 'retry', delay: 5000, maxRetries: 2 };
    case CardErrorType.API_ERROR:
      return { action: 'hide', delay: 0 };
    case CardErrorType.VALIDATION_ERROR:
      return { action: 'show-error', delay: 0 };
    case CardErrorType.MISSING_DATA:
      return { action: 'hide', delay: 0 };
  }
};
```

## Performance Metrics

### Loading Performance

```typescript
interface LoadingMetrics {
  cardId: string;
  skeletonAppearTime: number;
  dataLoadTime: number;
  transitionTime: number;
  totalTime: number;
  success: boolean;
}
```

### Layout Stability

```typescript
interface LayoutMetrics {
  cardId: string;
  skeletonHeight: number;
  contentHeight: number;
  heightDifference: number;
  layoutShift: boolean;
}
```

## Cache Strategy

### Loading State Cache

```typescript
interface LoadingCache {
  contactId: string;
  cardStates: Record<string, CardLoadingState>;
  timestamp: number;
  ttl: number; // 5 minutes
}
```

### Cache Validation

```typescript
const isCacheValid = (cache: LoadingCache): boolean => {
  const now = Date.now();
  return (now - cache.timestamp) < cache.ttl;
};
```

## Integration Points

### ContactTabularView Integration

```typescript
interface ContactTabularViewLoadingProps {
  contactId: string;
  onCardStateChange: (cardId: string, state: CardLoadingState) => void;
  onGlobalStatusChange: (status: GlobalStatus) => void;
}
```

### Card Component Integration

```typescript
interface CardWithLoadingProps {
  cardId: string;
  contactId: string;
  loadingState: CardLoadingState;
  onLoadingComplete: (data: unknown) => void;
  onLoadingError: (error: CardError) => void;
}
```

## Testing Data

### Mock Loading States

```typescript
const mockLoadingStates: CardLoadingState[] = [
  { id: 'dms', status: 'loading', startTime: Date.now() },
  { id: 'work', status: 'success', startTime: Date.now() - 1000, endTime: Date.now() - 500 },
  { id: 'education', status: 'error', startTime: Date.now() - 2000, endTime: Date.now() - 1500, error: 'API timeout' }
];
```

### Mock API Responses

```typescript
const mockApiResponses: Record<string, unknown> = {
  dms: { data: [], total: 0 },
  work: { data: { company: 'Acme Corp', title: 'Engineer' } },
  education: null // Simulates failure
};
```
