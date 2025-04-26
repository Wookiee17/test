import { useState, useEffect, useRef, useCallback } from "react";
import { Search, Filter, Plus, MoreHorizontal, X, Loader2, Pencil, Trash2, ChevronDown, ChevronUp } from "lucide-react";
import { format, parseISO, compareDesc } from "date-fns";
import { API_BASE_URL, cn, CreateCompany, EditCompany, DeleteCompany, GetCompanies, SearchCompanies } from "@/lib/utils";
import { toast } from "@/components/ui/use-toast";
import { Company } from "@/types";

// Helper function to generate UUID in browser
function generateUUID() {
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function(c) {
    const r = Math.random() * 16 | 0;
    const v = c === 'x' ? r : (r & 0x3 | 0x8);
    return v.toString(16);
  });
}

type SecondaryItem = { id: string; name: string };
type SecondaryGroup = { name: string; items: SecondaryItem[] };

type SecondaryContentWithItems = {
  title: string;
  items: SecondaryItem[];
  addButton?: string;
};
type SecondaryContentWithGroups = { title: string; groups: SecondaryGroup[] };
type SecondaryContentEmpty = { title: string; items: never[] };
type SecondaryContent =
  | SecondaryContentWithItems
  | SecondaryContentWithGroups
  | SecondaryContentEmpty;

type SecondaryNavProps = {
  selectedMenu: string;
  handleGroupClick: (groupName: string) => void;
  selectedCompany: string;
  companies?: Company[];
  className?: string;
  selectedSecondaryItem: string | null;
  onAddCompany?: (company: Omit<Company, 'id'>) => void;
  refreshCompanies: () => Promise<void>;
  setSelectedSecondaryItem?: (item: string | null) => void;
  // Removed onEditCompany and onDeleteCompany as we're making API calls directly
};

