// No-op PostHog hook to maintain API compatibility after removing PostHog
// Returns an object with a no-op capture method if used anywhere
export const usePostHog = () => ({
  capture: (_event: string, _props?: Record<string, unknown>) => {
    // intentionally no-op
  },
});
