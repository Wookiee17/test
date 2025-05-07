import { createContext } from 'react';
import posthog from 'posthog-js';

// Create a context for PostHog
export const PostHogContext = createContext<typeof posthog | null>(null);

// EU PostHog configuration from environment variables
export const POSTHOG_API_KEY = import.meta.env.VITE_POSTHOG_KEY || 'phc_e1KTBsze9mivbojKaJeuPGtiqAG0cgufJBBNFUwFY9x';
export const POSTHOG_HOST = import.meta.env.VITE_POSTHOG_HOST || 'https://eu.i.posthog.com';
export const POSTHOG_DEBUG = import.meta.env.DEV;

// Add TypeScript declaration for window object
declare global {
  interface Window {
    posthog?: typeof posthog;
  }
}
