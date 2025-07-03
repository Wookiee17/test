import React, { createContext, useContext, useEffect, ReactNode } from 'react';
import posthog from 'posthog-js';

// Create a context for PostHog
export const PostHogContext = createContext<typeof posthog | null>(null);

// EU PostHog configuration
const POSTHOG_API_KEY = 'phc_placeholder'; // Replace with your actual PostHog API key
const POSTHOG_HOST = 'https://eu.posthog.com';

interface PostHogProviderProps {
  children: ReactNode;
}

export const PostHogProvider = ({ children }: PostHogProviderProps) => {
  useEffect(() => {
    // Initialize PostHog
    posthog.init(POSTHOG_API_KEY, {
      api_host: POSTHOG_HOST,
      capture_pageview: true, // Automatically capture pageviews
      capture_pageleave: true, // Automatically capture page leave events
      loaded: (posthog) => {
        if (process.env.NODE_ENV === 'development') {
          // Make available during development
          window.posthog = posthog;
        }
      },
    });

    return () => {
      // Cleanup
      posthog.capture('$pageleave');
    };
  }, []);

  return (
    <PostHogContext.Provider value={posthog}>
      {children}
    </PostHogContext.Provider>
  );
};

// Add TypeScript declaration for window object
declare global {
  interface Window {
    posthog?: typeof posthog;
  }
}
