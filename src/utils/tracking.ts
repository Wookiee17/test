import { v4 as uuidv4 } from 'uuid';

interface TrackEvent {
  page: string;
  element: string;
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

    const authToken = localStorage.getItem('authToken');
    if (!authToken) {
      console.warn('No auth token found for tracking');
      return;
    }

    const payload = {
      page: event.page,
      element: event.element
    };
    console.log(payload);

    const response = await fetch('https://saleslifeprod-c3fbe4ahcygbfjg7.northeurope-01.azurewebsites.net/api/Track', {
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
  });
};

// Track sidebar clicks
export const trackSidebarClick = (menuItem: string) => {
  trackEvent({
    page: 'Sidebar',
    element: menuItem,
  });
};
