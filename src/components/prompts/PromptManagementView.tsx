import { useState, useEffect } from "react";
import { Loader2, X } from "lucide-react";
import { Prompt, LLMModel } from "@/types";
import { PromptList } from "./PromptList";
import CreatePromptForm from "./CreatePromptForm";
import PromptDetail from "./PromptDetail";
import DeleteConfirmModal from "./DeleteConfirmModal";
import { toast } from "@/components/ui/use-toast";
import { API_BASE_URL } from "@/lib/utils";
import { ApiError, getPrompts, getUserReadablePromptError } from "@/api/promptsApi";
import type { ApiPrompt } from "@/api/promptsApi";

type PromptManagementViewProps = {
  actionId?: string; // Optional action ID if coming from an action
  onClose?: () => void; // Optional callback to close the view
};

export default function PromptManagementView({ actionId = undefined, onClose }: PromptManagementViewProps) {
  // Check for actionId in props or localStorage
  const storedActionId = localStorage.getItem('selectedActionForPrompt');
  const effectiveActionId = actionId || storedActionId || undefined;

  const [prompts, setPrompts] = useState<Prompt[]>([]);
  const [selectedPromptId, setSelectedPromptId] = useState<string | null>(null);
  const [isCreating, setIsCreating] = useState(!!effectiveActionId); // Auto-open create form if we have an action ID
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [llmModels, setLlmModels] = useState<LLMModel[]>([]);
  const [selectedActionId, setSelectedActionId] = useState<string | undefined>(effectiveActionId);
  const [favouriteLoadingByPromptId, setFavouriteLoadingByPromptId] = useState<Record<string, boolean>>({});
  const [deletePromptId, setDeletePromptId] = useState<string | null>(null);
  const [isDeletingPrompt, setIsDeletingPrompt] = useState(false);

  // Log isCreating state changes
  useEffect(() => {
    console.log('isCreating state changed:', isCreating);
  }, [isCreating]);

  // Clean up when component unmounts
  useEffect(() => {
    return () => {
      // Clear the stored action ID when component unmounts
      localStorage.removeItem('selectedActionForPrompt');
    };
  }, []);

  // Handle edit prompt
  const handleEditPrompt = (id: string) => {
    setSelectedPromptId(id);
    setIsCreating(true);
  };

  const handleRequestDeletePrompt = (id: string) => {
    setDeletePromptId(id);
  };

  const handleConfirmDeletePrompt = async () => {
    if (!deletePromptId) return;

    setIsDeletingPrompt(true);
    try {
      const authToken = localStorage.getItem("authToken");
      if (!authToken) {
        throw new ApiError("No auth token found", { code: "AUTH_MISSING" });
      }

      const response = await fetch(`${API_BASE_URL}/C0BC89D8?id=${encodeURIComponent(deletePromptId)}`, {
        method: "DELETE",
        headers: {
          accept: "*/*",
          authToken: authToken,
        },
      });

      if (!response.ok) {
        let serverMessage = `Failed to delete prompt: ${response.status}`;
        try {
          const raw = (await response.json()) as unknown;
          if (raw && typeof raw === "object") {
            const obj = raw as Record<string, unknown>;
            const errorMsg = typeof obj.error === "string" ? obj.error : undefined;
            const messageMsg = typeof obj.message === "string" ? obj.message : undefined;
            serverMessage = errorMsg || messageMsg || serverMessage;
          }
        } catch {
          // ignore parsing errors
        }
        throw new ApiError(serverMessage, { status: response.status });
      }

      await fetchPrompts();

      if (selectedPromptId === deletePromptId) {
        setSelectedPromptId(null);
        setSelectedPromptDetails(null);
      }

      toast({
        title: "Success",
        description: "Prompt deleted successfully",
      });

      setDeletePromptId(null);
    } catch (error) {
      console.error("Error deleting prompt:", error);
      toast({
        title: "Error",
        description: getUserReadablePromptError(error, "Failed to delete prompt. Please try again."),
        variant: "destructive",
      });
    } finally {
      setIsDeletingPrompt(false);
    }
  };

  // Define a function to fetch prompts
  const fetchPrompts = async () => {
    try {
      const authToken = localStorage.getItem("authToken");
      if (!authToken) {
        throw new ApiError("No auth token found", { code: "AUTH_MISSING" });
      }

      const promptsResponse = await getPrompts();
      const allPrompts: ApiPrompt[] = (promptsResponse.promptGroups || []).flatMap((g) => g.prompts || []);

      const mappedPrompts = allPrompts.map((item) => ({
        id: item.id.toString(),
        name: item.name,
        version: '1.0',
        llmId: '',
        variables: [],
        template: item.promptText || '',
        isActive: item.isActive !== undefined ? item.isActive : true,
        isFavourite: item.isFavourite ?? false,
        isAccessibleOrgWide: item.isAccessibleOrgWide ?? false,
        canDelete: item.canDelete ?? true,
        createdDate: item.createdDate || new Date().toISOString(),
        modifiedDate: item.modifiedDate || new Date().toISOString(),
        actionId: undefined
      }));

      setPrompts(mappedPrompts);
      return mappedPrompts;
    } catch (promptsErr) {
      console.error('Error fetching prompts:', promptsErr);
      toast({
        title: "Error",
        description: getUserReadablePromptError(promptsErr, "Failed to load prompts. Please try again."),
        variant: "destructive",
      });

      // If API fails, set empty array
      setPrompts([]);
      return [];
    }
  };

  // Fetch prompts and LLM models
  useEffect(() => {
    // Log actionId for debugging
    console.log('Current actionId:', actionId);
    const fetchData = async () => {
      try {
        setLoading(true);
        setError(null);

        const authToken = localStorage.getItem("authToken");
        if (!authToken) {
          throw new ApiError("No auth token found", { code: "AUTH_MISSING" });
        }

        // Fetch prompts
        await fetchPrompts();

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

          setLlmModels(mappedLLMs.filter((model: LLMModel) => model.isActive));
        } catch (llmErr) {
          console.error('Error fetching LLM models:', llmErr);
          // Fallback to empty array if API fails
          setLlmModels([]);
        }

        // Loading is complete
        setLoading(false);
      } catch (err) {
        setError(getUserReadablePromptError(err, "Failed to load prompt data."));
        setLoading(false);
      }
    };

    fetchData();
  }, [actionId]);

  const handleCreatePrompt = async (data: {
    name: string;
    description: string;
    promptText: string;
    tags: string;
    subject?: string;
    citations?: string;
    emailTypeId?: string;
    industryId?: string;
    industry?: string;
  }) => {
    try {
      console.log('handleCreatePrompt called with data:', data);

      const authToken = localStorage.getItem("authToken");
      if (!authToken) {
        throw new ApiError("No auth token found", { code: "AUTH_MISSING" });
      }

      // Prepare the API payload
      const payload = {
        promptName: data.name,
        promptText: data.promptText,
        actionId: 0,
        llmId: 0,
        variableList: []
      };

      // Call the API to create the prompt
      const response = await fetch(`${API_BASE_URL}/93CFCC33`, {
        method: 'POST',
        headers: {
          'accept': '*/*',
          'Content-Type': 'application/json',
          'authToken': authToken
        },
        body: JSON.stringify(payload)
      });

      if (!response.ok) {
        let serverMessage = `Failed to create prompt: ${response.status}`;
        try {
          const raw = (await response.json()) as unknown;
          if (raw && typeof raw === 'object') {
            const obj = raw as Record<string, unknown>;
            const errorMsg = typeof obj.error === 'string' ? obj.error : undefined;
            const messageMsg = typeof obj.message === 'string' ? obj.message : undefined;
            serverMessage = errorMsg || messageMsg || serverMessage;
          }
        } catch {
          // ignore parsing error and use fallback message
        }
        throw new ApiError(serverMessage, { status: response.status });
      }

      // Try to parse the response, but handle empty responses gracefully
      let responseText = '';
      try {
        responseText = await response.text();
        if (responseText) {
          // Just log the response for debugging
          console.log('Create prompt response:', responseText);
        }
      } catch (parseError) {
        console.warn('Could not read response text:', parseError);
      }

      // Fetch the latest prompts to ensure we have the most up-to-date data
      await fetchPrompts();

      toast({
        title: "Success",
        description: "Prompt created successfully",
      });

      // Close the create form
      setIsCreating(false);

      // Show the select prompt view (empty state)
      setSelectedPromptId(null);
      setSelectedPromptDetails(null);
    } catch (err) {
      console.error('Error creating prompt:', err);
      toast({
        title: "Error",
        description: getUserReadablePromptError(err, "Failed to create prompt. Please try again."),
        variant: "destructive",
      });
    }
  };

  // State for storing the detailed prompt data
  const [selectedPromptDetails, setSelectedPromptDetails] = useState<Prompt | null>(null);
  // Define a type for actions
  interface Action {
    id: number | string;
    name: string;
    whatId?: number;
    whereId?: number;
    whenId?: number;
    whoId?: number;
    typeId?: number;
    displayText?: string;
    // Add other properties as needed
  }

  const [actions, setActions] = useState<Action[]>([]);
  const [promptDetailsLoading, setPromptDetailsLoading] = useState(false);

  const setPromptFavourite = async (promptId: string, isFavourite: boolean) => {
    const authToken = localStorage.getItem("authToken");
    if (!authToken) {
      throw new ApiError("No auth token found", { code: "AUTH_MISSING" });
    }

    const response = await fetch(`${API_BASE_URL}/BA0C4881`, {
      method: 'POST',
      headers: {
        'accept': '*/*',
        'Content-Type': 'application/json',
        'authToken': authToken
      },
      body: JSON.stringify({
        promptId: promptId,
        isFavourite: isFavourite
      })
    });

    if (!response.ok) {
      throw new ApiError(`Failed to update favourite: ${response.status}`, { status: response.status });
    }
  };

  const handleTogglePromptFavourite = async (promptId: string, isFavourite: boolean) => {
    const prevFavourite = !!prompts.find(p => p.id === promptId)?.isFavourite;

    setFavouriteLoadingByPromptId(prev => ({ ...prev, [promptId]: true }));

    setPrompts(prev => prev.map(p => (p.id === promptId ? { ...p, isFavourite } : p)));
    setSelectedPromptDetails(prev => (prev && prev.id === promptId ? { ...prev, isFavourite } : prev));

    try {
      await setPromptFavourite(promptId, isFavourite);
    } catch (error) {
      console.error('Error updating prompt favourite:', error);

      setPrompts(prev => prev.map(p => (p.id === promptId ? { ...p, isFavourite: prevFavourite } : p)));
      setSelectedPromptDetails(prev => (prev && prev.id === promptId ? { ...prev, isFavourite: prevFavourite } : prev));

      toast({
        title: 'Error',
        description: getUserReadablePromptError(error, 'Failed to update favourite.'),
        variant: 'destructive',
      });
    } finally {
      setFavouriteLoadingByPromptId(prev => ({ ...prev, [promptId]: false }));
    }
  };

  // Fetch prompt details when selectedPromptId changes
  useEffect(() => {
    if (!selectedPromptId) {
      setSelectedPromptDetails(null);
      return;
    }

    const fetchPromptDetails = async () => {
      setPromptDetailsLoading(true);
      try {
        const authToken = localStorage.getItem("authToken");
        if (!authToken) {
          throw new ApiError("No auth token found", { code: "AUTH_MISSING" });
        }

        // Fetch prompt details from API
        const response = await fetch(`${API_BASE_URL}/6DF22646/${selectedPromptId}`, {
          method: 'GET',
          headers: {
            'accept': '*/*',
            'authToken': authToken
          }
        });

        if (!response.ok) {
          throw new ApiError(`Failed to fetch prompt details: ${response.status}`, { status: response.status });
        }

        const promptData = await response.json();
        console.log('Prompt details API response:', promptData);

        // Fetch actions if not already fetched
        if (actions.length === 0) {
          try {
            const actionsResponse = await fetch(`${API_BASE_URL}/40A64C8B`, {
              method: 'GET',
              headers: {
                'accept': '*/*',
                'authToken': authToken
              }
            });

            if (actionsResponse.ok) {
              const actionsData = await actionsResponse.json();
              console.log('Actions API response:', actionsData);

              // Define a type for the API response
              interface ApiAction {
                id: number;
                name: string;
                whatId: number;
                whereId: number;
                whenId: number;
                whoId: number;
                typeId: number;
                displayText: string;
                showSequence: number;
                actionGroupId: number;
                // Add other properties as needed
              }

              interface ApiActionGroup {
                actionGroupName: string;
                actions: ApiAction[];
              }

              // Extract all actions from all groups
              const allActions: ApiAction[] = [];
              actionsData.forEach((group: ApiActionGroup) => {
                if (group.actions && Array.isArray(group.actions)) {
                  allActions.push(...group.actions);
                }
              });

              // Map the API response to our Action type
              const mappedActions = allActions.map((item: ApiAction) => ({
                id: item.id,
                name: item.name,
                // Include other properties as needed
                whatId: item.whatId,
                whereId: item.whereId,
                whenId: item.whenId,
                whoId: item.whoId,
                typeId: item.typeId,
                displayText: item.displayText,
                showSequence: item.showSequence,
                actionGroupId: item.actionGroupId
              }));

              setActions(mappedActions);
            }
          } catch (error) {
            console.error('Error fetching actions:', error);
          }
        }

        // Map the API response to our Prompt type
        const mappedPrompt: Prompt = {
          id: selectedPromptId,
          name: promptData.promptName || '',
          version: '1.0', // Default version
          llmId: promptData.llmId?.toString() || '',
          variables: Array.isArray(promptData.variableList)
            ? promptData.variableList.map((name: string) => ({
                id: crypto.randomUUID(),
                name,
                description: `Variable: ${name}`,  // Add a description for better display
                required: true,
                defaultValue: ''  // Add an empty default value
              }))
            : [],
          template: promptData.promptText || '',
          isActive: true,
          isFavourite: !!promptData.isFavourite,
          isAccessibleOrgWide: !!promptData.isAccessibleOrgWide,
          createdDate: new Date().toISOString(),
          modifiedDate: new Date().toISOString(),
          actionId: promptData.actionId?.toString() || ''
        };

        setSelectedPromptDetails(mappedPrompt);
      } catch (error) {
        console.error('Error fetching prompt details:', error);
        toast({
          title: "Error",
          description: getUserReadablePromptError(error, "Failed to load prompt details."),
          variant: "destructive",
        });
        // Fallback to the prompt from the list
        const fallbackPrompt = prompts.find(p => p.id === selectedPromptId);
        setSelectedPromptDetails(fallbackPrompt || null);
      } finally {
        setPromptDetailsLoading(false);
      }
    };

    fetchPromptDetails();
  }, [selectedPromptId, prompts, actions.length]);

  // Use the detailed prompt data if available, otherwise fall back to the prompt from the list
  const selectedPrompt = selectedPromptDetails || (selectedPromptId ? prompts.find(p => p.id === selectedPromptId) : null);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-full">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-6 text-red-500">
        <p>Error: {error}</p>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full w-full bg-teams">
      {onClose && (
        <div className="flex justify-end p-2 border-b border-teams-border">
          <button
            onClick={onClose}
            className="w-8 h-8 flex items-center justify-center rounded-md bg-teams-hover text-foreground hover:bg-teams-hover/80 teams-transition"
            aria-label="Close prompt management"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
      )}

      <div className="flex flex-1 overflow-hidden w-full max-w-full">
        <PromptList
          prompts={prompts}
          selectedPromptId={selectedPromptId}
          onSelectPrompt={setSelectedPromptId}
          onAddPrompt={() => {
            console.log('Add prompt clicked');
            setIsCreating(true);
            setSelectedPromptId(null);
          }}
          onEditPrompt={handleEditPrompt}
          onDeletePrompt={handleRequestDeletePrompt}
          onToggleFavourite={handleTogglePromptFavourite}
          favouriteLoadingByPromptId={favouriteLoadingByPromptId}
        />

        <div className="flex-1 overflow-y-auto min-w-0">
          {isCreating ? (
            <div className="w-full h-full">
              <CreatePromptForm
                categoryId={selectedActionId || ""}
                categoryName={selectedActionId ? `Action ${selectedActionId}` : "Prompts"}
                onCancel={() => {
                  setIsCreating(false);
                  if (selectedPromptId) {
                    setSelectedPromptId(selectedPromptId);
                  }
                  // Clear the selected action ID when closing the form
                  setSelectedActionId(undefined);
                }}
                onSave={handleCreatePrompt}
                isSaving={loading}
              />
            </div>
          ) : selectedPrompt ? (
            <div className="w-full h-full">
              <PromptDetail
                prompt={selectedPrompt}
                llmModels={llmModels}
                actions={actions}
                onEdit={() => setIsCreating(true)}
                isLoading={promptDetailsLoading}
                onToggleFavourite={handleTogglePromptFavourite}
                isFavouriteLoading={!!(selectedPrompt?.id && favouriteLoadingByPromptId[selectedPrompt.id])}
              />
            </div>
          ) : (
            <div className="w-full h-full grid place-items-center">
              <div className="flex flex-col items-center justify-center text-muted-foreground text-center px-4 max-w-md">
                <p className="mb-6 text-lg">Select a prompt from the list or create a new one</p>
                <button
                  onClick={() => setIsCreating(true)}
                  className="px-6 py-2.5 rounded-md bg-primary text-white text-sm font-medium teams-transition hover:bg-primary/90"
                >
                  Create New Prompt
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      {deletePromptId && (
        <DeleteConfirmModal
          promptName={prompts.find((p) => p.id === deletePromptId)?.name || "this prompt"}
          onCancel={() => {
            if (!isDeletingPrompt) setDeletePromptId(null);
          }}
          onConfirm={handleConfirmDeletePrompt}
          isDeleting={isDeletingPrompt}
        />
      )}
    </div>
  );
}
