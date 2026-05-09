import { ThemeToggle } from "../ui/theme-toggle";
import { Logo } from "./Logo";

interface AuthLayoutProps {
  children: React.ReactNode;
}

export function AuthLayout({ children }: AuthLayoutProps) {
  return (
    <div className="min-h-screen w-full flex flex-col items-center justify-center p-4 sm:p-6 bg-background">
      <div className="fixed top-4 right-4 z-50">
        <ThemeToggle />
      </div>
      
      <div className="w-full max-w-md">
        <div className="mb-8 flex justify-center">
          <Logo />
        </div>
        
        <div className="bg-card p-6 rounded-lg shadow-sm border">
          {children}
        </div>
        
        <div className="mt-6 text-center text-sm text-muted-foreground">
          <p>
            By continuing, you agree to our{" "}
            <a 
              href="https://saleslife.ai/terms-of-use" 
              className="underline underline-offset-4 hover:text-foreground"
              target="_blank"
              rel="noopener noreferrer"
            >
              Terms of Service
            </a>{" "}
            and{" "}
            <a 
              href="https://saleslife.ai/privacy-policy" 
              className="underline underline-offset-4 hover:text-foreground"
              target="_blank"
              rel="noopener noreferrer"
            >
              Privacy Policy
            </a>.
          </p>
        </div>
      </div>
    </div>
  );
}
