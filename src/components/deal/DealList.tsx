import React, { useState, useEffect, useRef, useCallback, useMemo } from "react";
import { Search, Plus, MoreHorizontal, X, Loader2, Pencil, Trash2, ChevronDown, ChevronUp, ArrowUpDown, Filter, Check, Zap, Users, Briefcase, TrendingUp, BarChart2, LayoutDashboard } from "lucide-react";
import { GridLoader, SyncLoader } from "react-spinners";
import { format, parseISO, compareDesc } from "date-fns";
import { API_BASE_URL, cn } from "@/lib/utils";
import { trackEvent } from "@/utils/tracking";
import { toast } from "@/components/ui/use-toast";
import { Deal, TeamMember } from "@/types";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import CreateEditDealModal from "./CreateEditDealModal";
import DeleteDealDialog from "./DeleteDealDialog";

// Skeleton component for deal card loading state
function DealCardSkeleton({ isCompact = false }: { isCompact?: boolean }) {
  if (isCompact) {
    return (
      <div className="px-2 py-3 flex justify-center items-center">
        <Skeleton className="w-8 h-8 rounded-full" />
      </div>
    );
  }

  return (
    <div className="px-4 py-3">
      <div className="flex items-start gap-3">
        <div className="flex-1 min-w-0">
          <div className="flex justify-between items-center">
            <Skeleton className="h-4 w-3/4" />
          </div>
          <Skeleton className="h-3 w-1/2 mt-2" />
        </div>
      </div>
    </div>
  );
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
  handleGroupClick: (groupName: string) => void;
  selectedDeal: string;
  deals: Deal[];
  selectedSecondaryItem: string | null;
  onAddDeal?: (deal: Omit<Deal, 'id'>) => void;
  refreshDeals: (pageNum?: number, isInitialLoad?: boolean) => Promise<void>;
  setSelectedSecondaryItem: (item: string | null) => void;
  initialSearchValue?: string;
  searchValue: string;
  onSearchChange: (value: string) => void;
  onClearSearch: () => void;
  isLoading: boolean;
  hasMore: boolean;
  onLoadMore: () => void;
  isSearching: boolean;
  className?: string;
  isTeamManager?: boolean;
  currentUserId?: string;
  teamMembers?: TeamMember[];
  selectedMemberUserIds?: string[];
  onMemberFilterChange?: (ids: string[]) => void;
  onDashboardClick?: (dashboardId: string) => void;
  selectedDashboard?: string | null;
};

