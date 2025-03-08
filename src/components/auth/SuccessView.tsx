
import { CheckCircle } from "lucide-react";
import { useNavigate } from "react-router-dom";

export function SuccessView() {
  const navigate = useNavigate();
  
  return (
    <div className="animate-fade-in text-center">
      <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-primary/10 mb-6">
        <CheckCircle className="h-8 w-8 text-primary" />
      </div>
      
      <h1 className="text-2xl font-bold tracking-tight">Successfully signed in</h1>
      <p className="mt-2 text-muted-foreground">
        You have been successfully authenticated
      </p>
      
      <div className="mt-8">
        <button
          onClick={() => navigate("/dashboard")}
          className="primary-button"
        >
          Continue to Dashboard
        </button>
      </div>
    </div>
  );
}
