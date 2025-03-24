import { useState, useEffect } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { AuthLayout } from "@/components/auth/AuthLayout";
import { OTPInput } from "@/components/ui/otp-input";
import { API_BASE_URL } from "@/lib/utils";

export function Verify() {
  const navigate = useNavigate();
  const location = useLocation();
  const email = location.state?.email;
  const [isLoading, setIsLoading] = useState(false);
  const [otp, setOtp] = useState("");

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
        navigate("/dashboard");
      }
    } catch (error) {
      console.error("Verification error:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleResendCode = async () => {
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
    } catch (error) {
      console.error("Resend error:", error);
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
