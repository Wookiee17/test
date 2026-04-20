import { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { trackEvent } from "@/utils/tracking";
import {
  GoogleOAuthProvider,
  GoogleLogin,
  CredentialResponse,
} from "@react-oauth/google";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormMessage,
} from "@/components/ui/form";
import { AuthLayout } from "@/components/auth/AuthLayout";
import { API_BASE_URL } from "@/lib/utils";
import { toast } from "@/components/ui/use-toast";
import { resetFetchOnlineFlag } from "@/api/agendaSession";

const emailSchema = z.object({
  email: z.string().email("Please enter a valid email address"),
});

type EmailFormData = z.infer<typeof emailSchema>;

export function Login() {
  const navigate = useNavigate();
  const [isLoading, setIsLoading] = useState(false);
  
  // Track page view with additional context
  useEffect(() => {
    trackEvent({
      page: 'Auth',
      element: 'Login',
      pageAction: 'View'
    });
  }, []);

  // T006: Detect ?source=mac_app and persist intent in localStorage (FR-001)
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    if (params.get('source') === 'mac_app') {
      localStorage.setItem('mac_app_source', 'true');
    }
  }, []);

  // T007: Fast path — if already authenticated, route to mac-bridge or web dashboard (FR-010)
  useEffect(() => {
    const token = localStorage.getItem("authToken");
    if (token) {
      const macSource = localStorage.getItem('mac_app_source');
      if (macSource) {
        navigate("/auth/mac-bridge", { replace: true });
      } else {
        navigate("/vivi");
      }
    }
  }, [navigate]);

  const emailInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    // Focus the email input when the component mounts
    if (emailInputRef.current) {
      emailInputRef.current.focus();
    }
  }, []);

  const form = useForm<EmailFormData>({
    resolver: zodResolver(emailSchema),
    defaultValues: {
      email: "",
    },
  });

  const onSubmit = async (data: EmailFormData) => {
    setIsLoading(true);
    
    // Track email login attempt
    trackEvent({
      page: 'Auth',
      element: 'EmailLogin',
      pageAction: 'Attempt'
    });
    
    try {
      // First call the new API to determine authentication type
      const authTypeResponse = await fetch(`${API_BASE_URL}/24018B49?email=${encodeURIComponent(data.email)}`);
      if (!authTypeResponse.ok) {
        throw new Error("Failed to determine authentication type");
      }
      
      const authType = await authTypeResponse.text();
      
      switch (authType.toLowerCase()) {
        case 'default': {
          // Continue with existing OTP flow
          const response = await fetch(`${API_BASE_URL}/DF083EE3`, {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
            },
            body: JSON.stringify({ Email: data.email }),
          });

          if (!response.ok) {
            if (response.status === 400) {
              toast({
                variant: "destructive",
                title: "Error",
                description: "Your account is locked. Please contact your admin",
              });
              return;
            }
            
            const errorData = await response.json().catch(() => ({}));
            const errorMessage =
              errorData.message ||
              errorData.error ||
              errorData.error_description ||
              (typeof errorData === "string" ? errorData : "Failed to send OTP");

            toast({
              variant: "destructive",
              title: "Authentication Error",
              description: errorMessage,
            });
            throw new Error(errorMessage);
          }
          // Track successful email verification request
          trackEvent({
            page: 'Auth',
            element: 'EmailLogin',
            pageAction: 'VerificationSent'
          });
          
          navigate("/auth/verify", { state: { email: data.email } });
          break;
        }

        case 'saml': {
          // Navigate to SAML loading page
          navigate("/auth/saml-loading", { 
            state: { 
              email: data.email,
              isOnboardingDone: false,
              isEnrichmentDone: false
            }
          });
          break;
        }

        case 'oauth': {
          // Navigate to OAuth loading page
          navigate("/auth/oauth-loading", { 
            state: { 
              email: data.email,
              isOnboardingDone: false,
              isEnrichmentDone: false
            }
          });
          break;
        }

        default: {
          throw new Error(`Unknown authentication type: ${authType}`);
        }
      }
    } catch (error) {
      console.error("Login error:", error);
      
      // Track login error
      trackEvent({
        page: 'Auth',
        element: 'EmailLogin',
        pageAction: 'Error'
      });

      toast({
        variant: "destructive",
        title: "Authentication Error",
        description: error instanceof Error ? error.message : "An error occurred. Please try again.",
      });
    } finally {
      setIsLoading(false);
    }
  };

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

        // Check onboarding and enrichment status
        console.log(data.isOnboardingDone);
        console.log(data.isEnrichmentDone);
        // NOTE: Original onboarding/enrichment gating preserved for reference.
        // Keeping it commented out as per request to bypass these checks.
        //
        // if (data.isOnboardingDone == false) {
        //   // If onboarding is done, navigate to the onboarding form
        //   navigate("/auth/onboarding", { 
        //     state: { 
        //       userData: { 
        //         email: data.userEmail,
        //         firstName: data.userEmail || ""
        //       } 
        //     } 
        //   });
        // } else {
        //   // If onboarding is not done, check enrichment status
        //   if (data.isEnrichmentDone) {
        //     // If enrichment is done, navigate to vivi
        //     navigate("/vivi");
        //   } else {
        //     // If enrichment is not done, navigate to welcome page
        //     navigate("/auth/welcome");
        //   }
        // }
        // Always navigate to vivi regardless of onboarding/enrichment flags
        navigate("/vivi");
      }
    } catch (error) {
      console.error("Google login error:", error);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <GoogleOAuthProvider clientId="335214504698-80fir65asb9joudt4tpi1h9rq6hke2mu.apps.googleusercontent.com">
      <AuthLayout>
        <div className="flex flex-col space-y-6">
          <div className="flex flex-col space-y-2 text-center">
            <h1 className="text-xs font-semibold tracking-tight">Sign in</h1>
            {/* <p className="text-xs text-muted-foreground">
              Enter your email to receive a verification code
            </p> */}
          </div>

          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
              <FormField
                control={form.control}
                name="email"
                render={({ field }) => (
                  <FormItem>
                    <FormControl>
                      <Input
                        ref={emailInputRef}
                        placeholder="name@example.com"
                        type="email"
                        autoCapitalize="none"
                        autoComplete="email"
                        autoCorrect="off"
                        disabled={isLoading}
                        className="auth-input"
                        autoFocus
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <Button
                className="auth-button w-full "
                type="submit"
                disabled={isLoading}
              >
                {isLoading ? (
                  <>
                    <svg
                      className="animate-spin -ml-1 mr-2 h-4 w-4 text-white"
                      xmlns="http://www.w3.org/2000/svg"
                      fill="none"
                      viewBox="0 0 24 24"
                    >
                      <circle
                        className="opacity-25"
                        cx="12"
                        cy="12"
                        r="10"
                        stroke="currentColor"
                        strokeWidth="4"
                      />
                      <path
                        className="opacity-75"
                        fill="currentColor"
                        d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"
                      />
                    </svg>
                    Loading...
                  </>
                ) : (
                  "Continue with Email"
                )}
              </Button>
            </form>
          </Form>

          <div className="relative">
            <div className="absolute inset-0 flex items-center">
              <span className="w-full border-t border-teams-divider" />
            </div>
            {/* <div className="relative flex justify-center text-xs">
              <span className="px-2 text-muted-foreground">
                Or continue with
              </span>
            </div> */}
          </div>

          {/* <div className="flex flex-col items-center space-y-4">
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
            <Button
              variant="outline"
              className="w-[320px]"
              onClick={() => {
                // Track SAML login attempt
                trackEvent({
                  page: 'Auth',
                  element: 'GoogleSAML',
                  pageAction: 'Attempt'
                });
                
                // Redirect to the SAML IdP
                window.location.href = "https://prod.main.saleslife.ai/api/SAML/saml/login";
              }}
              disabled={isLoading}
            >
              Sign in with Google SAML
            </Button>
          </div> */}
        </div>
      </AuthLayout>
    </GoogleOAuthProvider>
  );
}

