import { ReactNode, useEffect } from 'react';
import clarity from '@microsoft/clarity';

interface ClarityProviderProps {
  children: ReactNode;
}

// Microsoft Clarity Project ID
const CLARITY_PROJECT_ID = 'rfoi2sdv7z';

export const ClarityProvider = ({ children }: ClarityProviderProps) => {
  useEffect(() => {
    // Initialize Microsoft Clarity
    clarity.init(CLARITY_PROJECT_ID);
    
    if (import.meta.env.DEV) {
      console.log('Microsoft Clarity initialized with project ID:', CLARITY_PROJECT_ID);
    }
    
    return () => {
      // No explicit cleanup needed for Clarity
    };
  }, []);

  return <>{children}</>;
};
