import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { toast } from '@/components/ui/use-toast';

export function SamlCallback() {
  const navigate = useNavigate();
  const [processingComplete, setProcessingComplete] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);

  useEffect(() => {
    // Function to process the callback parameters
    const processCallback = () => {
      try {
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
        const error = urlParams.get('error');
        const userData = urlParams.get('user');

        // Log received parameters for debugging
        console.log('SAML callback received:', { 
          success, 
          token: token ? 'exists' : 'missing', 
          orgId, 
          isOnboardingDone, 
          isEnrichmentDone,
          userData: userData ? 'exists' : 'missing'
        });

        // First check for the Google SAML format (with success parameter)
        if (success === 'true' && token) {
          // Clear any existing auth data
          localStorage.clear();
          
          // Store authentication data
          localStorage.setItem('authToken', token);
          
          // Store additional required data
          localStorage.setItem('orgId', orgId || '');
          localStorage.setItem('isOnboardingDone', isOnboardingDone || 'false');
          localStorage.setItem('isEnrichmentDone', isEnrichmentDone || 'false');
          localStorage.setItem('userId', userId || '');
          localStorage.setItem('userEmail', userEmail || '');
          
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
        } 
        // Check for the standard SAML format (with token and user)
        else if (token && userData) {
          try {
            // Clear any existing auth data
            localStorage.clear();
            
            const user = JSON.parse(decodeURIComponent(userData));
            // Store authentication data
            localStorage.setItem('authToken', token);
            localStorage.setItem('user', JSON.stringify(user));
            
            // Verify data was stored correctly
            const storedToken = localStorage.getItem('authToken');
            if (!storedToken) {
              console.error('Failed to store token in localStorage');
              setAuthError('Failed to store authentication data');
              return false;
            }
            
            return true;
          } catch (e) {
            console.error('Error parsing user data from SAML callback:', e);
            setAuthError('Error parsing user data');
            return false;
          }
        } 
        // Check for error parameter
        else if (error) {
          console.error('SAML Auth error:', error);
          setAuthError(`Authentication error: ${error}`);
          return false;
        } 
        // No valid parameters found
        else {
          console.warn('SAML callback received without valid authentication data.');
          setAuthError('Missing authentication data');
          return false;
        }
      } catch (e) {
        console.error('Error processing SAML callback:', e);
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
            // Both onboarding and enrichment are done, go to dashboard
            window.location.replace('/dashboard');
          } else {
            // Onboarding is done but enrichment is not, go to welcome page
            window.location.replace('/auth/welcome');
          }
        } else {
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
        <p className="text-lg font-medium text-foreground">Processing SAML authentication...</p>
        {authError ? (
          <p className="text-sm text-destructive">Error: {authError}</p>
        ) : (
          <p className="text-sm text-muted-foreground">Please wait while we set up your account.</p>
        )}
      </div>
    </div>
  );
}

export default SamlCallback;
