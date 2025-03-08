
// import { useState, useRef, useEffect } from "react";
// import { Lock, ArrowLeft } from "lucide-react";
// import { authApi } from "@/services/api";
// import { toast } from "@/hooks/use-toast";

// interface OTPFormProps {
//   email: string;
//   onSuccess: () => void;
//   onBack: () => void;
// }

// export function OTPForm({ email, onSuccess, onBack }: OTPFormProps) {
//   const [isLoading, setIsLoading] = useState(false);
//   const [otp, setOTP] = useState<string[]>(Array(6).fill(""));
//   const inputRefs = useRef<(HTMLInputElement | null)[]>([]);
  
//   // Focus the first input on mount
//   useEffect(() => {
//     if (inputRefs.current[0]) {
//       inputRefs.current[0].focus();
//     }
//   }, []);
  
//   const handleChange = (value: string, index: number) => {
//     // Allow only numbers
//     if (!/^\d*$/.test(value)) return;
    
//     // Update the OTP state
//     const newOTP = [...otp];
//     newOTP[index] = value;
//     setOTP(newOTP);
    
//     // Move to next input if current input is filled
//     if (value && index < 5 && inputRefs.current[index + 1]) {
//       inputRefs.current[index + 1].focus();
//     }
//   };
  
//   const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>, index: number) => {
//     // Move to previous input on backspace if current input is empty
//     if (e.key === "Backspace" && !otp[index] && index > 0 && inputRefs.current[index - 1]) {
//       inputRefs.current[index - 1].focus();
//     }
//   };
  
//   const handlePaste = (e: React.ClipboardEvent<HTMLInputElement>) => {
//     e.preventDefault();
//     const pastedData = e.clipboardData.getData("text/plain").trim();
    
//     // Check if pasted content is a 6-digit number
//     if (/^\d{6}$/.test(pastedData)) {
//       const newOTP = pastedData.split("");
//       setOTP(newOTP);
      
//       // Focus the last input
//       if (inputRefs.current[5]) {
//         inputRefs.current[5].focus();
//       }
//     }
//   };
  
//   const handleSubmit = async (e: React.FormEvent) => {
//     e.preventDefault();
    
//     const otpString = otp.join("");
    
//     // Validate complete OTP
//     if (otpString.length !== 6) {
//       toast({
//         title: "Error",
//         description: "Please enter all 6 digits of the verification code",
//         variant: "destructive",
//       });
//       return;
//     }
    
//     try {
//       setIsLoading(true);
//       const response = await authApi.verifyOTP(email, otpString);
      
//       if (response.success) {
//         toast({
//           title: "Success",
//           description: "You have successfully signed in",
//         });
//         onSuccess();
//       } else {
//         toast({
//           title: "Error",
//           description: response.message,
//           variant: "destructive",
//         });
        
//         // Clear OTP on error
//         setOTP(Array(6).fill(""));
//         if (inputRefs.current[0]) {
//           inputRefs.current[0].focus();
//         }
//       }
//     } catch (error) {
//       toast({
//         title: "Error",
//         description: "Something went wrong. Please try again.",
//         variant: "destructive",
//       });
//     } finally {
//       setIsLoading(false);
//     }
//   };

//   return (
//     <div className="animate-fade-in">
//       <div className="mb-6 text-center">
//         <h1 className="text-2xl font-bold tracking-tight">Verification</h1>
//         <p className="mt-2 text-muted-foreground">
//           Enter the 6-digit code sent to <span className="font-medium">{email}</span>
//         </p>
//       </div>

//       <form onSubmit={handleSubmit} className="space-y-6">
//         <div className="form-section">
//           <label htmlFor="otp-1" className="label-text">
//             Verification code
//           </label>
//           <div className="flex justify-center gap-2 mt-2">
//             {Array.from({ length: 6 }).map((_, index) => (
//               <input
//                 key={index}
//                 ref={(el) => (inputRefs.current[index] = el)}
//                 id={`otp-${index + 1}`}
//                 type="text"
//                 inputMode="numeric"
//                 maxLength={1}
//                 className="otp-input"
//                 value={otp[index]}
//                 onChange={(e) => handleChange(e.target.value, index)}
//                 onKeyDown={(e) => handleKeyDown(e, index)}
//                 onPaste={index === 0 ? handlePaste : undefined}
//                 disabled={isLoading}
//                 required
//               />
//             ))}
//           </div>
//           <div className="text-center mt-2">
//             <button
//               type="button"
//               className="text-sm text-primary hover:underline"
//               disabled={isLoading}
//             >
//               Resend code
//             </button>
//           </div>
//         </div>

//         <button type="submit" className="primary-button" disabled={isLoading}>
//           {isLoading ? (
//             <>
//               <svg
//                 className="animate-spin -ml-1 mr-2 h-4 w-4 text-primary-foreground"
//                 xmlns="http://www.w3.org/2000/svg"
//                 fill="none"
//                 viewBox="0 0 24 24"
//               >
//                 <circle
//                   className="opacity-25"
//                   cx="12"
//                   cy="12"
//                   r="10"
//                   stroke="currentColor"
//                   strokeWidth="4"
//                 ></circle>
//                 <path
//                   className="opacity-75"
//                   fill="currentColor"
//                   d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
//                 ></path>
//               </svg>
//               Verifying...
//             </>
//           ) : (
//             "Verify"
//           )}
//         </button>

//         <button
//           type="button"
//           className="w-full flex items-center justify-center text-sm text-muted-foreground hover:text-foreground"
//           onClick={onBack}
//           disabled={isLoading}
//         >
//           <ArrowLeft className="h-4 w-4 mr-1" />
//           Back to sign in
//         </button>
//       </form>
//     </div>
//   );
// }
