import posthog from 'posthog-js';

/**
 * Utility functions for tracking events with PostHog
 */

/**
 * Track an event with PostHog
 * @param eventName The name of the event to track
 * @param properties Additional properties to include with the event
 */
export function trackEvent(eventName: string, properties?: Record<string, any>): void {
  posthog.capture(eventName, properties);
}

/**
 * Identify a user with PostHog
 * @param userId The unique identifier for the user
 * @param properties Additional properties to set for the user
 */
export function identifyUser(userId: string, properties?: Record<string, any>): void {
  posthog.identify(userId, properties);
}

/**
 * Reset the current user's identity
 * Use this when a user logs out
 */
export function resetUser(): void {
  posthog.reset();
}

/**
 * Track a page view manually
 * @param url The URL to track
 * @param properties Additional properties to include with the page view
 */
export function trackPageView(url: string, properties?: Record<string, any>): void {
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
