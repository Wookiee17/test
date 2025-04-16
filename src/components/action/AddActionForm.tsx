import { useState, useEffect } from "react";
import { Loader2 } from "lucide-react";
import { API_BASE_URL } from "@/lib/utils";
import { FilterOption } from "@/types";
import PromptManagementView from "../prompts/PromptManagementView";

// DEBUG: Confirm component render
console.log("AddActionForm rendered");

type AddActionFormProps = {
  onClose: () => void;
  onSubmit: (data: {
    name: string;
    whatId: number;
    whereId: number;
    whenId: number;
    pTypeId: number;
    whoId: number;
    actionGroupId: number;
    displayText: string;
    whoCanSee: string;
    isCloned: boolean;
    original: string;
    showSequence: number;
    condition: string;
  }) => Promise<void>;
  isLoading?: boolean;
};

export default function AddActionForm({ onClose, onSubmit, isLoading }: AddActionFormProps) {
  const [formData, setFormData] = useState({
    name: "",
    whatId: 0,
    whereId: 0,
    whenId: 0,
    pTypeId: 0,
    whoId: 0,
    actionGroupId: 0,
    displayText: "",
    whoCanSee: "Everyone", // Default value
    isCloned: false,
    original: "",
    showSequence: 0,
    condition: "", // New condition field
  });

  const [showPromptManagement, setShowPromptManagement] = useState(false);
  const [createdActionId, setCreatedActionId] = useState<string | null>(null);

  const [options, setOptions] = useState<{
    what: FilterOption[];
    where: FilterOption[];
    when: FilterOption[];
    type: FilterOption[];
    who: FilterOption[];
    actionGroups: FilterOption[];
  }>({
    what: [],
    where: [],
    when: [],
    type: [],
    who: [],
    actionGroups: [],
  });

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // DEBUG: Confirm loading and error state
  console.log("Loading:", loading, "Error:", error);

  useEffect(() => {
    const fetchOptions = async () => {
      try {
        const authToken = localStorage.getItem("authToken");
        if (!authToken) {
          throw new Error("No auth token found");
        }

        const headers = {
          "accept": "*/*",
          "authToken": authToken
        };

        // Fetch all options in parallel
        const [whatRes, whereRes, whenRes, typeRes, whoRes, actionGroupRes] = await Promise.all([
          fetch(`${API_BASE_URL}/2D8741EB`, { headers }),
          fetch(`${API_BASE_URL}/EE56831E`, { headers }),
          fetch(`${API_BASE_URL}/8E4ABA50`, { headers }),
          fetch(`${API_BASE_URL}/0CC2076A`, { headers }),
          fetch(`${API_BASE_URL}/6089441A`, { headers }),
          fetch(`${API_BASE_URL}/AD6C8106`, { headers }),
        ]);

        // Check if any request failed
        if (!whatRes.ok || !whereRes.ok || !whenRes.ok || !typeRes.ok || !whoRes.ok || !actionGroupRes.ok) {
          throw new Error("Failed to fetch options");
        }

        // Parse all responses
        const [what, where, when, type, who, actionGroups] = await Promise.all([
          whatRes.json(),
          whereRes.json(),
          whenRes.json(),
          typeRes.json(),
          whoRes.json(),
          actionGroupRes.json(),
        ]);

        // Debug log for action groups
        console.log('Action Groups API response:', actionGroups);
        console.log('Action Groups API response type:', typeof actionGroups);
        console.log('Action Groups is array?', Array.isArray(actionGroups));
        if (Array.isArray(actionGroups)) {
          console.log('Action Groups first item:', actionGroups[0]);
        } else if (actionGroups.data && Array.isArray(actionGroups.data)) {
          console.log('Action Groups data first item:', actionGroups.data[0]);
        }

        // Define a type for the action group API response
        interface ActionGroupItem {
          id: number;
          name: string;
          description: string;
          createdDate: string;
          modifiedDate: string;
          showSequence: number;
          isActive: boolean;
        }

        setOptions({
          what: what.data || [],
          where: where.data || [],
          when: when.data || [],
          type: type.data || [],
          who: who.data || [],
          // Handle the action group data based on the actual API response structure
          actionGroups: Array.isArray(actionGroups)
            ? actionGroups.filter((item: ActionGroupItem) => item.isActive)
            : actionGroups.data
              ? actionGroups.data.filter((item: ActionGroupItem) => item.isActive)
              : [],
        });

        console.log('Processed action groups:', Array.isArray(actionGroups)
          ? actionGroups.filter((item: ActionGroupItem) => item.isActive)
          : actionGroups.data
            ? actionGroups.data.filter((item: ActionGroupItem) => item.isActive)
            : []);
      } catch (err) {
        setError(err instanceof Error ? err.message : "Failed to fetch options");
      } finally {
        setLoading(false);
      }
    };

    fetchOptions();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      // Call the onSubmit function provided by the parent component
      await onSubmit(formData);

      // For now, we'll use a mock ID since the API response handling is in the parent component
      // In a real implementation, the parent component would pass back the created action ID
      const mockActionId = "action-" + Date.now().toString();
      setCreatedActionId(mockActionId);

      // Show the prompt management view
      setShowPromptManagement(true);
    } catch (error) {
      console.error("Error creating action:", error);
      setError("Failed to create action. Please try again.");
    }
  };

  if (loading) {
    return (
      <div className="p-4 flex items-center justify-center">
        <Loader2 className="w-6 h-6 animate-spin text-primary" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-4 text-red-500 text-sm">
        {error}
      </div>
    );
  }

  // DEBUG: Confirm API options state before rendering form
  console.log("API options:", options);

  // If showPromptManagement is true, render the PromptManagementView component
  if (showPromptManagement && createdActionId) {
    return (
      <PromptManagementView
        actionId={createdActionId}
        onClose={() => {
          setShowPromptManagement(false);
          onClose(); // Close the entire form
        }}
      />
    );
  }

  // Otherwise, render the action form
  return (
    <form onSubmit={handleSubmit} className="p-4 space-y-4">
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
        <label className="block text-sm font-medium mb-1">What</label>
        <select
          value={formData.whatId}
          onChange={(e) => setFormData({ ...formData, whatId: Number(e.target.value) })}
          className="w-full h-9 px-3 rounded-md bg-teams-input text-sm border-0 focus:outline-none focus:ring-1 focus:ring-primary"
          disabled={isLoading}
          required
        >
          <option value="">Select What</option>
          {options.what.map((option) => (
            <option key={option.id} value={option.id}>
              {option.name}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label className="block text-sm font-medium mb-1">Where</label>
        <select
          value={formData.whereId}
          onChange={(e) => setFormData({ ...formData, whereId: Number(e.target.value) })}
          className="w-full h-9 px-3 rounded-md bg-teams-input text-sm border-0 focus:outline-none focus:ring-1 focus:ring-primary"
          disabled={isLoading}
          required
        >
          <option value="">Select Where</option>
          {options.where.map((option) => (
            <option key={option.id} value={option.id}>
              {option.name}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label className="block text-sm font-medium mb-1">When</label>
        <select
          value={formData.whenId}
          onChange={(e) => setFormData({ ...formData, whenId: Number(e.target.value) })}
          className="w-full h-9 px-3 rounded-md bg-teams-input text-sm border-0 focus:outline-none focus:ring-1 focus:ring-primary"
          disabled={isLoading}
          required
        >
          <option value="">Select When</option>
          {options.when.map((option) => (
            <option key={option.id} value={option.id}>
              {option.name}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label className="block text-sm font-medium mb-1">Type</label>
        <select
          value={formData.pTypeId}
          onChange={(e) => setFormData({ ...formData, pTypeId: Number(e.target.value) })}
          className="w-full h-9 px-3 rounded-md bg-teams-input text-sm border-0 focus:outline-none focus:ring-1 focus:ring-primary"
          disabled={isLoading}
          required
        >
          <option value="">Select Type</option>
          {options.type.map((option) => (
            <option key={option.id} value={option.id}>
              {option.name}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label className="block text-sm font-medium mb-1">Who</label>
        <select
          value={formData.whoId}
          onChange={(e) => setFormData({ ...formData, whoId: Number(e.target.value) })}
          className="w-full h-9 px-3 rounded-md bg-teams-input text-sm border-0 focus:outline-none focus:ring-1 focus:ring-primary"
          disabled={isLoading}
          required
        >
          <option value="">Select Who</option>
          {options.who.map((option) => (
            <option key={option.id} value={option.id}>
              {option.name}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label className="block text-sm font-medium mb-1">Action Group</label>
        <select
          value={formData.actionGroupId}
          onChange={(e) => setFormData({ ...formData, actionGroupId: Number(e.target.value) })}
          className="w-full h-9 px-3 rounded-md bg-teams-input text-sm border-0 focus:outline-none focus:ring-1 focus:ring-primary"
          disabled={isLoading}
          required
        >
          <option value="">Select Action Group</option>
          {options.actionGroups && options.actionGroups.length > 0 ? (
            options.actionGroups.map((option) => (
              <option key={option.id} value={option.id}>
                {option.name}
              </option>
            ))
          ) : (
            <option value="" disabled>No Action Groups Available</option>
          )}
        </select>
        {/* Debug info */}
        <div className="text-xs text-gray-500 mt-1">
          Action Groups Count: {options.actionGroups ? options.actionGroups.length : 0}
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium mb-1">Display Text</label>
        <input
          type="text"
          value={formData.displayText}
          onChange={(e) => setFormData({ ...formData, displayText: e.target.value })}
          className="w-full h-9 px-3 rounded-md bg-teams-input text-sm border-0 focus:outline-none focus:ring-1 focus:ring-primary"
          disabled={isLoading}
          required
        />
      </div>

      <div>
        <label className="block text-sm font-medium mb-1">Condition</label>
        <textarea
          value={formData.condition}
          onChange={(e) => setFormData({ ...formData, condition: e.target.value })}
          className="w-full h-24 px-3 py-2 rounded-md bg-teams-input text-sm border-0 focus:outline-none focus:ring-1 focus:ring-primary"
          disabled={isLoading}
          placeholder="Enter condition for this action"
        />
      </div>

      <div>
        <label className="block text-sm font-medium mb-1">Show Sequence</label>
        <input
          type="number"
          value={formData.showSequence}
          onChange={(e) => setFormData({ ...formData, showSequence: parseInt(e.target.value) || 0 })}
          className="w-full h-9 px-3 rounded-md bg-teams-input text-sm border-0 focus:outline-none focus:ring-1 focus:ring-primary"
          disabled={isLoading}
          min="0"
        />
      </div>

      <div>
        <label className="block text-sm font-medium mb-1">Who Can See</label>
        <input
          type="text"
          value={formData.whoCanSee}
          onChange={(e) => setFormData({ ...formData, whoCanSee: e.target.value })}
          className="w-full h-9 px-3 rounded-md bg-teams-input text-sm border-0 focus:outline-none focus:ring-1 focus:ring-primary"
          disabled={isLoading}
        />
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
          Create Action and Build Prompt
        </button>
      </div>
    </form>
  );
}
