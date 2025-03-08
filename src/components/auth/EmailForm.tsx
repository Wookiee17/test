
// import { useState } from "react";
// import { useForm } from "react-hook-form";
// import { z } from "zod";
// import { zodResolver } from "@hookform/resolvers/zod";
// import { Mail } from "lucide-react";
// import { authApi } from "@/services/api";
// import { toast } from "@/hooks/use-toast";

// // Define form schema
// const emailSchema = z.object({
//   email: z.string().email("Please enter a valid email address"),
// });

// type EmailFormValues = z.infer<typeof emailSchema>;

// interface EmailFormProps {
//   onSuccess: (email: string) => void;
// }

// export function EmailForm({ onSuccess }: EmailFormProps) {
//   const [isLoading, setIsLoading] = useState(false);
  
//   const {
//     register,
//     handleSubmit,
//     formState: { errors },
//   } = useForm<EmailFormValues>({
//     resolver: zodResolver(emailSchema),
//     defaultValues: {
//       email: "",
//     },
//   });

//   const onSubmit = async (data: EmailFormValues) => {
//     try {
//       setIsLoading(true);
//       const response = await authApi.requestOTP(data.email);
      
//       if (response.success) {
//         toast({
//           title: "Verification code sent",
//           description: "Please check your email for the verification code",
//         });
//         onSuccess(data.email);
//       } else {
//         toast({
//           title: "Error",
//           description: response.message,
//           variant: "destructive",
//         });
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
//         <h1 className="text-2xl font-bold tracking-tight">Sign in</h1>
//         <p className="mt-2 text-muted-foreground">
//           Enter your email to receive a verification code
//         </p>
//       </div>

//       <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
//         <div className="form-section">
//           <label htmlFor="email" className="label-text">
//             Email address
//           </label>
//           <div className="relative">
//             <input
//               id="email"
//               type="email"
//               autoComplete="email"
//               className={`auth-input pl-10 ${errors.email ? "border-destructive" : ""}`}
//               placeholder="name@example.com"
//               disabled={isLoading}
//               {...register("email")}
//             />
//             <Mail className="absolute left-3 top-3.5 h-5 w-5 text-muted-foreground" />
//           </div>
//           {errors.email && (
//             <p className="mt-1 text-sm text-destructive">{errors.email.message}</p>
//           )}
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
//               Processing...
//             </>
//           ) : (
//             "Continue with Email"
//           )}
//         </button>

//         <div className="relative my-6">
//           <div className="absolute inset-0 flex items-center">
//             <div className="w-full border-t border-border"></div>
//           </div>
//           <div className="relative flex justify-center text-xs uppercase">
//             <span className="bg-card px-2 text-muted-foreground">Or continue with</span>
//           </div>
//         </div>

//         <div className="grid grid-cols-2 gap-3">
//           <button
//             type="button"
//             className="flex items-center justify-center gap-2 rounded-md border border-input bg-background px-3 py-2 text-sm font-medium hover:bg-secondary transition-colors"
//           >
//             <svg className="h-5 w-5" aria-hidden="true" fill="currentColor" viewBox="0 0 24 24">
//               <path d="M12.0001 0C5.3726 0 0.00012207 5.3725 0.00012207 12C0.00012207 18.6275 5.3726 24 12.0001 24C18.6276 24 24.0001 18.6275 24.0001 12C24.0001 5.3725 18.6276 0 12.0001 0ZM14.9801 20.0001H9.02012V9.87755H14.9801V20.0001ZM12.0001 7.5C10.4501 7.5 9.32512 6.0925 9.8551 4.5C10.1276 3.6775 10.9301 3.0725 12.0001 3C13.0701 2.9275 13.8726 3.6775 14.1451 4.5C14.6751 6.0925 13.5501 7.5 12.0001 7.5Z" />
//             </svg>
//             GitHub
//           </button>
//           <button
//             type="button"
//             className="flex items-center justify-center gap-2 rounded-md border border-input bg-background px-3 py-2 text-sm font-medium hover:bg-secondary transition-colors"
//           >
//             <svg className="h-5 w-5" aria-hidden="true" fill="currentColor" viewBox="0 0 24 24">
//               <path d="M20.283 10.356h-8.327v3.451h4.792c-.446 2.193-2.313 3.453-4.792 3.453a5.27 5.27 0 01-5.279-5.28 5.27 5.27 0 015.279-5.279c1.259 0 2.397.447 3.29 1.178l2.6-2.599c-1.584-1.381-3.615-2.233-5.89-2.233a8.908 8.908 0 00-8.934 8.934 8.907 8.907 0 008.934 8.934c4.467 0 8.529-3.249 8.529-8.934 0-.528-.081-1.097-.202-1.625z" />
//             </svg>
//             Google
//           </button>
//         </div>
//       </form>
//     </div>
//   );
// }
