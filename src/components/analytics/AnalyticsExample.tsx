import { useState } from 'react';
import { usePostHog } from '@/hooks/usePostHog';
import { trackEvent } from '@/utils/analytics';
import { Button } from '@/components/ui/button';

/**
 * Example component demonstrating how to use PostHog for analytics
 */
export function AnalyticsExample() {
  const [count, setCount] = useState(0);
  const posthog = usePostHog();
  
  // Example using the hook directly
  const handleClickWithHook = () => {
    setCount(prev => prev + 1);
    posthog.capture('button_clicked_with_hook', { 
      count: count + 1,
      component: 'AnalyticsExample'
    });
  };
  
  // Example using the utility function
  const handleClickWithUtility = () => {
    setCount(prev => prev + 1);
    trackEvent('button_clicked_with_utility', {
      count: count + 1,
      component: 'AnalyticsExample'
    });
  };
  
  return (
    <div className="p-4 border rounded-md">
      <h2 className="text-lg font-semibold mb-4">Analytics Example</h2>
      <p className="mb-4">Count: {count}</p>
      
      <div className="flex gap-4">
        <Button onClick={handleClickWithHook}>
          Track with Hook
        </Button>
        
        <Button onClick={handleClickWithUtility}>
          Track with Utility
        </Button>
      </div>
    </div>
  );
}
