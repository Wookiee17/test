import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { toast } from '@/components/ui/use-toast';
import { resetFetchOnlineFlag } from '@/api/agendaSession';
import { setUser, addBreadcrumb } from '@/utils/errorTracking';

export function SamlCallback() {
  const navigate = useNavigate();
  const [processingComplete, setProcessingComplete] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);

  useEffect(() => {
    // Function to process the callback parameters
    const processCallback = () => {
      try {
        // Preserve Chrome extension redirect intent across storage clear
        const preservedExt = {
          redirectUri: localStorage.getItem('ext_redirect_uri'),
          state: localStorage.getItem('ext_state'),
          responseType: localStorage.getItem('ext_response_type'),
        };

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
          // Clear any existing auth data (preserving extension intent)
          localStorage.clear();
          if (preservedExt.redirectUri) localStorage.setItem('ext_redirect_uri', preservedExt.redirectUri);
          if (preservedExt.state) localStorage.setItem('ext_state', preservedExt.state);
          if (preservedExt.responseType) localStorage.setItem('ext_response_type', preservedExt.responseType);
          
          // Store authentication data
          localStorage.setItem('authToken', token);
          resetFetchOnlineFlag();
          if (userId) {
            setUser(userId);
            addBreadcrumb('auth', 'SAML login success', { userId });
          }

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
            // Clear any existing auth data (preserving extension intent)
            localStorage.clear();
            if (preservedExt.redirectUri) localStorage.setItem('ext_redirect_uri', preservedExt.redirectUri);
            if (preservedExt.state) localStorage.setItem('ext_state', preservedExt.state);
            if (preservedExt.responseType) localStorage.setItem('ext_response_type', preservedExt.responseType);
            
            const user = JSON.parse(decodeURIComponent(userData));
            // Store authentication data
            localStorage.setItem('authToken', token);
            resetFetchOnlineFlag();
            const samlUserId = user?.id as string | undefined;
            if (samlUserId) {
              setUser(samlUserId);
              addBreadcrumb('auth', 'SAML login success', { userId: samlUserId });
            }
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
      // Check if login was initiated by the Chrome extension
      const extRedirectUri = localStorage.getItem('ext_redirect_uri');
      const extState = localStorage.getItem('ext_state') || '';
      const extResponseType = (localStorage.getItem('ext_response_type') || 'token').toLowerCase();

      if (extRedirectUri) {
        // Clear the intent keys to avoid reuse
        localStorage.removeItem('ext_redirect_uri');
        localStorage.removeItem('ext_state');
        localStorage.removeItem('ext_response_type');

        // Build a URL to our extension-bridge which will return the token via fragment
        const bridge = new URL(window.location.origin + '/auth/extension-bridge');
        bridge.searchParams.set('redirect_uri', extRedirectUri);
        if (extState) bridge.searchParams.set('state', extState);
        if (extResponseType) bridge.searchParams.set('response_type', extResponseType);

        // Immediate redirect to complete the extension flow
        window.location.replace(bridge.toString());
        return; // Stop further app navigation
      }

      // Mac app redirect — if login was initiated from the Mac app, return token via protocol URL (FR-003, FR-008)
      const macSource = localStorage.getItem('mac_app_source');
      if (macSource) {
        localStorage.removeItem('mac_app_source');
        window.location.replace('/auth/mac-bridge');
        return;
      }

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
            // Both onboarding and enrichment are done, go to Vivi
            window.location.replace('/vivi');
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
        <p className="text-xs font-medium text-foreground">Processing SAML authentication...</p>
        {authError ? (
          <p className="text-xs text-destructive">Error: {authError}</p>
        ) : (
          <p className="text-xs text-muted-foreground">Please wait while we set up your account.</p>
        )}
      </div>
    </div>
  );
}

export default SamlCallback;

