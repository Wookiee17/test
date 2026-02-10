import {
  validateCardState,
  validateApiResponse,
  getErrorRecoveryAction,
  getGlobalStatus,
  createInitialCardState,
  updateCardState,
  completeCardLoading,
  failCardLoading,
  createApiResponse,
  normalizeApiError,
  isCacheValid,
  createLoadingCache,
  calculateLoadTime,
  shouldRetryCard,
  debounce
} from '@/utils/cardLoadingUtils';
import { CardLoadingState, CardError, CardErrorType, CardConfig } from '@/types/loading';

describe('cardLoadingUtils', () => {
  describe('validateCardState', () => {
    it('should validate correct card state', () => {
      const validState: CardLoadingState = {
        id: 'test-card',
        status: 'loading',
        startTime: Date.now()
      };

      expect(validateCardState(validState)).toBe(true);
    });

    it('should reject state without required fields', () => {
      const invalidState = {
        id: '',
        status: 'loading' as const,
        startTime: Date.now()
      } as CardLoadingState;

      expect(validateCardState(invalidState)).toBe(false);
    });

    it('should reject error state without error message', () => {
      const errorState: CardLoadingState = {
        id: 'test-card',
        status: 'error',
        startTime: Date.now(),
        endTime: Date.now()
        // Missing error field
      };

      expect(validateCardState(errorState)).toBe(false);
    });

    it('should reject state with invalid time sequence', () => {
      const invalidState: CardLoadingState = {
        id: 'test-card',
        status: 'success',
        startTime: Date.now(),
        endTime: Date.now() - 1000 // End time before start time
      };

      expect(validateCardState(invalidState)).toBe(false);
    });
  });

  describe('validateApiResponse', () => {
    it('should validate response with required fields', () => {
      const response = { data: 'test', id: '123' };
      const requiredFields = ['data', 'id'];

      expect(validateApiResponse(response, requiredFields)).toBe(true);
    });

    it('should reject response missing required fields', () => {
      const response = { data: 'test' }; // Missing 'id'
      const requiredFields = ['data', 'id'];

      expect(validateApiResponse(response, requiredFields)).toBe(false);
    });

    it('should reject non-object response', () => {
      const response = 'invalid response';
      const requiredFields = ['data'];

      expect(validateApiResponse(response, requiredFields)).toBe(false);
    });

    it('should handle empty required fields', () => {
      const response = { data: 'test' };
      const requiredFields: string[] = [];

      expect(validateApiResponse(response, requiredFields)).toBe(true);
    });
  });

  describe('getErrorRecoveryAction', () => {
    it('should return retry action for network errors', () => {
      const error: CardError = {
        type: CardErrorType.NETWORK_ERROR,
        message: 'Network failed',
        retryable: true,
        timestamp: Date.now()
      };

      const action = getErrorRecoveryAction(error);
      expect(action.action).toBe('retry');
      expect(action.delay).toBe(2000);
      expect(action.maxRetries).toBe(3);
    });

    it('should return retry action for timeout errors', () => {
      const error: CardError = {
        type: CardErrorType.TIMEOUT_ERROR,
        message: 'Request timed out',
        retryable: true,
        timestamp: Date.now()
      };

      const action = getErrorRecoveryAction(error);
      expect(action.action).toBe('retry');
      expect(action.delay).toBe(5000);
      expect(action.maxRetries).toBe(2);
    });

    it('should return hide action for API errors', () => {
      const error: CardError = {
        type: CardErrorType.API_ERROR,
        message: 'API failed',
        retryable: false,
        timestamp: Date.now()
      };

      const action = getErrorRecoveryAction(error);
      expect(action.action).toBe('hide');
      expect(action.delay).toBe(0);
    });

    it('should return show-error action for validation errors', () => {
      const error: CardError = {
        type: CardErrorType.VALIDATION_ERROR,
        message: 'Invalid data',
        retryable: false,
        timestamp: Date.now()
      };

      const action = getErrorRecoveryAction(error);
      expect(action.action).toBe('show-error');
      expect(action.delay).toBe(0);
    });

    it('should return hide action for missing data errors', () => {
      const error: CardError = {
        type: CardErrorType.MISSING_DATA,
        message: 'No data available',
        retryable: false,
        timestamp: Date.now()
      };

      const action = getErrorRecoveryAction(error);
      expect(action.action).toBe('hide');
      expect(action.delay).toBe(0);
    });
  });

  describe('getGlobalStatus', () => {
    it('should return loading when any card is loading', () => {
      const cardStates: Record<string, CardLoadingState> = {
        'card1': { id: 'card1', status: 'loading', startTime: Date.now() },
        'card2': { id: 'card2', status: 'success', startTime: Date.now(), endTime: Date.now() }
      };

      expect(getGlobalStatus(cardStates)).toBe('loading');
    });

    it('should return complete when all cards are success', () => {
      const cardStates: Record<string, CardLoadingState> = {
        'card1': { id: 'card1', status: 'success', startTime: Date.now(), endTime: Date.now() },
        'card2': { id: 'card2', status: 'success', startTime: Date.now(), endTime: Date.now() }
      };

      expect(getGlobalStatus(cardStates)).toBe('complete');
    });

    it('should return failed when all cards are error or hidden', () => {
      const cardStates: Record<string, CardLoadingState> = {
        'card1': { id: 'card1', status: 'error', startTime: Date.now(), endTime: Date.now(), error: { type: CardErrorType.API_ERROR, message: 'Failed', retryable: false, timestamp: Date.now() } },
        'card2': { id: 'card2', status: 'hidden', startTime: Date.now(), endTime: Date.now() }
      };

      expect(getGlobalStatus(cardStates)).toBe('failed');
    });

    it('should return partial when some cards are success and others are loading', () => {
      const cardStates: Record<string, CardLoadingState> = {
        'card1': { id: 'card1', status: 'success', startTime: Date.now(), endTime: Date.now() },
        'card2': { id: 'card2', status: 'loading', startTime: Date.now() }
      };

      expect(getGlobalStatus(cardStates)).toBe('partial');
    });

    it('should return initial for empty states', () => {
      const cardStates: Record<string, CardLoadingState> = {};

      expect(getGlobalStatus(cardStates)).toBe('initial');
    });
  });

  describe('createInitialCardState', () => {
    it('should create initial loading state', () => {
      const state = createInitialCardState('test-card');

      expect(state).toEqual({
        id: 'test-card',
        status: 'loading',
        startTime: expect.any(Number)
      });
    });

    it('should have unique timestamps', () => {
      const state1 = createInitialCardState('card1');
      const state2 = createInitialCardState('card2');

      expect(state1.startTime).not.toBe(state2.startTime);
    });
  });

  describe('updateCardState', () => {
    it('should update card state', () => {
      const baseState: CardLoadingState = {
        id: 'test-card',
        status: 'loading',
        startTime: Date.now() - 1000
      };

      const updated = updateCardState(baseState, { status: 'success' });

      expect(updated.status).toBe('success');
      expect(updated.endTime).toBeDefined();
    });

    it('should set endTime when transitioning to terminal state', () => {
      const baseState: CardLoadingState = {
        id: 'test-card',
        status: 'loading',
        startTime: Date.now() - 1000
      };

      const updated = updateCardState(baseState, { status: 'error', error: { type: CardErrorType.API_ERROR, message: 'Failed', retryable: false, timestamp: Date.now() } });

      expect(updated.status).toBe('error');
      expect(updated.endTime).toBeDefined();
      expect(updated.endTime).toBeGreaterThan(updated.startTime);
    });

    it('should not set endTime when not transitioning to terminal state', () => {
      const baseState: CardLoadingState = {
        id: 'test-card',
        status: 'loading',
        startTime: Date.now() - 1000
      };

      const updated = updateCardState(baseState, { retryCount: 1 });

      expect(updated.retryCount).toBe(1);
      expect(updated.endTime).toBeUndefined();
    });
  });

  describe('completeCardLoading', () => {
    it('should complete card loading successfully', () => {
      const baseState: CardLoadingState = {
        id: 'test-card',
        status: 'loading',
        startTime: Date.now() - 1000
      };

      const completed = completeCardLoading(baseState);

      expect(completed.status).toBe('success');
      expect(completed.error).toBeUndefined();
      expect(completed.endTime).toBeDefined();
    });
  });

  describe('failCardLoading', () => {
    it('should fail card loading with error', () => {
      const baseState: CardLoadingState = {
        id: 'test-card',
        status: 'loading',
        startTime: Date.now() - 1000
      };

      const error: CardError = {
        type: CardErrorType.API_ERROR,
        message: 'Failed',
        retryable: true,
        timestamp: Date.now()
      };

      const failed = failCardLoading(baseState, error);

      expect(failed.status).toBe('error');
      expect(failed.error).toEqual(error);
      expect(failed.retryCount).toBe(1);
      expect(failed.endTime).toBeDefined();
    });

    it('should increment retry count on multiple failures', () => {
      const baseState: CardLoadingState = {
        id: 'test-card',
        status: 'loading',
        startTime: Date.now() - 1000,
        retryCount: 2
      };

      const error: CardError = {
        type: CardErrorType.NETWORK_ERROR,
        message: 'Network failed',
        retryable: true,
        timestamp: Date.now()
      };

      const failed = failCardLoading(baseState, error);

      expect(failed.retryCount).toBe(3);
    });
  });

  describe('createApiResponse', () => {
    it('should create successful API response', () => {
      const data = { result: 'success' };
      const response = createApiResponse(data);

      expect(response.success).toBe(true);
      expect(response.data).toEqual(data);
      expect(response.error).toBeUndefined();
      expect(response.metadata).toBeDefined();
    });

    it('should create failed API response', () => {
      const error: CardError = {
        type: CardErrorType.API_ERROR,
        message: 'API failed',
        retryable: false,
        timestamp: Date.now()
      };

      const response = createApiResponse(undefined, error);

      expect(response.success).toBe(false);
      expect(response.data).toBeUndefined();
      expect(response.error).toEqual(error);
    });

    it('should include metadata', () => {
      const data = { result: 'success' };
      const response = createApiResponse(data, undefined, 1500);

      expect(response.metadata?.responseTime).toBe(1500);
      expect(response.metadata?.cached).toBe(false);
      expect(response.metadata?.timestamp).toBeDefined();
    });
  });

  describe('normalizeApiError', () => {
    it('should normalize TypeError as network error', () => {
      const error = new TypeError('Network failed');
      const normalized = normalizeApiError(error);

      expect(normalized.type).toBe(CardErrorType.NETWORK_ERROR);
      expect(normalized.message).toBe('Network failed');
      expect(normalized.retryable).toBe(true);
    });

    it('should normalize fetch error as network error', () => {
      const error = new Error('fetch failed');
      const normalized = normalizeApiError(error);

      expect(normalized.type).toBe(CardErrorType.NETWORK_ERROR);
      expect(normalized.retryable).toBe(true);
    });

    it('should normalize timeout error', () => {
      const error = new Error('Request timeout');
      const normalized = normalizeApiError(error);

      expect(normalized.type).toBe(CardErrorType.TIMEOUT_ERROR);
      expect(normalized.retryable).toBe(true);
    });

    it('should normalize generic error as API error', () => {
      const error = new Error('Generic error');
      const normalized = normalizeApiError(error);

      expect(normalized.type).toBe(CardErrorType.API_ERROR);
      expect(normalized.retryable).toBe(false);
    });

    it('should handle non-Error objects', () => {
      const error = 'string error';
      const normalized = normalizeApiError(error);

      expect(normalized.type).toBe(CardErrorType.API_ERROR);
      expect(normalized.message).toBe('Unknown error occurred');
      expect(normalized.retryable).toBe(false);
    });
  });

  describe('isCacheValid', () => {
    it('should validate fresh cache', () => {
      const cache = {
        timestamp: Date.now(),
        ttl: 300000 // 5 minutes
      };

      expect(isCacheValid(cache)).toBe(true);
    });

    it('should reject expired cache', () => {
      const cache = {
        timestamp: Date.now() - 400000, // 400 seconds ago
        ttl: 300000 // 5 minutes
      };

      expect(isCacheValid(cache)).toBe(false);
    });

    it('should reject cache with negative TTL', () => {
      const cache = {
        timestamp: Date.now(),
        ttl: -1
      };

      expect(isCacheValid(cache)).toBe(false);
    });
  });

  describe('createLoadingCache', () => {
    it('should create loading cache', () => {
      const cardStates: Record<string, CardLoadingState> = {
        'card1': { id: 'card1', status: 'success', startTime: Date.now(), endTime: Date.now() }
      };

      const cache = createLoadingCache('contact-1', cardStates);

      expect(cache.contactId).toBe('contact-1');
      expect(cache.cardStates).toEqual(cardStates);
      expect(cache.timestamp).toBeDefined();
      expect(cache.ttl).toBe(300000); // Default TTL
    });

    it('should use custom TTL', () => {
      const cardStates: Record<string, CardLoadingState> = {};
      const customTTL = 600000; // 10 minutes

      const cache = createLoadingCache('contact-1', cardStates, customTTL);

      expect(cache.ttl).toBe(customTTL);
    });
  });

  describe('calculateLoadTime', () => {
    it('should calculate load time for completed state', () => {
      const now = Date.now();
      const state: CardLoadingState = {
        id: 'test-card',
        status: 'success',
        startTime: now - 2000,
        endTime: now
      };

      expect(calculateLoadTime(state)).toBe(2000);
    });

    it('should return 0 for incomplete state', () => {
      const state: CardLoadingState = {
        id: 'test-card',
        status: 'loading',
        startTime: Date.now() - 1000
        // No endTime
      };

      expect(calculateLoadTime(state)).toBe(0);
    });
  });

  describe('shouldRetryCard', () => {
    it('should allow retry for retryable errors within limit', () => {
      const state: CardLoadingState = {
        id: 'test-card',
        status: 'error',
        startTime: Date.now() - 1000,
        endTime: Date.now(),
        error: {
          type: CardErrorType.NETWORK_ERROR,
          message: 'Network failed',
          retryable: true,
          timestamp: Date.now()
        },
        retryCount: 1
      };

      expect(shouldRetryCard(state, 3)).toBe(true);
    });

    it('should not allow retry for non-retryable errors', () => {
      const state: CardLoadingState = {
        id: 'test-card',
        status: 'error',
        startTime: Date.now() - 1000,
        endTime: Date.now(),
        error: {
          type: CardErrorType.API_ERROR,
          message: 'API failed',
          retryable: false,
          timestamp: Date.now()
        },
        retryCount: 1
      };

      expect(shouldRetryCard(state, 3)).toBe(false);
    });

    it('should not allow retry when max retries exceeded', () => {
      const state: CardLoadingState = {
        id: 'test-card',
        status: 'error',
        startTime: Date.now() - 1000,
        endTime: Date.now(),
        error: {
          type: CardErrorType.NETWORK_ERROR,
          message: 'Network failed',
          retryable: true,
          timestamp: Date.now()
        },
        retryCount: 3
      };

      expect(shouldRetryCard(state, 3)).toBe(false);
    });

    it('should not allow retry for non-error states', () => {
      const state: CardLoadingState = {
        id: 'test-card',
        status: 'success',
        startTime: Date.now() - 1000,
        endTime: Date.now()
      };

      expect(shouldRetryCard(state, 3)).toBe(false);
    });
  });

  describe('debounce', () => {
    jest.useFakeTimers();

    it('should debounce function calls', () => {
      const mockFn = jest.fn();
      const debouncedFn = debounce(mockFn, 100);

      // Call multiple times quickly
      debouncedFn('call1');
      debouncedFn('call2');
      debouncedFn('call3');

      // Should not have been called yet
      expect(mockFn).not.toHaveBeenCalled();

      // Fast-forward time
      jest.advanceTimersByTime(100);

      // Should have been called once with last argument
      expect(mockFn).toHaveBeenCalledTimes(1);
      expect(mockFn).toHaveBeenCalledWith('call3');
    });

    it('should reset timer on new calls', () => {
      const mockFn = jest.fn();
      const debouncedFn = debounce(mockFn, 100);

      debouncedFn('call1');

      // Call again before timer expires
      jest.advanceTimersByTime(50);
      debouncedFn('call2');

      // Fast-forward original timer
      jest.advanceTimersByTime(50);

      // Should not have been called yet (timer reset)
      expect(mockFn).not.toHaveBeenCalled();

      // Fast-forward reset timer
      jest.advanceTimersByTime(100);

      // Should have been called with second argument
      expect(mockFn).toHaveBeenCalledTimes(1);
      expect(mockFn).toHaveBeenCalledWith('call2');
    });

    afterEach(() => {
      jest.clearAllTimers();
    });
  });
});
