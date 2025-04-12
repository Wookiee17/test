import { useState, useEffect } from "react";
import { Loader2, X, Plus, Trash2 } from "lucide-react";
import { API_BASE_URL } from "@/lib/utils";
import { LLMModel, PromptVariable, Action } from "@/types";
import { toast } from "@/components/ui/use-toast";

type CreatePromptFormProps = {
  onClose: () => void;
  onSubmit: (data: {
    name: string;
    version: string;
    llmId: string;
    variables: PromptVariable[];
    template: string;
    actionId?: number;
  }) => void;
  isLoading?: boolean;
};

export default function CreatePromptForm({ onClose, onSubmit, isLoading = false }: CreatePromptFormProps) {
  const [formData, setFormData] = useState({
    name: "",
    version: "1.0",
    llmId: "",
    template: "",
    actionId: 0,
  });

  const [actions, setActions] = useState<Action[]>([]);

  const [variables, setVariables] = useState<PromptVariable[]>([]);
  const [newVariable, setNewVariable] = useState({
    name: "",
    description: "",
    defaultValue: "",
    required: true,
  });

  const [llmModels, setLlmModels] = useState<LLMModel[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Fetch LLM models and actions
  useEffect(() => {
    const fetchData = async () => {
      try {
        const authToken = localStorage.getItem("authToken");
        if (!authToken) {
          throw new Error("No auth token found");
        }

        // Fetch LLM models from API
        try {
          const llmResponse = await fetch(`${API_BASE_URL}/8C5E15C1`, {
            method: 'GET',
            headers: {
              'accept': '*/*',
              'authToken': authToken
            }
          });

          if (!llmResponse.ok) {
            throw new Error(`Failed to fetch LLM models: ${llmResponse.status}`);
          }

          const llmData = await llmResponse.json();
          console.log('LLM API response:', llmData);

          // Map the API response to our LLMModel type
          interface ApiLLM {
            id: number;
            name: string;
            model: string;
            key: string;
            isActive: boolean;
            createdDate: string;
            modifiedDate: string;
          }

          const mappedLLMs = llmData.map((item: ApiLLM) => ({
            id: item.id.toString(),
            name: item.name,
            provider: item.model.split('/')[0] || 'Unknown',  // Extract provider from model if available
            version: 'latest',
            description: item.model,
            isActive: item.isActive
          }));

          setLlmModels(mappedLLMs.filter(model => model.isActive));
        } catch (llmErr) {
          console.error('Error fetching LLM models:', llmErr);
          // Fallback to empty array if API fails
          setLlmModels([]);
        }

        // Fetch actions from API
        try {
          const response = await fetch(`${API_BASE_URL}/40A64C8B`, {
            method: 'GET',
            headers: {
              'accept': '*/*',
              'authToken': authToken
            }
          });

          if (!response.ok) {
            throw new Error(`Failed to fetch actions: ${response.status}`);
          }

          const data = await response.json();
          console.log('Actions API response:', data);

          // Map the API response to our Action type
          interface ApiAction {
            id: number;
            name: string;
            whatId: number;
            whereId: number;
            whenId: number;
            whoId: number;
            typeId: number;
            displayText: string;
            whoCanSee: string;
            isCloned: boolean;
            canClone: boolean;
            version: string;
            createdBy: string;
            isActive: boolean;
            userId: string;
            orgId: string;
            createdDate: string;
            modifiedDate: string;
            actionPrompts?: unknown;
          }

          const mappedActions = data.map((item: ApiAction) => ({
            id: item.id.toString(),
            name: item.name,
            displayText: item.displayText,
            whatId: item.whatId,
            whereId: item.whereId,
            whenId: item.whenId,
            whoId: item.whoId,
            typeId: item.typeId,
            pTypeId: item.typeId,
            whoCanSee: item.whoCanSee,
            isCloned: item.isCloned,
            canClone: item.canClone,
            isActive: item.isActive,
            userId: item.userId,
            orgId: item.orgId,
            createdDate: item.createdDate,
            modifiedDate: item.modifiedDate
          }));

          setActions(mappedActions);
        } catch (actionErr) {
          console.error('Error fetching actions:', actionErr);
          // Don't set error state here to avoid blocking the form
        }

        setLoading(false);
      } catch (err) {
        setError(err instanceof Error ? err.message : "Failed to fetch data");
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    console.log('Form submitted');

    if (!formData.name) {
      setError("Name is required");
      return;
    }

    if (!formData.llmId) {
      setError("Please select an LLM model");
      return;
    }

    console.log('Calling onSubmit with data:', { ...formData, variables });
    onSubmit({
      ...formData,
      variables: variables,
      actionId: formData.actionId || 0
    });
  };

  const addVariable = () => {
    if (!newVariable.name) {
      toast({
        title: "Error",
        description: "Variable name is required",
        variant: "destructive",
      });
      return;
    }

    const id = crypto.randomUUID();
    setVariables([...variables, { id, ...newVariable }]);
    setNewVariable({
      name: "",
      description: "",
      defaultValue: "",
      required: true,
    });
  };

  const removeVariable = (id: string) => {
    setVariables(variables.filter(variable => variable.id !== id));
  };

  if (loading) {
    return (
      <div className="p-4 flex items-center justify-center">
        <Loader2 className="w-6 h-6 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="bg-teams p-6 rounded-md w-full max-w-4xl mx-auto">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-xl font-bold">Create New Prompt</h2>
        <button
          onClick={onClose}
          className="w-8 h-8 rounded-md flex items-center justify-center bg-teams-hover teams-transition"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      {error && (
        <div className="mb-6 p-4 bg-red-500/10 border border-red-500/30 rounded-md text-red-500">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-6" style={{ zIndex: 1000 }}>
        <div className="grid grid-cols-2 gap-6">
          <div>
            <label className="block text-sm font-medium mb-1">Name</label>
            <input
              type="text"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              className="w-full h-9 px-3 rounded-md bg-teams-input text-sm border-0 focus:outline-none focus:ring-1 focus:ring-primary"
              disabled={isLoading}
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-1">Version</label>
            <input
              type="text"
              value={formData.version}
              onChange={(e) => setFormData({ ...formData, version: e.target.value })}
              className="w-full h-9 px-3 rounded-md bg-teams-input text-sm border-0 focus:outline-none focus:ring-1 focus:ring-primary"
              disabled={isLoading}
              required
            />
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium mb-1">Action</label>
          <select
            value={formData.actionId}
            onChange={(e) => setFormData({ ...formData, actionId: Number(e.target.value) })}
            className="w-full h-9 px-3 rounded-md bg-teams-input text-sm border-0 focus:outline-none focus:ring-1 focus:ring-primary"
            disabled={isLoading}
          >
            <option value="0">Select an action</option>
            {actions.map((action) => (
              <option key={action.id} value={typeof action.id === 'string' ? parseInt(action.id) : action.id}>
                {action.name}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium mb-1">LLM Model</label>
          <select
            value={formData.llmId}
            onChange={(e) => setFormData({ ...formData, llmId: e.target.value })}
            className="w-full h-9 px-3 rounded-md bg-teams-input text-sm border-0 focus:outline-none focus:ring-1 focus:ring-primary"
            disabled={isLoading}
            required
          >
            <option value="">Select LLM Model</option>
            {llmModels.map((model) => (
              <option key={model.id} value={model.id}>
                {model.name} - {model.description}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium mb-1">Prompt Template</label>
          <textarea
            value={formData.template}
            onChange={(e) => setFormData({ ...formData, template: e.target.value })}
            className="w-full h-32 px-3 py-2 rounded-md bg-teams-input text-sm border-0 focus:outline-none focus:ring-1 focus:ring-primary"
            disabled={isLoading}
            placeholder="Enter your prompt template here. Use {'{{variable_name}}'} for variables."
          />
        </div>

        <div>
          <div className="flex justify-between items-center mb-2">
            <label className="block text-sm font-medium">Variables</label>
            <span className="text-xs text-muted-foreground">
              Use {'{{variable_name}}'} in your template to reference variables
            </span>
          </div>

          <div className="bg-teams-hover/50 rounded-md p-4 mb-4">
            <div className="grid grid-cols-12 gap-3 mb-3">
              <div className="col-span-3">
                <input
                  type="text"
                  value={newVariable.name}
                  onChange={(e) => setNewVariable({ ...newVariable, name: e.target.value })}
                  placeholder="Variable name"
                  className="w-full h-9 px-3 rounded-md bg-teams-input text-sm border-0 focus:outline-none focus:ring-1 focus:ring-primary"
                  disabled={isLoading}
                />
              </div>
              <div className="col-span-4">
                <input
                  type="text"
                  value={newVariable.description}
                  onChange={(e) => setNewVariable({ ...newVariable, description: e.target.value })}
                  placeholder="Description"
                  className="w-full h-9 px-3 rounded-md bg-teams-input text-sm border-0 focus:outline-none focus:ring-1 focus:ring-primary"
                  disabled={isLoading}
                />
              </div>
              <div className="col-span-3">
                <input
                  type="text"
                  value={newVariable.defaultValue}
                  onChange={(e) => setNewVariable({ ...newVariable, defaultValue: e.target.value })}
                  placeholder="Default value"
                  className="w-full h-9 px-3 rounded-md bg-teams-input text-sm border-0 focus:outline-none focus:ring-1 focus:ring-primary"
                  disabled={isLoading}
                />
              </div>
              <div className="col-span-1 flex items-center">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={newVariable.required}
                    onChange={(e) => setNewVariable({ ...newVariable, required: e.target.checked })}
                    className="rounded border-gray-300 text-primary focus:ring-primary"
                    disabled={isLoading}
                  />
                  <span className="text-xs">Req.</span>
                </label>
              </div>
              <div className="col-span-1">
                <button
                  type="button"
                  onClick={addVariable}
                  className="w-full h-9 rounded-md bg-teams-hover text-sm font-medium teams-transition flex items-center justify-center"
                  disabled={isLoading}
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>
            </div>

            {variables.length > 0 ? (
              <div className="space-y-2 mt-4">
                <div className="grid grid-cols-12 gap-3 text-xs font-medium text-muted-foreground">
                  <div className="col-span-3">Name</div>
                  <div className="col-span-4">Description</div>
                  <div className="col-span-3">Default Value</div>
                  <div className="col-span-1">Required</div>
                  <div className="col-span-1"></div>
                </div>
                {variables.map((variable) => (
                  <div key={variable.id} className="grid grid-cols-12 gap-3 py-2 border-t border-teams-border">
                    <div className="col-span-3 text-sm">{variable.name}</div>
                    <div className="col-span-4 text-sm text-muted-foreground">{variable.description}</div>
                    <div className="col-span-3 text-sm">{variable.defaultValue || "-"}</div>
                    <div className="col-span-1 text-sm">{variable.required ? "Yes" : "No"}</div>
                    <div className="col-span-1">
                      <button
                        type="button"
                        onClick={() => removeVariable(variable.id)}
                        className="w-7 h-7 rounded-md bg-teams-hover text-sm font-medium teams-transition flex items-center justify-center hover:bg-red-500/20"
                        disabled={isLoading}
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-4 text-sm text-muted-foreground">
                No variables added yet
              </div>
            )}
          </div>
        </div>

        <div className="flex justify-end gap-3 mt-6">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-md bg-teams-hover text-sm font-medium teams-transition"
            disabled={isLoading}
          >
            Cancel
          </button>
          <button
            type="submit"
            className="px-4 py-2 rounded-md bg-primary text-white text-sm font-medium teams-transition flex items-center gap-2"
            disabled={isLoading}
          >
            {isLoading && <Loader2 className="w-4 h-4 animate-spin" />}
            Create Prompt
          </button>
        </div>
      </form>
    </div>
  );
}
