import { Integration, Provider } from "@/types";
import MyIntegrationCard from "./MyIntegrationCard";
import MyIntegrationHeader from "./MyIntegrationHeader";

type MyIntegrationListProps = {
  allIntegrations: Integration[];
  installedIntegrations: Integration[];
  selectedProviderType: string | null;
  onInstall?: (provider: Provider) => void;
  onEdit?: (provider: Provider) => void;
  onApiKeyInstall?: (provider: Provider) => void;
};

export default function MyIntegrationList({
  allIntegrations,
  installedIntegrations,
  selectedProviderType,
  onInstall,
  onEdit,
  onApiKeyInstall,
}: MyIntegrationListProps) {
  const filterProviders = (providers: Provider[]) =>
    selectedProviderType && selectedProviderType !== "All integrations"
      ? providers.filter((p) => p.providerTypeName === selectedProviderType)
      : providers;

  const installedProviders = installedIntegrations.flatMap((i) => i.providers);
  const hasInstalled =
    installedIntegrations.length > 0 &&
    filterProviders(
      installedIntegrations
        .flatMap((integration) => integration.providers)
        .filter((provider) => provider.isActive && provider.isVisible)
    ).length > 0;
  const hasAvailable =
    filterProviders(
      allIntegrations
        .flatMap((integration) => integration.providers)
        .filter((provider) => provider.isActive && provider.isVisible)
        .filter(
          (provider) =>
            !installedProviders.some((installed) => installed.id === provider.id)
        )
    ).length > 0;

  return (
    <div className="flex flex-col h-full">
      <MyIntegrationHeader
        title={selectedProviderType || "All Integrations"}
      />

      <div className="flex-1 p-6 space-y-8 overflow-y-auto">
        {installedIntegrations.length > 0 && (
          <div className="space-y-4">
            <h2 className="text-[20px] font-semibold text-muted-foreground border-b border-teams-border pb-2">
              Installed Integrations
            </h2>
            {filterProviders(
              installedIntegrations
                .flatMap((integration) => integration.providers)
                .filter((provider) => provider.isActive && provider.isVisible)
            ).length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {filterProviders(
                  installedIntegrations
                    .flatMap((integration) => integration.providers)
                    .filter((provider) => provider.isActive && provider.isVisible)
                )
                  .sort((a, b) => a.showSequence - b.showSequence)
                  .map((provider) => (
                    <MyIntegrationCard
                      key={provider.id}
                      onEdit={onEdit}
                      provider={provider}
                      isInstalled={true}
                      onInstall={onInstall}
                      onApiKeyInstall={onApiKeyInstall}
                    />
                  ))}
              </div>
            ) : (
              <p className="text-muted-foreground">No installed integrations available.</p>
            )}
          </div>
        )}
        {/* Only show Available Integrations section if there are integrations to display */}
        {hasAvailable && (
          <div className="space-y-4">
            <h2 className="text-[20px] font-semibold text-muted-foreground border-b border-teams-border pb-2">
              Available Integrations
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filterProviders(
                allIntegrations
                  .flatMap((integration) => integration.providers)
                  .filter((provider) => provider.isActive && provider.isVisible)
                  .filter(
                    (provider) =>
                      !installedProviders.some((installed) => installed.id === provider.id)
                  )
              )
                .sort((a, b) => a.showSequence - b.showSequence)
                .map((provider) => (
                  <MyIntegrationCard
                    key={provider.id}
                    provider={provider}
                    isInstalled={false}
                    onInstall={onInstall}
                    onApiKeyInstall={onApiKeyInstall}
                    onEdit={onEdit}
                  />
                ))}
            </div>
          </div>
        )}
        {/* Empty state when nothing to show */}
        {!hasInstalled && !hasAvailable && (
          <div className="flex items-center justify-center h-[60vh]">
            <div className="text-center text-muted-foreground">
              <p className="text-xs">No integrations to display.</p>
              <p className="text-xs mt-1">Choose an integration type from the left to get started.</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
