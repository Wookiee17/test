import { useState } from "react";
import { Search, Filter, MoreHorizontal } from "lucide-react";
import { cn } from "@/lib/utils";
import { Integration } from "@/types";

interface MyIntegrationTypeListProps {
  integrations: Integration[];
  selectedProviderType: string;
  onSelectProviderType: (type: string) => void;
  className?: string;
}

export default function MyIntegrationTypeList({
  integrations,
  selectedProviderType,
  onSelectProviderType,
  className,
}: MyIntegrationTypeListProps) {
  const [searchValue, setSearchValue] = useState("");

  // Group integrations by provider type
  const groupedIntegrations = integrations.reduce((acc, integration) => {
    const type = integration.providerTypeName;
    if (!acc[type]) {
      acc[type] = [];
    }
    acc[type].push(integration);
    return acc;
  }, {} as Record<string, Integration[]>);

  // Sort provider types alphabetically and add "All integrations"
  const providerTypes = ["All integrations", ...Object.keys(groupedIntegrations)
    .sort()]
    .filter(type => 
      type.toLowerCase().includes(searchValue.toLowerCase())
    );

  return (
    <div className={cn("w-80 h-full bg-teams border-r border-teams-divider flex flex-col", className)}>
      <div className="p-4 flex justify-between items-center">
        <h2 className="text-xs font-semibold">Integration Types</h2>
        {/* <div className="flex gap-2">
          <button className="w-8 h-8 rounded-md flex items-center justify-center hover:bg-teams-hover teams-transition">
            <MoreHorizontal className="w-5 h-5 text-muted-foreground" />
          </button>
          <button className="w-8 h-8 rounded-md flex items-center justify-center hover:bg-teams-hover teams-transition">
            <Filter className="w-5 h-5 text-muted-foreground" />
          </button>
        </div> */}
      </div>

      <div className="px-4 mb-3">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <input
            type="text"
            placeholder="Filter by type"
            value={searchValue}
            onChange={(e) => setSearchValue(e.target.value)}
            className="w-full h-9 pl-9 pr-4 rounded-md bg-teams-input text-sm border-0 focus:outline-none focus:ring-1 focus:ring-primary"
          />
        </div>
      </div>

      <div className="flex-1 overflow-y-auto px-4 py-2 space-y-1">
        {providerTypes.map((type) => (
          <button
            key={type}
            onClick={() => onSelectProviderType(type)}
            className={cn(
              "w-full text-left px-4 py-2 text-sm rounded-md teams-transition",
              selectedProviderType === type
                ? "bg-teams-selected text-foreground"
                : "text-muted-foreground hover:bg-teams-hover"
            )}
          >
            <div className="flex items-center justify-between">
              <span>{type}</span>
            </div>
          </button>
        ))}
      </div>
    </div>
  );
}

