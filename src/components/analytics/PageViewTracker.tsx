import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { trackPageView } from '@/utils/analytics';
import { trackEvent as trackBackendEvent } from '@/utils/tracking';
import { analytics } from '@/lib/clickhouseAnalytics';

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

      // Track with ClickHouse analytics
      analytics.pageView();

      // Detect and track digest deep links for contacts, companies, and meetings
      try {
        const params = new URLSearchParams(location.search);
        const source = params.get('source');
        if (source === 'digest') {
          const segments = location.pathname.split('/').filter(Boolean);
          // Expected patterns: /c/:contactId, /a/:companyId, /m/:meetingId
          let page: 'Contact' | 'Company' | 'Meeting' | undefined;
          let id: string | undefined;
          if (segments[0] === 'c' && segments[1]) {
            page = 'Contact';
            id = segments[1];
          } else if (segments[0] === 'a' && segments[1]) {
            page = 'Company';
            id = segments[1];
          } else if (segments[0] === 'm' && segments[1]) {
            page = 'Meeting';
            id = segments[1];
          }

          if (page && id) {
            // Use backend tracking service schema
            const baseEvent = {
              page,
              element: 'DigestDeepLink',
              pageAction: 'Open',
              source: 'digest' as const,
              path: location.pathname,
            };
            if (page === 'Contact') {
              trackBackendEvent({ ...baseEvent, contactId: id });
            } else if (page === 'Company') {
              trackBackendEvent({ ...baseEvent, companyId: id });
            } else if (page === 'Meeting') {
              trackBackendEvent({ ...baseEvent, meetingId: id });
            }
          }
        }
      } catch (e) {
        // fail silently; analytics should not break navigation
      }
    }
  }, [location]);

  return null;
}

