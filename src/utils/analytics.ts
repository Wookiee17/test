import posthog from 'posthog-js';

// Define the window.clarity type
declare global {
  interface Window {
    clarity: (method: string, ...args: unknown[]) => void;
  }
}

/**
 * Utility functions for tracking events with PostHog and Microsoft Clarity
 */

// Window.clarity is already defined above

/**
 * Initialize analytics services
 */
export function initAnalytics(): void {
  // Microsoft Clarity is initialized via the script tag in index.html
  
  // Log initialization in development mode
  if (import.meta.env.DEV) {
    console.log('Microsoft Clarity initialized via script tag');
  }
}

/**
 * Track login page view
 */
export function trackLoginPage(): void {
  trackEvent('auth_page_viewed', {
    page: 'login',
    timestamp: new Date().toISOString()
  });
  if (window.clarity) {
    window.clarity('set', 'page', 'login');
  }
}

/**
 * Track verification page view
 */
export function trackVerifyPage(hasEmail: boolean): void {
  trackEvent('auth_page_viewed', {
    page: 'verify',
    has_email: hasEmail,
    timestamp: new Date().toISOString()
  });
  if (window.clarity) {
    window.clarity('set', 'page', 'verify');
    window.clarity('set', 'has_email', String(hasEmail));
  }
}

/**
 * Track onboarding page view
 */
export function trackOnboardingPage(hasUserData: boolean): void {
  trackEvent('auth_page_viewed', {
    page: 'onboarding',
    has_user_data: hasUserData,
    timestamp: new Date().toISOString()
  });
  if (window.clarity) {
    window.clarity('set', 'page', 'onboarding');
    window.clarity('set', 'has_user_data', String(hasUserData));
  }
}

/**
 * Track welcome page view
 */
export function trackWelcomePage(): void {
  trackEvent('auth_page_viewed', {
    page: 'welcome',
    timestamp: new Date().toISOString()
  });
  if (window.clarity) {
    window.clarity('set', 'page', 'welcome');
  }
}

/**
 * Track dashboard page view
 */
export function trackDashboardPage(params: {
  initialMenu?: string;
  companyId?: string;
  contactId?: string;
  meetingId?: string;
}): void {
  const { initialMenu, companyId, contactId, meetingId } = params;
  
  trackEvent('dashboard_view', {
    initial_menu: initialMenu || 'default',
    has_company_id: !!companyId,
    has_contact_id: !!contactId,
    has_meeting_id: !!meetingId,
    timestamp: new Date().toISOString()
  });
  
  if (window.clarity) {
    window.clarity('set', 'page', 'dashboard');
    if (initialMenu) window.clarity('set', 'section', initialMenu);
    if (companyId) window.clarity('set', 'company_id', companyId);
    if (contactId) window.clarity('set', 'contact_id', contactId);
    if (meetingId) window.clarity('set', 'meeting_id', meetingId);
  }
}

/**
 * Track ask-vivi page view
 */
export function trackAskViviPage(): void {
  trackEvent('ask_vivi_view', {
    timestamp: new Date().toISOString()
  });
  if (window.clarity) {
    window.clarity('set', 'page', 'ask-vivi');
  }
}

/**
 * Track playbooks page view
 */
export function trackPlaybooksPage(): void {
  trackEvent('playbooks_view', {
    timestamp: new Date().toISOString()
  });
  if (window.clarity) {
    window.clarity('set', 'page', 'playbooks');
  }
}

/**
 * Track battle cards page view
 */
export function trackBattleCardsPage(): void {
  trackEvent('battle_cards_view', {
    timestamp: new Date().toISOString()
  });
  if (window.clarity) {
    window.clarity('set', 'page', 'battle-cards');
  }
}

/**
 * Track an event with PostHog and Microsoft Clarity
 * @param eventName The name of the event to track
 * @param properties Additional properties to include with the event
 */
export function trackEvent(eventName: string, properties?: Record<string, string | number | boolean | null | undefined>): void {
  posthog.capture(eventName, properties);
  if (window.clarity) {
    window.clarity('event', eventName, properties);
    
    // Add tags for properties in Clarity
    if (properties) {
      Object.entries(properties).forEach(([key, value]) => {
        if (value !== null && value !== undefined) {
          window.clarity('set', key, String(value));
        }
      });
    }
  }
}

/**
 * Identify a user with PostHog and Microsoft Clarity
 * @param userId The unique identifier for the user
 * @param properties Additional properties to set for the user
 */
export function identifyUser(userId: string, properties?: Record<string, string | number | boolean | null | undefined>): void {
  // Identify with PostHog
  posthog.identify(userId, properties);
  
  // Identify with Microsoft Clarity
  if (window.clarity) {
    window.clarity('identify', userId);
    
    // Set user properties as tags in Clarity
    if (properties) {
      Object.entries(properties).forEach(([key, value]) => {
        if (value !== null && value !== undefined) {
          window.clarity('set', key, String(value));
        }
      });
    }
  }
}

/**
 * Reset the current user's identity
 * Use this when a user logs out
 */
export function resetUser(): void {
  // Reset PostHog
  posthog.reset();
  
  // For Clarity, we can't fully reset but we can identify as anonymous
  if (window.clarity) {
    window.clarity('identify', 'anonymous');
  }
}

/**
 * Track a page view manually
 * @param url The URL to track
 * @param properties Additional properties to include with the page view
 */
export function trackPageView(url: string, properties?: Record<string, string | number | boolean | null | undefined>): void {
  posthog.capture('$pageview', {
    '$current_url': url,
    ...properties
  });
}

/**
 * Enable or disable debug mode for PostHog
 * @param enable Whether to enable debug mode
 */
export function setDebugMode(enable: boolean): void {
  posthog.debug(enable);
}
