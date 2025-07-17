import { useNavigate, useLocation } from 'react-router-dom';
import { useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Loader2 } from 'lucide-react';
import { trackEvent } from '@/utils/tracking';
import posthog from 'posthog-js';

export function SamlLoading() {
  const navigate = useNavigate();
  const location = useLocation();
  const { email, isOnboardingDone, isEnrichmentDone } = location.state || {};

  useEffect(() => {
    // Track SAML loading page view
    trackEvent({
      page: 'Auth',
      element: 'SamlLoading',
      pageAction: 'View'
    });
    posthog.capture("saml_loading_page_view", {
      email_domain: email?.split('@')[1]
    });

    // Redirect to SAML IdP
    window.location.href = `https://saleslifeprod-c3fbe4ahcygbfjg7.northeurope-01.azurewebsites.net/api/SAML/saml/login?email=${encodeURIComponent(email)}`;
  }, []);

  return (
    <div className="flex flex-col items-center justify-center min-h-screen p-4">
      <div className="flex flex-col items-center gap-4">
        <Loader2 className="h-12 w-12 animate-spin text-primary" />
        <h2 className="text-2xl font-semibold">Redirecting to SAML authentication...</h2>
        <p className="text-muted-foreground">Please wait while we redirect you to your organization's SAML provider.</p>
      </div>
    </div>
  );
}
