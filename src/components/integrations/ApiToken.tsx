import { Provider } from "@/types";
import { useState } from "react";
import { Loader2 } from "lucide-react";
import { useToast } from "@/components/ui/use-toast";
import IntegrationHeader from "./IntegrationHeader";

interface ApiTokenProps {
  provider: Provider;
  onBack: () => void;
  onSubmit: (apiKey: string, providerId: string) => void;
  isEditing?: boolean;
}

export default function ApiToken({ provider, onBack, onSubmit, isEditing = false }: ApiTokenProps) {
  const [apiKey, setApiKey] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const { toast } = useToast();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!apiKey.trim()) return;
    
    setIsLoading(true);
    try {
      await onSubmit(apiKey, provider.id);
      
      toast({
        title: 'Success',
        description: 'API key saved successfully',
        variant: 'default',
      });
      
      // Small delay to show the toast before navigating back
      setTimeout(() => {
        onBack();
      }, 500);
    } catch (error) {
      toast({
        title: 'Error',
        description: 'Failed to save API key. Please try again.',
        variant: 'destructive',
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex flex-col h-full">
      <IntegrationHeader title={`${isEditing ? 'Edit' : 'Configure'} ${provider.name}`} onBack={onBack} />

      <div className="flex-1 p-6">
        <form onSubmit={handleSubmit} className="max-w-2xl mx-auto space-y-6">
          <div className="space-y-2">
            <label htmlFor="apiKey" className="block text-sm font-medium">
              API Key
            </label>
            <input
              type="text"
              id="apiKey"
              value={apiKey}
              disabled={isLoading} 
              onChange={(e) => setApiKey(e.target.value)}
              placeholder="Enter your API key"
              className="w-full h-10 px-3 rounded-md bg-teams-input text-foreground text-sm border border-input focus:outline-none focus:ring-1 focus:ring-ring"
              required
            />
          </div>

          <div className="flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={onBack}
              className="px-4 py-2 text-sm font-medium text-foreground bg-teams-input hover:bg-teams-input/90 rounded-md teams-transition"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 text-sm font-medium text-white bg-teams-icon-hover hover:bg-teams-icon-hover/90 rounded-md teams-transition flex items-center justify-center min-w-[120px]"
              disabled={isLoading}
            >
              {isLoading ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin mr-2" />
                  <span>Saving...</span>
                </>
              ) : (
                'Save API Key'
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}