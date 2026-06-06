import { clearAllUserData } from '@/utils/indexedDB';
import { clearUser, addBreadcrumb, captureApiError } from '@/utils/errorTracking';

let isRedirecting = false;

export function handleAuthFailure(): void {
  if (isRedirecting) return;
  if (window.location.pathname.startsWith('/auth/')) return;
  isRedirecting = true;

  // Remove auth keys synchronously BEFORE redirect — clearAllUserData() is async
  // and localStorage.clear() inside it runs after await clearDB(), so without this
  // the login page loads while authToken is still present and redirects back to the app.
  localStorage.removeItem('authToken');
  localStorage.removeItem('orgId');
  addBreadcrumb('auth', 'Auth failure — redirecting to login');
  clearUser();
  clearAllUserData(); // async: clears IndexedDB + full localStorage in background
  // NOTE: stopConnection() is intentionally NOT called here. The beforeunload handler
  // registered by useWebSocket already calls stopConnection() when the page navigates
  // away via window.location.href below. Calling it here would kill the WebSocket
  // immediately on any 401 (including background requests), causing RecordingStatusUpdate
  // events to be dropped before the page has a chance to navigate.
  window.location.href = '/auth/login';
}

export function setupFetchInterceptor(): void {
  const originalFetch = window.fetch.bind(window);
  window.fetch = async (...args: Parameters<typeof fetch>): Promise<Response> => {
    const response = await originalFetch(...args);
    if (response.status === 401) {
      handleAuthFailure();
    } else if (response.status >= 500) {
      // Global fallback — catches 5xx from any fetch not already handled by an
      // explicit captureApiError call in the API layer. Network-level failures
      // (which reject before a response) are captured at the call sites instead.
      const url = typeof args[0] === 'string' ? args[0] : (args[0] as Request).url;
      captureApiError({ endpoint: url, httpStatus: response.status, responseTimeMs: 0 });
    }
    return response;
  };
}
