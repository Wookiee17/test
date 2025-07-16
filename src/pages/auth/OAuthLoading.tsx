import { useNavigate, useLocation } from 'react-router-dom';
import { useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Loader2 } from 'lucide-react';
import { trackEvent } from '@/utils/tracking';
import posthog from 'posthog-js';

export function OAuthLoading() {
  const navigate = useNavigate();
  const location = useLocation();
  const { email, isOnboardingDone, isEnrichmentDone } = location.state || {};

  useEffect(() => {
    // Track OAuth loading page view
    trackEvent({
      page: 'Auth',
      element: 'OAuthLoading',
      pageAction: 'View'
    });
    posthog.capture("oauth_loading_page_view", {
      email_domain: email?.split('@')[1]
    });

    // Redirect to Google OAuth
    window.location.href = 'https://accounts.google.com/o/oauth2/auth';
  }, []);

  return (
    <div className="flex flex-col items-center justify-center min-h-screen p-4">
      <div className="flex flex-col items-center gap-4">
        <Loader2 className="h-12 w-12 animate-spin text-primary" />
        <h2 className="text-2xl font-semibold">Redirecting to Google OAuth...</h2>
        <p className="text-muted-foreground">Please wait while we redirect you to Google's authentication page.</p>
      </div>
    </div>
  );
}
