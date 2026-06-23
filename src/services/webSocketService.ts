import { config } from '@/config/env';
import { Contact, WebhookUpdatePayload, RecordingStatusUpdatePayload, SummaryPushMessage } from '@/types';

type ConnectionStatus = 'disconnected' | 'connecting' | 'connected' | 'reconnecting';
type ContactUpdatedCallback = (contact: Contact) => void;
type WebhookUpdateCallback = (payload: WebhookUpdatePayload) => void;
type StatusChangeCallback = (status: ConnectionStatus) => void;
type RecordingStatusUpdateCallback = (payload: RecordingStatusUpdatePayload) => void;
type SummaryPushCallback = (msg: SummaryPushMessage) => void;

let socket: WebSocket | null = null;
let currentUserId: string | null = null;
let status: ConnectionStatus = 'disconnected';
let reconnectAttempt = 0;
let reconnectTimer: ReturnType<typeof setTimeout> | null = null;
let intentionallyClosed = false;
let handshakeComplete = false;

const RECONNECT_DELAYS = [0, 2000, 10000, 30000];
// SignalR uses ASCII Record Separator (0x1E) as message delimiter
const RECORD_SEPARATOR = '\x1e';

const contactUpdatedCallbacks = new Set<ContactUpdatedCallback>();
const webhookUpdateCallbacks = new Set<WebhookUpdateCallback>();
const statusChangeCallbacks = new Set<StatusChangeCallback>();
const recordingStatusUpdateCallbacks = new Set<RecordingStatusUpdateCallback>();
const summaryPushCallbacks = new Set<SummaryPushCallback>();

// Debounce map for rapid successive events per contact ID
const debounceMap = new Map<string, ReturnType<typeof setTimeout>>();
const DEBOUNCE_MS = 500;

// Debounce map for rapid successive WebhookUpdate events, keyed by "type:objectType"
const webhookDebounceMap = new Map<string, ReturnType<typeof setTimeout>>();
const WEBHOOK_DEBOUNCE_MS = 500;

function setStatus(newStatus: ConnectionStatus) {
  status = newStatus;
  console.log(`[WebSocket] Status: ${newStatus}`);
  statusChangeCallbacks.forEach((cb) => cb(newStatus));
}

