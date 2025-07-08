import { ReactNode, useEffect } from 'react';
import posthog from 'posthog-js';
import { PostHogProvider as PHProvider } from 'posthog-js/react';
import { PostHogContext, POSTHOG_API_KEY, POSTHOG_HOST, POSTHOG_DEBUG } from '../../context/PostHogContext';

interface PostHogProviderProps {
  children: ReactNode;
}

// Create a no-op PostHog instance for development
const createNoopPostHog = (): typeof posthog => {
  const noop = () => {};
  return {
    init: noop,
    capture: noop,
    identify: noop,
    reset: noop,
    group: noop,
    people: {
      set: noop,
      set_once: noop,
      increment: noop,
    },
    register: noop,
    unregister: noop,
    getDistinctId: () => 'dev-user',
    isFeatureEnabled: () => false,
    onFeatureFlags: noop,
    reloadFeatureFlags: noop,
    getFeatureFlag: () => null,
    getFeatureFlagPayload: () => null,
    getAllFeatureFlags: () => ({}),
    getSurveys: () => [],
    getActiveMatchingSurveys: () => [],
    get_property: () => null,
    toString: () => 'PostHog (disabled)',
  } as unknown as typeof posthog;
};

export const PostHogProvider = ({ children }: PostHogProviderProps) => {
  useEffect(() => {
    // Check if we should disable PostHog in development
    const isDevelopment = import.meta.env.DEV;
    const disableInDev = import.meta.env.VITE_DISABLE_POSTHOG === 'true' || localStorage.getItem('disablePostHog') === 'true';
    console.log('isDevelopment', isDevelopment);
    console.log('disableInDev', disableInDev);
    
    // Skip PostHog initialization if in development and disabled
    if (isDevelopment && disableInDev) {
      console.log('PostHog disabled in development mode.');
      // Replace global posthog with no-op version
      window.posthog = createNoopPostHog();
      return;
    }
    
    // Initialize PostHog normally
    posthog.init(POSTHOG_API_KEY, {
      api_host: POSTHOG_HOST,
      capture_pageview: false, // We'll capture manually
      capture_pageleave: true,
      debug: POSTHOG_DEBUG,
      person_profiles: 'identified_only', // Only create profiles for identified users
      loaded: (posthog) => {
        if (import.meta.env.DEV) {
          window.posthog = posthog;
          console.log('PostHog initialized in debug mode. Events will be logged to console.');
        }
      },
    });

    return () => {
      if (!(isDevelopment && disableInDev)) {
        posthog.capture('$pageleave');
      }
    };
  }, []);

  return (
    <PHProvider client={posthog}>
      <PostHogContext.Provider value={posthog}>
        {children}
      </PostHogContext.Provider>
    </PHProvider>
  );
};
