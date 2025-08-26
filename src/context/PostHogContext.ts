import { createContext } from 'react';

// No-op PostHog context and constants for compatibility
export const PostHogContext = createContext<null>(null);
export const POSTHOG_API_KEY = '';
export const POSTHOG_HOST = '';
export const POSTHOG_DEBUG = false;
