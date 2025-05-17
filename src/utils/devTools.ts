/**
 * Development utilities for debugging and testing
 */

/**
 * Disable PostHog analytics in development environment
 * This will prevent any events from being sent to PostHog
 */
export const disablePostHog = (): void => {
  if (import.meta.env.DEV) {
    localStorage.setItem('disablePostHog', 'true');
    console.log('PostHog disabled. Reload the page for changes to take effect.');
  }
};

/**
 * Enable PostHog analytics in development environment
 */
export const enablePostHog = (): void => {
  if (import.meta.env.DEV) {
    localStorage.removeItem('disablePostHog');
    console.log('PostHog enabled. Reload the page for changes to take effect.');
  }
};

/**
 * Toggle PostHog analytics in development environment
 * @returns boolean indicating if PostHog is now enabled or disabled
 */
export const togglePostHog = (): boolean => {
  if (import.meta.env.DEV) {
    const currentlyDisabled = localStorage.getItem('disablePostHog') === 'true';
    if (currentlyDisabled) {
      enablePostHog();
      return true; // Now enabled
    } else {
      disablePostHog();
      return false; // Now disabled
    }
  }
  return true; // Always enabled in production
};

/**
 * Check if PostHog is currently disabled
 * @returns boolean indicating if PostHog is disabled
 */
export const isPostHogDisabled = (): boolean => {
  if (import.meta.env.DEV) {
    return localStorage.getItem('disablePostHog') === 'true' || 
           import.meta.env.VITE_DISABLE_POSTHOG === 'true';
  }
  return false; // Always enabled in production
};
