import React, { useEffect, useState } from 'react';
import { toast } from '@/components/ui/use-toast';

/**
 * A simple component to handle Google SAML authentication callback
 * This component focuses solely on extracting and storing the token correctly
 */
const GoogleSamlHandler: React.FC = () => {
  const [status, setStatus] = useState<'processing' | 'success' | 'error'>('processing');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  useEffect(() => {
    const handleCallback = () => {
      try {
        // Get URL parameters
        const urlParams = new URLSearchParams(window.location.search);
        
        // Log all URL parameters for debugging
        console.log('All URL parameters:', Object.fromEntries(urlParams.entries()));
        
        // Extract token and other parameters
        const token = urlParams.get('token');
        const orgId = urlParams.get('orgId');
        const isOnboardingDone = urlParams.get('isOnboardingDone');
        const isEnrichmentDone = urlParams.get('isEnrichmentDone');
        const userId = urlParams.get('userId');
        const userEmail = urlParams.get('userEmail');
        const name = urlParams.get('name');
        
        // Check if token exists
        if (!token) {
          console.error('No token found in URL parameters');
          setErrorMessage('Authentication token not found');
          setStatus('error');
          return;
        }
        
        // First, log the actual token value to debug
        console.log('Token received:', token.substring(0, 5) + '...');
        
        // Clear localStorage first to avoid any conflicts
        localStorage.clear();
        
        // Store token first (most important) - try multiple approaches
        try {
          // Method 1: Direct assignment
          localStorage.setItem('authToken', token);
          
          // Method 2: Use setTimeout to ensure browser has time to process
          setTimeout(() => {
            localStorage.setItem('authToken', token);
          }, 100);
          
          // Verify token was stored
          const storedToken = localStorage.getItem('authToken');
          console.log('Token stored successfully?', !!storedToken);
          console.log('Stored token value:', storedToken ? storedToken.substring(0, 5) + '...' : 'missing');
          
          if (!storedToken) {
            console.error('Failed to store token in localStorage');
            setErrorMessage('Failed to store authentication token');
            setStatus('error');
            return;
          }
        } catch (storageError) {
          console.error('Error storing token:', storageError);
          setErrorMessage('Error storing authentication data');
          setStatus('error');
          return;
        }
        
        // Store other parameters
        localStorage.setItem('orgId', orgId || '');
        localStorage.setItem('isOnboardingDone', isOnboardingDone || 'false');
        localStorage.setItem('isEnrichmentDone', isEnrichmentDone || 'false');
        localStorage.setItem('userId', userId || '');
        localStorage.setItem('userEmail', userEmail || '');
        
        // Store user data object
        const userData = {
          id: userId,
          email: userEmail,
          name: name,
          orgId: orgId
        };
        localStorage.setItem('user', JSON.stringify(userData));
        
        // Log success
        console.log('Authentication data stored successfully', {
          token: 'stored',
          orgId,
          isOnboardingDone,
          isEnrichmentDone
        });
        
        // Set success status
        setStatus('success');
        
        // Show success message
        toast({
          title: "Authentication successful",
          description: "Redirecting to the appropriate page...",
        });
        
        // Navigate based on onboarding status
        setTimeout(() => {
          try {
            // Double check token is still there before navigation
            const finalCheck = localStorage.getItem('authToken');
            if (!finalCheck) {
              console.error('Token disappeared before navigation!');
              // Try one more time
              localStorage.setItem('authToken', token);
            }
            
            console.log('Final navigation check - token exists:', !!localStorage.getItem('authToken'));
            console.log('Navigation path determination:', { isOnboardingDone, isEnrichmentDone });
            
            // Force a full page reload with the new URL to ensure fresh context
            if (isOnboardingDone === 'true') {
              if (isEnrichmentDone === 'true') {
                console.log('Navigating to: /dashboard');
                window.location.replace('/dashboard');
              } else {
                console.log('Navigating to: /auth/welcome');
                window.location.replace('/auth/welcome');
              }
            } else {
              console.log('Navigating to: /auth/onboarding');
              window.location.replace('/auth/onboarding');
            }
          } catch (navError) {
            console.error('Navigation error:', navError);
            // Fallback navigation
            window.location.replace('/dashboard');
          }
        }, 2000); // Increased timeout to ensure localStorage operations complete
        
      } catch (error) {
        console.error('Error handling SAML callback:', error);
        setErrorMessage('An unexpected error occurred');
        setStatus('error');
        
        toast({
          variant: "destructive",
          title: "Authentication failed",
          description: "There was a problem with your login. Please try again.",
        });
        
        // Redirect to login after error
        setTimeout(() => {
          window.location.href = '/auth/login?error=saml_error';
        }, 2000);
      }
    };
    
    // Handle the callback
    handleCallback();
  }, []);
  
  return (
    <div className="flex flex-col items-center justify-center h-screen bg-background">
      <div className="text-center space-y-4">
        {status === 'processing' && (
          <>
            <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary mx-auto"></div>
            <p className="text-lg font-medium text-foreground">Processing your login...</p>
            <p className="text-sm text-muted-foreground">Please wait while we set up your account.</p>
          </>
        )}
        
        {status === 'success' && (
          <>
            <div className="rounded-full h-12 w-12 bg-green-500 flex items-center justify-center mx-auto">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
              </svg>
            </div>
            <p className="text-lg font-medium text-foreground">Login successful!</p>
            <p className="text-sm text-muted-foreground">Redirecting you now...</p>
          </>
        )}
        
        {status === 'error' && (
          <>
            <div className="rounded-full h-12 w-12 bg-red-500 flex items-center justify-center mx-auto">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </div>
            <p className="text-lg font-medium text-foreground">Authentication failed</p>
            <p className="text-sm text-destructive">{errorMessage || 'An error occurred during login'}</p>
            <p className="text-sm text-muted-foreground">Redirecting to login page...</p>
          </>
        )}
      </div>
    </div>
  );
};

export default GoogleSamlHandler;
