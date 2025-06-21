import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { toast } from '@/components/ui/use-toast';
import { trackEvent } from '@/utils/tracking';

export function GoogleSamlCallback() {
  const navigate = useNavigate();
  const [processingComplete, setProcessingComplete] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);

  useEffect(() => {
    // Function to process the callback parameters
    const processCallback = () => {
      try {
        // Track page view
        trackEvent({
          page: 'Auth',
          element: 'GoogleSamlCallback',
          pageAction: 'View'
        });
        
        // Get URL parameters
        const urlParams = new URLSearchParams(window.location.search);
        const success = urlParams.get('success');
        const token = urlParams.get('token');
        const orgId = urlParams.get('orgId');
        const isOnboardingDone = urlParams.get('isOnboardingDone');
        const isEnrichmentDone = urlParams.get('isEnrichmentDone');
        const userId = urlParams.get('userId');
        const userEmail = urlParams.get('userEmail');
        const name = urlParams.get('name');

        console.log('SAML callback received:', { 
          success, 
          token: token ? 'exists' : 'missing', 
          orgId, 
          isOnboardingDone, 
          isEnrichmentDone 
        });

        // Validate required parameters
        if (success !== 'true' || !token) {
          // Track authentication failure
          trackEvent({
            page: 'Auth',
            element: 'GoogleSamlCallback',
            pageAction: 'AuthenticationFailed'
          });
          
          setAuthError('Missing or invalid authentication data');
          return false;
        }

        // Clear any existing auth data
        localStorage.clear();
        
        // Track authentication success
        trackEvent({
          page: 'Auth',
          element: 'GoogleSamlCallback',
          pageAction: 'AuthenticationSuccess',
          userId: userId || undefined,
          customerId: orgId || undefined
        });
        
        // Store authentication data
        localStorage.setItem('authToken', token);
        
        // Store additional required data
        localStorage.setItem('orgId', orgId || '');
        localStorage.setItem('isOnboardingDone', isOnboardingDone || 'false');
        localStorage.setItem('isEnrichmentDone', isEnrichmentDone || 'false');
        localStorage.setItem('userId', userId || '');
        localStorage.setItem('email', userEmail || '');
        
        // Store user data as an object for backward compatibility
        const userData = {
          id: userId,
          email: userEmail,
          name: name,
          orgId: orgId
        };
        localStorage.setItem('user', JSON.stringify(userData));
        
        // Verify data was stored correctly
        const storedToken = localStorage.getItem('authToken');
        if (!storedToken) {
          // Track storage failure
          trackEvent({
            page: 'Auth',
            element: 'GoogleSamlCallback',
            pageAction: 'StorageFailed'
          });
          
          console.error('Failed to store token in localStorage');
          setAuthError('Failed to store authentication data');
          return false;
        }
        
        console.log('Auth data stored successfully', {
          tokenStored: !!storedToken,
          isOnboardingDone: localStorage.getItem('isOnboardingDone'),
          isEnrichmentDone: localStorage.getItem('isEnrichmentDone')
        });
        
        return true;
      } catch (e) {
        // Track error
        trackEvent({
          page: 'Auth',
          element: 'GoogleSamlCallback',
          pageAction: 'Error'
        });
        
        console.error('Error processing Google SAML callback:', e);
        setAuthError('An unexpected error occurred');
        return false;
      }
    };

    // Process the callback and navigate accordingly
    const success = processCallback();
    
    if (success) {
      // Show success toast
      toast({
        title: "Authentication successful",
        description: "Welcome! Redirecting you to the appropriate page...",
      });
      
      // Get stored values for navigation
      const isOnboardingDone = localStorage.getItem('isOnboardingDone');
      const isEnrichmentDone = localStorage.getItem('isEnrichmentDone');
      
      // Determine where to navigate based on onboarding status
      setTimeout(() => {
        setProcessingComplete(true);
        
        if (isOnboardingDone === 'true') {
          if (isEnrichmentDone === 'true') {
            // Track navigation to dashboard
            trackEvent({
              page: 'Auth',
              element: 'GoogleSamlCallback',
              pageAction: 'NavigateToDashboard'
            });
            // Both onboarding and enrichment are done, go to dashboard
            window.location.replace('/dashboard');
          } else {
            // Track navigation to welcome page
            trackEvent({
              page: 'Auth',
              element: 'GoogleSamlCallback',
              pageAction: 'NavigateToWelcome'
            });
            // Onboarding is done but enrichment is not, go to welcome page
            window.location.replace('/auth/welcome');
          }
        } else {
          // Track navigation to onboarding
          trackEvent({
            page: 'Auth',
            element: 'GoogleSamlCallback',
            pageAction: 'NavigateToOnboarding'
          });
          // Onboarding is not done, go to onboarding form
          window.location.replace('/auth/onboarding');
        }
      }, 1000);
    } else {
      // Show error toast
      toast({
        variant: "destructive",
        title: "Authentication failed",
        description: authError || "There was a problem with your login",
      });
      
      // Track navigation back to login
      trackEvent({
        page: 'Auth',
        element: 'GoogleSamlCallback',
        pageAction: 'NavigateToLogin'
      });
      
      // Navigate back to login after showing the error
      setTimeout(() => {
        window.location.replace('/auth/login?error=saml_auth_failed');
      }, 2000);
    }
  }, [navigate, authError]);

  // Render a loading indicator while processing
  return (
    <div className="flex flex-col items-center justify-center h-screen bg-background">
      <div className="text-center space-y-4">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary mx-auto"></div>
        <p className="text-lg font-medium text-foreground">Processing Google SAML authentication...</p>
        {authError ? (
          <p className="text-sm text-destructive">Error: {authError}</p>
        ) : (
          <p className="text-sm text-muted-foreground">Please wait while we set up your account.</p>
        )}
      </div>
    </div>
  );
}

export default GoogleSamlCallback;
