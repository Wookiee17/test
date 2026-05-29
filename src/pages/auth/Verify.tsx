import { useState, useEffect } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { AuthLayout } from "@/components/auth/AuthLayout";
import { OTPInput } from "@/components/ui/otp-input";
import { API_BASE_URL } from "@/lib/utils";
import { trackEvent } from "@/utils/tracking";
import { useToast } from "@/hooks/use-toast";
import { resetFetchOnlineFlag } from "@/api/agendaSession";
import { setUser, addBreadcrumb } from "@/utils/errorTracking";

export function Verify() {
  const navigate = useNavigate();
  const location = useLocation();
  const email = location.state?.email;
  const [isLoading, setIsLoading] = useState(false);
  const [otp, setOtp] = useState("");
  const { toast } = useToast();

  // Handle OTP change and auto-verify when 6 digits are entered
  const handleOtpChange = (value: string) => {
    console.log("value: " + value);
    console.log("Value length: " + value.length);
    console.log("otp length: " + otp.length);
    console.log("isLoading: " + isLoading);

    // Set the OTP state
    setOtp(value);

    // Check if this is a complete 6-digit OTP
    if (value.length === 6 && !isLoading) {
      // Call handleVerify directly
      handleVerify(value);
    }
  };

  // Track verification page view
  useEffect(() => {
    trackEvent({
      page: 'Auth',
      element: 'Verify',
      pageAction: 'View'
    });
  }, [email]);

  useEffect(() => {
    const token = localStorage.getItem('authToken');
    if (token) {
      navigate('/vivi');
    }
  }, [navigate]);

  useEffect(() => {
    if (!email) {
      navigate('/auth/login');
    }
  }, [email, navigate]);

  const handleVerify = async (otpValue: string) => {
    // We need to get the current OTP value from state
    // This is safe because React batches state updates with event handlers
    console.log("handleVerify otp length: " + otpValue.length);
    console.log("otp: " + otpValue);
    if (otpValue.length !== 6) return;

    setIsLoading(true);
    addBreadcrumb('auth', 'OTP verification attempt');

    // Track verification attempt
    trackEvent({
      page: 'Auth',
      element: 'Verify',
      pageAction: 'Attempt'
    });
    try {
      const response = await fetch(`${API_BASE_URL}/D7A434C8`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ Email: email, Otp: otpValue })
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.message || "Failed to verify OTP");
      }

      const data = await response.json();

      if (data.message === "Booking is required!") {
        // Handle booking required case
        console.log("Booking required");
      } else {
        localStorage.setItem('authToken', data.token.id);
        resetFetchOnlineFlag();
        setUser(data.userId);
        addBreadcrumb('auth', 'Login success', { userId: data.userId });
        localStorage.setItem('orgId', data.orgId);
        localStorage.setItem('email', data.userEmail);
        localStorage.setItem('userId', data.userId);
        if (typeof data.name === 'string' && data.name.trim()) {
          localStorage.setItem('userName', data.name);
        }
        if (typeof data.linkedinUrl === 'string' && data.linkedinUrl.trim()) {
          localStorage.setItem('linkedInUrl', data.linkedinUrl);
        }
        localStorage.setItem("isOnboardingDone", data.isOnboardingDone);
        localStorage.setItem("isEnrichmentDone", data.isEnrichmentDone);

        // Track successful verification (pass token explicitly to avoid timing issues)
        trackEvent({
          page: 'Auth',
          element: 'Verify',
          pageAction: 'Success',
          userId: data.userId,
          customerId: data.orgId,
          authToken: data.token.id,
        });

        // Set timezone value (IANA timezone ID)
        const ianaTimezone = Intl.DateTimeFormat().resolvedOptions().timeZone;

        // Send timezone to the API
        try {
          const authToken = data.token.id;
          const timezoneResponse = await fetch(`${API_BASE_URL}/8D4196C7?settingId=019642f3-12a7-797f-a9fa-a05bf03bf60e&settingValue=${encodeURIComponent(ianaTimezone)}`, {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              "authToken": authToken
            }
          });

          if (!timezoneResponse.ok) {
            console.error("Failed to save timezone setting");
          }
        } catch (timezoneError) {
          console.error("Timezone setting error:", timezoneError);
        }

        // Original onboarding/enrichment gating preserved for reference (commented out)
        // if (data.isOnboardingDone == false) {
        //   // If onboarding is not done, navigate to the onboarding form
        //   trackEvent({
        //     page: 'Auth',
        //     element: 'Verify',
        //     pageAction: 'NavigateToOnboarding'
        //   });
        //   navigate("/auth/onboarding", { 
        //     state: { 
        //       userData: { 
        //         email: data.userEmail,
        //         firstName: data.name || ""
        //       } 
        //     } 
        //   });
        // } else {
        //   if (data.isEnrichmentDone) {
        //     // If enrichment is done, navigate to dashboard
        //     trackEvent({
        //       page: 'Auth',
        //       element: 'Verify',
        //       pageAction: 'NavigateToVivi'
        //     });
        //     navigate("/vivi");
        //   } else {
        //     // If enrichment is not done, navigate to welcome page
        //     trackEvent({
        //       page: 'Auth',
        //       element: 'Verify',
        //       pageAction: 'NavigateToWelcome'
        //     });
        //     navigate("/auth/welcome");
        //   }
        // }
        // If login was initiated by the Chrome extension, return token immediately
        const extRedirectUri = localStorage.getItem('ext_redirect_uri');
        const extState = localStorage.getItem('ext_state') || '';
        const extResponseType = (localStorage.getItem('ext_response_type') || 'token').toLowerCase();

        if (extRedirectUri) {
          // Clear intent keys to avoid reuse
          localStorage.removeItem('ext_redirect_uri');
          localStorage.removeItem('ext_state');
          localStorage.removeItem('ext_response_type');

          const bridge = new URL(window.location.origin + '/auth/extension-bridge');
          bridge.searchParams.set('redirect_uri', extRedirectUri);
          if (extState) bridge.searchParams.set('state', extState);
          if (extResponseType) bridge.searchParams.set('response_type', extResponseType);

          window.location.replace(bridge.toString());
          return; // stop normal navigation
        }

        // Mac app redirect — if login was initiated from the Mac app, return token via protocol URL (FR-003, FR-008)
        const macSource = localStorage.getItem('mac_app_source');
        if (macSource) {
          localStorage.removeItem('mac_app_source');
          navigate('/auth/mac-bridge', { replace: true });
          return;
        }

        // Always navigate to dashboard regardless of onboarding/enrichment flags
        console.log(data.isOnboardingDone);
        console.log(data.isEnrichmentDone);
        trackEvent({
          page: 'Auth',
          element: 'Verify',
          pageAction: 'NavigateToVivi',
          authToken: data.token.id,
        });
        navigate("/vivi");
      }
    } catch (error) {
      console.error("Verification error:", error);
      addBreadcrumb('auth', 'Login failed', { error: error instanceof Error ? error.message : String(error) });

      // Track verification error
      trackEvent({
        page: 'Auth',
        element: 'Verify',
        pageAction: 'Error'
      });

      // Show error toast to user
      toast({
        variant: "destructive",
        title: "Verification Failed",
        description: error instanceof Error ? error.message : "Invalid or expired OTP. Please try again.",
      });

      // Clear the OTP input so user can try again
      setOtp("");
    } finally {
      setIsLoading(false);
    }
  };

  const handleResendCode = async () => {
    // Track resend code attempt
    trackEvent({
      page: 'Auth',
      element: 'Verify',
      pageAction: 'ResendAttempt'
    });

    try {
      const response = await fetch(`${API_BASE_URL}/DF083EE3`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ Email: email }),
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.message || "Failed to resend OTP");
      }

      // Track successful resend
      trackEvent({
        page: 'Auth',
        element: 'Verify',
        pageAction: 'ResendSuccess'
      });
    } catch (error) {
      console.error("Resend error:", error);

      // Track resend error
      trackEvent({
        page: 'Auth',
        element: 'Verify',
        pageAction: 'ResendError'
      });
    }
  };

  return (
    <AuthLayout>
      <div className="flex flex-col space-y-6">
        <div className="flex flex-col space-y-2 text-center">
          <h1 className="text-xs font-semibold tracking-tight">
            Verification
          </h1>
          <p className="text-xs text-muted-foreground">
            Enter the 6-digit code sent to
            <br />
            {email}
          </p>
        </div>

        <div className="flex flex-col space-y-4">
          <OTPInput
            value={otp}
            onChange={handleOtpChange}
            maxLength={6}
            disabled={isLoading}
          />

          <Button
            className="auth-button w-full"
            onClick={() => handleVerify(otp)}
            disabled={otp.length !== 6 || isLoading}
          >
            {isLoading ? (
              <>
                <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
                Verifying...
              </>
            ) : (
              'Verify'
            )}
          </Button>
        </div>

        <div className="flex items-center justify-center">
          <Button
            variant="link"
            className="auth-link text-sm"
            onClick={handleResendCode}
            disabled={isLoading}
          >
            Resend code
          </Button>
        </div>

        <Button
          variant="link"
          className="auth-link text-sm"
          onClick={() => navigate("/auth/login")}
          disabled={isLoading}
        >
          ← Back to sign in
        </Button>
      </div>
    </AuthLayout>
  );
}

