import { useState, useEffect } from "react";
import { API_BASE_URL } from "@/lib/utils";
import { Action } from "@/types";
import { Loader2, X, Check, Pencil } from "lucide-react";
import { toast } from "@/components/ui/use-toast";
import { Input } from "@/components/ui/input";
import { Checkbox } from "@/components/ui/checkbox";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

interface ActionViewProps {
  selectedActionId: string | null;
  refreshActions: () => void;
}

export default function ActionView({ selectedActionId, refreshActions }: ActionViewProps) {
  const [loading, setLoading] = useState(true);
  const [action, setAction] = useState<Action | null>(null);
  const [isEditing, setIsEditing] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Form state for creating/editing
  const [formData, setFormData] = useState<Partial<Action> & { showSequence?: number, actionGroupId?: number, condition?: string }>({
    name: "",
    displayText: "",
    filters: {
      what: [],
      where: [],
      when: [],
      type: [],
      who: []
    },
    canClone: false,
    showSequence: 0,
    actionGroupId: 0,
    condition: ""
  });

  // Filter options from API
  const [filterOptions, setFilterOptions] = useState({
    what: [],
    where: [],
    when: [],
    type: [],
    who: [],
    actionGroups: []
  });

  // Fetch filter options from API
  useEffect(() => {
    const fetchFilterOptions = async () => {
      setLoading(true);
      try {
        const token = localStorage.getItem("authToken");
        const headers = {
          accept: "*/*",
          authToken: token || ""
        };

        // Fetch filter options from API
        const [whatResponse, whereResponse, whenResponse, typeResponse, whoResponse, actionGroupResponse] = await Promise.all([
          fetch(`${API_BASE_URL}/2D8741EB`, { method: "GET", headers }),
          fetch(`${API_BASE_URL}/EE56831E`, { method: "GET", headers }),
          fetch(`${API_BASE_URL}/8E4ABA50`, { method: "GET", headers }),
          fetch(`${API_BASE_URL}/0CC2076A`, { method: "GET", headers }),
          fetch(`${API_BASE_URL}/6089441A`, { method: "GET", headers }),
          fetch(`${API_BASE_URL}/AD6C8106`, { method: "GET", headers }),
        ]);

        // Check if all responses are ok
        if (!whatResponse.ok || !whereResponse.ok || !whenResponse.ok || !typeResponse.ok || !whoResponse.ok || !actionGroupResponse.ok) {
          throw new Error("Failed to fetch filter options");
        }

        // Parse responses
        const whatData = await whatResponse.json();
        const whereData = await whereResponse.json();
        const whenData = await whenResponse.json();
        const typeData = await typeResponse.json();
        const whoData = await whoResponse.json();
        const actionGroupData = await actionGroupResponse.json();

        console.log("API responses:", { whatData, whereData, whenData, typeData, whoData, actionGroupData });

        // Define a type for the API response items
        interface ApiItem {
          id: number;
          name: string;
          isActive: boolean;
          createdDate: string;
          modifiedDate: string;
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

        console.log('Action Group Data raw:', actionGroupData);
        console.log('Action Group Data type:', typeof actionGroupData);
        console.log('Action Group Data is array?', Array.isArray(actionGroupData));
        if (Array.isArray(actionGroupData)) {
          console.log('Action Group Data first item:', actionGroupData[0]);
        } else if (actionGroupData.data && Array.isArray(actionGroupData.data)) {
          console.log('Action Group Data data first item:', actionGroupData.data[0]);
        }

        const options = {
          what: whatData.map((item: ApiItem) => ({ id: item.id, name: item.name })),
          where: whereData.map((item: ApiItem) => ({ id: item.id, name: item.name })),
          when: whenData.map((item: ApiItem) => ({ id: item.id, name: item.name })),
          type: typeData.map((item: ApiItem) => ({ id: item.id, name: item.name })),
          who: whoData.map((item: ApiItem) => ({ id: item.id, name: item.name })),
          // Handle the action group data based on the actual API response structure
          actionGroups: Array.isArray(actionGroupData)
            ? actionGroupData.filter((item: ActionGroupItem) => item.isActive).map((item: ActionGroupItem) => ({ id: item.id, name: item.name }))
            : actionGroupData.data
              ? actionGroupData.data.filter((item: ActionGroupItem) => item.isActive).map((item: ActionGroupItem) => ({ id: item.id, name: item.name }))
              : []
        };

        setFilterOptions(options);
        console.log("Filter options loaded:", options);
        setLoading(false);
      } catch (error) {
        console.error("Error setting filter options:", error);
        // Fallback to empty arrays if there's an error
        setFilterOptions({
          what: [],
          where: [],
          when: [],
          type: [],
          who: [],
          actionGroups: []
        });
        setLoading(false);
      }
    };

    fetchFilterOptions();
  }, []);

  useEffect(() => {
    const fetchActionDetails = async () => {
      if (!selectedActionId || selectedActionId === "add" || selectedActionId === "details") return;

      console.log('Fetching action details for:', selectedActionId);
      setLoading(true);
      try {
        const token = localStorage.getItem("authToken");
        const response = await fetch(`${API_BASE_URL}/3CC951E1/${selectedActionId}`, {
          method: "GET",
          headers: {
            "accept": "*/*",
            "authToken": token || ""
          }
        });

        if (!response.ok) {
          throw new Error(`Failed to fetch action details: ${response.statusText}`);
        }

        const actionData = await response.json();
        console.log('Action details:', actionData);

        // Map the API response to our Action type
        const action: Action & { showSequence?: number, actionGroupId?: number, condition?: string } = {
          id: actionData.id.toString(),
          name: actionData.name,
          displayText: actionData.displayText,
          whatId: actionData.whatId,
          whereId: actionData.whereId,
          whenId: actionData.whenId,
          pTypeId: actionData.typeId, // API uses typeId, we use pTypeId for backward compatibility
          typeId: actionData.typeId,
          whoId: actionData.whoId,
          filters: {
            what: [],
            where: [],
            when: [],
            type: [],
            who: []
          },
          canClone: actionData.canClone || false,
          isActive: actionData.isActive || true,
          userId: actionData.userId || "",
          whoCanSee: actionData.whoCanSee || "Everyone",
          isCloned: actionData.isCloned || false,
          showSequence: actionData.showSequence || 0,
          actionGroupId: actionData.actionGroupId || 0,
          condition: actionData.condition || "",
          version: actionData.version || "1.0",
          createdBy: actionData.createdBy || "",
          orgId: actionData.orgId || "",
          createdDate: actionData.createdDate || new Date().toISOString(),
          modifiedDate: actionData.modifiedDate || new Date().toISOString()
        };

        console.log('Mapped action with showSequence:', action.showSequence);

        // Find the filter names from their IDs
        const whatOption = filterOptions.what.find(option => option.id === actionData.whatId);
        const whereOption = filterOptions.where.find(option => option.id === actionData.whereId);
        const whenOption = filterOptions.when.find(option => option.id === actionData.whenId);
        const typeOption = filterOptions.type.find(option => option.id === actionData.typeId);
        const whoOption = filterOptions.who.find(option => option.id === actionData.whoId);

        if (whatOption) action.filters.what.push(whatOption.name);
        if (whereOption) action.filters.where.push(whereOption.name);
        if (whenOption) action.filters.when.push(whenOption.name);
        if (typeOption) action.filters.type.push(typeOption.name);
        if (whoOption) action.filters.who.push(whoOption.name);

        setAction(action);
        setFormData(action);
        setIsEditing(false); // Make sure we're in view mode
        setLoading(false);
      } catch (err: Error | unknown) {
        const errorMessage = err instanceof Error ? err.message : "Failed to fetch action details";
        setError(errorMessage);
        setLoading(false);
      }
    };

    if (selectedActionId === "add") {
      // Handle "add" action separately
      setLoading(false);
      setError(null); // Clear any previous errors
      setAction(null);
      setIsEditing(true);
      setFormData({
        name: "",
        displayText: "",
        filters: {
          what: [],
          where: [],
          when: [],
          type: [],
          who: []
        },
        canClone: false,
        showSequence: 0,
        actionGroupId: 0,
        condition: ""
      });
    } else if (selectedActionId === "details") {
      // Handle "details" action separately - don't make API call
      setLoading(false);
      setError(null); // Clear any previous errors
      setAction(null);
      setIsEditing(false);
    } else if (selectedActionId) {
      // Fetch details for a specific action
      fetchActionDetails();
    } else {
      // No action selected, show placeholder
      setLoading(false);
      setError(null); // Clear any previous errors
      setAction(null);
      setIsEditing(false);
    }
  }, [selectedActionId, filterOptions]);

  // Listen for edit action events
  useEffect(() => {
    const handleEditAction = (event: CustomEvent) => {
      console.log('Edit action event received:', event.detail);
      // Make sure we have the action data before enabling edit mode
      if (action) {
        setIsEditing(true);
      } else {
        // If we don't have the action data yet, wait for it to load
        const checkActionInterval = setInterval(() => {
          if (action) {
            setIsEditing(true);
            clearInterval(checkActionInterval);
          }
        }, 100);

        // Clear interval after 5 seconds to prevent infinite checking
        setTimeout(() => clearInterval(checkActionInterval), 5000);
      }
    };

    window.addEventListener('editAction', handleEditAction as EventListener);

    return () => {
      window.removeEventListener('editAction', handleEditAction as EventListener);
    };
  }, [action]);

  const handleCreateAction = async () => {
    setIsSaving(true);
    setError(null);

    try {
      // Initialize IDs
      let whatId = 0;
      let whereId = 0;
      let whenId = 0;
      let typeId = 0;
      let whoId = 0;

      // Get IDs from selected filter names
      if (formData.filters?.what?.length > 0) {
        const selectedWhat = formData.filters.what[0];
        const whatOption = filterOptions.what.find(option => option.name === selectedWhat);
        if (whatOption) whatId = whatOption.id as number;
      }

      if (formData.filters?.where?.length > 0) {
        const selectedWhere = formData.filters.where[0];
        const whereOption = filterOptions.where.find(option => option.name === selectedWhere);
        if (whereOption) whereId = whereOption.id as number;
      }

      if (formData.filters?.when?.length > 0) {
        const selectedWhen = formData.filters.when[0];
        const whenOption = filterOptions.when.find(option => option.name === selectedWhen);
        if (whenOption) whenId = whenOption.id as number;
      }

      if (formData.filters?.type?.length > 0) {
        const selectedType = formData.filters.type[0];
        const typeOption = filterOptions.type.find(option => option.name === selectedType);
        if (typeOption) typeId = typeOption.id as number;
      }

      if (formData.filters?.who?.length > 0) {
        const selectedWho = formData.filters.who[0];
        const whoOption = filterOptions.who.find(option => option.name === selectedWho);
        if (whoOption) whoId = whoOption.id as number;
      }

      // Prepare request payload
      const payload = {
        name: formData.name || "",
        whatId: whatId,
        whereId: whereId,
        whenId: whenId,
        pTypeId: typeId,
        typeId: typeId,
        whoId: whoId,
        displayText: formData.displayText || "",
        whoCanSee: "Everyone", // Default value
        isCloned: false,
        original: "",
        showSequence: formData.showSequence || 0,
        actionGroupId: formData.actionGroupId || 0,
        condition: formData.condition || ""
      };

      console.log('Create action payload:', payload);

      // Make API call
      const token = localStorage.getItem("authToken");
      const response = await fetch(`${API_BASE_URL}/5ADDDAEA`, {
        method: "POST",
        headers: {
          "accept": "*/*",
          "Content-Type": "application/json",
          "authToken": token || ""
        },
        body: JSON.stringify(payload)
      });

      if (!response.ok) {
        throw new Error(`Failed to create action: ${response.statusText}`);
      }

      // Parse the response
      const data = await response.json();
      console.log('Create action response:', data);

      toast({
        title: "Success",
        description: "Action created successfully",
      });

      setIsSaving(false);
      setIsEditing(false);

      // Dispatch a custom event to refresh the action list
      window.dispatchEvent(new CustomEvent('refreshActionsList'));

      // Call the refreshActions prop to update the parent component
      refreshActions();

      // Get the created action ID from the response
      const createdActionId = data?.id?.toString() || null;

      // Navigate to the prompts page with the newly created action
      if (createdActionId) {
        // First, dispatch an event to change the menu to prompts
        window.dispatchEvent(new CustomEvent('navigateToMenu', { detail: 'prompts' }));

        // Then, pass the action ID to the prompt creation page
        window.dispatchEvent(new CustomEvent('createPromptWithAction', { detail: createdActionId }));
      } else {
        // If we don't have an action ID, just go back to the action list
        window.dispatchEvent(new CustomEvent('navigateToAction', { detail: null }));
      }
    } catch (err: Error | unknown) {
      const errorMessage = err instanceof Error ? err.message : "Failed to create action";
      setError(errorMessage);
      setIsSaving(false);
    }
  };

  const handleUpdateAction = async () => {
    if (!action) return;

    setIsSaving(true);
    setError(null);

    try {
      // Use the original IDs if no filters are selected, otherwise find the IDs from the selected filter names
      let whatId = action.whatId || 0;
      let whereId = action.whereId || 0;
      let whenId = action.whenId || 0;
      let typeId = action.typeId || 0;
      let whoId = action.whoId || 0;

      // If filters have been changed, get the new IDs
      if (formData.filters?.what?.length > 0) {
        const selectedWhat = formData.filters.what[0];
        const whatOption = filterOptions.what.find(option => option.name === selectedWhat);
        if (whatOption) whatId = whatOption.id as number;
      }

      if (formData.filters?.where?.length > 0) {
        const selectedWhere = formData.filters.where[0];
        const whereOption = filterOptions.where.find(option => option.name === selectedWhere);
        if (whereOption) whereId = whereOption.id as number;
      }

      if (formData.filters?.when?.length > 0) {
        const selectedWhen = formData.filters.when[0];
        const whenOption = filterOptions.when.find(option => option.name === selectedWhen);
        if (whenOption) whenId = whenOption.id as number;
      }

      if (formData.filters?.type?.length > 0) {
        const selectedType = formData.filters.type[0];
        const typeOption = filterOptions.type.find(option => option.name === selectedType);
        if (typeOption) typeId = typeOption.id as number;
      }

      if (formData.filters?.who?.length > 0) {
        const selectedWho = formData.filters.who[0];
        const whoOption = filterOptions.who.find(option => option.name === selectedWho);
        if (whoOption) whoId = whoOption.id as number;
      }

      // Prepare request payload
      const payload = {
        id: action.id,
        name: formData.name || "",
        whatId: whatId,
        whereId: whereId,
        whenId: whenId,
        pTypeId: typeId,
        typeId: typeId,
        whoId: whoId,
        displayText: formData.displayText || "",
        whoCanSee: "Everyone", // Default value
        isCloned: action.isCloned || false,
        showSequence: formData.showSequence || 0,
        actionGroupId: formData.actionGroupId || 0,
        condition: formData.condition || ""
      };

      console.log('Update action payload:', payload);

      // Make API call
      const token = localStorage.getItem("authToken");
      const response = await fetch(`${API_BASE_URL}/41D3547A/${action.id}`, {
        method: "PUT",
        headers: {
          "accept": "*/*",
          "Content-Type": "application/json",
          "authToken": token || ""
        },
        body: JSON.stringify(payload)
      });

      if (!response.ok) {
        throw new Error(`Failed to update action: ${response.statusText}`);
      }

      // Parse the response
      const data = await response.json();
      console.log('Update action response:', data);

      toast({
        title: "Success",
        description: "Action updated successfully",
      });

      // Update the action with the latest data
      setAction({
        ...action,
        ...formData,
        modifiedDate: new Date().toISOString()
      });

      setIsSaving(false);
      setIsEditing(false);

      // Dispatch a custom event to refresh the action list
      window.dispatchEvent(new CustomEvent('refreshActionsList'));

      // Call the refreshActions prop to update the parent component
      refreshActions();
    } catch (err: Error | unknown) {
      const errorMessage = err instanceof Error ? err.message : "Failed to update action";
      setError(errorMessage);
      setIsSaving(false);
    }
  };

  const handleFilterChange = (filterType: keyof typeof filterOptions, value: string) => {
    if (!formData.filters) return;

    // For single select, we replace the current value instead of toggling
    // If the value is already selected, clicking it again will deselect it
    const currentFilters = formData.filters[filterType] || [];
    const updatedFilters = currentFilters.includes(value) ? [] : [value];

    setFormData({
      ...formData,
      filters: {
        ...formData.filters,
        [filterType]: updatedFilters
      }
    });
  };

  // Show loading state while fetching action details
  if (loading) {
    return (
      <div className="flex-1 flex items-center justify-center p-8 bg-teams text-teams-foreground">
        <div className="flex flex-col items-center">
          <Loader2 className="w-8 h-8 animate-spin mb-4" />
          <p>Loading action details...</p>
        </div>
      </div>
    );
  }

  // Show placeholder when no action is selected
  if (!selectedActionId && !isEditing) {
    return (
      <div className="flex-1 p-8 bg-teams text-teams-foreground overflow-y-auto">
        <div className="max-w-3xl mx-auto">
          <div className="flex justify-between items-center mb-6">
            <h1 className="text-xs font-bold">Actions</h1>
          </div>

          <div className="flex items-center justify-center h-[400px] border border-dashed border-teams-border rounded-lg">
            <div className="text-center p-6">
              <h2 className="text-xs font-semibold mb-2">Welcome to Actions</h2>
              <p className="text-muted-foreground mb-4">Create and manage actions for your team</p>
              <div className="flex flex-col gap-2">
                <p className="text-xs">â€¢ Select an action from the list to view details</p>
                <p className="text-xs">â€¢ Click the + button to create a new action</p>
                <p className="text-xs">â€¢ Edit actions to customize their behavior</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Show loading state
  if (loading && !isEditing) {
    return (
      <div className="flex-1 flex items-center justify-center p-8 bg-teams text-teams-foreground">
        <div className="flex flex-col items-center">
          <Loader2 className="w-8 h-8 animate-spin mb-4" />
          <p>Loading action details...</p>
        </div>
      </div>
    );
  }

  // Show create/edit form
  if (isEditing) {
    return (
      <div className="flex-1 p-8 bg-teams text-teams-foreground overflow-y-auto">
        <div className="max-w-3xl mx-auto">
          <div className="flex justify-between items-center mb-6">
            <h1 className="text-xs font-bold">
              {action ? "Edit Action" : "Create Action"}
            </h1>
            <Button
              variant="ghost"
              size="icon"
              onClick={() => {
                setIsEditing(false);
                if (selectedActionId === "add") {
                  // If we're in add mode, go back to the placeholder view
                  // Use the Dashboard's navigation mechanism
                  window.dispatchEvent(new CustomEvent('navigateToAction', { detail: null }));
                }
              }}
            >
              <X className="w-5 h-5" />
            </Button>
          </div>

          {error && (
            <div className="mb-6 p-4 bg-red-500/10 border border-red-500/30 rounded-md text-red-500">
              {error}
            </div>
          )}

          <div className="space-y-6">
            <div>
              <label className="block text-sm font-medium mb-2">Name</label>
              <Input
                value={formData.name || ""}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                placeholder="Enter action name"
                className="w-full"
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-2">Display Text</label>
              <Input
                value={formData.displayText || ""}
                onChange={(e) => setFormData({ ...formData, displayText: e.target.value })}
                placeholder="Enter display text"
                className="w-full"
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-2">Condition</label>
              <textarea
                value={formData.condition || ""}
                onChange={(e) => setFormData({ ...formData, condition: e.target.value })}
                placeholder="Enter condition for this action"
                className="w-full h-24 px-3 py-2 rounded-md bg-teams-input text-sm border-0 focus:outline-none focus:ring-1 focus:ring-primary"
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-2">Show Sequence</label>
              <Input
                type="number"
                value={formData.showSequence?.toString() || "0"}
                onChange={(e) => setFormData({ ...formData, showSequence: parseInt(e.target.value) || 0 })}
                placeholder="Enter sequence number"
                className="w-full"
                min="0"
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-2">Action Group</label>
              <Select
                value={formData.actionGroupId?.toString() || "0"}
                onValueChange={(value) => {
                  setFormData({ ...formData, actionGroupId: parseInt(value) || 0 });
                }}
              >
                <SelectTrigger className="w-full">
                  <SelectValue placeholder="Select Action Group" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="0">None</SelectItem>
                  {filterOptions.actionGroups && filterOptions.actionGroups.length > 0 ? (
                    filterOptions.actionGroups.map((option) => (
                      <SelectItem key={option.id} value={option.id.toString()}>
                        {option.name}
                      </SelectItem>
                    ))
                  ) : (
                    <SelectItem value="" disabled>No Action Groups Available</SelectItem>
                  )}
                </SelectContent>
              </Select>
              {/* Debug info */}
              <div className="text-xs text-gray-500 mt-1">
                Action Groups Count: {filterOptions.actionGroups ? filterOptions.actionGroups.length : 0}
              </div>
            </div>

            <div>
              <h3 className="text-xs font-medium mb-4">Choose filters</h3>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* What filter */}
                <div>
                  <label className="block text-sm font-medium mb-2">What</label>
                  <Select
                    value={formData.filters?.what?.[0] || ""}
                    onValueChange={(value) => {
                      const option = filterOptions.what.find(opt => opt.name === value);
                      if (option) {
                        handleFilterChange('what', option.name);
                      }
                    }}
                  >
                    <SelectTrigger className="w-full">
                      <SelectValue placeholder="Select option" />
                    </SelectTrigger>
                    <SelectContent>
                      {filterOptions.what.map((option) => (
                        <SelectItem key={option.id} value={option.name}>
                          {option.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <div className="mt-2 flex flex-wrap gap-2">
                    {formData.filters?.what?.map((item) => (
                      <div key={item} className="bg-teams-hover text-foreground px-2 py-1 rounded-md text-xs flex items-center">
                        {item}
                        <button
                          onClick={() => handleFilterChange('what', item)}
                          className="ml-1 text-foreground hover:text-foreground/80"
                        >
                          <X className="w-3 h-3" />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Where filter */}
                <div>
                  <label className="block text-sm font-medium mb-2">Where</label>
                  <Select
                    value={formData.filters?.where?.[0] || ""}
                    onValueChange={(value) => {
                      const option = filterOptions.where.find(opt => opt.name === value);
                      if (option) {
                        handleFilterChange('where', option.name);
                      }
                    }}
                  >
                    <SelectTrigger className="w-full">
                      <SelectValue placeholder="Select option" />
                    </SelectTrigger>
                    <SelectContent>
                      {filterOptions.where.map((option) => (
                        <SelectItem key={option.id} value={option.name}>
                          {option.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <div className="mt-2 flex flex-wrap gap-2">
                    {formData.filters?.where?.map((item) => (
                      <div key={item} className="bg-teams-hover text-foreground px-2 py-1 rounded-md text-xs flex items-center">
                        {item}
                        <button
                          onClick={() => handleFilterChange('where', item)}
                          className="ml-1 text-foreground hover:text-foreground/80"
                        >
                          <X className="w-3 h-3" />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>

                {/* When filter */}
                <div>
                  <label className="block text-sm font-medium mb-2">When</label>
                  <Select
                    value={formData.filters?.when?.[0] || ""}
                    onValueChange={(value) => {
                      const option = filterOptions.when.find(opt => opt.name === value);
                      if (option) {
                        handleFilterChange('when', option.name);
                      }
                    }}
                  >
                    <SelectTrigger className="w-full">
                      <SelectValue placeholder="Select option" />
                    </SelectTrigger>
                    <SelectContent>
                      {filterOptions.when.map((option) => (
                        <SelectItem key={option.id} value={option.name}>
                          {option.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <div className="mt-2 flex flex-wrap gap-2">
                    {formData.filters?.when?.map((item) => (
                      <div key={item} className="bg-teams-hover text-foreground px-2 py-1 rounded-md text-xs flex items-center">
                        {item}
                        <button
                          onClick={() => handleFilterChange('when', item)}
                          className="ml-1 text-foreground hover:text-foreground/80"
                        >
                          <X className="w-3 h-3" />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Type filter */}
                <div>
                  <label className="block text-sm font-medium mb-2">Type</label>
                  <Select
                    value={formData.filters?.type?.[0] || ""}
                    onValueChange={(value) => {
                      const option = filterOptions.type.find(opt => opt.name === value);
                      if (option) {
                        handleFilterChange('type', option.name);
                      }
                    }}
                  >
                    <SelectTrigger className="w-full">
                      <SelectValue placeholder="Select option" />
                    </SelectTrigger>
                    <SelectContent>
                      {filterOptions.type.map((option) => (
                        <SelectItem key={option.id} value={option.name}>
                          {option.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <div className="mt-2 flex flex-wrap gap-2">
                    {formData.filters?.type?.map((item) => (
                      <div key={item} className="bg-teams-hover text-foreground px-2 py-1 rounded-md text-xs flex items-center">
                        {item}
                        <button
                          onClick={() => handleFilterChange('type', item)}
                          className="ml-1 text-foreground hover:text-foreground/80"
                        >
                          <X className="w-3 h-3" />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Who filter */}
                <div>
                  <label className="block text-sm font-medium mb-2">Who</label>
                  <Select
                    value={formData.filters?.who?.[0] || ""}
                    onValueChange={(value) => {
                      const option = filterOptions.who.find(opt => opt.name === value);
                      if (option) {
                        handleFilterChange('who', option.name);
                      }
                    }}
                  >
                    <SelectTrigger className="w-full">
                      <SelectValue placeholder="Select option" />
                    </SelectTrigger>
                    <SelectContent>
                      {filterOptions.who.map((option) => (
                        <SelectItem key={option.id} value={option.name}>
                          {option.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <div className="mt-2 flex flex-wrap gap-2">
                    {formData.filters?.who?.map((item) => (
                      <div key={item} className="bg-teams-hover text-foreground px-2 py-1 rounded-md text-xs flex items-center">
                        {item}
                        <button
                          onClick={() => handleFilterChange('who', item)}
                          className="ml-1 text-foreground hover:text-foreground/80"
                        >
                          <X className="w-3 h-3" />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            <div className="flex items-center space-x-2">
              <Checkbox
                id="canClone"
                checked={formData.canClone || false}
                onCheckedChange={(checked) =>
                  setFormData({ ...formData, canClone: checked as boolean })
                }
              />
              <label
                htmlFor="canClone"
                className="text-xs font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
              >
                Can clone
              </label>
            </div>

            <div className="flex justify-end gap-4 pt-6">
              <Button
                variant="outline"
                className="border-teams-border hover:bg-teams-hover hover:text-foreground"
                onClick={() => {
                  if (action) {
                    setIsEditing(false);
                    setFormData(action);
                  } else if (selectedActionId === "add") {
                    // If we're in add mode, go back to the placeholder view
                    window.dispatchEvent(new CustomEvent('navigateToAction', { detail: null }));
                  } else {
                    setIsEditing(false);
                  }
                }}
              >
                Cancel
              </Button>
              <Button
                className="bg-teams-hover hover:bg-teams-hover/90 text-foreground font-medium"
                onClick={action ? handleUpdateAction : handleCreateAction}
                disabled={isSaving}
              >
                {isSaving ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    {action ? "Updating..." : "Creating..."}
                  </>
                ) : (
                  <>
                    <Check className="mr-2 h-4 w-4" />
                    {action ? "Save and Create prompt" : "Create Action"}
                  </>
                )}
              </Button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Show action details
  return (
    <div className="flex-1 p-8 bg-teams text-teams-foreground overflow-y-auto">
      {action && (
        <div className="max-w-3xl mx-auto">
          <div className="flex justify-between items-center mb-6">
            <h1 className="text-xs font-bold">{action.name}</h1>
            <Button
              variant="outline"
              className="border-teams-border hover:bg-teams-hover hover:text-foreground"
              onClick={() => {
                setIsEditing(true);
                setFormData(action);
              }}
            >
              <Pencil className="w-4 h-4 mr-2" />
              Edit
            </Button>
          </div>

          <div className="space-y-6">
            <div>
              <h2 className="text-xs font-medium mb-2">Display Text</h2>
              <p className="text-muted-foreground">{action.displayText}</p>
            </div>

            <div>
              <h2 className="text-xs font-medium mb-2">Condition</h2>
              <p className="text-muted-foreground">
                {(action as Action & { condition?: string }).condition || 'No condition specified'}
              </p>
            </div>

            <div>
              <h2 className="text-xs font-medium mb-2">Show Sequence</h2>
              <p className="text-muted-foreground">{(action as Action & { showSequence?: number }).showSequence || 0}</p>
            </div>

            <div>
              <h2 className="text-xs font-medium mb-2">Action Group</h2>
              <p className="text-muted-foreground">
                {(() => {
                  const actionWithGroup = action as Action & { actionGroupId?: number };
                  return actionWithGroup.actionGroupId && actionWithGroup.actionGroupId > 0 ?
                    filterOptions.actionGroups.find(g => g.id === actionWithGroup.actionGroupId)?.name || 'None' :
                    'None';
                })()}
              </p>
            </div>

            <div>
              <h2 className="text-xs font-medium mb-4">Filters</h2>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <h3 className="text-xs font-medium mb-2">What</h3>
                  <div className="flex flex-wrap gap-2">
                    {action.filters.what.map((item) => (
                      <div key={item} className="bg-teams-hover text-foreground px-2 py-1 rounded-md text-xs">
                        {item}
                      </div>
                    ))}
                  </div>
                </div>

                <div>
                  <h3 className="text-xs font-medium mb-2">Where</h3>
                  <div className="flex flex-wrap gap-2">
                    {action.filters.where.map((item) => (
                      <div key={item} className="bg-teams-hover text-foreground px-2 py-1 rounded-md text-xs">
                        {item}
                      </div>
                    ))}
                  </div>
                </div>

                <div>
                  <h3 className="text-xs font-medium mb-2">When</h3>
                  <div className="flex flex-wrap gap-2">
                    {action.filters.when.map((item) => (
                      <div key={item} className="bg-teams-hover text-foreground px-2 py-1 rounded-md text-xs">
                        {item}
                      </div>
                    ))}
                  </div>
                </div>

                <div>
                  <h3 className="text-xs font-medium mb-2">Type</h3>
                  <div className="flex flex-wrap gap-2">
                    {action.filters.type.map((item) => (
                      <div key={item} className="bg-teams-hover text-foreground px-2 py-1 rounded-md text-xs">
                        {item}
                      </div>
                    ))}
                  </div>
                </div>

                <div>
                  <h3 className="text-xs font-medium mb-2">Who</h3>
                  <div className="flex flex-wrap gap-2">
                    {action.filters.who.map((item) => (
                      <div key={item} className="bg-teams-hover text-foreground px-2 py-1 rounded-md text-xs">
                        {item}
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            <div>
              <h2 className="text-xs font-medium mb-2">Options</h2>
              <div className="flex items-center">
                <Checkbox id="viewCanClone" checked={action.canClone} disabled />
                <label
                  htmlFor="viewCanClone"
                  className="ml-2 text-sm font-medium leading-none"
                >
                  Can clone
                </label>
              </div>
            </div>

            <div className="border-t border-teams-divider pt-6 mt-6">
              <div className="flex justify-between text-sm text-muted-foreground">
                <div>Created: {new Date(action.createdDate).toLocaleDateString()}</div>
                <div>Last modified: {new Date(action.modifiedDate).toLocaleDateString()}</div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

