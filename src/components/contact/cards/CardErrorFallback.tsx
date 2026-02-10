import React from 'react';
import { AlertCircle, RefreshCw } from 'lucide-react';
import { CardError, FallbackProps } from '@/types/loading';

interface CardErrorFallbackProps extends FallbackProps {
  className?: string;
  compact?: boolean;
}

export const CardErrorFallback: React.FC<CardErrorFallbackProps> = ({
  error,
  onRetry,
  cardId,
  className = '',
  compact = false
}) => {
  if (!error) {
    return (
      <div 
        className={`bg-teams-secondary p-4 rounded-lg border border-teams-border ${className}`}
        style={{ minHeight: compact ? '100px' : '150px' }}
      >
        <div className="flex items-center justify-center h-full">
          <div className="text-center">
            <AlertCircle className="w-8 h-8 text-teams-warning mx-auto mb-2" />
            <p className="text-sm text-teams-foreground">Content unavailable</p>
          </div>
        </div>
      </div>
    );
  }

  const getErrorMessage = (error: CardError): string => {
    switch (error.type) {
      case 'network_error':
        return 'Network connection failed';
      case 'timeout_error':
        return 'Request timed out';
      case 'api_error':
        return 'Service temporarily unavailable';
      case 'validation_error':
        return 'Invalid data received';
      case 'missing_data':
        return 'No data available';
      default:
        return error.message || 'An error occurred';
    }
  };

  const getErrorIcon = (error: CardError) => {
    switch (error.type) {
      case 'network_error':
      case 'timeout_error':
        return <AlertCircle className="w-5 h-5 text-orange-500" />;
      case 'api_error':
        return <AlertCircle className="w-5 h-5 text-red-500" />;
      case 'validation_error':
        return <AlertCircle className="w-5 h-5 text-yellow-500" />;
      case 'missing_data':
        return <AlertCircle className="w-5 h-5 text-gray-500" />;
      default:
        return <AlertCircle className="w-5 h-5 text-gray-500" />;
    }
  };

  const handleRetry = () => {
    if (onRetry && error.retryable) {
      onRetry();
    }
  };

  if (compact) {
    return (
      <div className={`bg-teams-secondary p-3 rounded-lg border border-teams-border ${className}`}>
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-2">
            {getErrorIcon(error)}
            <span className="text-sm text-teams-foreground">
              {getErrorMessage(error)}
            </span>
          </div>
          {error.retryable && onRetry && (
            <button
              onClick={handleRetry}
              className="p-1 text-teams-primary hover:bg-teams-primary/10 rounded transition-colors"
              title="Retry"
            >
              <RefreshCw className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>
    );
  }

  return (
    <div 
      className={`bg-teams-secondary p-4 rounded-lg border border-teams-border ${className}`}
      style={{ minHeight: '150px' }}
    >
      <div className="flex flex-col items-center justify-center h-full space-y-3">
        {/* Error Icon */}
        <div className="flex items-center justify-center">
          {getErrorIcon(error)}
        </div>

        {/* Error Message */}
        <div className="text-center">
          <p className="text-sm font-medium text-teams-foreground mb-1">
            {getErrorMessage(error)}
          </p>
          {error.message && error.message !== getErrorMessage(error) && (
            <p className="text-xs text-muted-foreground">
              {error.message}
            </p>
          )}
        </div>

        {/* Retry Button */}
        {error.retryable && onRetry && (
          <button
            onClick={handleRetry}
            className="inline-flex items-center px-3 py-1.5 text-xs font-medium text-teams-primary bg-teams-primary/10 hover:bg-teams-primary/20 rounded transition-colors border border-teams-primary/30"
          >
            <RefreshCw className="w-3 h-3 mr-1" />
            Retry
          </button>
        )}

        {/* Debug Info (development only) */}
        {import.meta.env.DEV && (
          <div className="text-xs text-gray-500 mt-2 text-center">
            <div>Card ID: {cardId}</div>
            <div>Error Type: {error.type}</div>
            <div>Timestamp: {new Date(error.timestamp).toLocaleTimeString()}</div>
            <div>Retryable: {error.retryable ? 'Yes' : 'No'}</div>
          </div>
        )}
      </div>
    </div>
  );
};

// Compact version for inline use
export const CompactErrorFallback: React.FC<CardErrorFallbackProps> = (props) => (
  <CardErrorFallback {...props} compact={true} />
);

// Minimal version for space-constrained areas
export const MinimalErrorFallback: React.FC<CardErrorFallbackProps> = ({
  error,
  onRetry,
  className = ''
}) => {
  if (!error?.retryable || !onRetry) {
    return (
      <div className={`text-center py-2 ${className}`}>
        <AlertCircle className="w-4 h-4 text-gray-400 mx-auto" />
      </div>
    );
  }

  return (
    <button
      onClick={() => onRetry()}
      className={`w-full text-center py-2 text-xs text-teams-primary hover:bg-teams-primary/10 rounded transition-colors ${className}`}
    >
      <RefreshCw className="w-3 h-3 inline mr-1" />
      Retry
    </button>
  );
};

export default CardErrorFallback;
