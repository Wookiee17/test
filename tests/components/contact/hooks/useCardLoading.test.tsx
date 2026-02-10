import { renderHook, act } from '@testing-library/react';
import { useCardLoading } from '@/components/contact/hooks/useCardLoading';
import { CardConfig, CardError, CardErrorType } from '@/types/loading';

// Mock localStorage
const localStorageMock = {
  getItem: jest.fn(),
  setItem: jest.fn(),
  removeItem: jest.fn(),
  clear: jest.fn(),
};
Object.defineProperty(window, 'localStorage', {
  value: localStorageMock,
});

describe('useCardLoading', () => {
  const mockCardConfigs: CardConfig[] = [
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
      id: 'work',
      name: 'Work Experience',
      type: 'api',
      requiredFields: ['company', 'title'],
      fallbackBehavior: 'hide',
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

  beforeEach(() => {
    jest.clearAllMocks();
    localStorageMock.getItem.mockReturnValue(null);
  });

  it('should initialize with loading states for all cards', () => {
    const { result } = renderHook(() => 
      useCardLoading({
        contactId: 'test-contact-1',
        cardConfigs: mockCardConfigs
      })
    );

    expect(result.current.cardStates).toEqual({
      'dms': { id: 'dms', status: 'loading', startTime: expect.any(Number) },
      'work': { id: 'work', status: 'loading', startTime: expect.any(Number) },
      'basic-info': { id: 'basic-info', status: 'loading', startTime: expect.any(Number) }
    });

    expect(result.current.globalStatus).toBe('loading');
  });

  it('should complete card loading successfully', () => {
    const { result } = renderHook(() => 
      useCardLoading({
        contactId: 'test-contact-1',
        cardConfigs: mockCardConfigs
      })
    );

    // Complete loading for DMs card
    act(() => {
      result.current.completeCardLoading('dms', { data: 'test-data' });
    });

    expect(result.current.cardStates.dms.status).toBe('success');
    expect(result.current.cardStates.dms.endTime).toBeDefined();
    expect(result.current.cardStates.dms.error).toBeUndefined();
    expect(result.current.globalStatus).toBe('partial'); // Some cards still loading
  });

  it('should handle card loading failure', () => {
    const { result } = renderHook(() => 
      useCardLoading({
        contactId: 'test-contact-1',
        cardConfigs: mockCardConfigs,
        onError: jest.fn()
      })
    );

    const mockError: CardError = {
      type: CardErrorType.NETWORK_ERROR,
      message: 'Network failed',
      retryable: true,
      timestamp: Date.now()
    };

    // Fail loading for DMs card
    act(() => {
      result.current.failCardLoading('dms', mockError);
    });

    expect(result.current.cardStates.dms.status).toBe('error');
    expect(result.current.cardStates.dms.error).toEqual(mockError);
    expect(result.current.cardStates.dms.retryCount).toBe(1);
    expect(result.current.globalStatus).toBe('partial');
  });

  it('should set global status to failed when all cards fail', () => {
    const mockOnError = jest.fn();
    const { result } = renderHook(() => 
      useCardLoading({
        contactId: 'test-contact-1',
        cardConfigs: mockCardConfigs,
        onError: mockOnError
      })
    );

    const mockError: CardError = {
      type: CardErrorType.API_ERROR,
      message: 'API failed',
      retryable: false,
      timestamp: Date.now()
    };

    // Fail all cards
    act(() => {
      result.current.failCardLoading('dms', mockError);
      result.current.failCardLoading('work', mockError);
      result.current.failCardLoading('basic-info', mockError);
    });

    expect(result.current.globalStatus).toBe('failed');
  });

  it('should set global status to complete when all cards succeed', () => {
    const { result } = renderHook(() => 
      useCardLoading({
        contactId: 'test-contact-1',
        cardConfigs: mockCardConfigs
      })
    );

    // Complete all cards
    act(() => {
      result.current.completeCardLoading('dms', { data: 'test-data' });
      result.current.completeCardLoading('work', { data: 'work-data' });
      result.current.completeCardLoading('basic-info', { data: 'basic-data' });
    });

    expect(result.current.globalStatus).toBe('complete');
  });

  it('should retry failed cards', () => {
    const { result } = renderHook(() => 
      useCardLoading({
        contactId: 'test-contact-1',
        cardConfigs: mockCardConfigs
      })
    );

    const mockError: CardError = {
      type: CardErrorType.NETWORK_ERROR,
      message: 'Network failed',
      retryable: true,
      timestamp: Date.now()
    };

    // Fail a card
    act(() => {
      result.current.failCardLoading('dms', mockError);
    });

    expect(result.current.cardStates.dms.status).toBe('error');

    // Retry the card
    act(() => {
      result.current.retryCardLoading('dms');
    });

    expect(result.current.cardStates.dms.status).toBe('loading');
    expect(result.current.cardStates.dms.startTime).toBeGreaterThan(result.current.cardStates.dms.endTime!);
  });

  it('should reset all states', () => {
    const { result } = renderHook(() => 
      useCardLoading({
        contactId: 'test-contact-1',
        cardConfigs: mockCardConfigs
      })
    );

    // Complete some cards
    act(() => {
      result.current.completeCardLoading('dms', { data: 'test-data' });
      result.current.failCardLoading('work', {
        type: CardErrorType.API_ERROR,
        message: 'Failed',
        retryable: false,
        timestamp: Date.now()
      });
    });

    expect(result.current.globalStatus).toBe('partial');

    // Reset all states
    act(() => {
      result.current.resetAllStates();
    });

    // All cards should be back to loading
    Object.values(result.current.cardStates).forEach(state => {
      expect(state.status).toBe('loading');
      expect(state.endTime).toBeUndefined();
      expect(state.error).toBeUndefined();
      expect(state.retryCount).toBeUndefined();
    });

    expect(result.current.globalStatus).toBe('loading');
  });

  it('should load from cache if available', () => {
    const cachedStates = {
      'dms': { id: 'dms', status: 'success', startTime: Date.now() - 1000, endTime: Date.now() - 500 },
      'work': { id: 'work', status: 'loading', startTime: Date.now() - 800 }
    };

    const mockCache = {
      contactId: 'test-contact-1',
      cardStates: cachedStates,
      timestamp: Date.now(),
      ttl: 300000
    };

    localStorageMock.getItem.mockReturnValue(JSON.stringify(mockCache));

    const { result } = renderHook(() => 
      useCardLoading({
        contactId: 'test-contact-1',
        cardConfigs: mockCardConfigs
      })
    );

    expect(result.current.cardStates).toEqual(cachedStates);
  });

  it('should ignore expired cache', () => {
    const expiredCache = {
      contactId: 'test-contact-1',
      cardStates: {
        'dms': { id: 'dms', status: 'success', startTime: Date.now() - 400000, endTime: Date.now() - 350000 }
      },
      timestamp: Date.now() - 400000, // 400 seconds ago (expired)
      ttl: 300000 // 5 minutes TTL
    };

    localStorageMock.getItem.mockReturnValue(JSON.stringify(expiredCache));

    const { result } = renderHook(() => 
      useCardLoading({
        contactId: 'test-contact-1',
        cardConfigs: mockCardConfigs
      })
    );

    // Should initialize fresh states, not use expired cache
    expect(result.current.cardStates.dms.status).toBe('loading');
    expect(result.current.cardStates.dms.startTime).not.toBe(expiredCache.cardStates.dms.startTime);
  });

  it('should call onGlobalStatusChange when status changes', () => {
    const mockOnGlobalStatusChange = jest.fn();

    const { result } = renderHook(() => 
      useCardLoading({
        contactId: 'test-contact-1',
        cardConfigs: mockCardConfigs,
        onGlobalStatusChange: mockOnGlobalStatusChange
      })
    );

    // Complete all cards to trigger status change
    act(() => {
      result.current.completeCardLoading('dms', { data: 'test-data' });
      result.current.completeCardLoading('work', { data: 'work-data' });
      result.current.completeCardLoading('basic-info', { data: 'basic-data' });
    });

    expect(mockOnGlobalStatusChange).toHaveBeenCalledWith('complete');
  });

  it('should call onError when card fails', () => {
    const mockOnError = jest.fn();

    const { result } = renderHook(() => 
      useCardLoading({
        contactId: 'test-contact-1',
        cardConfigs: mockCardConfigs,
        onError: mockOnError
      })
    );

    const mockError: CardError = {
      type: CardErrorType.API_ERROR,
      message: 'API failed',
      retryable: false,
      timestamp: Date.now()
    };

    act(() => {
      result.current.failCardLoading('dms', mockError);
    });

    expect(mockOnError).toHaveBeenCalledWith('dms', mockError);
  });

  it('should track metrics for completed cards', () => {
    const { result } = renderHook(() => 
      useCardLoading({
        contactId: 'test-contact-1',
        cardConfigs: mockCardConfigs
      })
    );

    const startTime = Date.now();
    
    // Complete a card
    act(() => {
      result.current.completeCardLoading('dms', { data: 'test-data' });
    });

    const metrics = result.current.getMetrics();
    expect(metrics).toHaveLength(1);
    expect(metrics[0]).toMatchObject({
      cardId: 'dms',
      success: true,
      skeletonAppearTime: expect.any(Number),
      dataLoadTime: expect.any(Number),
      transitionTime: expect.any(Number),
      totalTime: expect.any(Number)
    });
  });

  it('should handle empty card configs', () => {
    const { result } = renderHook(() => 
      useCardLoading({
        contactId: 'test-contact-1',
        cardConfigs: []
      })
    );

    expect(result.current.cardStates).toEqual({});
    expect(result.current.globalStatus).toBe('initial');
  });

  it('should handle missing contactId', () => {
    const { result } = renderHook(() => 
      useCardLoading({
        contactId: '',
        cardConfigs: mockCardConfigs
      })
    );

    expect(result.current.cardStates).toEqual({});
    expect(result.current.globalStatus).toBe('initial');
  });
});
