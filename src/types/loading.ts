// Loading state types for contact card skeleton loading

export type CardLoadingStatus = 'loading' | 'success' | 'error' | 'hidden';

export interface CardLoadingState {
  id: string;
  status: CardLoadingStatus;
  startTime: number;
  endTime?: number;
  error?: CardError;
  retryCount?: number;
}

export interface CardError {
  type: CardErrorType;
  message: string;
  retryable: boolean;
  timestamp: number;
}

export const CardErrorType = {
  NETWORK_ERROR: 'network_error',
  API_ERROR: 'api_error',
  TIMEOUT_ERROR: 'timeout_error',
  VALIDATION_ERROR: 'validation_error',
  MISSING_DATA: 'missing_data'
} as const;

export type CardErrorType = typeof CardErrorType[keyof typeof CardErrorType];

export type GlobalStatus = 'initial' | 'loading' | 'partial' | 'complete' | 'failed';

export interface CardConfig {
  id: string;
  name: string;
  type: 'api' | 'static' | 'conditional';
  apiEndpoint?: string;
  requiredFields: string[];
  fallbackBehavior: 'hide' | 'show-error' | 'show-basic';
  skeletonType: 'basic' | 'detailed' | 'custom';
  timeout?: number;
  maxRetries?: number;
  priority?: 'high' | 'medium' | 'low';
}

export interface ContactLoadingContext {
  contactId: string;
  cardStates: Record<string, CardLoadingState>;
  globalStatus: GlobalStatus;
  startTime: number;
  apisFailed: boolean;
}

export interface LoadingMetrics {
  cardId: string;
  skeletonAppearTime: number;
  dataLoadTime: number;
  transitionTime: number;
  totalTime: number;
  success: boolean;
}

export interface LayoutShift {
  cardId: string;
  beforeHeight: number;
  afterHeight: number;
  shiftAmount: number;
  timestamp: number;
}

export interface RecoveryAction {
  action: 'retry' | 'hide' | 'show-error';
  delay: number;
  maxRetries?: number;
}

export interface LoadingCache {
  contactId: string;
  cardStates: Record<string, CardLoadingState>;
  timestamp: number;
  ttl: number; // 5 minutes
}

export interface CardApiResponse<T = unknown> {
  success: boolean;
  data?: T;
  error?: CardError;
  metadata?: {
    responseTime: number;
    cached: boolean;
    timestamp: number;
  };
}

export interface SkeletonProps {
  width?: string | number;
  height?: string | number;
  variant?: 'basic' | 'detailed' | 'custom';
  animated?: boolean;
}

export interface FallbackProps {
  error?: CardError;
  onRetry?: () => void;
  cardId: string;
}

export interface EnhancedCardProps {
  // Existing props
  [key: string]: unknown;
  
  // New loading props
  loadingState?: CardLoadingState;
  onLoadingComplete?: (data: unknown) => void;
  onLoadingError?: (error: CardError) => void;
  skeletonComponent?: React.ComponentType<SkeletonProps>;
  fallbackComponent?: React.ComponentType<FallbackProps>;
}
