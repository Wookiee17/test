import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { DateTime } from 'luxon';
import { zodResolver } from "@hookform/resolvers/zod";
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

const emailSchema = z.object({
  email: z.string().email("Please enter a valid email address"),
});

type EmailFormData = z.infer<typeof emailSchema>;

export function Login() {
  const navigate = useNavigate();
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    const token = localStorage.getItem("authToken");
    if (token) {
      navigate("/dashboard");
    }
  }, [navigate]);

  const form = useForm<EmailFormData>({
    resolver: zodResolver(emailSchema),
    defaultValues: {
      email: "",
    },
  });

  const onSubmit = async (data: EmailFormData) => {
    setIsLoading(true);
    try {
      const response = await fetch(`${API_BASE_URL}/DF083EE3`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ Email: data.email }),
      });

      if (!response.ok) {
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
      navigate("/auth/verify", { state: { email: data.email } });
    } catch (error) {
      console.error("Login error:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleGoogleLogin = async (credentialResponse: CredentialResponse) => {
    setIsLoading(true);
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
            navigate("/dashboard");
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

  return (
    <GoogleOAuthProvider clientId="335214504698-80fir65asb9joudt4tpi1h9rq6hke2mu.apps.googleusercontent.com">
      <AuthLayout>
        <div className="flex flex-col space-y-6">
          <div className="flex flex-col space-y-2 text-center">
            <h1 className="text-2xl font-semibold tracking-tight">Sign in</h1>
            <p className="text-sm text-muted-foreground">
              Enter your email to receive a verification code
            </p>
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
                        placeholder="name@example.com"
                        type="email"
                        autoCapitalize="none"
                        autoComplete="email"
                        autoCorrect="off"
                        disabled={isLoading}
                        className="auth-input"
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
                Continue with Email
              </Button>
            </form>
          </Form>

          <div className="relative">
            <div className="absolute inset-0 flex items-center">
              <span className="w-full border-t border-teams-divider" />
            </div>
            <div className="relative flex justify-center text-xs uppercase">
              <span className="bg-background px-2 text-muted-foreground">
                Or continue with
              </span>
            </div>
          </div>

          <div className="flex justify-center">
            <div className="w-full flex justify-center items-center">
              <div style={{ width: '100%', maxWidth: '320px', margin: '0 auto' }}>
                <GoogleLogin
                  onSuccess={handleGoogleLogin}
                  onError={() => {
                    console.error("Google Login Failed");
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
                  width="100%"
                  context="signin"
                  ux_mode="popup"
                />
              </div>
            </div>
          </div>
        </div>
      </AuthLayout>
    </GoogleOAuthProvider>
  );
}