function getWsUrl(userId: string): string {
  const baseUrl = config.apis.main;
  const wsBase = baseUrl.replace(/^https:\/\//, 'wss://').replace(/^http:\/\//, 'ws://');
  return `${wsBase}/hubs/outreach?userId=${userId}`;
}

function sendHandshake() {
  if (!socket || socket.readyState !== WebSocket.OPEN) return;
  const handshake = JSON.stringify({ protocol: 'json', version: 1 }) + RECORD_SEPARATOR;
  socket.send(handshake);
  console.log('[WebSocket] Sent SignalR handshake');
}

function handleSignalRMessage(msg: string) {
  try {
    const data = JSON.parse(msg);

    // Handshake response (empty object = success)
    if (!handshakeComplete) {
      if (data.error) {
        console.error('[WebSocket] SignalR handshake error:', data.error);
        socket?.close();
        return;
      }
      handshakeComplete = true;
      setStatus('connected');
      console.log('[WebSocket] SignalR handshake complete');
      return;
    }

    // SignalR message types: 1=Invocation, 6=Ping, 7=Close
    if (data.type === 6) {
      // Ping — respond with ping back to keep connection alive
      if (socket && socket.readyState === WebSocket.OPEN) {
        socket.send(JSON.stringify({ type: 6 }) + RECORD_SEPARATOR);
      }
      return;
    }

    if (data.type === 7) {
      // Server-initiated close
      console.log('[WebSocket] Server sent close message:', data.error || 'no reason');
      socket?.close();
      return;
    }

    if (data.type === 1 && data.target === 'ContactUpdated') {
      // Invocation — arguments is an array, first element is the contact
      const contact: Contact = data.arguments?.[0];

      if (!contact || !contact.id) {
        console.warn('[WebSocket] ContactUpdated event missing contact id, discarding');
        return;
      }

      console.log(`[WebSocket] ContactUpdated received — id: ${contact.id}, time: ${new Date().toISOString()}`);

      // Debounce: if multiple events for same contact within 500ms, only process the last
      const existing = debounceMap.get(contact.id);
      if (existing) {
        clearTimeout(existing);
      }

      debounceMap.set(
        contact.id,
        setTimeout(() => {
          debounceMap.delete(contact.id);
          contactUpdatedCallbacks.forEach((cb) => cb(contact));
        }, DEBOUNCE_MS)
      );
    }

    if (data.type === 1 && data.target === 'WebhookUpdate') {
      const payload: WebhookUpdatePayload = data.arguments?.[0];

      if (!payload || !payload.type || !payload.objectType) {
        console.warn('[WebSocket] WebhookUpdate event missing required fields, discarding');
        return;
      }

      console.log(
        `[WebSocket] WebhookUpdate received — type: ${payload.type}, objectType: ${payload.objectType}, changeType: ${payload.changeType}, time: ${new Date().toISOString()}`
      );

      // Debounce: collapse rapid events of the same type:objectType within 500ms
      const debounceKey = `${payload.type}:${payload.objectType}`;
      const existing = webhookDebounceMap.get(debounceKey);
      if (existing) {
        clearTimeout(existing);
      }

      webhookDebounceMap.set(
        debounceKey,
        setTimeout(() => {
          webhookDebounceMap.delete(debounceKey);
          webhookUpdateCallbacks.forEach((cb) => cb(payload));
        }, WEBHOOK_DEBOUNCE_MS)
      );
    }

    if (data.type === 1 && data.target === 'RecordingStatusUpdate') {
      const payload: RecordingStatusUpdatePayload = data.arguments?.[0];

      if (!payload || !payload.callId || !payload.changeType) {
        console.warn('[WebSocket] RecordingStatusUpdate event missing required fields, discarding');
        return;
      }

      console.log(
        `[WebSocket] RecordingStatusUpdate received — changeType: ${payload.changeType}, callId: ${payload.callId}, time: ${new Date().toISOString()}`
      );

      recordingStatusUpdateCallbacks.forEach((cb) => cb(payload));
    }

    if (data.type === 1 && data.target === 'SummaryUpdate') {
      const msg: SummaryPushMessage = data.arguments?.[0];

      if (!msg || !msg.call_id || !msg.type) {
        console.warn('[WebSocket] SummaryUpdate event missing required fields, discarding');
        return;
      }

      console.log(
        `[WebSocket] SummaryUpdate received — type: ${msg.type}, call_id: ${msg.call_id}, status: ${msg.status}`
      );

      summaryPushCallbacks.forEach((cb) => cb(msg));
    }

    // Backend sends "Signal" (not "SummaryUpdate") with camelCase callId — translate to SummaryPushMessage
    if (data.type === 1 && data.target === 'Signal') {
      const raw = data.arguments?.[0];

      if (!raw || !raw.type || !raw.callId) {
        console.warn('[WebSocket] Signal event missing required fields, discarding');
        return;
      }

      console.log(
        `[WebSocket] Signal received — type: ${raw.type}, callId: ${raw.callId}`
      );

      const msg: SummaryPushMessage = {
        type: raw.type,
        call_id: raw.callId,
        status: 'completed',
        error: null,
      };

      summaryPushCallbacks.forEach((cb) => cb(msg));
    }
  } catch (err) {
    console.warn('[WebSocket] Failed to parse message:', msg, err);
  }
}

function handleMessage(event: MessageEvent) {
  const raw: string = event.data;
  // SignalR sends messages delimited by \x1e — split and process each
  const messages = raw.split(RECORD_SEPARATOR).filter((m) => m.trim().length > 0);
  for (const msg of messages) {
    handleSignalRMessage(msg);
  }
}

function scheduleReconnect() {
  if (intentionallyClosed || !currentUserId) return;

  const delay = RECONNECT_DELAYS[Math.min(reconnectAttempt, RECONNECT_DELAYS.length - 1)];
  
  if (reconnectAttempt >= RECONNECT_DELAYS.length) {
    console.error('[WebSocket] All reconnect attempts exhausted. Giving up.');
    setStatus('disconnected');
    return;
  }

  console.log(`[WebSocket] Reconnecting in ${delay}ms (attempt ${reconnectAttempt + 1}/${RECONNECT_DELAYS.length})`);
  setStatus('reconnecting');
  
  reconnectTimer = setTimeout(() => {
    reconnectAttempt++;
    connect(currentUserId!);
  }, delay);
}

function connect(userId: string) {
  if (socket && (socket.readyState === WebSocket.OPEN || socket.readyState === WebSocket.CONNECTING)) {
    return;
  }

  const url = getWsUrl(userId);
  setStatus('connecting');
  handshakeComplete = false;

  try {
    socket = new WebSocket(url);

    socket.onopen = () => {
      console.log('[WebSocket] Connected to outreach hub');
      reconnectAttempt = 0;
      sendHandshake();
      // Status set to 'connected' after handshake response arrives in handleSignalRMessage
    };

    socket.onmessage = handleMessage;

    socket.onerror = (err) => {
      console.error('[WebSocket] Error:', err);
    };

    socket.onclose = (event) => {
      console.log(`[WebSocket] Closed — code: ${event.code}, reason: ${event.reason}`);
      socket = null;
      handshakeComplete = false;

      if (!intentionallyClosed) {
        scheduleReconnect();
      } else {
        setStatus('disconnected');
      }
    };
  } catch (err) {
    console.error('[WebSocket] Failed to create connection:', err);
    socket = null;
    setStatus('disconnected');
  }
}

export function startConnection(userId: string): void {
  if (!userId) {
    console.warn('[WebSocket] Cannot start connection: no userId provided');
    return;
  }

  // If already connected for same user, skip
  if (currentUserId === userId && socket && socket.readyState === WebSocket.OPEN) {
    return;
  }

  // If connected for different user, stop first
  if (currentUserId && currentUserId !== userId) {
    stopConnection();
  }

  intentionallyClosed = false;
  currentUserId = userId;
  reconnectAttempt = 0;
  connect(userId);
}

export function stopConnection(): void {
  intentionallyClosed = true;
  currentUserId = null;

  if (reconnectTimer) {
    clearTimeout(reconnectTimer);
    reconnectTimer = null;
  }

  // Clear all debounce timers
  debounceMap.forEach((timer) => clearTimeout(timer));
  debounceMap.clear();
  webhookDebounceMap.forEach((timer) => clearTimeout(timer));
  webhookDebounceMap.clear();

  if (socket) {
    socket.close();
    socket = null;
  }

  setStatus('disconnected');
}

export function onContactUpdated(callback: ContactUpdatedCallback): void {
  contactUpdatedCallbacks.add(callback);
}

export function offContactUpdated(callback: ContactUpdatedCallback): void {
  contactUpdatedCallbacks.delete(callback);
}

export function onWebhookUpdate(callback: WebhookUpdateCallback): void {
  webhookUpdateCallbacks.add(callback);
}

export function offWebhookUpdate(callback: WebhookUpdateCallback): void {
  webhookUpdateCallbacks.delete(callback);
}

export function onRecordingStatusUpdate(callback: RecordingStatusUpdateCallback): void {
  recordingStatusUpdateCallbacks.add(callback);
}

export function offRecordingStatusUpdate(callback: RecordingStatusUpdateCallback): void {
  recordingStatusUpdateCallbacks.delete(callback);
}

export function onStatusChange(callback: StatusChangeCallback): void {
  statusChangeCallbacks.add(callback);
}

export function offStatusChange(callback: StatusChangeCallback): void {
  statusChangeCallbacks.delete(callback);
}

export function getConnectionStatus(): ConnectionStatus {
  return status;
}

export function onSummaryPush(callback: SummaryPushCallback): void {
  summaryPushCallbacks.add(callback);
}

export function offSummaryPush(callback: SummaryPushCallback): void {
  summaryPushCallbacks.delete(callback);
}
