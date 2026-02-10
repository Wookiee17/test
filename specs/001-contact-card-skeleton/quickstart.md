# Quickstart Guide: Contact Card Skeleton Loading

**Date**: 2025-02-10  
**Purpose**: Quick implementation guide for developers

## Overview

This feature adds individual skeleton loading states to each contact card, providing visual feedback during API calls and graceful error handling when APIs fail.

## Key Components

### 1. useCardLoading Hook
Central hook for managing all card loading states.

```typescript
import { useCardLoading } from '@/components/contact/hooks/useCardLoading';

const {
  cardStates,
  globalStatus,
  startCardLoading,
  completeCardLoading,
  failCardLoading
} = useCardLoading({
  contactId: 'contact-123',
  cardConfigs: cardConfigs
});
```

### 2. Enhanced Card Components
Each card component now accepts loading props.

```typescript
interface EnhancedCardProps {
  loadingState?: CardLoadingState;
  onLoadingComplete?: (data: unknown) => void;
  onLoadingError?: (error: CardError) => void;
  skeletonComponent?: React.ComponentType;
}
```

### 3. Dynamic Skeleton Component
Renders appropriate skeleton based on card type.

```typescript
import { DynamicSkeleton } from '@/components/contact/skeletons/DynamicSkeleton';

<DynamicSkeleton
  cardType="dms"
  loadingState={loadingState}
  dimensions={{ width: '100%', height: 200 }}
/>
```

## Implementation Steps

### Step 1: Add Loading Hook to ContactTabularView

```typescript
// In ContactTabularView.tsx
import { useCardLoading } from './hooks/useCardLoading';

const ContactTabularView = ({ contactData, ...props }) => {
  const {
    cardStates,
    globalStatus,
    startCardLoading,
    completeCardLoading,
    failCardLoading
  } = useCardLoading({
    contactId: selectedContactId,
    cardConfigs: contactCards
  });

  // Rest of component...
};
```

### Step 2: Update Card Rendering Logic

```typescript
// Replace existing card rendering with loading-aware version
const renderCard = (cardConfig: CardConfig) => {
  const loadingState = cardStates[cardConfig.id];
  const CardComponent = getCardComponent(cardConfig.id);

  if (loadingState?.status === 'loading') {
    return <DynamicSkeleton cardType={cardConfig.id} loadingState={loadingState} />;
  }

  if (loadingState?.status === 'error') {
    return <CardErrorFallback error={loadingState.error} cardId={cardConfig.id} />;
  }

  if (loadingState?.status === 'hidden') {
    return null;
  }

  return <CardComponent {...cardProps} />;
};
```

### Step 3: Wrap API Calls in Loading Logic

```typescript
// Example for ContactDMsCard
const ContactDMsCard = ({ contactId, ...props }) => {
  const { loadingState, onLoadingComplete, onLoadingError } = props;

  useEffect(() => {
    if (!contactId || loadingState?.status !== 'loading') return;

    const fetchDMs = async () => {
      try {
        const response = await fetch(`${API_BASE_URL}/27BBA640?contactId=${contactId}`);
        const data = await response.json();
        onLoadingComplete?.(data);
      } catch (error) {
        onLoadingError?.({
          type: CardErrorType.API_ERROR,
          message: error.message,
          retryable: true,
          timestamp: Date.now()
        });
      }
    };

    fetchDMs();
  }, [contactId, loadingState, onLoadingComplete, onLoadingError]);

  // Rest of component...
};
```

## Card Configuration

### Basic Card Config

```typescript
const cardConfigs: CardConfig[] = [
  {
    id: 'dms',
    name: 'DMs',
    type: 'api',
    apiEndpoint: '/27BBA640',
    requiredFields: ['data'],
    fallbackBehavior: 'show-error',
    skeletonType: 'detailed'
  },
  {
    id: 'basic-info',
    name: 'Basic Information',
    type: 'static',
    fallbackBehavior: 'show-basic',
    skeletonType: 'basic'
  }
];
```

### Advanced Card Config

```typescript
const advancedCardConfig: CardConfig = {
  id: 'work',
  name: 'Work Experience',
  type: 'api',
  apiEndpoint: '/work-endpoint',
  requiredFields: ['company', 'title'],
  fallbackBehavior: 'hide',
  skeletonType: 'custom',
  customSkeleton: WorkSkeleton,
  timeout: 5000,
  maxRetries: 2
};
```

## Error Handling

### Card Error Component

```typescript
const CardErrorFallback = ({ error, onRetry, cardId }) => {
  return (
    <div className="card-error-fallback">
      <div className="error-message">
        {error?.message || 'Failed to load card data'}
      </div>
      {error?.retryable && (
        <button onClick={() => onRetry?.(cardId)}>
          Retry
        </button>
      )}
    </div>
  );
};
```