export default function CompanyList({
  selectedSecondaryItem,
  selectedMenu,
  selectedCompany,
  handleGroupClick,
  companies: initialCompanies,
  className,
  onAddCompany,
  refreshCompanies,
  setSelectedSecondaryItem
}: SecondaryNavProps) {
  const [searchValue, setSearchValue] = useState("");
  const [showAddModal, setShowAddModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [selectedCompanyForAction, setSelectedCompanyForAction] = useState<Company | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showFilters, setShowFilters] = useState(false);
  const [sortBy, setSortBy] = useState<'name' | 'date'>('name');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('asc');
  
  // Lazy loading states
  const [companies, setCompanies] = useState<Company[]>(initialCompanies || []);
  const [page, setPage] = useState(1);
  const [pageSize] = useState(10);
  const [hasMore, setHasMore] = useState(true);
  const [isLoading, setIsLoading] = useState(false);
  const [filter, setFilter] = useState<'alphabetical' | 'latest'>('alphabetical');
  const [isSearching, setIsSearching] = useState(false);
  const searchTimeoutRef = useRef<number | null>(null);
  const observerRef = useRef<IntersectionObserver | null>(null);
  const loadingRef = useRef<HTMLDivElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const isFetchingRef = useRef(false);
  
  const [newCompany, setNewCompany] = useState<Omit<Company, 'id'>>({
    name: "",
    website: "",
    otherDomains: "",
    isActive: true,
    userId: "", // This should be set by the parent component
    createdDate: new Date().toISOString(),
    modifiedDate: new Date().toISOString(),
    success: true,
    status_code: 200,
    message: "Company created successfully",
    data: {
      id: "",
      company_overview: {
        name: null,
        industry_type: null,
        founding_year: null,
        mission: null,
        vision: null,
        tagline: null,
        summary: null
      },
      history_future_outlook: {
        history: null,
        timelines: [],
        future_milestones: null,
        strategic_planning: null
      },
      branding_operations: {
        logo: null,
        contact_details: null,
        tags: null,
        domain: null,
        headquarters: null,
        other_locations: null,
        corporate_hierarchy: null
      },
      funding_events: [],
      workforce_overview: {
        total_headcount: null,
        dept_headcount: null
      },
      achievements_recognition: [],
      financial_overview: {
        stock_ticker_symbol: null,
        listed_market_exchange: null,
        annual_revenue_displayed: null,
        annual_revenue_numeric: null,
        total_funding_received: null,
        last_funding_round_date: null,
        latest_funding_stage: null
      }
    }
  });

  // Fetch companies with pagination
  const fetchCompanies = useCallback(async (pageNum: number, filterType: 'alphabetical' | 'latest', isInitialLoad = false) => {
    // Skip if already loading or if we're in search mode
    if (isLoading || isFetchingRef.current || isSearching) return;
    
    isFetchingRef.current = true;
    setIsLoading(true);
    
    try {
      console.log(`Fetching companies: page=${pageNum}, filter=${filterType}, current state page=${page}`);
      const response = await fetch(`${API_BASE_URL}/${GetCompanies}?page=${pageNum}&pageSize=${pageSize}&filter=${filterType}`, {
        method: 'GET',
        headers: {
          'authToken': localStorage.getItem('authToken') || '',
        }
      });

      if (!response.ok) {
        throw new Error('Failed to fetch companies');
      }

      const data = await response.json();
      console.log(`Received ${data.companies.length} companies, hasMore: ${data.hasMore}`);
      
      // Update companies state
      setCompanies(prev => isInitialLoad || pageNum === 1 ? data.companies : [...prev, ...data.companies]);
      setHasMore(data.hasMore);
      setPage(pageNum);
    } catch (err) {
      console.error('Error fetching companies:', err);
      toast({
        title: "Error",
        description: err instanceof Error ? err.message : 'Failed to load companies',
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
      isFetchingRef.current = false;
    }
  }, [pageSize, isLoading, isSearching]);

  // Search companies API
  const searchCompanies = useCallback(async (query: string, pageNum: number, isNewSearch = false) => {
    if (!query.trim() || (isLoading && !isNewSearch) || isFetchingRef.current) return;
    
    isFetchingRef.current = true;
    setIsLoading(true);
    setIsSearching(true);
    
    try {
      console.log(`Searching companies: query=${query}, page=${pageNum}`);
      const response = await fetch(`${API_BASE_URL}/${SearchCompanies}?query=${encodeURIComponent(query)}&page=${pageNum}&pageSize=${pageSize}`, {
        method: 'GET',
        headers: {
          'authToken': localStorage.getItem('authToken') || '',
        }
      });

      if (!response.ok) {
        throw new Error('Failed to search companies');
      }

      const data = await response.json();
      console.log('Search response:', data);
      
      // Handle different response formats
      // If data is an array, it's the companies array directly
      const companiesArray = Array.isArray(data) ? data : data.companies || [];
      const hasMoreResults = Array.isArray(data) ? companiesArray.length === pageSize : (data.hasMore || false);
      
      console.log(`Search returned ${companiesArray.length} companies, hasMore: ${hasMoreResults}`);
      
      // Update companies state - replace the companies list with search results for new searches
      if (isNewSearch) {
        console.log('Setting new search results:', companiesArray);
        setCompanies(companiesArray);
      } else {
        console.log('Appending search results:', companiesArray);
        setCompanies(prev => [...prev, ...companiesArray]);
      }
      setHasMore(hasMoreResults);
      setPage(pageNum);
    } catch (err) {
      console.error('Error searching companies:', err);
      toast({
        title: "Error",
        description: err instanceof Error ? err.message : 'Failed to search companies',
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
      isFetchingRef.current = false;
    }
  }, [pageSize, isLoading]);

  // Handle search input changes with debounce
  const handleSearchChange = useCallback((value: string) => {
    setSearchValue(value);
    
    // Clear any existing timeout
    if (searchTimeoutRef.current) {
      window.clearTimeout(searchTimeoutRef.current);
    }
    
    // If search is cleared, reset to normal fetch mode
    if (!value.trim()) {
      console.log('Search cleared, resetting to full company list with page 1');
      
      // Reset all search-related state in one go
      // This prevents multiple re-renders that could trigger unwanted API calls
      setIsSearching(false);
      setPage(1);
      setHasMore(true);
      
      // Use a flag to prevent other effects from triggering API calls
      isFetchingRef.current = true;
      
      // Delay the API call to ensure all state updates are processed
      setTimeout(() => {
        console.log('Executing delayed fetch after search clear with forced page 1');
        // Force page 1 in the API call regardless of state
        fetch(`${API_BASE_URL}/${GetCompanies}?page=1&pageSize=${pageSize}&filter=${filter}`, {
          method: 'GET',
          headers: {
            'authToken': localStorage.getItem('authToken') || '',
          }
        })
        .then(response => {
          if (!response.ok) {
            throw new Error('Failed to fetch companies');
          }
          return response.json();
        })
        .then(data => {
          console.log(`Received ${data.companies.length} companies after search clear, hasMore: ${data.hasMore}`);
          setCompanies(data.companies || []);
          setHasMore(data.hasMore || false);
          setPage(1); // Reinforce page 1
        })
        .catch(err => {
          console.error('Error fetching companies after search clear:', err);
          toast({
            title: "Error",
            description: err instanceof Error ? err.message : 'Failed to load companies',
            variant: "destructive",
          });
        })
        .finally(() => {
          isFetchingRef.current = false;
          setIsLoading(false);
        });
      }, 50);
      
      return;
    }
    
    // Set a new timeout for the search
    searchTimeoutRef.current = window.setTimeout(() => {
      console.log('Search timeout triggered, searching with page 1');
      setPage(1);
      searchCompanies(value, 1, true);
    }, 500); // 500ms debounce
  }, [filter, pageSize]);

  // Add a clear search button
  const clearSearch = useCallback(() => {
    console.log('Clear search button clicked, resetting to page 1');
    
    // Reset search value first
    setSearchValue('');
    
    // Reset all search-related state in one go
    setIsSearching(false);
    setPage(1);
    setHasMore(true);
    
    // Use a flag to prevent other effects from triggering API calls
    isFetchingRef.current = true;
    setIsLoading(true);
    
    // Make a direct API call with forced page 1
    console.log('Making direct API call after clear button with forced page 1');
    fetch(`${API_BASE_URL}/${GetCompanies}?page=1&pageSize=${pageSize}&filter=${filter}`, {
      method: 'GET',
      headers: {
        'authToken': localStorage.getItem('authToken') || '',
      }
    })
    .then(response => {
      if (!response.ok) {
        throw new Error('Failed to fetch companies');
      }
      return response.json();
    })
    .then(data => {
      console.log(`Received ${data.companies.length} companies after clear button, hasMore: ${data.hasMore}`);
      setCompanies(data.companies || []);
      setHasMore(data.hasMore || false);
      setPage(1); // Reinforce page 1
    })
    .catch(err => {
      console.error('Error fetching companies after clear button:', err);
      toast({
        title: "Error",
        description: err instanceof Error ? err.message : 'Failed to load companies',
        variant: "destructive",
      });
    })
    .finally(() => {
      isFetchingRef.current = false;
      setIsLoading(false);
    });
  }, [filter, pageSize]);

  // Load more companies when scrolled to bottom
  const loadMoreCompanies = useCallback(() => {
    if (!hasMore || isLoading || isFetchingRef.current) return;
    
    if (isSearching && searchValue.trim()) {
      console.log('Loading more search results, page:', page + 1);
      searchCompanies(searchValue, page + 1);
    } else {
      console.log('Loading more companies, page:', page + 1);
      fetchCompanies(page + 1, filter);
    }
  }, [fetchCompanies, hasMore, isLoading, page, filter, isSearching, searchValue, searchCompanies]);

  // Initialize intersection observer for infinite scrolling
  useEffect(() => {
    // Disconnect previous observer if exists
    if (observerRef.current) {
      observerRef.current.disconnect();
    }

    // Create new observer
    observerRef.current = new IntersectionObserver(
      (entries) => {
        const [entry] = entries;
        if (entry.isIntersecting && hasMore && !isLoading && !isFetchingRef.current) {
          loadMoreCompanies();
        }
      },
      { 
        threshold: 0.1, 
        rootMargin: "100px" 
      }
    );

    // Observe loading element if it exists
    if (loadingRef.current) {
      observerRef.current.observe(loadingRef.current);
    }

    return () => {
      if (observerRef.current) {
        observerRef.current.disconnect();
      }
    };
  }, [loadMoreCompanies, hasMore, isLoading]);

  // Alternative approach: manual scroll detection with debounce
  const handleScroll = useCallback(() => {
    if (!containerRef.current || isLoading || !hasMore || isFetchingRef.current) return;
    
    const container = containerRef.current;
    const { scrollTop, scrollHeight, clientHeight } = container;
    
    // Check if scrolled to bottom (with a small threshold)
    if (scrollHeight - scrollTop - clientHeight < 50) {
      loadMoreCompanies();
    }
  }, [loadMoreCompanies, isLoading, hasMore]);

  // Add scroll event listener with debounce
  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;
    
    // Debounce scroll handler to prevent too many calls
    let scrollTimeout: number | null = null;
    
    const debouncedScrollHandler = () => {
      if (scrollTimeout) {
        window.clearTimeout(scrollTimeout);
      }
      
      scrollTimeout = window.setTimeout(() => {
        handleScroll();
      }, 200); // 200ms debounce
    };
    
    container.addEventListener('scroll', debouncedScrollHandler);
    
    return () => {
      if (scrollTimeout) {
        window.clearTimeout(scrollTimeout);
      }
      container.removeEventListener('scroll', debouncedScrollHandler);
    };
  }, [handleScroll]);

  // Initial fetch - only once on component mount
  useEffect(() => {
    // Only fetch if no initial companies were provided
    if (!initialCompanies || initialCompanies.length === 0) {
      fetchCompanies(1, filter, true);
    } else {
      setCompanies(initialCompanies);
    }
    
    // Cleanup search timeout on unmount
    return () => {
      if (searchTimeoutRef.current) {
        window.clearTimeout(searchTimeoutRef.current);
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Refetch when filter changes (only if not in search mode)
  useEffect(() => {
    if (isSearching) return;
    
    if (sortBy === 'name') {
      setFilter('alphabetical');
    } else {
      setFilter('latest');
    }
    
    // Only reset and fetch if the filter has actually changed
    if ((sortBy === 'name' && filter !== 'alphabetical') || 
        (sortBy === 'date' && filter !== 'latest')) {
      // Reset pagination and fetch with new filter
      setPage(1);
      fetchCompanies(1, sortBy === 'name' ? 'alphabetical' : 'latest', true);
    }
  }, [sortBy, fetchCompanies, filter, isSearching]);

  // Custom refresh function that uses our pagination
  const handleRefreshCompanies = useCallback(async () => {
    await fetchCompanies(1, filter, true);
    if (refreshCompanies) {
      await refreshCompanies();
    }
  }, [fetchCompanies, filter, refreshCompanies]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setIsSubmitting(true);

    try {
      const response = await fetch(`${API_BASE_URL}/${CreateCompany}`, {
        method: 'POST',
        headers: {
          'authToken': localStorage.getItem('authToken') || '',
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          Name: newCompany.name,
          Website: newCompany.website,
          OtherDomains: newCompany.otherDomains,
        })
      });

      if (!response.ok) {
        throw new Error('Failed to create company');
      }

      const data = await response.json();

      // Show success toast
      toast({
        title: "Success",
        description: "Company created successfully",
      });

      // Refresh companies list
      await handleRefreshCompanies();

      // Reset form and close modal
      setNewCompany({
        name: "",
        website: "",
        otherDomains: "",
        isActive: true,
        userId: "",
        createdDate: new Date().toISOString(),
        modifiedDate: new Date().toISOString(),
        success: true,
        status_code: 200,
        message: "Company created successfully",
        data: {
          id: "",
          company_overview: {
            name: null,
            industry_type: null,
            founding_year: null,
            mission: null,
            vision: null,
            tagline: null,
            summary: null
          },
          history_future_outlook: {
            history: null,
            timelines: [],
            future_milestones: null,
            strategic_planning: null
          },
          branding_operations: {
            logo: null,
            contact_details: null,
            tags: null,
            domain: null,
            headquarters: null,
            other_locations: null,
            corporate_hierarchy: null
          },
          funding_events: [],
          workforce_overview: {
            total_headcount: null,
            dept_headcount: null
          },
          achievements_recognition: [],
          financial_overview: {
            stock_ticker_symbol: null,
            listed_market_exchange: null,
            annual_revenue_displayed: null,
            annual_revenue_numeric: null,
            total_funding_received: null,
            last_funding_round_date: null,
            latest_funding_stage: null
          }
        }
      });
      setShowAddModal(false);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred');
    } finally {
      setIsSubmitting(false);
    }
  };

  // Filter and sort companies
  const sortedCompanies = [...companies]
    .filter((company) => {
      if (!searchValue) return true;
      const searchLower = searchValue.toLowerCase();
      return (
        (company.name && company.name.toLowerCase().includes(searchLower)) ||
        (company.website && company.website.toLowerCase().includes(searchLower))
      );
    })
    .sort((a, b) => {
      if (sortBy === 'name') {
        const nameA = a.name.toLowerCase();
        const nameB = b.name.toLowerCase();
        return sortOrder === 'asc'
          ? nameA.localeCompare(nameB)
          : nameB.localeCompare(nameA);
      } else {
        return sortOrder === 'asc'
          ? new Date(a.createdDate).getTime() - new Date(b.createdDate).getTime()
          : new Date(b.createdDate).getTime() - new Date(a.createdDate).getTime();
      }
    });

  const toggleSortOrder = () => {
    setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
  };

  const handleSortByChange = (newSortBy: 'name' | 'date') => {
    if (sortBy === newSortBy) {
      toggleSortOrder();
    } else {
      setSortBy(newSortBy);
      setSortOrder('asc');
    }
  };

  return (
    <div className={cn("w-80 h-full bg-teams border-r border-teams-divider flex flex-col", className)}>
      <div className="p-4 flex justify-between items-center">
        <h2 className="text-xl font-semibold">Companies</h2>
        <div className="flex gap-2">
          <button 
            onClick={() => setShowFilters(!showFilters)}
            className="w-8 h-8 rounded-md flex items-center justify-center bg-teams-hover teams-transition"
          >
            <Filter className="w-5 h-5 text-foreground" />
          </button>
          <button 
            onClick={() => setShowAddModal(true)}
            className="w-8 h-8 rounded-md flex items-center justify-center bg-teams-hover teams-transition"
          >
            <Plus className="w-5 h-5 text-foreground" />
          </button>
        </div>
      </div>

      {showFilters && (
        <div className="mx-4 mb-3 p-3 bg-teams-hover rounded-md">
          <div className="flex justify-between items-center mb-2">
            <div className="text-sm font-medium">Sort by:</div>
            <button 
              onClick={() => setShowFilters(false)}
              className="w-6 h-6 rounded-md flex items-center justify-center bg-teams-hover hover:bg-teams-hover-darker teams-transition"
            >
              <X className="w-4 h-4 text-foreground" />
            </button>
          </div>
          <div className="flex flex-col gap-2">
            <button 
              onClick={() => handleSortByChange('name')}
              className={`flex items-center justify-between px-3 py-2 rounded-md text-sm ${sortBy === 'name' ? 'bg-teams-icon-hover text-white' : 'bg-teams-hover hover:bg-teams-hover-darker'}`}
            >
              <span>Name</span>
              {sortBy === 'name' && (
                sortOrder === 'asc' ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />
              )}
            </button>
            <button 
              onClick={() => handleSortByChange('date')}
              className={`flex items-center justify-between px-3 py-2 rounded-md text-sm ${sortBy === 'date' ? 'bg-teams-icon-hover text-white' : 'bg-teams-hover hover:bg-teams-hover-darker'}`}
            >
              <span>Last Modified</span>
              {sortBy === 'date' && (
                sortOrder === 'asc' ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />
              )}
            </button>
          </div>
        </div>
      )}

      <div className="px-4 mb-3">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <input
            type="text"
            placeholder="Search companies..."
            value={searchValue}
            onChange={(e) => handleSearchChange(e.target.value)}
            className="w-full h-9 pl-9 pr-10 rounded-md bg-teams-input text-sm border-0 focus:outline-none focus:ring-1 focus:ring-primary"
          />
          {searchValue && (
            <button
              onClick={clearSearch}
              className="absolute right-3 top-1/2 transform -translate-y-1/2 w-5 h-5 rounded-full flex items-center justify-center bg-teams-hover hover:bg-teams-icon-hover teams-transition"
            >
              <X className="w-3 h-3 text-foreground" />
            </button>
          )}
        </div>
      </div>

      <div 
        ref={containerRef} 
        className="flex-1 overflow-y-auto"
      >
        {sortedCompanies.map((company) => (
          <div
            key={company.id}
            onClick={() => {
              handleGroupClick(company.id);
              if (setSelectedSecondaryItem) {
                setSelectedSecondaryItem(company.id);
              }
            }}
            className={cn(
              "group px-4 py-3 cursor-pointer teams-transition",
              selectedSecondaryItem === company.id
                ? "bg-teams-hover"
                : "hover:bg-teams-hover"
            )}
          >
            <div className="flex items-start gap-3">
              <div className="flex-1 min-w-0">
                <div className="flex justify-between items-center">
                  <h3 className={cn("text-sm font-medium truncate")}>
                    {company.name}
                  </h3>
                  <div className="flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        setSelectedCompanyForAction(company);
                        setShowEditModal(true);
                      }}
                      className="w-6 h-6 rounded-md flex items-center justify-center bg-teams-hover teams-transition hover:bg-teams-icon-hover"
                    >
                      <Pencil className="w-4 h-4 text-foreground" />
                    </button>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        setSelectedCompanyForAction(company);
                        setShowDeleteConfirm(true);
                      }}
                      className="w-6 h-6 rounded-md flex items-center justify-center bg-teams-hover teams-transition hover:bg-red-500"
                    >
                      <Trash2 className="w-4 h-4 text-foreground" />
                    </button>
                  </div>
                </div>
                <p className={cn("text-xs text-muted-foreground truncate mt-1")}>
                  {company.website || company.domain}
                </p>
              </div>
            </div>
          </div>
        ))}
        {companies.length === 0 && !isLoading && (
          <div className="px-4 py-3 text-sm text-muted-foreground">
            {searchValue ? "No companies found matching your search" : "No companies found"}
          </div>
        )}
        
        {/* Loading indicator for infinite scroll */}
        <div 
          ref={loadingRef} 
          className="py-4 flex justify-center"
          style={{ minHeight: '40px' }}
        >
          {isLoading && (
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <Loader2 className="w-4 h-4 animate-spin" />
              <span>Loading {isSearching ? "search results" : "more companies"}...</span>
            </div>
          )}
          {!isLoading && hasMore && companies.length > 0 && (
            <div className="text-xs text-muted-foreground">
              Scroll for more
            </div>
          )}
          {!hasMore && companies.length > 0 && (
            <div className="text-xs text-muted-foreground">
              {isSearching ? "No more search results" : "No more companies"}
            </div>
          )}
        </div>
      </div>

      {/* Add Company Modal */}
      {showAddModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-teams rounded-lg w-[384px] max-w-[800px] p-6">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-lg font-semibold">Add New Company</h3>
              <button 
                onClick={() => setShowAddModal(false)}
                className="w-8 h-8 rounded-md flex items-center justify-center bg-teams-hover teams-transition"
                disabled={isSubmitting}
              >
                <X className="w-5 h-5 text-foreground" />
              </button>
            </div>
            {error && (
              <div className="mb-4 p-3 bg-red-500/10 border border-red-500/20 rounded-md text-sm text-red-500">
                {error}
              </div>
            )}
            <form onSubmit={handleSubmit}>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium mb-1">Company Name</label>
                  <input
                    type="text"
                    value={newCompany.name}
                    onChange={(e) => setNewCompany({...newCompany, name: e.target.value})}
                    className="w-full h-9 px-3 rounded-md bg-teams-input text-sm border-0 focus:outline-none focus:ring-1 focus:ring-primary"
                    required
                    disabled={isSubmitting}
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Website</label>
                  <input
                    type="url"
                    value={newCompany.website}
                    onChange={(e) => setNewCompany({...newCompany, website: e.target.value})}
                    className="w-full h-9 px-3 rounded-md bg-teams-input text-sm border-0 focus:outline-none focus:ring-1 focus:ring-primary"
                    required
                    disabled={isSubmitting}
                    placeholder="https://example.com"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Other Domains (Optional)</label>
                  <input
                    type="text"
                    value={newCompany.otherDomains}
                    onChange={(e) => setNewCompany({...newCompany, otherDomains: e.target.value})}
                    className="w-full h-9 px-3 rounded-md bg-teams-input text-sm border-0 focus:outline-none focus:ring-1 focus:ring-primary"
                    disabled={isSubmitting}
                    placeholder="Comma separated list of domains"
                  />
                </div>
              </div>
              <div className="flex justify-end gap-3 mt-6">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="px-4 py-2 rounded-md bg-teams-hover teams-transition"
                  disabled={isSubmitting}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-md bg-teams-icon-hover text-white teams-transition flex items-center gap-2"
                  disabled={isSubmitting}
                >
                  {isSubmitting && <Loader2 className="w-4 h-4 animate-spin" />}
                  Add Company
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Edit Modal */}
      {showEditModal && selectedCompanyForAction && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-teams rounded-lg w-[384px] max-w-[800px] p-6">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-lg font-semibold">Edit Company</h3>
              <button 
                onClick={() => {
                  setShowEditModal(false);
                  setSelectedCompanyForAction(null);
                }}
                className="w-8 h-8 rounded-md flex items-center justify-center bg-teams-hover teams-transition"
                disabled={isSubmitting}
              >
                <X className="w-5 h-5 text-foreground" />
              </button>
            </div>
            {error && (
              <div className="mb-4 p-3 bg-red-500/10 border border-red-500/20 rounded-md text-sm text-red-500">
                {error}
              </div>
            )}
            <form onSubmit={async (e) => {
              e.preventDefault();
              if (!selectedCompanyForAction) return;
              
              setError(null);
              setIsSubmitting(true);
              
              try {
                const response = await fetch(`${API_BASE_URL}/${EditCompany}/${selectedCompanyForAction.id}`, {
                  method: 'PUT',
                  headers: {
                    'authToken': localStorage.getItem('authToken') || '',
                    'Content-Type': 'application/json',
                  },
                  body: JSON.stringify({
                    Name: selectedCompanyForAction.name,
                    Website: selectedCompanyForAction.website,
                    OtherDomains: selectedCompanyForAction.otherDomains
                  })
                });

                if (!response.ok) {
                  throw new Error('Failed to update company');
                }
                
                setShowEditModal(false);
                setSelectedCompanyForAction(null);
                if (refreshCompanies) await refreshCompanies();
              } catch (err) {
                setError(err instanceof Error ? err.message : 'An error occurred');
              } finally {
                setIsSubmitting(false);
              }
            }}>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium mb-1">Company Name</label>
                  <input
                    type="text"
                    value={selectedCompanyForAction.name}
                    onChange={(e) => setSelectedCompanyForAction({
                      ...selectedCompanyForAction,
                      name: e.target.value
                    })}
                    className="w-full h-9 px-3 rounded-md bg-teams-input text-sm border-0 focus:outline-none focus:ring-1 focus:ring-primary"
                    required
                    disabled={isSubmitting}
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Website</label>
                  <input
                    type="url"
                    value={selectedCompanyForAction.website}
                    onChange={(e) => setSelectedCompanyForAction({
                      ...selectedCompanyForAction,
                      website: e.target.value
                    })}
                    className="w-full h-9 px-3 rounded-md bg-teams-input text-sm border-0 focus:outline-none focus:ring-1 focus:ring-primary"
                    required
                    disabled={isSubmitting}
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Other Domains</label>
                  <input
                    type="text"
                    value={selectedCompanyForAction.otherDomains}
                    onChange={(e) => setSelectedCompanyForAction({
                      ...selectedCompanyForAction,
                      otherDomains: e.target.value
                    })}
                    className="w-full h-9 px-3 rounded-md bg-teams-input text-sm border-0 focus:outline-none focus:ring-1 focus:ring-primary"
                    placeholder="domain1.com, domain2.com"
                    disabled={isSubmitting}
                  />
                </div>
              </div>
              <div className="flex justify-end gap-3 mt-6">
                <button
                  type="button"
                  onClick={() => {
                    setShowEditModal(false);
                    setSelectedCompanyForAction(null);
                  }}
                  className="px-4 py-2 rounded-md bg-teams-hover teams-transition"
                  disabled={isSubmitting}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-md bg-teams-icon-hover text-white teams-transition flex items-center gap-2"
                  disabled={isSubmitting}
                >
                  {isSubmitting && <Loader2 className="w-4 h-4 animate-spin" />}
                  Save Changes
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {showDeleteConfirm && selectedCompanyForAction && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-teams rounded-lg w-[384px] max-w-[800px] p-6">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-lg font-semibold">Delete Company</h3>
              <button 
                onClick={() => {
                  setShowDeleteConfirm(false);
                  setSelectedCompanyForAction(null);
                }}
                className="w-8 h-8 rounded-md flex items-center justify-center bg-teams-hover teams-transition"
                disabled={isSubmitting}
              >
                <X className="w-5 h-5 text-foreground" />
              </button>
            </div>
            {error && (
              <div className="mb-4 p-3 bg-red-500/10 border border-red-500/20 rounded-md text-sm text-red-500">
                {error}
              </div>
            )}
            <p className="text-sm mb-6">
              Are you sure you want to delete <strong>{selectedCompanyForAction.name}</strong>? This action cannot be undone.
            </p>
            <div className="flex justify-end gap-3">
              <button
                onClick={() => {
                  setShowDeleteConfirm(false);
                  setSelectedCompanyForAction(null);
                }}
                className="px-4 py-2 rounded-md bg-teams-hover teams-transition"
                disabled={isSubmitting}
              >
                Cancel
              </button>
              <button
                onClick={async () => {
                  if (!selectedCompanyForAction) return;
                  
                  setError(null);
                  setIsSubmitting(true);
                  
                  try {
                    const response = await fetch(`${API_BASE_URL}/${DeleteCompany}/${selectedCompanyForAction.id}`, {
                      method: 'DELETE',
                      headers: {
                        'authToken': localStorage.getItem('authToken') || '',
                      }
                    });

                    if (!response.ok) {
                      throw new Error('Failed to delete company');
                    }

                    setShowDeleteConfirm(false);
                    setSelectedCompanyForAction(null);
                    if (refreshCompanies) await refreshCompanies();
                  } catch (err) {
                    setError(err instanceof Error ? err.message : 'An error occurred');
                  } finally {
                    setIsSubmitting(false);
                  }
                }}
                className="px-4 py-2 rounded-md bg-red-500 text-white teams-transition flex items-center gap-2"
                disabled={isSubmitting}
              >
                {isSubmitting && <Loader2 className="w-4 h-4 animate-spin" />}
                Delete Company
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