export default function DealList({
  selectedSecondaryItem,
  selectedDeal,
  handleGroupClick,
  deals,
  onAddDeal,
  refreshDeals,
  setSelectedSecondaryItem,
  initialSearchValue = "",
  searchValue,
  onSearchChange,
  onClearSearch,
  isLoading,
  hasMore,
  onLoadMore,
  isSearching,
  className,
  isTeamManager = false,
  currentUserId = "",
  teamMembers = [],
  selectedMemberUserIds = [],
  onMemberFilterChange,
  onDashboardClick,
  selectedDashboard,
}: SecondaryNavProps) {
  const [showAddModal, setShowAddModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [selectedDealForAction, setSelectedDealForAction] = useState<Deal | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showSorting, setShowSorting] = useState(false);
  const [showFilters, setShowFilters] = useState(false);
  const [memberFilterExpanded, setMemberFilterExpanded] = useState(false);
  const [sortBy, setSortBy] = useState<'name' | 'date'>('name');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('asc');

  // Local refs for infinite scrolling
  const observerRef = useRef<IntersectionObserver | null>(null);
  const loadingRef = useRef<HTMLDivElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const sortRef = useRef<HTMLDivElement>(null);
  const filterRef = useRef<HTMLDivElement>(null);

  // Handle click outside for sort options
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (sortRef.current && !sortRef.current.contains(event.target as Node)) {
        // Only close if we didn't click the sort button itself
        const toggleButton = document.getElementById('deal-sort-toggle');
        if (toggleButton && toggleButton.contains(event.target as Node)) {
          return;
        }
        setShowSorting(false);
      }
    }

    if (showSorting) {
      document.addEventListener("mousedown", handleClickOutside);
    }
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [showSorting]);

  // Handle click outside for filter panel
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (filterRef.current && !filterRef.current.contains(event.target as Node)) {
        const toggleButton = document.getElementById('deal-filter-toggle');
        if (toggleButton && toggleButton.contains(event.target as Node)) {
          return;
        }
        setShowFilters(false);
      }
    }
    if (showFilters) {
      document.addEventListener("mousedown", handleClickOutside);
    }
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [showFilters]);

  // Team member filter options from API
  const dealMemberFilterOptions = teamMembers.map((m) => ({
    userId: m.id,
    name: `${m.firstName} ${m.lastName}`,
  }));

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
        if (entry.isIntersecting && hasMore && !isLoading) {
          onLoadMore();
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
  }, [onLoadMore, hasMore, isLoading]);

  // Filter and sort deals, ensuring uniqueness by deal ID
  const filteredAndSortedDeals = Array.from(
    // Create a Map to ensure unique deals by ID
    new Map(deals.map(deal => [deal.id, deal])).values()
  )
    // Filter by search term if one exists
    .filter(deal => {
      if (!searchValue) return true;
      const searchLower = searchValue.toLowerCase();
      return (
        (deal.name && deal.name.toLowerCase().includes(searchLower)) ||
        (deal.description && deal.description.toLowerCase().includes(searchLower)) ||
        (deal.id && deal.id.toLowerCase().includes(searchLower))
      );
    })
    // Sort the filtered results
    .sort((a, b) => {
      if (sortBy === 'name') {
        const nameA = `${a.name}`.toLowerCase();
        const nameB = `${b.name}`.toLowerCase();
        return sortOrder === 'asc'
          ? nameA.localeCompare(nameB)
          : nameB.localeCompare(nameA);
      } else {
        const dateA = a.createddate ? new Date(a.createddate).getTime() : 0;
        const dateB = b.createddate ? new Date(b.createddate).getTime() : 0;
        return sortOrder === 'asc' ? dateA - dateB : dateB - dateA;
      }
    });

  // Debug logging
  if (deals.length > 0 && filteredAndSortedDeals.length !== new Set(deals.map(d => d.id)).size) {
    console.log('Duplicate deals detected and removed:', {
      originalCount: deals.length,
      uniqueCount: filteredAndSortedDeals.length,
      uniqueIds: new Set(deals.map(d => d.id)).size
    });
  }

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
    <div className={cn("w-100 h-full bg-teams border-r border-teams-divider flex flex-col", className)}>

      <div className="p-4 flex justify-between items-center">
        {!className?.includes('w-20') && <h2 className="text-[20px] font-semibold">Deals</h2>}
        <div className="flex gap-2">
          {!className?.includes('w-20') && (
            <>
              {isTeamManager && dealMemberFilterOptions.length > 0 && (
                <button
                  id="deal-filter-toggle"
                  onClick={() => { setShowFilters(!showFilters); setShowSorting(false); }}
                  className={`w-8 h-8 rounded-md flex items-center justify-center teams-transition ${showFilters ? 'bg-teams-icon-hover text-white' : 'bg-teams-hover'}`}
                  title="Filter deals"
                >
                  <Filter className="w-4 h-4" />
                </button>
              )}
              <button
                id="deal-sort-toggle"
                onClick={() => { setShowSorting(!showSorting); setShowFilters(false); }}
                className="w-8 h-8 rounded-md flex items-center justify-center bg-teams-hover teams-transition"
                title="Sort deals"
              >
                <ArrowUpDown className="w-5 h-5 text-foreground" />
              </button>
              <button
                onClick={() => setShowAddModal(true)}
                className="w-8 h-8 rounded-md flex items-center justify-center bg-teams-hover teams-transition hover:bg-teams-icon-hover hover:text-white"
                title="Create deal"
              >
                <Plus className="w-5 h-5" />
              </button>
            </>
          )}
        </div>
      </div>

      {showSorting && !className?.includes('w-20') && (
        <div ref={sortRef} className="mx-4 mb-3 p-3 bg-teams-hover rounded-md">
          <div className="flex justify-between items-center mb-2">
            <div className="text-xs font-medium">Sort by:</div>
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
              <span>Date Added</span>
              {sortBy === 'date' && (
                sortOrder === 'asc' ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />
              )}
            </button>
          </div>
        </div>
      )}

      {showFilters && !className?.includes('w-20') && (
        <div ref={filterRef} className="mx-4 mb-3 p-3 bg-teams-hover rounded-md">
          <div className="flex justify-between items-center mb-2">
            <div className="text-xs font-medium">Filter deals</div>
            <button
              onClick={() => setShowFilters(false)}
              className="w-6 h-6 rounded-md flex items-center justify-center bg-teams-hover hover:bg-teams-hover-darker teams-transition"
            >
              <X className="w-4 h-4 text-foreground" />
            </button>
          </div>
          {/* Team Members Filter */}
          <div className="mb-1">
            <button
              onClick={() => setMemberFilterExpanded(!memberFilterExpanded)}
              className="w-full flex items-center justify-between py-1.5 text-xs text-muted-foreground hover:text-foreground teams-transition"
            >
              <span>By Team Member</span>
              {memberFilterExpanded ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />}
            </button>
            {memberFilterExpanded && (
              <div className="flex flex-col gap-1 mt-1 mb-2">
                {dealMemberFilterOptions.map((member) => {
                  const isSelected = selectedMemberUserIds.includes(member.userId);
                  return (
                    <button
                      key={member.userId}
                      onClick={() => {
                        const next = isSelected
                          ? selectedMemberUserIds.filter((id) => id !== member.userId)
                          : [...selectedMemberUserIds, member.userId];
                        onMemberFilterChange?.(next);
                      }}
                      className={`w-full flex items-center justify-between px-3 py-2 rounded-md text-sm ${
                        isSelected
                          ? 'bg-teams-icon-hover text-white'
                          : 'bg-teams-hover hover:bg-teams-hover-darker'
                      }`}
                    >
                      <span>{member.name}</span>
                      {isSelected && <Check className="w-4 h-4 flex-shrink-0" />}
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      )}

      {selectedMemberUserIds.length > 0 && !className?.includes('w-20') && (
        <div className="px-4 mb-2 flex items-center justify-between">
          <div className="flex items-center gap-1 flex-wrap">
            <span className="text-xs text-muted-foreground">Filtered by:</span>
            {selectedMemberUserIds.map(id => {
              const member = teamMembers.find(m => m.id === id);
              return member ? (
                <span key={id} className="px-2 py-1 bg-teams-icon-hover text-white text-xs rounded-md">
                  {member.firstName} {member.lastName}
                </span>
              ) : null;
            })}
          </div>
          <button
            onClick={() => onMemberFilterChange?.([])}
            className="text-xs text-muted-foreground hover:text-foreground teams-transition"
          >
            Clear filter
          </button>
        </div>
      )}

      {!className?.includes('w-20') && (
        <div className="px-4 mb-3">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <input
              type="text"
              placeholder="Search deals..."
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
      )}

      <div
        ref={containerRef}
        className="flex-1 overflow-y-auto"
      >
        {/* Show skeleton cards during initial loading */}
        {isLoading && deals.length === 0 && (
          <>
            {[...Array(6)].map((_, index) => (
              <DealCardSkeleton key={`skeleton-${index}`} isCompact={className?.includes('w-20')} />
            ))}
          </>
        )}

        {filteredAndSortedDeals.map((deal, index) => (
          <div
            key={`${deal.id}-${index}`}
            onClick={async () => {
              // Track the deal tap
              await trackEvent({
                page: 'Deal',
                element: 'DealTapped',
                pageAction: 'Viewed',
                dealName: `${deal.name}`,
                dealId: deal.id
              });
              handleGroupClick(deal.id);
            }}
            className={cn(
              "group cursor-pointer teams-transition",
              className?.includes('w-20') ? "px-2 py-3" : "px-4 py-3",
              selectedSecondaryItem === deal.id
                ? "bg-teams-hover"
                : "hover:bg-teams-hover"
            )}
          >
            {className?.includes('w-20') ? (
              <div className="flex justify-center items-center">
                <div className="w-8 h-8 rounded-full bg-teams-icon-hover flex items-center justify-center">
                  <span className="text-white text-xs font-medium">
                    {deal.name.charAt(0)}
                  </span>
                </div>
              </div>
            ) : (
              <div className="flex items-start gap-3">
                <div className="flex-1 min-w-0">
                  <div className="flex justify-between items-center">
                    <div className="flex items-center gap-2 min-w-0">
                      <h3 className={cn("text-sm font-medium truncate")}>
                        {toTitleCase(deal.name)}
                      </h3>
                    </div>
                    <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity flex-shrink-0 ml-1">
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          setSelectedDealForAction(deal);
                          setShowEditModal(true);
                        }}
                        className="w-6 h-6 rounded-md flex items-center justify-center bg-teams-hover teams-transition hover:bg-teams-icon-hover"
                        title="Edit deal"
                      >
                        <Pencil className="w-4 h-4 text-foreground" />
                      </button>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          setSelectedDealForAction(deal);
                          setShowDeleteConfirm(true);
                        }}
                        className="w-6 h-6 rounded-md flex items-center justify-center bg-teams-hover teams-transition hover:bg-red-500"
                        title="Delete deal"
                      >
                        <Trash2 className="w-4 h-4 text-foreground" />
                      </button>
                    </div>
                  </div>
                  {isTeamManager && deal.ownerName && deal.ownerUserId !== currentUserId && (
                    <div className="mt-0.5">
                      <Badge className="text-xs px-1.5 py-0 bg-blue-100 text-blue-700 border border-blue-200 font-normal hover:bg-blue-100 hover:text-blue-700 hover:border-blue-200">
                        {deal.ownerName}
                      </Badge>
                    </div>
                  )}
                </div>
                <div className="flex flex-col items-end gap-1">
                  <div className={cn(
                    "px-1.5 py-0.5 rounded text-[10px] font-bold border",
                    (index % 3 === 0) ? "bg-green-500/10 text-green-500 border-green-500/20" : 
                    (index % 3 === 1) ? "bg-amber-500/10 text-amber-500 border-amber-500/20" : 
                    "bg-red-500/10 text-red-500 border-red-500/20"
                  )}>
                    {Math.floor(45 + (index * 7) % 45)}%
                  </div>
                </div>
              </div>
            )}
          </div>
        ))}
        {filteredAndSortedDeals.length === 0 && !isLoading && (
          <div className={cn("py-3 text-sm text-muted-foreground", className?.includes('w-20') ? "px-2 text-center" : "px-4")}>
            {className?.includes('w-20') ? "No deals" : (searchValue ? "No deals found matching your search" : "No deals found")}
          </div>
        )}

        {/* Loading indicator for infinite scroll */}
        <div
          ref={loadingRef}
          className="py-4 flex flex-col items-center justify-center"
          style={{ minHeight: '80px' }}
        >
          {isLoading && (
            <div className="flex flex-col items-center gap-2 text-sm text-muted-foreground">
              <SyncLoader
                color="#4F46E5"
                size={8}
                margin={2}
              />
              {!className?.includes('w-20') && (
                <span>Loading {isSearching ? "search results" : "deals"}...</span>
              )}
            </div>
          )}
          {!isLoading && hasMore && deals.length > 0 && !className?.includes('w-20') && (
            <div className="text-xs text-muted-foreground">
              Scroll for more
            </div>
          )}
          {!hasMore && deals.length > 0 && !className?.includes('w-20') && (
            <div className="text-xs text-muted-foreground">
              {isSearching ? "No more search results" : "No more deals"}
            </div>
          )}
        </div>
      </div>

      <CreateEditDealModal
        mode="create"
        open={showAddModal}
        onClose={() => setShowAddModal(false)}
        onSuccess={(deal) => {
          setShowAddModal(false);
          refreshDeals(1, true);
          handleGroupClick(deal.id);
        }}
      />

      <CreateEditDealModal
        mode="edit"
        deal={selectedDealForAction}
        open={showEditModal}
        onClose={() => { setShowEditModal(false); setSelectedDealForAction(null); }}
        onSuccess={() => {
          setShowEditModal(false);
          setSelectedDealForAction(null);
          refreshDeals(1, true);
        }}
      />

      <DeleteDealDialog
        deal={selectedDealForAction}
        open={showDeleteConfirm}
        onClose={() => { setShowDeleteConfirm(false); setSelectedDealForAction(null); }}
        onSuccess={() => {
          setShowDeleteConfirm(false);
          setSelectedDealForAction(null);
          refreshDeals(1, true);
        }}
      />
    </div>
  );
}

