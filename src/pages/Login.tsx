   
// import { useState } from "react";
// import { AuthLayout } from "@/components/auth/AuthLayout";
// import { EmailForm } from "@/components/auth/EmailForm";
// import { OTPForm } from "@/components/auth/OTPForm";
// import { SuccessView } from "@/components/auth/SuccessView";

// // Authentication flow states
// type AuthState = "EMAIL" | "OTP" | "SUCCESS";

// const Index = () => {
//   const [authState, setAuthState] = useState<AuthState>("EMAIL");
//   const [email, setEmail] = useState("");

//   const handleEmailSubmit = (email: string) => {
//     setEmail(email);
//     setAuthState("OTP");
//   };

//   const handleOTPSuccess = () => {
//     setAuthState("SUCCESS");
//   };

//   const handleBack = () => {
//     setAuthState("EMAIL");
//   };

//   return (
//     <AuthLayout>
//       {authState === "EMAIL" && <EmailForm onSuccess={handleEmailSubmit} />}
      
//       {authState === "OTP" && (
//         <OTPForm
//           email={email}
//           onSuccess={handleOTPSuccess}
//           onBack={handleBack}
//         />
//       )}
      
//       {authState === "SUCCESS" && <SuccessView />}
//     </AuthLayout>
//   );
// };

// export default Index;
