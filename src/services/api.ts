
// Mock API service for authentication flows

// Types
export type EmailRequestResponse = {
    success: boolean;
    message: string;
    emailSent: boolean;
  };
  
  export type VerifyOTPResponse = {
    success: boolean;
    message: string;
    token?: string;
    user?: {
      id: string;
      email: string;
      name?: string;
    };
  };
  
  // Simulated API delay
  const simulateApiDelay = (ms: number = 1000) => new Promise(resolve => setTimeout(resolve, ms));
  
  // Authentication API
  export const authApi = {
    // Request OTP to be sent to email
    requestOTP: async (email: string): Promise<EmailRequestResponse> => {
      await simulateApiDelay(1500);
      
      // Simulate validation error for specific test case
      if (email === "error@example.com") {
        return {
          success: false,
          message: "Unable to send verification code. Please try again.",
          emailSent: false
        };
      }
      
      // Successful response
      return {
        success: true,
        message: "Verification code sent successfully",
        emailSent: true
      };
    },
    
    // Verify the OTP code
    verifyOTP: async (email: string, otp: string): Promise<VerifyOTPResponse> => {
      await simulateApiDelay(1500);
      
      // Simulate invalid OTP
      if (otp === "000000") {
        return {
          success: false,
          message: "Invalid verification code. Please try again."
        };
      }
      
      // Successful verification
      return {
        success: true,
        message: "Verification successful",
        token: "mock-jwt-token-" + Math.random().toString(36).substring(2),
        user: {
          id: "user-" + Math.random().toString(36).substring(2),
          email,
          name: email.split('@')[0]
        }
      };
    }
  };
  