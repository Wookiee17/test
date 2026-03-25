import { clearAllUserData } from '@/utils/indexedDB';
import { stopConnection } from '@/services/webSocketService';

let isRedirecting = false;

export function handleAuthFailure(): void {
  if (isRedirecting) return;
  isRedirecting = true;

  stopConnection();
  clearAllUserData();
  window.location.href = '/auth/login';
}
