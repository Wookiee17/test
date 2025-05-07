import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import posthog from 'posthog-js';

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
      posthog.capture('$pageview', { 
        '$current_url': url,
        path: location.pathname,
        search: location.search || undefined,
        hash: location.hash || undefined
      });
    }
  }, [location]);

  return null;
}
