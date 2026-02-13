import { useState, useEffect, useCallback, useRef } from 'react';
import { 
  CardLoadingState, 
  CardConfig, 
  GlobalStatus, 
  CardError, 
  CardErrorType,
  LoadingMetrics,
  ContactLoadingContext
} from '@/types/loading';
import {
  validateCardState,
  getGlobalStatus,
  createInitialCardState,
  updateCardState,
  completeCardLoading,
  failCardLoading,
  shouldRetryCard,
  normalizeApiError,
  createLoadingCache,
  isCacheValid
} from '@/utils/cardLoadingUtils';

interface UseCardLoadingProps {
  contactId: string;
  cardConfigs: CardConfig[];
  onGlobalStatusChange?: (status: GlobalStatus) => void;
  onError?: (cardId: string, error: CardError) => void;
}

interface UseCardLoadingReturn {
  cardStates: Record<string, CardLoadingState>;
  globalStatus: GlobalStatus;
  startCardLoading: (cardId: string, config: CardConfig) => void;
  completeCardLoading: (cardId: string, data?: unknown) => void;
  failCardLoading: (cardId: string, error: CardError) => void;
  retryCardLoading: (cardId: string) => void;
  resetAllStates: () => void;
  getMetrics: () => LoadingMetrics[];
}

const CACHE_KEY_PREFIX = 'card-loading-cache-';
const DEFAULT_CACHE_TTL = 300000; // 5 minutes

export const useCardLoading = ({
  contactId,
  cardConfigs,
  onGlobalStatusChange,
  onError
}: UseCardLoadingProps): UseCardLoadingReturn => {
  const [cardStates, setCardStates] = useState<Record<string, CardLoadingState>>({});
  const [startTime] = useState<number>(Date.now());
  const retryTimeouts = useRef<Record<string, ReturnType<typeof setTimeout>>>({});
  const metrics = useRef<LoadingMetrics[]>([]);

  // Calculate global status whenever card states change
  const globalStatus = getGlobalStatus(cardStates);

  // Notify parent of global status changes
  useEffect(() => {
    onGlobalStatusChange?.(globalStatus);
  }, [globalStatus, onGlobalStatusChange]);

  // Initialize card states from cache or create new ones
  useEffect(() => {
    if (!contactId) return;

    // Try to load from cache first
    const cacheKey = `${CACHE_KEY_PREFIX}${contactId}`;
    try {
      const cached = localStorage.getItem(cacheKey);
      if (cached) {
        const cache = JSON.parse(cached);
        if (isCacheValid(cache)) {
          setCardStates(cache.cardStates);
          return;
        }
      }
    } catch (error) {
      console.warn('Failed to load card loading cache:', error);
    }

    // Initialize all cards as loading
    const initialStates: Record<string, CardLoadingState> = {};
    cardConfigs.forEach(config => {
      initialStates[config.id] = createInitialCardState(config.id);
    });
    setCardStates(initialStates);
  }, [contactId, cardConfigs]);

  // Save to cache when states change
  useEffect(() => {
    if (!contactId) return;

    const cacheKey = `${CACHE_KEY_PREFIX}${contactId}`;
    try {
      const cache = createLoadingCache(contactId, cardStates, DEFAULT_CACHE_TTL);
      localStorage.setItem(cacheKey, JSON.stringify(cache));
    } catch (error) {
      console.warn('Failed to save card loading cache:', error);
    }
  }, [contactId, cardStates]);

  // Clear retry timeout when component unmounts
  useEffect(() => {
    return () => {
      Object.values(retryTimeouts.current).forEach(clearTimeout);
      retryTimeouts.current = {};
    };
  }, []);

  const updateCardState = useCallback((cardId: string, updates: Partial<CardLoadingState>) => {
    setCardStates(prevStates => {
      const currentState = prevStates[cardId];
      if (!currentState) {
        console.warn(`Card state not found for ${cardId}`);
        return prevStates;
      }

      const newState = { ...currentState, ...updates };
      
      // Set endTime when transitioning to terminal state
      if ((updates.status === 'success' || updates.status === 'error' || updates.status === 'hidden') && 
          currentState.status === 'loading') {
        newState.endTime = Date.now();
        
        // Record metrics
        const loadTime = newState.endTime - currentState.startTime;
        metrics.current.push({
          cardId,
          skeletonAppearTime: currentState.startTime,
          dataLoadTime: newState.endTime,
          transitionTime: 0, // Could be enhanced to measure actual transition
          totalTime: loadTime,
          success: updates.status === 'success'
        });
      }
      
      // Validate the new state
      if (!validateCardState(newState)) {
        console.error(`Invalid card state for ${cardId}:`, newState);
        return prevStates;
      }

      return {
        ...prevStates,
        [cardId]: newState
      };
    });
  }, []);

  const startCardLoading = useCallback((cardId: string, config: CardConfig) => {
    setCardStates(prevStates => ({
      ...prevStates,
      [cardId]: createInitialCardState(cardId)
    }));
  }, []);

  const completeCardLoading = useCallback((cardId: string, data?: unknown) => {
    updateCardState(cardId, {
      status: 'success',
      error: undefined
    });
  }, [updateCardState]);

  const failCardLoading = useCallback((cardId: string, error: CardError) => {
    updateCardState(cardId, {
      status: 'error',
      error,
      retryCount: ((cardStates[cardId]?.retryCount) || 0) + 1
    });
    
    // Notify parent of error
    onError?.(cardId, error);

    // Auto-retry if error is retryable
    const currentState = cardStates[cardId];
    const config = cardConfigs.find(c => c.id === cardId);
    if (currentState && config && shouldRetryCard(currentState, config.maxRetries || 3)) {
      const retryDelay = getRetryDelay(currentState.retryCount || 0);
      retryTimeouts.current[cardId] = setTimeout(() => {
        retryCardLoading(cardId);
      }, retryDelay);
    }
  }, [updateCardState, cardStates, cardConfigs, onError]);

  const retryCardLoading = useCallback((cardId: string) => {
    // Clear any existing retry timeout
    if (retryTimeouts.current[cardId]) {
      clearTimeout(retryTimeouts.current[cardId]);
      delete retryTimeouts.current[cardId];
    }

    // Reset to loading state
    updateCardState(cardId, {
      status: 'loading',
      startTime: Date.now(),
      endTime: undefined,
      error: undefined
    });
  }, [updateCardState]);

  const resetAllStates = useCallback(() => {
    // Clear all retry timeouts
    Object.values(retryTimeouts.current).forEach(clearTimeout);
    retryTimeouts.current = {};

    // Reset all card states
    const resetStates: Record<string, CardLoadingState> = {};
    cardConfigs.forEach(config => {
      resetStates[config.id] = createInitialCardState(config.id);
    });
    setCardStates(resetStates);
    
    // Clear metrics
    metrics.current = [];
  }, [cardConfigs]);

  const getMetrics = useCallback((): LoadingMetrics[] => {
    return [...metrics.current];
  }, []);

  return {
    cardStates,
    globalStatus,
    startCardLoading,
    completeCardLoading,
    failCardLoading,
    retryCardLoading,
    resetAllStates,
    getMetrics
  };
};

// Helper function to calculate retry delay with exponential backoff
const getRetryDelay = (retryCount: number): number => {
  const baseDelay = 1000; // 1 second
  const maxDelay = 10000; // 10 seconds
  const delay = baseDelay * Math.pow(2, retryCount);
  return Math.min(delay, maxDelay);
};

// Export hook for testing purposes
export { useCardLoading as default };
