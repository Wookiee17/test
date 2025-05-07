import { ReactNode, useEffect } from 'react';
import posthog from 'posthog-js';
import { PostHogProvider as PHProvider } from 'posthog-js/react';
import { PostHogContext, POSTHOG_API_KEY, POSTHOG_HOST, POSTHOG_DEBUG } from '../../context/PostHogContext';

interface PostHogProviderProps {
  children: ReactNode;
}

export const PostHogProvider = ({ children }: PostHogProviderProps) => {
  useEffect(() => {
    // Initialize PostHog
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
      posthog.capture('$pageleave');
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