### Global Error Handling

```typescript
// Handle "all APIs failed" scenario
useEffect(() => {
  if (globalStatus === 'failed') {
    // Show only basic contact info card
    setFilteredCards(cards => cards.filter(card => 
      card.id === 'basic-info' || card.id === 'contact-info'
    ));
  }
}, [globalStatus]);
```

## Performance Optimization

### Debounced API Calls

```typescript
const useDebouncedApiCall = (endpoint: string, delay: number = 100) => {
  const debouncedCall = useMemo(
    () => debounce((contactId: string) => {
      // Make API call
    }, delay),
    [endpoint, delay]
  );

  return debouncedCall;
};
```

### Layout Stability

```typescript
// Ensure skeleton dimensions match actual content
const getSkeletonDimensions = (cardType: string) => {
  const dimensions = {
    dms: { width: '100%', height: 300 },
    work: { width: '100%', height: 200 },
    education: { width: '100%', height: 150 }
  };
  
  return dimensions[cardType] || { width: '100%', height: 200 };
};
```

## Testing

### Unit Test Example

```typescript
describe('Card Loading', () => {
  it('should show skeleton while loading', () => {
    const { getByTestId } = render(
      <ContactDMsCard 
        contactId="test-123"
        loadingState={{ status: 'loading', startTime: Date.now() }}
      />
    );
    
    expect(getByTestId('card-skeleton')).toBeInTheDocument();
  });

  it('should show error on API failure', () => {
    const { getByText } = render(
      <ContactDMsCard 
        contactId="test-123"
        loadingState={{ 
          status: 'error', 
          startTime: Date.now(),
          error: { message: 'API Error', type: CardErrorType.API_ERROR }
        }}
      />
    );
    
    expect(getByText('API Error')).toBeInTheDocument();
  });
});
```

### Integration Test Example

```typescript
describe('Contact Page Loading', () => {
  it('should load all cards with skeletons', async () => {
    render(<ContactTabularView contactId="test-123" />);
    
    // All skeletons should be visible initially
    expect(screen.getAllByTestId('card-skeleton')).toHaveLength(cardCount);
    
    // Wait for cards to load
    await waitFor(() => {
      expect(screen.queryAllByTestId('card-skeleton')).toHaveLength(0);
    }, { timeout: 5000 });
  });
});
```

## Migration Guide

### Existing Card Migration

1. **Add loading props to card interface**
2. **Wrap API calls in loading logic**
3. **Add skeleton component**
4. **Add error handling**
5. **Update tests**

### Before

```typescript
const ContactDMsCard = ({ contactId }) => {
  const [items, setItems] = useState();
  
  useEffect(() => {
    fetchDMs(contactId).then(setItems);
  }, [contactId]);
  
  return <div>{/* render items */}</div>;
};
```

### After

```typescript
const ContactDMsCard = ({ contactId, loadingState, onLoadingComplete, onLoadingError }) => {
  const [items, setItems] = useState();
  
  useEffect(() => {
    if (loadingState?.status === 'loading') {
      fetchDMs(contactId)
        .then(onLoadingComplete)
        .catch(onLoadingError);
    }
  }, [contactId, loadingState, onLoadingComplete, onLoadingError]);
  
  if (loadingState?.status === 'loading') {
    return <DynamicSkeleton cardType="dms" loadingState={loadingState} />;
  }
  
  if (loadingState?.status === 'error') {
    return <CardErrorFallback error={loadingState.error} />;
  }
  
  return <div>{/* render items */}</div>;
};
```

## Troubleshooting

### Common Issues

1. **Skeletons not appearing**: Check that `startCardLoading` is called
2. **Layout shifts**: Ensure skeleton dimensions match actual content
3. **Cards not loading**: Verify API endpoint and required fields
4. **Error states not showing**: Check error handling logic

### Debug Tools

```typescript
// Enable debug logging
const debugConfig = {
  enableDebugLogging: true,
  logLevel: 'verbose'
};

// Export loading state for debugging
const exportDebugInfo = () => {
  console.log('Card States:', cardStates);
  console.log('Global Status:', globalStatus);
  console.log('Metrics:', getMetrics());
};
```

## Performance Monitoring

### Metrics Collection

```typescript
// Track loading performance
const metrics = getMetrics();
console.log('Average load time:', metrics.reduce((sum, m) => sum + m.totalTime, 0) / metrics.length);
console.log('Success rate:', metrics.filter(m => m.success).length / metrics.length);
```

### Layout Shift Monitoring

```typescript
// Monitor layout stability
const layoutScore = getLayoutStabilityScore();
if (layoutScore < 0.9) {
  console.warn('Layout stability issues detected');
}
```
