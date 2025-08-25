import { cn } from "@/lib/utils";
import { Provider } from "@/types";
import { Check, CheckCircle, Settings } from "lucide-react";

interface MyIntegrationCardProps {
  provider: Provider;
  isInstalled: boolean;
  onInstall?: (provider: Provider) => void;
  onEdit?: (provider: Provider) => void;
  className?: string;
  onApiKeyInstall?: (provider: Provider) => void;
}

export default function MyIntegrationCard({
  provider,
  isInstalled,
  onInstall,
  onEdit,
  className,
  onApiKeyInstall,
}: MyIntegrationCardProps) {
  const getPillColor = (providerTypeName: string) => {
    const colors: Record<string, string> = {
      API: "bg-blue-100 text-blue-800",
      Database: "bg-purple-100 text-purple-800",
      Cloud: "bg-green-100 text-green-800", 
      Messaging: "bg-yellow-100 text-yellow-800",
      Storage: "bg-red-100 text-red-800",
      Analytics: "bg-indigo-100 text-indigo-800",
      Payment: "bg-pink-100 text-pink-800",
      CRM: "bg-teal-100 text-teal-800",
      Auth: "bg-orange-100 text-orange-800",
    };
    return colors[providerTypeName] || "bg-gray-100 text-gray-800";
  };
  return (
    <div
      className={cn(
        "bg-teams rounded-lg p-6 flex flex-col gap-4 border border-teams-border hover:border-teams-hover teams-transition relative min-h-[220px]",
        className
      )}
    >
      {/* Installed Badge and Edit Button */}
      <div className="absolute top-4 right-4 flex items-center gap-2">
        {isInstalled && <CheckCircle className="w-5 h-5 text-green-500" />}
        {isInstalled && onEdit && (
          <button
            onClick={() => onInstall?.(provider)}
            className="p-1.5 rounded-md hover:bg-teams-hover teams-transition group"
            title="Edit Integration"
          >
            <Settings className="w-5 h-5 text-muted-foreground group-hover:text-foreground" />
          </button>
        )}
      </div>

      {/* Header */}
      <div className="flex items-start gap-4">
        <div className="w-12 h-12 rounded-lg bg-teams-input flex items-center justify-center overflow-hidden shrink-0">
          <img
            src={`https://wcst01.blob.core.windows.net/provider/${provider.id}.png`}
            alt={provider.name}
            className="w-8 h-8 object-contain"
          />
        </div>
        <div className="flex-1 min-w-0">
          <h3 className="text-base font-medium truncate">{provider.name}</h3>
          <p className="text-sm text-muted-foreground line-clamp-2">
            {provider.description}
          </p>
        </div>
      </div>

      {/* Features */}
      <div className="space-y-2 flex-1">
        {provider.features?.map((feature, index) => (
          <div key={index} className="flex items-start gap-2">
            <Check className="w-4 h-4 mt-0.5 text-green-500 shrink-0" />
            <span className="text-sm line-clamp-2">{feature}</span>
          </div>
        ))}
      </div>

      {/* Action */}
      <div className="pt-4 flex items-center justify-between gap-3 border-t border-teams-border">
        <span
          className={`text-xs font-medium px-2.5 py-1 rounded-full shrink-0 ${getPillColor(
            provider.providerTypeName
          )}`}
        >
          {provider.providerTypeName}
        </span>

        <button
          onClick={() => {
            if (!isInstalled) {
              // Check if authType is 4 (API Key) and we have a handler for it
              if (provider.authType === 4 && onApiKeyInstall) {
                onApiKeyInstall(provider);
              } else {
                onInstall?.(provider);
              }
            }
          }}
          disabled={isInstalled}
          className={cn(
            "px-4 py-2 rounded-md text-sm font-medium teams-transition shrink-0",
            isInstalled
              ? "bg-teams-input text-muted-foreground cursor-not-allowed"
              : "bg-teams-icon-hover text-white hover:bg-teams-icon-hover/90"
          )}
        >
          {isInstalled ? "Installed" : "Install"}
        </button>
      </div>
    </div>
  );
}
