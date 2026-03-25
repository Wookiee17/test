import { clearAllUserData } from '@/utils/indexedDB';
import { stopConnection } from '@/services/webSocketService';

let isRedirecting = false;

export function handleAuthFailure(): void {
  if (isRedirecting) return;
  if (window.location.pathname.startsWith('/auth/')) return;
  isRedirecting = true;

  stopConnection();
  clearAllUserData();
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
