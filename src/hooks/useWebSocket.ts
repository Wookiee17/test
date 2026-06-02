import { useState, useEffect, useRef } from 'react';
import { Contact, WebhookUpdatePayload, RecordingStatusUpdatePayload } from '@/types';
import { addBreadcrumb } from '@/utils/errorTracking';
import {
  startConnection,
  onContactUpdated,
  offContactUpdated,
  onWebhookUpdate,
  offWebhookUpdate,
  onRecordingStatusUpdate,
  offRecordingStatusUpdate,
  onStatusChange,
  offStatusChange,
  getConnectionStatus,
} from '@/services/webSocketService';

type ConnectionStatus = 'disconnected' | 'connecting' | 'connected' | 'reconnecting';

interface UseWebSocketOptions {
  onContactUpdated?: (contact: Contact) => void;
  onWebhookUpdate?: (payload: WebhookUpdatePayload) => void;
  onRecordingStatusUpdate?: (payload: RecordingStatusUpdatePayload) => void;
}

export function useWebSocket(options: UseWebSocketOptions = {}) {
  const [connectionStatus, setConnectionStatus] = useState<ConnectionStatus>(getConnectionStatus());
  const callbackRef = useRef(options.onContactUpdated);
  const webhookCallbackRef = useRef(options.onWebhookUpdate);
  const recordingStatusCallbackRef = useRef(options.onRecordingStatusUpdate);

  // Keep callback refs up to date without triggering re-effects
  useEffect(() => {
    callbackRef.current = options.onContactUpdated;
  }, [options.onContactUpdated]);

  useEffect(() => {
    webhookCallbackRef.current = options.onWebhookUpdate;
  }, [options.onWebhookUpdate]);

  useEffect(() => {
    recordingStatusCallbackRef.current = options.onRecordingStatusUpdate;
  }, [options.onRecordingStatusUpdate]);

  useEffect(() => {
    const userId = localStorage.getItem('userId');
    if (!userId) {
      console.warn('[useWebSocket] No userId in localStorage, skipping connection');
      return;
    }

    // Status listener
    const handleStatusChange = (status: ConnectionStatus) => {
      setConnectionStatus(status);
      addBreadcrumb('signalr', `SignalR connection ${status}`);
    };

    // Contact updated listener — delegates to the ref so we always call the latest callback
    const handleContactUpdated = (contact: Contact) => {
      callbackRef.current?.(contact);
    };

    // WebhookUpdate listener — delegates to the ref so we always call the latest callback
    const handleWebhookUpdate = (payload: WebhookUpdatePayload) => {
      webhookCallbackRef.current?.(payload);
    };

    // RecordingStatusUpdate listener — delegates to the ref so we always call the latest callback
    const handleRecordingStatusUpdate = (payload: RecordingStatusUpdatePayload) => {
      recordingStatusCallbackRef.current?.(payload);
    };

    onStatusChange(handleStatusChange);
    onContactUpdated(handleContactUpdated);
    onWebhookUpdate(handleWebhookUpdate);
    onRecordingStatusUpdate(handleRecordingStatusUpdate);
    startConnection(userId);

    return () => {
      offStatusChange(handleStatusChange);
      offContactUpdated(handleContactUpdated);
      offWebhookUpdate(handleWebhookUpdate);
      offRecordingStatusUpdate(handleRecordingStatusUpdate);
      // Do NOT call stopConnection() here — the service is a singleton and calling
      // stop from any one consumer would kill the connection for all others.
      // We also do NOT register a beforeunload handler here because protocol URL
      // opens (saleslifeaiapp://) trigger beforeunload before the browser realises
      // it is not a real navigation. With 5+ useWebSocket consumers mounted
      // simultaneously, each listener would fire stopConnection(), setting
      // intentionallyClosed=true and permanently blocking reconnection.
      // The WebSocket cleans up naturally when the TCP connection drops on real navigation.
    };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  return { connectionStatus };
}
