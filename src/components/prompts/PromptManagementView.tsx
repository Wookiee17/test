import { useState, useEffect } from "react";
import { Loader2, X } from "lucide-react";
import { Prompt, LLMModel, Action } from "@/types";
import { PromptList } from "./PromptList";
import CreatePromptForm from "./CreatePromptForm";
import PromptDetail from "./PromptDetail";
import { toast } from "@/components/ui/use-toast";
import { API_BASE_URL } from "@/lib/utils";

type PromptManagementViewProps = {
  actionId?: string; // Optional action ID if coming from an action
  onClose?: () => void; // Optional callback to close the view
};

export default function PromptManagementView({ actionId, onClose }: PromptManagementViewProps) {
  const [prompts, setPrompts] = useState<Prompt[]>([]);
  const [selectedPromptId, setSelectedPromptId] = useState<string | null>(null);
  const [isCreating, setIsCreating] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [llmModels, setLlmModels] = useState<LLMModel[]>([]);

  // Log isCreating state changes
  useEffect(() => {
    console.log('isCreating state changed:', isCreating);
  }, [isCreating]);

  // Fetch prompts and LLM models
  useEffect(() => {
    const fetchData = async () => {
      try {
        const authToken = localStorage.getItem("authToken");
        if (!authToken) {
          throw new Error("No auth token found");
        }

        // In a real app, you would fetch data from an API
        // For now, we'll use mock data
        const mockPrompts: Prompt[] = [
          {
            id: "1",
            name: "Initial Outreach",
            version: "1.0",
            llmId: "gpt-4",
            variables: [
              {
                id: "1",
                name: "customer_name",
                description: "Customer's first name",
                required: true
              },
              {
                id: "2",
                name: "company_name",
                description: "Customer's company name",
                required: true
              },
              {
                id: "3",
                name: "product_interest",
                description: "Product the customer is interested in",
                defaultValue: "Our SaaS platform",
                required: false
              }
            ],
            template: "Dear {{customer_name}},\n\nI hope this message finds you well. I noticed that {{company_name}} might benefit from {{product_interest}}.\n\nWould you be available for a quick call to discuss how we can help?",
            isActive: true,
            createdDate: "2023-09-15T10:30:00Z",
            modifiedDate: "2023-09-15T10:30:00Z"
          },
          {
            id: "2",
            name: "Follow-up Email",
            version: "1.1",
            llmId: "claude-3-sonnet",
            variables: [
              {
                id: "1",
                name: "recipient_name",
                description: "Recipient's name",
                required: true
              },
              {
                id: "2",
                name: "meeting_date",
                description: "Date of previous meeting",
                required: true
              },
              {
                id: "3",
                name: "next_steps",
                description: "Agreed next steps",
                required: true
              }
            ],
            template: "Hi {{recipient_name}},\n\nThank you for our meeting on {{meeting_date}}. As discussed, the next steps are:\n\n{{next_steps}}\n\nLooking forward to our continued collaboration.",
            isActive: true,
            createdDate: "2023-10-05T14:20:00Z",
            modifiedDate: "2023-10-10T09:15:00Z"
          }
        ];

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

        setPrompts(mockPrompts);
        setLoading(false);
      } catch (err) {
        setError(err instanceof Error ? err.message : "Failed to fetch data");
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  const handleCreatePrompt = async (data: {
    name: string;
    version: string;
    llmId: string;
    variables: {
      id: string;
      name: string;
      description: string;
      required: boolean;
      defaultValue?: string;
    }[];
    template: string;
    actionId?: number;
  }) => {
    try {
      console.log('handleCreatePrompt called with data:', data);

      const authToken = localStorage.getItem("authToken");
      if (!authToken) {
        throw new Error("No auth token found");
      }

      // Prepare the variable list for the API
      const variableList = data.variables.map(v => v.name);

      // Prepare the API payload
      const payload = {
        promptName: data.name,
        promptText: data.template,
        actionId: data.actionId || 0,
        llmId: parseInt(data.llmId),
        variableList: variableList
      };

      // Call the API to create the prompt
      const response = await fetch(`${API_BASE_URL}/93CFCC33`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${authToken}`
        },
        body: JSON.stringify(payload)
      });

      if (!response.ok) {
        throw new Error(`API error: ${response.status}`);
      }

      const responseData = await response.json();

      // Create a new prompt object with the response data
      const newPrompt: Prompt = {
        id: responseData.id || crypto.randomUUID(),
        ...data,
        isActive: true,
        createdDate: new Date().toISOString(),
        modifiedDate: new Date().toISOString(),
        actionId: data.actionId?.toString()
      };

      setPrompts([...prompts, newPrompt]);
      setSelectedPromptId(newPrompt.id);
      setIsCreating(false);

      toast({
        title: "Success",
        description: "Prompt created successfully",
      });
    } catch (err) {
      console.error('Error creating prompt:', err);
      toast({
        title: "Error",
        description: err instanceof Error ? err.message : "Failed to create prompt",
        variant: "destructive",
      });
    }
  };

  const selectedPrompt = selectedPromptId ? prompts.find(p => p.id === selectedPromptId) : null;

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
    <div className="flex flex-col h-full bg-teams">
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

      <div className="flex flex-1 overflow-hidden">
        <PromptList
          prompts={prompts}
          selectedPromptId={selectedPromptId}
          onSelectPrompt={setSelectedPromptId}
          onAddPrompt={() => {
            console.log('Add prompt clicked');
            setIsCreating(true);
            setSelectedPromptId(null);
          }}
        />

        <div className="flex-1 overflow-y-auto">
          {isCreating ? (
            <CreatePromptForm
              onClose={() => {
                setIsCreating(false);
                if (selectedPromptId) {
                  setSelectedPromptId(selectedPromptId);
                }
              }}
              onSubmit={handleCreatePrompt}
              isLoading={loading}
            />
          ) : selectedPrompt ? (
            <PromptDetail
              prompt={selectedPrompt}
              llmModels={llmModels}
              onEdit={() => setIsCreating(true)}
            />
          ) : (
            <div className="flex flex-col items-center justify-center h-full text-muted-foreground">
              <p className="mb-4">Select a prompt from the list or create a new one</p>
              <button
                onClick={() => setIsCreating(true)}
                className="px-4 py-2 rounded-md bg-primary text-white text-sm font-medium teams-transition"
              >
                Create New Prompt
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
