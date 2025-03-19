import { Provider } from "@/types";
import { useState } from "react";
import IntegrationHeader from "./IntegrationHeader";

interface ApiTokenProps {
  provider: Provider;
  onBack: () => void;
  onSubmit: (apiKey: string, providerId: string) => void;
  isEditing?: boolean;
}

export default function ApiToken({ provider, onBack, onSubmit, isEditing = false }: ApiTokenProps) {
  const [apiKey, setApiKey] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit(apiKey, provider.id);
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
              className="px-4 py-2 text-sm font-medium text-white bg-teams-icon-hover hover:bg-teams-icon-hover/90 rounded-md teams-transition"
            >
              Save API Key
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}