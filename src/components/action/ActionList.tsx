import { useState, useEffect } from "react";
import { Search, Filter, Plus, Pencil, Trash2, X, Loader2 } from "lucide-react";
import { API_BASE_URL } from "@/lib/utils";
import { Action, FilterOption } from "@/types";

type SecondaryNavProps = {
  selectedSecondaryItem: string | null;
  selectedMenu: string | null;
  selectedAction: string | null;
  handleGroupClick: (id: string) => void;
  actions: Action[];
  className?: string;
  refreshActions: () => void;
};

export default function ActionList({
  selectedSecondaryItem,
  handleGroupClick,
  actions,
  refreshActions
}: SecondaryNavProps) {
  const [searchValue, setSearchValue] = useState("");
  const [showFilters, setShowFilters] = useState(false);
  const [activeFilters, setActiveFilters] = useState<{
    what: string[];
    where: string[];
    when: string[];
    type: string[];
    who: string[];
  }>({
    what: [],
    where: [],
    when: [],
    type: [],
    who: []
  });
  
  const [filterOptions, setFilterOptions] = useState<{
    what: FilterOption[];
    where: FilterOption[];
    when: FilterOption[];
    type: FilterOption[];
    who: FilterOption[];
  }>({
    what: [],
    where: [],
    when: [],
    type: [],
    who: []
  });
  
  const [filterOptionsLoading, setFilterOptionsLoading] = useState(true);
  const [localActions, setLocalActions] = useState<Action[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Fetch filter options
  useEffect(() => {
    const fetchFilterOptions = async () => {
      setFilterOptionsLoading(true);
      try {
        const token = localStorage.getItem("authToken");
        const headers = {
          accept: "*/*",
          authToken: token || ""
        };

        // Fetch filter options from API
        const [whatResponse, whereResponse, whenResponse, typeResponse, whoResponse] = await Promise.all([
          fetch(`${API_BASE_URL}/2D8741EB`, { method: "GET", headers }),
          fetch(`${API_BASE_URL}/EE56831E`, { method: "GET", headers }),
          fetch(`${API_BASE_URL}/8E4ABA50`, { method: "GET", headers }),
          fetch(`${API_BASE_URL}/0CC2076A`, { method: "GET", headers }),
          fetch(`${API_BASE_URL}/6089441A`, { method: "GET", headers }),
        ]);

        // Check if all responses are ok
        if (!whatResponse.ok || !whereResponse.ok || !whenResponse.ok || !typeResponse.ok || !whoResponse.ok) {
          throw new Error("Failed to fetch filter options");
        }

        // Parse responses
        const whatData = await whatResponse.json();
        const whereData = await whereResponse.json();
        const whenData = await whenResponse.json();
        const typeData = await typeResponse.json();
        const whoData = await whoResponse.json();

        // Define a type for the API response items
        interface ApiItem {
          id: number;
          name: string;
          isActive: boolean;
          createdDate: string;
          modifiedDate: string;
        }

        // Map API responses to FilterOption type
        const mapToFilterOptions = (items: ApiItem[]): FilterOption[] => {
          return items
            .filter(item => item.isActive)
            .map(item => ({
              id: item.id,
              name: item.name,
              isActive: item.isActive
            }));
        };

        setFilterOptions({
          what: mapToFilterOptions(whatData),
          where: mapToFilterOptions(whereData),
          when: mapToFilterOptions(whenData),
          type: mapToFilterOptions(typeData),
          who: mapToFilterOptions(whoData)
        });

        setFilterOptionsLoading(false);
      } catch (error) {
        console.error("Error fetching filter options:", error);
        setFilterOptionsLoading(false);
      }
    };

    fetchFilterOptions();
  }, []);

  // Function to fetch actions from API
  const fetchActions = async () => {
    setLoading(true);
    setError(null);
    try {
      const token = localStorage.getItem("authToken");
      const response = await fetch(`${API_BASE_URL}/40A64C8B`, {
        method: "GET",
        headers: {
          "accept": "*/*",
          "authToken": token || ""
        }
      });

      if (!response.ok) {
        throw new Error(`Failed to fetch actions: ${response.statusText}`);
      }

      const data = await response.json();
      console.log("API response:", data);

      // Map the API response to our Action type with filter names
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

      const mappedActions = data.map((item: ApiAction) => {
        const action: Action = {
          id: item.id.toString(),
          name: item.name,
          displayText: item.displayText,
          whatId: item.whatId,
          whereId: item.whereId,
          whenId: item.whenId,
          whoId: item.whoId,
          typeId: item.typeId,
          pTypeId: item.typeId, // For backward compatibility
          whoCanSee: item.whoCanSee,
          isCloned: item.isCloned,
          canClone: item.canClone,
          version: item.version,
          createdBy: item.createdBy,
          isActive: item.isActive,
          userId: item.userId,
          orgId: item.orgId,
          createdDate: item.createdDate,
          modifiedDate: item.modifiedDate,
          filters: {
            what: [],
            where: [],
            when: [],
            type: [],
            who: []
          }
        };

        // Map IDs to names using filter options
        if (filterOptions.what.length > 0) {
          const whatOption = filterOptions.what.find(opt => opt.id === item.whatId);
          if (whatOption) action.filters.what.push(whatOption.name);
        }

        if (filterOptions.where.length > 0) {
          const whereOption = filterOptions.where.find(opt => opt.id === item.whereId);
          if (whereOption) action.filters.where.push(whereOption.name);
        }

        if (filterOptions.when.length > 0) {
          const whenOption = filterOptions.when.find(opt => opt.id === item.whenId);
          if (whenOption) action.filters.when.push(whenOption.name);
        }

        if (filterOptions.type.length > 0) {
          const typeOption = filterOptions.type.find(opt => opt.id === item.typeId);
          if (typeOption) action.filters.type.push(typeOption.name);
        }

        if (filterOptions.who.length > 0) {
          const whoOption = filterOptions.who.find(opt => opt.id === item.whoId);
          if (whoOption) action.filters.who.push(whoOption.name);
        }

        return action;
      });

      setLocalActions(mappedActions);
      setLoading(false);
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : "Failed to fetch actions";
      setError(errorMessage);
      setLoading(false);
      console.error("Error fetching actions:", err);
    }
  };

  // Listen for action refresh events
  useEffect(() => {
    const handleRefreshActions = () => {
      console.log('Action refresh event received');
      fetchActions();
    };

    // Add event listener
    window.addEventListener('refreshActionsList', handleRefreshActions as EventListener);

    // Clean up
    return () => {
      window.removeEventListener('refreshActionsList', handleRefreshActions as EventListener);
    };
  }, []);

  // Fetch actions when component mounts or filter options change
  useEffect(() => {
    fetchActions();
  }, [filterOptions]);

  // Get filtered actions based on search input and active filters
  const getFilteredActions = () => {
    return (actions.length > 0 ? actions : localActions).filter((action) => {
      // Text search filter
      const matchesSearch =
        action.name.toLowerCase().includes(searchValue.toLowerCase()) ||
        action.displayText.toLowerCase().includes(searchValue.toLowerCase());

      // Check if we have any active filters
      const hasActiveFilters = Object.values(activeFilters).some(filters =>
        Array.isArray(filters) && filters.length > 0
      );

      // If no active filters, just use the search filter
      if (!hasActiveFilters) return matchesSearch;

      // Apply all active filters
      const matchesWhat = activeFilters.what.length === 0 ||
        activeFilters.what.some(filter => action.filters.what.includes(filter));

      const matchesWhere = activeFilters.where.length === 0 ||
        activeFilters.where.some(filter => action.filters.where.includes(filter));

      const matchesWhen = activeFilters.when.length === 0 ||
        activeFilters.when.some(filter => action.filters.when.includes(filter));

      const matchesType = activeFilters.type.length === 0 ||
        activeFilters.type.some(filter => action.filters.type.includes(filter));

      const matchesWho = activeFilters.who.length === 0 ||
        activeFilters.who.some(filter => action.filters.who.includes(filter));

      return matchesSearch && matchesWhat && matchesWhere && matchesWhen && matchesType && matchesWho;
    });
  };

  // Render the component
  return (
    <div className="h-full flex flex-col bg-teams border-r border-teams-border">
      <div className="p-4 border-b border-teams-border">
        <h2 className="text-lg font-semibold mb-3">Actions</h2>
        <div className="flex items-center gap-2">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <input
              type="text"
              placeholder="Search actions..."
              value={searchValue}
              onChange={(e) => setSearchValue(e.target.value)}
              className="w-full h-10 pl-9 pr-4 rounded-md bg-teams-input text-sm border-0 focus:outline-none focus:ring-1 focus:ring-primary"
            />
          </div>
          <button
            onClick={() => setShowFilters(!showFilters)}
            className={`w-10 h-10 flex items-center justify-center rounded-md ${showFilters ? 'bg-teams-hover' : 'hover:bg-teams-hover'}`}
            aria-label="Toggle filters"
          >
            <Filter className="w-4 h-4" />
          </button>
          <button
            onClick={() => {
              handleGroupClick("add");
            }}
            className="w-10 h-10 flex items-center justify-center rounded-md hover:bg-teams-hover"
            aria-label="Add action"
          >
            <Plus className="w-4 h-4" />
          </button>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto">
        {loading && localActions.length === 0 ? (
          <div className="flex-1 flex items-center justify-center h-full">
            <div className="flex flex-col items-center">
              <Loader2 className="w-8 h-8 animate-spin mb-2" />
              <p className="text-sm text-muted-foreground">Loading actions...</p>
            </div>
          </div>
        ) : error && localActions.length === 0 ? (
          <div className="flex-1 flex items-center justify-center h-full">
            <div className="flex flex-col items-center text-center p-4">
              <div className="bg-red-500/10 text-red-500 p-2 rounded-full mb-2">
                <X className="w-6 h-6" />
              </div>
              <p className="text-sm text-muted-foreground mb-2">Failed to load actions</p>
              <p className="text-xs text-muted-foreground">{error}</p>
              <button
                onClick={() => fetchActions()}
                className="mt-4 px-3 py-1 text-xs rounded-md bg-teams-hover hover:bg-teams-hover/90"
              >
                Retry
              </button>
            </div>
          </div>
        ) : (
          getFilteredActions().map((action) => (
            <div
              key={action.id}
              className={`group px-4 py-3 cursor-pointer teams-transition ${selectedSecondaryItem === action.id ? 'bg-teams-hover' : 'hover:bg-teams-hover'}`}
              onClick={() => handleGroupClick(action.id.toString())}
            >
              <div className="flex items-start gap-3">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between">
                    <h3 className="font-medium text-foreground truncate">
                      {action.name}
                    </h3>
                    <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 teams-transition">
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          // Navigate to the action and set it to edit mode
                          handleGroupClick(action.id.toString());
                          window.dispatchEvent(new CustomEvent('editAction', { detail: action.id.toString() }));
                        }}
                        className="w-6 h-6 rounded-md flex items-center justify-center bg-teams-hover teams-transition hover:bg-teams-icon-hover"
                        aria-label={`Edit ${action.name}`}
                      >
                        <Pencil className="w-3.5 h-3.5 text-foreground" />
                      </button>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          if (confirm(`Are you sure you want to delete "${action.name}"?`)) {
                            // Delete action logic would go here
                            console.log(`Delete action: ${action.id}`);
                          }
                        }}
                        className="w-6 h-6 rounded-md flex items-center justify-center bg-teams-hover teams-transition hover:bg-red-500/20"
                        aria-label={`Delete ${action.name}`}
                      >
                        <Trash2 className="w-3.5 h-3.5 text-foreground" />
                      </button>
                    </div>
                  </div>
                  <p className="text-sm text-muted-foreground mt-1 truncate">
                    {action.displayText}
                  </p>
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
