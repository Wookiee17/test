import { useState, useEffect } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { AuthLayout } from "@/components/auth/AuthLayout";
import { OTPInput } from "@/components/ui/otp-input";
import { API_BASE_URL } from "@/lib/utils";
import { DateTime } from 'luxon';
import { trackEvent, identifyUser } from "@/utils/analytics";

export function Verify() {
  const navigate = useNavigate();
  const location = useLocation();
  const email = location.state?.email;
  const [isLoading, setIsLoading] = useState(false);
  const [otp, setOtp] = useState("");
  
  // Track verification page view
  useEffect(() => {
    trackEvent('auth_page_viewed', {
      page: 'verify',
      has_email: !!email,
      timestamp: new Date().toISOString()
    });
  }, [email]);

  useEffect(() => {
    const token = localStorage.getItem('authToken');
    if (token) {
      navigate('/dashboard');
    }
  }, [navigate]);

  useEffect(() => {
    if (!email) {
      navigate('/auth/login');
    }
  }, [email, navigate]);

  const handleVerify = async () => {
    if (otp.length !== 6) return;

    setIsLoading(true);
    
    // Track verification attempt
    trackEvent('verification_attempt', {
      email_domain: email?.split('@')[1],
      timestamp: new Date().toISOString()
    });
    try {
      const response = await fetch(`${API_BASE_URL}/D7A434C8`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ Email: email, Otp: otp })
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
        localStorage.setItem('orgId', data.orgId);
        localStorage.setItem('email', data.userEmail);
        localStorage.setItem('userId', data.userId);
        localStorage.setItem("isOnboardingDone", data.isOnboardingDone);
        localStorage.setItem("isEnrichmentDone", data.isEnrichmentDone);
        
        // Identify user in PostHog
        identifyUser(data.userId, {
          email: data.userEmail,
          name: data.name || '',
          org_id: data.orgId,
          is_onboarding_done: data.isOnboardingDone,
          is_enrichment_done: data.isEnrichmentDone
        });
        
        // Track successful verification
        trackEvent('verification_success', {
          email_domain: email?.split('@')[1],
          requires_onboarding: !data.isOnboardingDone,
          requires_enrichment: !data.isEnrichmentDone,
          timestamp: new Date().toISOString()
        });
        
        // Set timezone value directly for India (+5:30)
        const dt = DateTime.local();
        const offsetMinutes = dt.offset; // Offset in minutes (e.g., 330 for +05:30)
        const sign = offsetMinutes >= 0 ? '+' : '-';
        const hours = Math.floor(Math.abs(offsetMinutes) / 60)
          .toString()
          .padStart(2, '0');
        const minutes = (Math.abs(offsetMinutes) % 60).toString().padStart(2, '0');
        const formattedOffset = `${sign}${hours}:${minutes}`;
        
        // Send timezone to the API
        try {
          const authToken = data.token.id;
          const timezoneResponse = await fetch(`${API_BASE_URL}/8D4196C7?settingId=019642f3-12a7-797f-a9fa-a05bf03bf60e&settingValue=${formattedOffset}`, {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              "authToken": authToken,
              "Authorization": `Bearer ${authToken}`
            }
          });
          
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
          // If onboarding is not done, navigate to the onboarding form
          trackEvent('navigation', {
            destination: 'onboarding',
            source: 'verify',
            timestamp: new Date().toISOString()
          });
          
          navigate("/auth/onboarding", { 
            state: { 
              userData: { 
                email: data.userEmail,
                firstName: data.name || ""
              } 
            } 
          });
        } else {
          // If onboarding is not done, check enrichment status
          if (data.isEnrichmentDone) {
            // If enrichment is done, navigate to dashboard
            trackEvent('navigation', {
              destination: 'dashboard',
              source: 'verify',
              timestamp: new Date().toISOString()
            });
            navigate("/dashboard");
          } else {
            // If enrichment is not done, navigate to welcome page
            trackEvent('navigation', {
              destination: 'welcome',
              source: 'verify',
              timestamp: new Date().toISOString()
            });
            navigate("/auth/welcome");
          }
        }
      }
    } catch (error) {
      console.error("Verification error:", error);
      
      // Track verification error
      trackEvent('verification_error', {
        error_message: error instanceof Error ? error.message : "Unknown error",
        email_domain: email?.split('@')[1],
        timestamp: new Date().toISOString()
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleResendCode = async () => {
    // Track resend code attempt
    trackEvent('resend_code_attempt', {
      email_domain: email?.split('@')[1],
      timestamp: new Date().toISOString()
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
      trackEvent('resend_code_success', {
        email_domain: email?.split('@')[1],
        timestamp: new Date().toISOString()
      });
    } catch (error) {
      console.error("Resend error:", error);
      
      // Track resend error
      trackEvent('resend_code_error', {
        error_message: error instanceof Error ? error.message : "Unknown error",
        email_domain: email?.split('@')[1],
        timestamp: new Date().toISOString()
      });
    }
  };

  return (
    <AuthLayout>
      <div className="flex flex-col space-y-6">
        <div className="flex flex-col space-y-2 text-center">
          <h1 className="text-2xl font-semibold tracking-tight">
            Verification
          </h1>
          <p className="text-sm text-muted-foreground">
            Enter the 6-digit code sent to
            <br />
            {email}
          </p>
        </div>

        <div className="flex flex-col space-y-4">
          <OTPInput
            value={otp}
            onChange={setOtp}
            maxLength={6}
            disabled={isLoading}
          />

          <Button
            className="auth-button w-full"
            onClick={handleVerify}
            disabled={otp.length !== 6 || isLoading}
          >
            Verify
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
