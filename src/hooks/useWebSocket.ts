import { useState, useEffect, useRef } from 'react';
import { Contact } from '@/types';
import {
  startConnection,
  stopConnection,
  onContactUpdated,
  offContactUpdated,
  onStatusChange,
  offStatusChange,
  getConnectionStatus,
} from '@/services/webSocketService';

type ConnectionStatus = 'disconnected' | 'connecting' | 'connected' | 'reconnecting';

interface UseWebSocketOptions {
  onContactUpdated?: (contact: Contact) => void;
}

export function useWebSocket(options: UseWebSocketOptions = {}) {
  const [connectionStatus, setConnectionStatus] = useState<ConnectionStatus>(getConnectionStatus());
  const callbackRef = useRef(options.onContactUpdated);

  // Keep callback ref up to date without triggering re-effects
  useEffect(() => {
    callbackRef.current = options.onContactUpdated;
  }, [options.onContactUpdated]);

  useEffect(() => {
    const userId = localStorage.getItem('userId');
    if (!userId) {
      console.warn('[useWebSocket] No userId in localStorage, skipping connection');
      return;
    }

    // Status listener
    const handleStatusChange = (status: ConnectionStatus) => {
      setConnectionStatus(status);
    };

    // Contact updated listener — delegates to the ref so we always call the latest callback
    const handleContactUpdated = (contact: Contact) => {
      callbackRef.current?.(contact);
    };

    onStatusChange(handleStatusChange);
    onContactUpdated(handleContactUpdated);
    startConnection(userId);

    // Cleanup on tab close
    const handleBeforeUnload = () => {
      stopConnection();
    };
    window.addEventListener('beforeunload', handleBeforeUnload);

    return () => {
      offStatusChange(handleStatusChange);
      offContactUpdated(handleContactUpdated);
      window.removeEventListener('beforeunload', handleBeforeUnload);
      stopConnection();
    };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  return { connectionStatus };
}
