import { Provider } from "@/types";
import { useEffect, useState } from "react";
import { Loader2 } from "lucide-react";
import { useToast } from "@/components/ui/use-toast";
import IntegrationHeader from "./IntegrationHeader";
import { API_BASE_URL } from "@/lib/utils";

interface ClientCredentialsFormProps {
  provider: Provider;
  onBack: () => void;
  onSubmit: (args: {
    clientId: string;
    clientSecret: string;
    tenantId: string;
    providerId: string;
  }) => Promise<void> | void;
  isEditing?: boolean;
}

export default function ClientCredentialsForm({
  provider,
  onBack,
  onSubmit,
  isEditing = false,
}: ClientCredentialsFormProps) {
  const [clientId, setClientId] = useState("");
  const [clientSecret, setClientSecret] = useState("");
  const [tenantId, setTenantId] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const { toast } = useToast();

  useEffect(() => {
    let isCancelled = false;

    const fetchExistingCredentials = async () => {
      try {
        const authToken = localStorage.getItem("authToken") || "";
        const response = await fetch(
          `${API_BASE_URL}/0E214F08?providerId=${encodeURIComponent(provider.id)}`,
          {
            method: "POST",
            headers: {
              authToken,
              "Content-Type": "application/json",
            },
          }
        );

        if (!response.ok) {
          return;
        }

        const data: {
          clientId?: string;
          clientSecret?: string;
          tenantId?: string;
          ClientId?: string;
          ClientSecret?: string;
          TenantId?: string;
        } = await response.json();

        if (isCancelled) return;

        setClientId(data?.clientId || data?.ClientId || "");
        setClientSecret(data?.clientSecret || data?.ClientSecret || "");
        setTenantId(data?.tenantId || data?.TenantId || "");
      } catch (error) {
        // Ignore fetch errors here; user can still enter credentials manually
        return;
      }
    };

    fetchExistingCredentials();

    return () => {
      isCancelled = true;
    };
  }, [provider.id]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!clientId.trim() || !clientSecret.trim() || !tenantId.trim()) return;

    setIsLoading(true);
    try {
      await onSubmit({ clientId, clientSecret, tenantId, providerId: provider.id });
      toast({
        title: "Success",
        description: "Credentials saved successfully",
        variant: "default",
      });
      setTimeout(() => {
        onBack();
      }, 500);
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to save credentials. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex flex-col h-full">
      <IntegrationHeader title={`${isEditing ? "Edit" : "Configure"} ${provider.name}`} onBack={onBack} />

      <div className="flex-1 p-6">
        <form onSubmit={handleSubmit} className="max-w-2xl mx-auto space-y-6">
          <div className="space-y-2">
            <label htmlFor="clientId" className="block text-sm font-medium">
              Client ID
            </label>
            <input
              type="text"
              id="clientId"
              value={clientId}
              disabled={isLoading}
              onChange={(e) => setClientId(e.target.value)}
              placeholder="Enter your Microsoft App (Client) ID"
              className="w-full h-10 px-3 rounded-md bg-teams-input text-foreground text-sm border border-input focus:outline-none focus:ring-1 focus:ring-ring"
              required
            />
          </div>

          <div className="space-y-2">
            <label htmlFor="clientSecret" className="block text-sm font-medium">
              Client Secret
            </label>
            <input
              type="password"
              id="clientSecret"
              value={clientSecret}
              disabled={isLoading}
              onChange={(e) => setClientSecret(e.target.value)}
              placeholder="Enter your Microsoft Client Secret"
              className="w-full h-10 px-3 rounded-md bg-teams-input text-foreground text-sm border border-input focus:outline-none focus:ring-1 focus:ring-ring"
              required
            />
          </div>

          <div className="space-y-2">
            <label htmlFor="tenantId" className="block text-sm font-medium">
              Tenant ID
            </label>
            <input
              type="text"
              id="tenantId"
              value={tenantId}
              disabled={isLoading}
              onChange={(e) => setTenantId(e.target.value)}
              placeholder="Enter your Microsoft Tenant ID"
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
              className="px-4 py-2 text-sm font-medium text-white bg-teams-icon-hover hover:bg-teams-icon-hover/90 rounded-md teams-transition flex items-center justify-center min-w-[140px]"
              disabled={isLoading}
            >
              {isLoading ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin mr-2" />
                  <span>Saving...</span>
                </>
              ) : (
                "Save Credentials"
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
