import { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Loader2 } from 'lucide-react';
import { trackEvent } from '@/utils/tracking';
import posthog from 'posthog-js';
import { DateTime } from 'luxon';
import {
  GoogleOAuthProvider,
  GoogleLogin,
  CredentialResponse,
} from "@react-oauth/google";
import { toast } from "@/components/ui/use-toast";
import { API_BASE_URL } from "@/lib/utils";
import { AuthLayout } from "@/components/auth/AuthLayout";

export function OAuthLoading() {
  const navigate = useNavigate();
  const location = useLocation();
  const { email } = location.state || {};
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    // Track OAuth loading page view
    trackEvent({
      page: 'Auth',
      element: 'OAuthLoading',
      pageAction: 'View'
    });
    if (email) {
      posthog.capture("oauth_loading_page_view", {
        email_domain: email.split('@')[1]
      });
    }
  }, [email]);

  
  const handleGoogleLogin = async (credentialResponse: CredentialResponse) => {
    setIsLoading(true);
    
    // Track Google login attempt
    trackEvent({
      page: 'Auth',
      element: 'GoogleOAuth',
      pageAction: 'Attempt'
    });
    // Track Google login attempt
    posthog.capture("google_login_attempt");
    
    try {
      console.log(credentialResponse);

      // Decode the JWT token to get user information
      const decodedToken = JSON.parse(
        atob(credentialResponse.credential.split(".")[1])
      );
      console.log("Decoded token:", decodedToken);

      // Get user email from the decoded token
      const userEmail = decodedToken.email;
      console.log("User email:", userEmail);

      // Send the ID token to your backend for verification
      const response = await fetch(`${API_BASE_URL}/2A75A120`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          Email: userEmail,
        }),
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        console.log(errorData);

        // Extract the error message from the response
        // The API might return the error in different formats
        const errorMessage =
          errorData.message ||
          errorData.error ||
          errorData.error_description ||
          (typeof errorData === "string"
            ? errorData
            : "Google authentication failed");

        toast({
          variant: "destructive",
          title: "Authentication Error",
          description: errorMessage,
        });
        throw new Error(errorMessage);
      }

      const data = await response.json();

      if (data.message === "Booking is required!") {
        // Handle booking required case
        console.log("Booking required");
      } else {
        localStorage.setItem("authToken", data.token.id);
        localStorage.setItem("orgId", data.orgId);
        localStorage.setItem("email", data.userEmail);
        localStorage.setItem("userId", data.userId);
        localStorage.setItem("isOnboardingDone", data.isOnboardingDone);
        localStorage.setItem("isEnrichmentDone", data.isEnrichmentDone);

        // Set timezone value
        const dt = DateTime.local();
        const offsetMinutes = dt.offset; // Offset in minutes
        const sign = offsetMinutes >= 0 ? "+" : "-";
        const hours = Math.floor(Math.abs(offsetMinutes) / 60)
          .toString()
          .padStart(2, "0");
        const minutes = (Math.abs(offsetMinutes) % 60)
          .toString()
          .padStart(2, "0");
        const formattedOffset = `${sign}${hours}:${minutes}`;

        // Send timezone to the API
        try {
          const authToken = data.token.id;
          const timezoneResponse = await fetch(
            `${API_BASE_URL}/8D4196C7?settingId=019642f3-12a7-797f-a9fa-a05bf03bf60e&settingValue=${formattedOffset}`,
            {
              method: "POST",
              headers: {
                "Content-Type": "application/json",
                authToken: authToken,
                Authorization: `Bearer ${authToken}`,
              },
            }
          );

          if (!timezoneResponse.ok) {
            console.error("Failed to save timezone setting");
          }
        } catch (timezoneError) {
          console.error("Timezone setting error:", timezoneError);
        }

        // Check onboarding and enrichment status
        console.log(data.isOnboardingDone);
        console.log(data.isEnrichmentDone);
        if (data.isOnboardingDone == false) {
          // If onboarding is done, navigate to the onboarding form
          posthog.capture("google_login_success", {
            requires_onboarding: true,
            email_domain: data.userEmail.split('@')[1]
          });
          navigate("/auth/onboarding", { 
            state: { 
              userData: { 
                email: data.userEmail,
                firstName: data.userEmail || ""
              } 
            } 
          });
        } else {
          // If onboarding is not done, check enrichment status
          if (data.isEnrichmentDone) {
            // If enrichment is done, navigate to dashboard
            posthog.capture("google_login_success", {
              requires_onboarding: false,
              requires_enrichment: false,
              email_domain: data.userEmail.split('@')[1]
            });
            navigate("/dashboard");
          } else {
            // If enrichment is not done, navigate to welcome page
            posthog.capture("google_login_success", {
              requires_onboarding: false,
              requires_enrichment: true,
              email_domain: data.userEmail.split('@')[1]
            });
            navigate("/auth/welcome");
          }
        }
      }
    } catch (error) {
      console.error("Google login error:", error);
      
      // Track Google login error
      posthog.capture("google_login_error", {
        error_message: error instanceof Error ? error.message : "Unknown error"
      });
    } finally {
      setIsLoading(false);
    }
  };
  // Handle Google SAML login
  const handleGoogleSamlLogin = () => {
    // Track SAML login attempt
    trackEvent({
      page: 'Auth',
      element: 'GoogleSAML',
      pageAction: 'Attempt'
    });
    
    // Redirect to the SAML IdP
    window.location.href = "https://saleslifeprod-c3fbe4ahcygbfjg7.northeurope-01.azurewebsites.net/api/SAML/saml/login";
  };

  return (
    <GoogleOAuthProvider clientId="335214504698-80fir65asb9joudt4tpi1h9rq6hke2mu.apps.googleusercontent.com">
      <AuthLayout>
        <div className="flex flex-col space-y-6">
          <div className="flex flex-col space-y-2 text-center">
            <h1 className="text-2xl font-semibold tracking-tight">Google Authentication</h1>
          </div>

          <div className="flex flex-col items-center space-y-4">
            <GoogleLogin
              onSuccess={handleGoogleLogin}
              onError={() => {
                console.error("Google Login Failed");
                
                // Track Google login error
                trackEvent({
                  page: 'Auth',
                  element: 'GoogleOAuth',
                  pageAction: 'Error'
                });
                
                toast({
                  variant: "destructive",
                  title: "Authentication Error",
                  description:
                    "Google authentication failed. Please try again.",
                });
              }}
              useOneTap={false}
              theme="outline"
              size="large"
              text="continue_with"
              shape="rectangular"
              width="320px"
              context="signin"
              ux_mode="popup"
            />
          </div>
          
          <Button
            variant="ghost"
            className="mt-4"
            onClick={() => navigate("/login")}
            disabled={isLoading}
          >
            Back to Login
          </Button>
        </div>
      </AuthLayout>
    </GoogleOAuthProvider>
  );
}
