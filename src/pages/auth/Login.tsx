import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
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

const emailSchema = z.object({
  email: z.string().email("Please enter a valid email address"),
});

type EmailFormData = z.infer<typeof emailSchema>;

export function Login() {
  const navigate = useNavigate();
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    const token = localStorage.getItem('authToken');
    if (token) {
      navigate('/dashboard');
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
        throw new Error(errorData.message || "Failed to send OTP");
      }
      navigate("/auth/verify", { state: { email: data.email } });
    } catch (error) {
      console.error("Login error:", error);
    } finally {
      setIsLoading(false);
    }
  };

  return (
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

        {/* <div className="relative">
          <div className="absolute inset-0 flex items-center">
            <span className="w-full border-t border-teams-divider" />
          </div>
          <div className="relative flex justify-center text-xs uppercase">
            <span className="bg-background px-2 text-muted-foreground">
              Or continue with
            </span>
          </div>
        </div> */}

        {/* <div className="flex gap-4">
          <Button variant="outline" className="w-full" onClick={() => {}}>
            <svg className="mr-2 h-4 w-4" viewBox="0 0 24 24">
              <path
                d="M12 0c6.627 0 12 5.373 12 12s-5.373 12-12 12S0 18.627 0 12 5.373 0 12 0z"
                fill="#24292F"
              />
              <path
                d="M12 2.571c-5.176 0-9.429 4.253-9.429 9.429 0 4.176 2.735 7.718 6.506 8.97.476.087.654-.206.654-.458 0-.227-.009-.98-.014-1.777-2.644.574-3.201-1.12-3.201-1.12-.432-1.095-1.055-1.386-1.055-1.386-.862-.588.065-.576.065-.576.953.067 1.454.978 1.454.978.847 1.452 2.223 1.032 2.764.79.086-.614.331-1.033.602-1.27-2.11-.24-4.329-1.055-4.329-4.692 0-1.036.371-1.884.978-2.548-.098-.24-.424-1.209.093-2.518 0 0 .798-.255 2.614.973a9.13 9.13 0 012.384-.32c.81.004 1.624.109 2.384.32 1.815-1.228 2.612-.973 2.612-.973.518 1.31.192 2.279.094 2.518.608.664.977 1.512.977 2.548 0 3.645-2.222 4.45-4.339 4.684.34.294.644.873.644 1.758 0 1.27-.012 2.293-.012 2.605 0 .253.173.549.657.456a9.428 9.428 0 006.505-8.968c0-5.176-4.253-9.429-9.429-9.429z"
                fill="#fff"
              />
            </svg>
            GitHub
          </Button>
          <Button variant="outline" className="w-full" onClick={() => {}}>
            <svg className="mr-2 h-4 w-4" viewBox="0 0 24 24">
              <path
                d="M20.283 10.356h-8.327v3.451h4.792c-.446 2.193-2.313 3.453-4.792 3.453a5.27 5.27 0 0 1-5.279-5.28 5.27 5.27 0 0 1 5.279-5.279c1.259 0 2.397.447 3.29 1.178l2.6-2.599c-1.584-1.381-3.615-2.233-5.89-2.233a8.908 8.908 0 0 0-8.934 8.934 8.907 8.907 0 0 0 8.934 8.934c4.467 0 8.529-3.249 8.529-8.934 0-.528-.081-1.097-.202-1.625z"
                fill="#4285F4"
              />
            </svg>
            Google
          </Button>
        </div> */}
      </div>
    </AuthLayout>
  );
}
