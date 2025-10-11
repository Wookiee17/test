import { useState, useEffect, useRef, useCallback } from "react";
import { createPortal } from "react-dom";
import { Search, Plus, MoreHorizontal, X, Loader2, Pencil, Trash2, ChevronDown, ChevronUp, ArrowUpDown } from "lucide-react";
import { format, parseISO, compareDesc } from "date-fns";
import { API_BASE_URL, cn, CreateCompany, EditCompany, DeleteCompany, GetCompanies, SearchCompanies, GetCompaniesPaginated, SearchCompaniesPaginated } from "@/lib/utils";
import { addCompanyToCache, updateCompanyInCache, removeCompanyFromCache } from "@/utils/indexedDB";
import { toast } from "@/components/ui/use-toast";
import { Company } from "@/types";
import { SyncLoader } from "react-spinners";
import { trackEvent } from "@/utils/tracking";

// Helper function to generate UUID in browser
function generateUUID() {
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function(c) {
    const r = Math.random() * 16 | 0;
    const v = c === 'x' ? r : (r & 0x3 | 0x8);
    return v.toString(16);
  });
}

// Helper function to convert text to title case
function toTitleCase(text: string): string {
  if (!text) return '';
  
  return text
    .toLowerCase()
    .split(' ')
    .map(word => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ');
}

type SecondaryNavProps = {
  selectedMenu: string;
  handleGroupClick: (groupName: string) => void;
  selectedCompany: string;
  companies: Company[];
  className?: string;
  selectedSecondaryItem: string | null;
  onAddCompany?: (company: Omit<Company, 'id'>) => void;
  refreshCompanies: (pageNum?: number, isInitialLoad?: boolean) => Promise<void>;
  setSelectedSecondaryItem?: (item: string | null) => void;
  searchValue: string;
  onSearchChange: (value: string) => void;
  onClearSearch: () => void;
  isLoading: boolean;
  hasMore: boolean;
  onLoadMore: () => void;
  isSearching: boolean;
  onCompanyAdded?: (companyName: string) => void;
  onCompanyDeleted?: (companyId: string) => void;
  onSortChange?: (sortBy: 'name' | 'date', order: 'asc' | 'desc') => void; // New prop for sorting
};

export default function CompanyListSimple({
  selectedSecondaryItem,
  selectedMenu,
  selectedCompany,
  handleGroupClick,
  companies,
  className,
  onAddCompany,
  refreshCompanies,
  setSelectedSecondaryItem,
  searchValue,
  onSearchChange,
  onClearSearch,
  isLoading,
  hasMore,
  onLoadMore,
  isSearching,
  onCompanyAdded,
  onCompanyDeleted,
  onSortChange
}: SecondaryNavProps) {
  const [showAddModal, setShowAddModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [selectedCompanyForAction, setSelectedCompanyForAction] = useState<Company | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showSorting, setShowSorting] = useState(false);
  const [sortBy, setSortBy] = useState<'name' | 'date'>('name');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('asc');
  
  // Local refs for infinite scrolling
  const observerRef = useRef<IntersectionObserver | null>(null);
  const loadingRef = useRef<HTMLDivElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  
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

  // Stable callback for intersection observer
  const handleIntersection = useCallback((entries: IntersectionObserverEntry[]) => {
    const [entry] = entries;
    if (entry.isIntersecting && hasMore && !isLoading) {
      onLoadMore();
    }
  }, [hasMore, isLoading, onLoadMore]);

  // Initialize intersection observer for infinite scrolling
  useEffect(() => {
    // Disconnect previous observer if exists
    if (observerRef.current) {
      observerRef.current.disconnect();
    }

    // Create new observer
    observerRef.current = new IntersectionObserver(
      handleIntersection,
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
  }, [handleIntersection]);

  const formatWebsiteUrl = (url: string): string => {
    if (!url) return '';
    
    // Remove any leading/trailing whitespace
    let formattedUrl = url.trim();
    
    // If URL doesn't start with http:// or https://, add https://
    if (!formattedUrl.match(/^https?:\/\//i)) {
      // If it also doesn't start with www., add it
      if (!formattedUrl.match(/^www\./i)) {
        formattedUrl = `https://www.${formattedUrl}`;
      } else {
        formattedUrl = `https://${formattedUrl}`;
      }
    } else if (formattedUrl.match(/^http:\/\//i)) {
      // If it's http://, change to https://
      formattedUrl = formattedUrl.replace(/^http:\/\//i, 'https://');
      
      // Ensure www. is present after https://
      if (!formattedUrl.match(/^https:\/\/www\./i)) {
        formattedUrl = formattedUrl.replace(/^(https?:\/\/)(.*)$/i, '$1www.$2');
      }
    } else if (!formattedUrl.match(/^https:\/\/www\./i)) {
      // If it's https:// but missing www.
      formattedUrl = formattedUrl.replace(/^(https?:\/\/)(.*)$/i, '$1www.$2');
    }
    
    return formattedUrl;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setIsSubmitting(true);

    try {
      // Format the website URL before sending to the server
      const formattedWebsite = newCompany.website ? formatWebsiteUrl(newCompany.website) : '';
      
      const response = await fetch(`${API_BASE_URL}/${CreateCompany}`, {
        method: 'POST',
        headers: {
          'authToken': localStorage.getItem('authToken') || '',
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          Name: newCompany.name,
          Website: formattedWebsite,
          OtherDomains: newCompany.otherDomains,
        })
      });

      if (!response.ok) {
        throw new Error('Failed to create company');
      }
      let cid;
      try {
        const data = await response.json();
        cid = data;
      } catch (error) {
        console.error('Failed to parse response:', error);
      }

      if (onAddCompany) {
        onAddCompany({
          ...newCompany,
          createdDate: new Date().toISOString(),
          modifiedDate: new Date().toISOString(),
        });
      }

      // Track company creation
      await trackEvent({
        page: 'Company',
        element: 'CompanyAdded',
        pageAction: 'Added',
        companyName: newCompany.name
      });

      // Show success toast
      toast({
        title: "Success",
        description: `Company "${newCompany.name}" created successfully`,
        variant: "default",
      });

      // Update cache with new company
      try {
        const createdCompany: Company = {
          ...newCompany,
          id: cid,
          createdDate: new Date().toISOString(),
          modifiedDate: new Date().toISOString(),
        };
        await addCompanyToCache(createdCompany);
        console.log('[CompanyListSimple] Added new company to cache');
      } catch (cacheError) {
        console.error('[CompanyListSimple] Failed to add company to cache:', cacheError);
      }

      // Refresh companies list
      await refreshCompanies(1, true);
      
      // Notify parent component about the newly added company for search
      if (onCompanyAdded) {
        onCompanyAdded(newCompany.name);
      }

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
      // Show error toast
      toast({
        title: "Error",
        description: "Failed to create company. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  // Companies are now sorted via API calls in Dashboard
  // No local sorting needed - just use the companies array as-is
  const displayCompanies = companies;

  const toggleSortOrder = () => {
    const newOrder = sortOrder === 'asc' ? 'desc' : 'asc';
    setSortOrder(newOrder);
    if (onSortChange) {
      onSortChange(sortBy, newOrder);
    }
  };

  const handleSortByChange = (newSortBy: 'name' | 'date') => {
    if (sortBy === newSortBy) {
      toggleSortOrder();
    } else {
      setSortBy(newSortBy);
      setSortOrder('asc');
      if (onSortChange) {
        onSortChange(newSortBy, 'asc');
      }
    }
  };

  return (
    <div className={cn("w-100 h-full bg-teams border-r border-teams-divider flex flex-col", className)}>
      <div className="p-4 flex justify-between items-center">
        <h2 className="text-xl font-semibold">Companies</h2>
        <div className="flex gap-2">
          <button 
            onClick={() => setShowSorting(!showSorting)}
            className="w-8 h-8 rounded-md flex items-center justify-center bg-teams-hover teams-transition"
            title="Sort companies"
          >
            <ArrowUpDown className="w-5 h-5 text-foreground" />
          </button>
          <button 
            onClick={async () => {
              await trackEvent({
                page: 'Company',
                element: 'AddCompanyButton',
                pageAction: 'ListViewed'
              });
              setShowAddModal(true);
            }}
            className="w-8 h-8 rounded-md flex items-center justify-center bg-teams-hover teams-transition"
          >
            <Plus className="w-5 h-5 text-foreground" />
          </button>
        </div>
      </div>

      {showSorting && (
        <div className="mx-4 mb-3 p-3 bg-teams-hover rounded-md">
          <div className="flex justify-between items-center mb-2">
            <div className="text-sm font-medium">Sort by:</div>
            <button 
              onClick={() => setShowSorting(false)}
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
            onChange={(e) => onSearchChange(e.target.value)}
            className="w-full h-9 pl-9 pr-10 rounded-md bg-teams-input text-sm border-0 focus:outline-none focus:ring-1 focus:ring-primary"
          />
          {searchValue && (
            <button
              onClick={onClearSearch}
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
        {displayCompanies.map((company, index) => (
          <div
            key={`${company.id}-${index}`}
            onClick={async () => {
              // Track company tap
              await trackEvent({
                page: 'Company',
                element: 'CompanyTapped',
                pageAction: 'Viewed',
                companyName: company.name,
                companyId: company.id
              });
              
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
                      onClick={async (e) => {
                        e.stopPropagation();
                        await trackEvent({
                          page: 'Company',
                          element: 'CompanyEditButton',
                          pageAction: 'Edited',
                          companyName: company.name,
                          companyId: company.id
                        });
                        setSelectedCompanyForAction(company);
                        setShowEditModal(true);
                      }}
                      className="w-6 h-6 rounded-md flex items-center justify-center bg-teams-hover teams-transition hover:bg-teams-icon-hover"
                    >
                      <Pencil className="w-4 h-4 text-foreground" />
                    </button>
                    <button
                      onClick={async (e) => {
                        e.stopPropagation();
                        await trackEvent({
                          page: 'Company',
                          element: 'CompanyDeleteButton',
                          pageAction: 'Deleted',
                          companyName: company.name,
                          companyId: company.id
                        });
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
              <SyncLoader 
                color="#4F46E5" 
                size={8}
                margin={2}
              />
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
      {showAddModal && createPortal(
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-[9999]">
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
                    type="text"
                    value={newCompany.website}
                    onChange={(e) => setNewCompany({...newCompany, website: e.target.value})}
                    className="w-full h-9 px-3 rounded-md bg-teams-input text-sm border-0 focus:outline-none focus:ring-1 focus:ring-primary"
                    required
                    pattern="^[^\s]+"  // Basic validation to ensure not just whitespace
                    disabled={isSubmitting}
                    placeholder="example.com or www.example.com"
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
        </div>,
          document.body
      )}

      {/* Edit Modal */}
      {showEditModal && selectedCompanyForAction && createPortal(
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-[9999]">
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
                
                // Track company update
                await trackEvent({
                  page: 'Company',
                  element: 'CompanyUpdated',
                  pageAction: 'Edited',
                  companyName: selectedCompanyForAction.name,
                  companyId: selectedCompanyForAction.id
                });

                // Show success toast
                toast({
                  title: "Success",
                  description: `Company "${selectedCompanyForAction.name}" updated successfully`,
                  variant: "default",
                });

                // Update company in cache
                try {
                  const updatedCompany: Company = {
                    ...selectedCompanyForAction,
                    modifiedDate: new Date().toISOString(),
                  };
                  await updateCompanyInCache(updatedCompany);
                  console.log('[CompanyListSimple] Updated company in cache');
                } catch (cacheError) {
                  console.error('[CompanyListSimple] Failed to update company in cache:', cacheError);
                }
                
                setShowEditModal(false);
                setSelectedCompanyForAction(null);
                if (refreshCompanies) await refreshCompanies(1, true);
              } catch (err) {
                setError(err instanceof Error ? err.message : 'An error occurred');
                // Show error toast
                toast({
                  title: "Error",
                  description: "Failed to update company. Please try again.",
                  variant: "destructive",
                });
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
                    type="text"
                    value={selectedCompanyForAction.website}
                    onChange={(e) => setSelectedCompanyForAction({
                      ...selectedCompanyForAction,
                      website: e.target.value
                    })}
                    className="w-full h-9 px-3 rounded-md bg-teams-input text-sm border-0 focus:outline-none focus:ring-1 focus:ring-primary"
                    required
                    pattern="^[^\s]+"  // Basic validation to ensure not just whitespace
                    disabled={isSubmitting}
                    placeholder="example.com or www.example.com"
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
        </div>,
          document.body
      )}

      {/* Delete Confirmation Modal */}
      {showDeleteConfirm && selectedCompanyForAction && createPortal(
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-[9999]">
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

                    // Track company deletion
                    await trackEvent({
                      page: 'Company',
                      element: 'CompanyDeleted',
                      pageAction: 'Deleted',
                      companyName: selectedCompanyForAction.name,
                      companyId: selectedCompanyForAction.id
                    });

                    // Show success toast
                    toast({
                      title: "Success",
                      description: `Company "${selectedCompanyForAction.name}" deleted successfully`,
                      variant: "default",
                    });

                    // Remove company from cache
                    try {
                      await removeCompanyFromCache(selectedCompanyForAction.id);
                      console.log('[CompanyListSimple] Removed company from cache');
                    } catch (cacheError) {
                      console.error('[CompanyListSimple] Failed to remove company from cache:', cacheError);
                    }

                    // Notify parent component about the deletion
                    if (onCompanyDeleted) {
                      onCompanyDeleted(selectedCompanyForAction.id);
                    }

                    setShowDeleteConfirm(false);
                    setSelectedCompanyForAction(null);
                    if (refreshCompanies) await refreshCompanies(1, true);
                  } catch (err) {
                    setError(err instanceof Error ? err.message : 'An error occurred');
                    // Show error toast
                    toast({
                      title: "Error",
                      description: "Failed to delete company. Please try again.",
                      variant: "destructive",
                    });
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
        </div>,
        document.body
      )}
    </div>
  );
}
