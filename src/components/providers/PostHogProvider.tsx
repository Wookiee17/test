import { ReactNode } from 'react';

interface PostHogProviderProps {
  children: ReactNode;
}

// No-op provider for compatibility after removing PostHog
export const PostHogProvider = ({ children }: PostHogProviderProps) => {
  return <>{children}</>;
};
