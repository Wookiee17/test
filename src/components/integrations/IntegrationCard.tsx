import { cn } from "@/lib/utils";
import { Provider } from "@/types";
import { Check, CheckCircle } from "lucide-react";

interface IntegrationCardProps {
  provider: Provider;
  isInstalled: boolean;
  onInstall?: (provider: Provider) => void;
  className?: string;
}

export default function IntegrationCard({
  provider,
  isInstalled,
  onInstall,
  className,
}: IntegrationCardProps) {
  return (
    <div
      className={cn(
        "bg-teams rounded-lg p-6 flex flex-col gap-4 border border-teams-border hover:border-teams-hover teams-transition relative",
        className
      )}
    >
      {/* Installed Badge */}
      {isInstalled && (
        <div className="absolute top-4 right-4">
          <CheckCircle className="w-5 h-5 text-primary" />
        </div>
      )}

      {/* Header */}
      <div className="flex items-start gap-4">
        <div className="w-12 h-12 rounded-lg bg-teams-input flex items-center justify-center">
          <img
            src={`https://wcst01.blob.core.windows.net/provider/${provider.id}.png`}
            alt={provider.name}
            className="w-8 h-8 object-contain"
          />
        </div>
        <div className="flex-1">
          <h3 className="text-base font-medium">{provider.name}</h3>
          <p className="text-sm text-muted-foreground">{provider.description}</p>
        </div>
      </div>

      {/* Features */}
      <div className="space-y-2">
        {provider.features?.map((feature, index) => (
          <div key={index} className="flex items-start gap-2">
            <Check className="w-4 h-4 mt-0.5 text-primary" />
            <span className="text-sm">{feature}</span>
          </div>
        ))}
      </div>

      {/* Action */}
      <div className="mt-auto pt-4 flex justify-end">
        <button
          onClick={() => onInstall?.(provider)}
          disabled={isInstalled}
          className={cn(
            "px-4 py-2 rounded-md text-sm font-medium teams-transition",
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
