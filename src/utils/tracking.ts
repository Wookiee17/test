import { API_BASE_URL } from '@/lib/utils';
import { v4 as uuidv4 } from 'uuid';

interface TrackEvent {
  page: string;
  element: string;
  pageAction: string;
  isActive?: boolean;
  customerId?: string;
  userId?: string;
  contactName?: string;
  contactId?: string;
  meetingId?: string;
  meetingName?: string;
  attendeeCount?: number;
  meetingsCount?: number;
  [key: string]: string | number | boolean | undefined; // Allow additional string/number/boolean properties
}

export const trackEvent = async (event: TrackEvent) => {
  try {

    // Prefer explicitly provided token (e.g., immediately after login),
    // fallback to localStorage for all other cases.
    const explicitToken = (event as unknown as { authToken?: string }).authToken;
    const authToken = explicitToken || localStorage.getItem('authToken');
    if (!authToken) {
      console.warn('No auth token found for tracking');
      return;
    }

    // Format pageAction as 'PageAction' (e.g., 'ContactViewed', 'CompanyListViewed')
    const formattedPageAction = `${event.page}${event.pageAction.charAt(0).toUpperCase() + event.pageAction.slice(1)}`;

    const payload = {
      page: event.page,
      element: event.element, // This will be the specific action like 'ContactTapped', 'ContactAdded'
      pageAction: formattedPageAction
    };
    console.log(payload);

    const response = await fetch(`${API_BASE_URL}/api/Track`, {
      method: 'POST',
      headers: {
        'accept': 'text/plain',
        'Content-Type': 'application/json',
        'authToken': authToken,
      },
      body: JSON.stringify(payload),
    });

    if (!response.ok) {
      console.log(response);
      throw new Error(`Tracking failed: ${response.statusText}`);
    }

    return await response.text();
  } catch (error) {

    console.error('Error tracking event:', error);
  }
};

export const trackEventForTimeSpent = async (event: TrackEvent) => {
  try {

    const explicitToken = (event as unknown as { authToken?: string }).authToken;
    const authToken = explicitToken || localStorage.getItem('authToken');
    if (!authToken) {
      console.warn('No auth token found for tracking');
      return;
    }

    const payload = {
      page: event.page,
      element: event.element, // This will be the specific action like 'ContactTapped', 'ContactAdded'
      pageAction: event.pageAction
    };
    console.log(payload);

    const response = await fetch(`${API_BASE_URL}/api/Track`, {
      method: 'POST',
      headers: {
        'accept': 'text/plain',
        'Content-Type': 'application/json',
        'authToken': authToken,
      },
      body: JSON.stringify(payload),
    });

    if (!response.ok) {
      console.log(response);
      throw new Error(`Tracking failed: ${response.statusText}`);
    }

    return await response.text();
  } catch (error) {

    console.error('Error tracking event:', error);
  }
};

// Track page views
export const trackPageView = (pageName: string) => {
  trackEvent({
    page: pageName,
    element: 'PageView',
    pageAction: 'View'
  });
};

// Track sidebar clicks
export const trackSidebarClick = (menuItem: string) => {
  trackEvent({
    page: 'Sidebar',
    element: menuItem,
    pageAction: menuItem + 'Click'
      });
};
