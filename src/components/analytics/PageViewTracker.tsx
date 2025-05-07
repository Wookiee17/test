import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import posthog from 'posthog-js';
import { trackPageView } from '@/utils/analytics';

// Use the global clarity object from the script tag
declare global {
  interface Window {
    clarity: (method: string, ...args: unknown[]) => void;
  }
}

/**
 * Component that tracks page views using PostHog
 * Must be used inside a Router context
 */
export function PageViewTracker() {
  const location = useLocation();

  // Track pageviews on route change
  useEffect(() => {
    if (location) {
      const url = window.origin + location.pathname + location.search;
      
      // Track with PostHog
      posthog.capture('$pageview', { 
        '$current_url': url,
        path: location.pathname,
        search: location.search || undefined,
        hash: location.hash || undefined
      });
      
      // Track with Clarity
      // Clarity automatically tracks page views, but we can add custom tags
      if (window.clarity) {
        window.clarity('set', 'path', location.pathname);
        if (location.search) window.clarity('set', 'search', location.search);
        if (location.hash) window.clarity('set', 'hash', location.hash);
      }
      
      // Use our unified analytics utility
      trackPageView(url, {
        path: location.pathname,
        search: location.search || undefined,
        hash: location.hash || undefined
      });
    }
  }, [location]);

  return null;
}
