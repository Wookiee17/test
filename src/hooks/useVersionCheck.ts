import { useEffect } from 'react';
import appVersion from '../version';

const VERSION_KEY = 'app_version';

const clearCache = async () => {
  // Save essential data from localStorage
  const authToken = localStorage.getItem('authToken');
  const userId = localStorage.getItem('userId');
  const askViviCards = localStorage.getItem('askViviCards');
  const lastEventsFetchTime = localStorage.getItem('lastEventsFetchTime');
  const orgId = localStorage.getItem('orgId');
  const email = localStorage.getItem('email');
  const isOnboardingDone = localStorage.getItem('isOnboardingDone');
  const isEnrichmentDone = localStorage.getItem('isEnrichmentDone');
  const themePreference = localStorage.getItem('theme');
  const otherEssentialData = {
    // Add any other essential keys you want to preserve
    // For example: userPreferences: localStorage.getItem('userPreferences')
  };

  // Clear all caches
  if ('caches' in window) {
    const cacheKeys = await caches.keys();
    await Promise.all(cacheKeys.map(name => caches.delete(name)));
  }

  // Clear service worker registrations
  if ('serviceWorker' in navigator) {
    const registrations = await navigator.serviceWorker.getRegistrations();
    await Promise.all(registrations.map(registration => registration.unregister()));
  }

  // Clear all storage
  sessionStorage.clear();
  localStorage.clear();

  // Note: IndexedDB clearing has been removed as per requirements

  // Restore essential data
  if (authToken) localStorage.setItem('authToken', authToken);
  if (userId) localStorage.setItem('userId', userId);
  if (askViviCards) localStorage.setItem('askViviCards', askViviCards);
  if (lastEventsFetchTime) localStorage.setItem('lastEventsFetchTime', lastEventsFetchTime);
  if (orgId) localStorage.setItem('orgId', orgId);
  if (email) localStorage.setItem('email', email);
  if (isOnboardingDone) localStorage.setItem('isOnboardingDone', isOnboardingDone);
  if (isEnrichmentDone) localStorage.setItem('isEnrichmentDone', isEnrichmentDone);
  if (themePreference) localStorage.setItem('theme', themePreference);
  
  // Restore other essential data
  Object.entries(otherEssentialData).forEach(([key, value]) => {
    if (value) localStorage.setItem(key, String(value));
  });
};

export const useVersionCheck = () => {
  useEffect(() => {
    const currentVersion = appVersion.version;
    const lastVersion = localStorage.getItem(VERSION_KEY);

    if (lastVersion !== currentVersion) {
      // New version detected, clear cache and reload
      clearCache();
      localStorage.setItem(VERSION_KEY, currentVersion);
      
      // Force reload to ensure latest version is loaded
      window.location.reload();
    }
  }, []);
};
