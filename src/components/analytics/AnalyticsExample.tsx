import { useState } from 'react';
import { trackEvent } from '@/utils/tracking';
import { Button } from '@/components/ui/button';

/**
 * Example component demonstrating how to use internal tracking utility
 */
export function AnalyticsExample() {
  const [count, setCount] = useState(0);
  
  // Example using the utility function
  const handleClickWithUtility = () => {
    setCount(prev => prev + 1);
    trackEvent({ page: 'AnalyticsExample', element: 'Button', pageAction: 'Click' });
  };
  
  return (
    <div className="p-4 border rounded-md">
      <h2 className="text-xs font-semibold mb-4">Analytics Example</h2>
      <p className="mb-4">Count: {count}</p>
      
      <div className="flex gap-4">
        <Button onClick={handleClickWithUtility}>
          Track with Utility
        </Button>
      </div>
    </div>
  );
}

