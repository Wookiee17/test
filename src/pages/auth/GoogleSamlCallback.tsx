import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { toast } from '@/components/ui/use-toast';

export function GoogleSamlCallback() {
  const navigate = useNavigate();

  useEffect(() => {
    const urlParams = new URLSearchParams(window.location.search);
    const success = urlParams.get('success');
    const token = urlParams.get('token');
    const orgId = urlParams.get('orgId');
    const isOnboardingDone = urlParams.get('isOnboardingDone');
    const isEnrichmentDone = urlParams.get('isEnrichmentDone');
    const userId = urlParams.get('userId');
    const userEmail = urlParams.get('userEmail');
    const name = urlParams.get('name');

    if (success === 'true' && token) {
      try {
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
        
        // Log successful authentication
        console.log('Google SAML authentication successful', {
          isOnboardingDone,
          isEnrichmentDone
        });
        
        // Show toast first
        toast({
          title: "Authentication successful",
          description: `Welcome${name ? `, ${name}` : ''}!`,
        });
        
        // Determine where to navigate based on onboarding status
        // Use setTimeout to ensure the toast is shown and localStorage is updated before navigation
        setTimeout(() => {
          if (isOnboardingDone === 'true') {
            if (isEnrichmentDone === 'true') {
              // Both onboarding and enrichment are done, go to dashboard
              window.location.href = '/dashboard';
            } else {
              // Onboarding is done but enrichment is not, go to welcome page
              window.location.href = '/auth/welcome';
            }
          } else {
            // Onboarding is not done, go to onboarding form
            window.location.href = '/auth/onboarding';
          }
        }, 500); // Small delay to ensure toast is shown and localStorage is updated
      } catch (e) {
        console.error('Error processing Google SAML callback:', e);
        toast({
          variant: "destructive",
          title: "Authentication error",
          description: "There was a problem processing your login. Please try again.",
        });
        // Use setTimeout to ensure the toast is shown before navigation
        setTimeout(() => {
          window.location.href = '/auth/login?error=google_saml_processing_error';
        }, 1000);
      }
    } else {
      console.error('Google SAML Auth error: Invalid or missing parameters');
      toast({
        variant: "destructive",
        title: "Authentication failed",
        description: "Missing or invalid authentication data. Please try again.",
      });
      // Use setTimeout to ensure the toast is shown before navigation
      setTimeout(() => {
        window.location.href = '/auth/login?error=google_saml_missing_data';
      }, 1000);
    }
  }, [navigate]);

  // Render a loading indicator while processing
  return (
    <div className="flex flex-col items-center justify-center h-screen bg-background">
      <div className="text-center space-y-4">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary mx-auto"></div>
        <p className="text-lg font-medium text-foreground">Processing Google SAML authentication...</p>
        <p className="text-sm text-muted-foreground">Please wait while we set up your account.</p>
      </div>
    </div>
  );
}

export default GoogleSamlCallback;
