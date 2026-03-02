import { useEffect } from 'react';
import { analytics } from '@/lib/clickhouseAnalytics';

interface ClickHouseAnalyticsProviderProps {
  children: React.ReactNode;
}

export function ClickHouseAnalyticsProvider({ children }: ClickHouseAnalyticsProviderProps) {
  useEffect(() => {
    return () => {
      analytics.destroy();
    };
  }, []);

  return <>{children}</>;
}
