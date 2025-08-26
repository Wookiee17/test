import React, { createContext, ReactNode } from 'react';

// No-op PostHog context for compatibility
export const PostHogContext = createContext<null>(null);

interface PostHogProviderProps {
  children: ReactNode;
}

export const PostHogProvider = ({ children }: PostHogProviderProps) => {
  return (
    <PostHogContext.Provider value={null}>
      {children}
    </PostHogContext.Provider>
  );
};
