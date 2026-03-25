import { clearAllUserData } from '@/utils/indexedDB';
import { stopConnection } from '@/services/webSocketService';

let isRedirecting = false;

export function handleAuthFailure(): void {
  if (isRedirecting) return;
  if (window.location.pathname.startsWith('/auth/')) return;
  isRedirecting = true;

  stopConnection();
  // Remove auth keys synchronously BEFORE redirect — clearAllUserData() is async
  // and localStorage.clear() inside it runs after await clearDB(), so without this
  // the login page loads while authToken is still present and redirects back to the app.
  localStorage.removeItem('authToken');
  localStorage.removeItem('orgId');
  clearAllUserData(); // async: clears IndexedDB + full localStorage in background
  window.location.href = '/auth/login';
}

export function setupFetchInterceptor(): void {
  const originalFetch = window.fetch.bind(window);
  window.fetch = async (...args: Parameters<typeof fetch>): Promise<Response> => {
    const response = await originalFetch(...args);
    if (response.status === 401) {
      handleAuthFailure();
    }
    return response;
  };
}
