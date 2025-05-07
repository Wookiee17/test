import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { AuthLayout } from "@/components/auth/AuthLayout";
import { Button } from "@/components/ui/button";
import { trackEvent, trackWelcomePage } from "@/utils/analytics";

export function WelcomePage() {
  const navigate = useNavigate();

  useEffect(() => {
    // Track welcome page view
    trackWelcomePage();
    
    // Check for token and clear it after showing welcome page
    // This ensures that refreshing the page will redirect to login
    const token = localStorage.getItem("authToken");
    if (!token) {
      // Track unauthorized access attempt
      trackEvent('unauthorized_access_attempt', {
        attempted_page: 'welcome',
        redirected_to: 'login',
        timestamp: new Date().toISOString()
      });
      navigate("/auth/login");
    } else {
      // Clear the auth token so refreshing redirects to login
      // This is intentional to ensure security and proper flow
      localStorage.removeItem("authToken");
      
      // Track token cleared event
      trackEvent('auth_token_cleared', {
        page: 'welcome',
        reason: 'security_flow',
        timestamp: new Date().toISOString()
      });
    }
  }, [navigate]);

  const handleContinue = () => {
    // Track navigation to dashboard
    trackEvent('navigation', {
      source: 'welcome',
      destination: 'dashboard',
      timestamp: new Date().toISOString()
    });
    navigate("/dashboard");
  };

  return (
    <AuthLayout>
      <div className="flex flex-col space-y-8 items-center text-center max-w-md mx-auto">
        <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center">
          <svg
            xmlns="http://www.w3.org/2000/svg"
            width="24"
            height="24"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="text-primary"
          >
            <path d="M12 22c5.523 0 10-4.477 10-10S17.523 2 12 2 2 6.477 2 12s4.477 10 10 10z" />
            <path d="m9 12 2 2 4-4" />
          </svg>
        </div>

        <div className="space-y-3">
          <h1 className="text-2xl font-semibold tracking-tight">
            Thanks for joining SalesLife!
          </h1>
          <p className="text-muted-foreground">
           You will receive an email once your SalesLife account is ready
          </p>
        </div>

        <div className="space-y-4 w-full">
          {/* <div className="bg-card rounded-lg p-4 border border-border">
            <div className="flex items-start space-x-3">
              <div className="mt-0.5">
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  width="18"
                  height="18"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className="text-primary"
                >
                  <path d="M12 22c5.523 0 10-4.477 10-10S17.523 2 12 2 2 6.477 2 12s4.477 10 10 10z" />
                  <path d="m9 12 2 2 4-4" />
                </svg>
              </div>
              <div className="text-left">
                <h3 className="font-medium">Your account is ready</h3>
                <p className="text-sm text-muted-foreground">
                  We're preparing your personalized dashboard
                </p>
              </div>
            </div>
          </div> */}

          <div className="bg-card rounded-lg p-4 border border-border">
            <div className="flex items-start space-x-3">
              <div className="mt-0.5">
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  width="18"
                  height="18"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className="text-primary"
                >
                  <circle cx="12" cy="12" r="10" />
                  <path d="M12 16v-4" />
                  <path d="M12 8h.01" />
                </svg>
              </div>
              <div className="text-left">
                <h3 className="font-medium">Data enrichment in progress</h3>
                <p className="text-sm text-muted-foreground">
                  We're gathering insights for your sales targets.
                  
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* <Button
          onClick={handleContinue}
          className="auth-button w-full"
        >
          Continue to Dashboard
        </Button> */}
      </div>
    </AuthLayout>
  );
}
