import { CardLoadingState, CardError, CardErrorType, GlobalStatus, RecoveryAction, CardApiResponse } from '@/types/loading';

// Validation utilities
export const validateCardState = (state: CardLoadingState): boolean => {
  // Required fields
  if (!state.id || !state.status || !state.startTime) return false;
  
  // Status consistency
  if (state.status === 'error' && !state.error) return false;
  if (state.status === 'success' && state.error) return false;
  
  // Time consistency
  if (state.endTime && state.endTime < state.startTime) return false;
  
  return true;
};

export const validateApiResponse = (response: unknown, requiredFields: string[]): boolean => {
  if (!response || typeof response !== 'object') return false;
  
  // Check required fields
  return requiredFields.every(field => {
    return field in response;
  });
};

// Error handling utilities
export const getErrorRecoveryAction = (error: CardError): RecoveryAction => {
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
    default:
      return { action: 'hide', delay: 0 };
  }
};

export const createCardError = (
  type: CardErrorType,
  message: string,
  retryable: boolean = false
): CardError => ({
  type,
  message,
  retryable,
  timestamp: Date.now()
});

// Status calculation utilities
export const getGlobalStatus = (cardStates: Record<string, CardLoadingState>): GlobalStatus => {
  const states = Object.values(cardStates);
  
  if (states.length === 0) return 'initial';
  
  const allComplete = states.every(s => s.status === 'success' || s.status === 'hidden');
  const anyLoading = states.some(s => s.status === 'loading');
  const anySuccess = states.some(s => s.status === 'success');
  const allFailed = states.every(s => s.status === 'error' || s.status === 'hidden');
  
  if (anyLoading) return 'loading';
  if (allFailed) return 'failed';
  if (allComplete) return 'complete';
  if (anySuccess) return 'partial';
  return 'initial';
};

export const getLoadingCards = (cardStates: Record<string, CardLoadingState>): string[] => {
  return Object.entries(cardStates)
    .filter(([, state]) => state.status === 'loading')
    .map(([id]) => id);
};

export const getFailedCards = (cardStates: Record<string, CardLoadingState>): string[] => {
  return Object.entries(cardStates)
    .filter(([, state]) => state.status === 'error')
    .map(([id]) => id);
};

export const getCompletedCards = (cardStates: Record<string, CardLoadingState>): string[] => {
  return Object.entries(cardStates)
    .filter(([, state]) => state.status === 'success')
    .map(([id]) => id);
};

// State management utilities
export const createInitialCardState = (cardId: string): CardLoadingState => ({
  id: cardId,
  status: 'loading',
  startTime: Date.now()
});

export const updateCardState = (
  currentState: CardLoadingState,
  updates: Partial<CardLoadingState>
): CardLoadingState => {
  const newState = { ...currentState, ...updates };
  
  // Set endTime when transitioning to terminal state
  if ((updates.status === 'success' || updates.status === 'error' || updates.status === 'hidden') && 
      currentState.status === 'loading') {
    newState.endTime = Date.now();
  }
  
  return newState;
};

export const completeCardLoading = (
  currentState: CardLoadingState
): CardLoadingState => {
  return updateCardState(currentState, {
    status: 'success',
    error: undefined
  });
};

export const failCardLoading = (
  currentState: CardLoadingState,
  error: CardError
): CardLoadingState => {
  return updateCardState(currentState, {
    status: 'error',
    error,
    retryCount: (currentState.retryCount || 0) + 1
  });
};

// API wrapper utilities
export const createApiResponse = <T>(
  data: T | undefined,
  error?: CardError,
  responseTime?: number
): CardApiResponse<T> => ({
  success: !error,
  data,
  error,
  metadata: {
    responseTime: responseTime || 0,
    cached: false,
    timestamp: Date.now()
  }
});

export const normalizeApiError = (error: unknown): CardError => {
  if (error instanceof Error) {
    if (error.name === 'TypeError' || error.message.includes('fetch')) {
      return createCardError(CardErrorType.NETWORK_ERROR, error.message, true);
    }
    if (error.message.includes('timeout')) {
      return createCardError(CardErrorType.TIMEOUT_ERROR, error.message, true);
    }
    return createCardError(CardErrorType.API_ERROR, error.message, false);
  }
  
  return createCardError(CardErrorType.API_ERROR, 'Unknown error occurred', false);
};

// Cache utilities
export const isCacheValid = (cache: { timestamp: number; ttl: number }): boolean => {
  const now = Date.now();
  return (now - cache.timestamp) < cache.ttl;
};

export const createLoadingCache = (
  contactId: string,
  cardStates: Record<string, CardLoadingState>,
  ttl: number = 300000 // 5 minutes
) => ({
  contactId,
  cardStates: { ...cardStates },
  timestamp: Date.now(),
  ttl
});

// Performance utilities
export const calculateLoadTime = (state: CardLoadingState): number => {
  if (!state.endTime) return 0;
  return state.endTime - state.startTime;
};

export const shouldRetryCard = (state: CardLoadingState, maxRetries: number = 3): boolean => {
  return state.status === 'error' && 
         (state.retryCount || 0) < maxRetries && 
         state.error?.retryable === true;
};

// Debounce utility for API calls
export const debounce = <T extends (...args: any[]) => any>(
  func: T,
  wait: number
): ((...args: Parameters<T>) => void) => {
  let timeout: ReturnType<typeof setTimeout>;
  
  return (...args: Parameters<T>) => {
    clearTimeout(timeout);
    timeout = setTimeout(() => func(...args), wait);
  };
};
