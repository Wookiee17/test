import { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Loader2 } from 'lucide-react';
import { trackEvent } from '@/utils/tracking';
import {
  GoogleOAuthProvider,
  GoogleLogin,
  CredentialResponse,
} from "@react-oauth/google";
import { toast } from "@/components/ui/use-toast";
import { API_BASE_URL } from "@/lib/utils";
import { AuthLayout } from "@/components/auth/AuthLayout";
import { resetFetchOnlineFlag } from "@/api/agendaSession";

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
  }, [email]);

  
  const handleGoogleLogin = async (credentialResponse: CredentialResponse) => {
    setIsLoading(true);
    
    // Track Google login attempt
    trackEvent({
      page: 'Auth',
      element: 'GoogleOAuth',
      pageAction: 'Attempt'
    });
    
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
        resetFetchOnlineFlag();
        localStorage.setItem("orgId", data.orgId);
        localStorage.setItem("email", data.userEmail);
        localStorage.setItem("userId", data.userId);
        localStorage.setItem("isOnboardingDone", data.isOnboardingDone);
        localStorage.setItem("isEnrichmentDone", data.isEnrichmentDone);

        // Set timezone value (IANA timezone ID)
        const ianaTimezone = Intl.DateTimeFormat().resolvedOptions().timeZone;

        // Send timezone to the API
        try {
          const authToken = data.token.id;
          const timezoneResponse = await fetch(
            `${API_BASE_URL}/8D4196C7?settingId=019642f3-12a7-797f-a9fa-a05bf03bf60e&settingValue=${encodeURIComponent(ianaTimezone)}`,
            {
              method: "POST",
              headers: {
                "Content-Type": "application/json",
                authToken: authToken
              },
            }
          );

          if (!timezoneResponse.ok) {
            console.error("Failed to save timezone setting");
          }
        } catch (timezoneError) {
          console.error("Timezone setting error:", timezoneError);
        }

        // Mac app redirect — if login was initiated from the Mac app, return token via protocol URL (FR-003, FR-008)
        const macSource = localStorage.getItem('mac_app_source');
        if (macSource) {
          localStorage.removeItem('mac_app_source');
          navigate('/auth/mac-bridge', { replace: true });
          return;
        }

        // Check onboarding and enrichment status
        console.log(data.isOnboardingDone);
        console.log(data.isEnrichmentDone);
        if (data.isOnboardingDone == false) {
          // If onboarding is done, navigate to the onboarding form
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
            // If enrichment is done, navigate to vivi
            navigate("/vivi");
          } else {
            // If enrichment is not done, navigate to welcome page
            navigate("/auth/welcome");
          }
        }
      }
    } catch (error) {
      console.error("Google login error:", error);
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
    window.location.href = `${API_BASE_URL}/api/SAML/saml/login`;
  };

  return (
    <GoogleOAuthProvider clientId="335214504698-80fir65asb9joudt4tpi1h9rq6hke2mu.apps.googleusercontent.com">
      <AuthLayout>
        <div className="flex flex-col space-y-6">
          <div className="flex flex-col space-y-2 text-center">
            <h1 className="text-xs font-semibold tracking-tight">Google Authentication</h1>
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

