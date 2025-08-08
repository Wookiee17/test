import { useEffect } from 'react';
import appVersion from '../version';

const VERSION_KEY = 'app_version';

const clearCache = async () => {
  // Check if we should skip cache clearing in certain environments
  const environment = import.meta.env.PROD 
    ? 'production' 
    : import.meta.env.VITE_APP_ENV === 'staging' 
      ? 'staging' 
      : 'development';
  
  // Skip cache clearing in staging and development environments
  if (environment === 'staging' || environment === 'development') {
    console.log(`Cache clearing disabled in ${environment} environment`);
    return;
  }
  
  // Create a complete backup of localStorage
  const localStorageBackup: Record<string, string> = {};
  for (let i = 0; i < localStorage.length; i++) {
    const key = localStorage.key(i);
    if (key) {
      localStorageBackup[key] = localStorage.getItem(key) || '';
    }
  }
  
  // Only these keys will be preserved - comprehensive list
  const essentialKeys = [
    'authToken',
    'userId',
    'orgId',
    'email',
    'isOnboardingDone',
    'isEnrichmentDone',
    'theme',
    'askViviCards',
    'lastEventsFetchTime',
    'loglevel',
    'app_version',  // Ensure this is preserved to prevent loop
    // Add any other essential keys
  ];

  // Clear all caches - only in production
  if ('caches' in window) {
    const cacheKeys = await caches.keys();
    await Promise.all(cacheKeys.map(name => caches.delete(name)));
  }

  // Clear service worker registrations - only in production
  if ('serviceWorker' in navigator) {
    const registrations = await navigator.serviceWorker.getRegistrations();
    await Promise.all(registrations.map(registration => registration.unregister()));
  }

  // Clear all storage
  sessionStorage.clear();
  localStorage.clear();

  // Note: IndexedDB clearing has been removed as per requirements

  // Restore all essential data
  essentialKeys.forEach(key => {
    if (localStorageBackup[key]) {
      localStorage.setItem(key, localStorageBackup[key]);
    }
  });
  
  console.log('Cache cleared and essential data restored');
};

export const useVersionCheck = () => {
  useEffect(() => {
    // Get the environment
    const environment = appVersion.environment;
    
    // Skip the entire version check in staging and development
    if (environment === 'staging' || environment === 'development') {
      console.log(`Version check disabled in ${environment} environment`);
      
      // Just make sure the current version is saved to prevent any potential issues
      localStorage.setItem(VERSION_KEY, appVersion.version);
      return;
    }
    
    // Only perform version checks in production environment from here on
    const currentVersion = appVersion.version;
    const lastVersion = localStorage.getItem(VERSION_KEY);
    
    // Skip if lastVersion isn't set to avoid initial load issues
    if (!lastVersion) {
      localStorage.setItem(VERSION_KEY, currentVersion);
      return;
    }
    
    // Check for reload loop prevention (for production only)
    const reloadAttemptCount = parseInt(sessionStorage.getItem('reload_attempt_count') || '0');
    
    // If we're getting too many reloads in a short time, skip version check
    if (reloadAttemptCount > 2) {
      console.warn('Too many reload attempts detected, skipping version check');
      localStorage.setItem(VERSION_KEY, currentVersion); // Force versions to match
      sessionStorage.removeItem('reload_attempt_count'); // Reset counter
      return;
    }

    if (lastVersion !== currentVersion) {
      console.log(`Version changed from ${lastVersion} to ${currentVersion}`);
      
      // New version detected, clear cache and reload (production only)
      clearCache();
      localStorage.setItem(VERSION_KEY, currentVersion);
      
      // Track reload attempts to prevent loops
      sessionStorage.setItem('reload_attempt_count', (reloadAttemptCount + 1).toString());
      
      // Force reload to ensure latest version is loaded
      window.location.reload();
    } else {
      // Version matches, reset reload counter
      sessionStorage.removeItem('reload_attempt_count');
    }
  }, []);
};
