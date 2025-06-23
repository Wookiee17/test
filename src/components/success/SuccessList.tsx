import { useState, useEffect, useRef } from "react";
import { trackEvent } from "@/utils/analytics";
import { Search, Plus, Loader2, RefreshCw } from "lucide-react";
import { cn } from "@/lib/utils";
import { useToast } from "@/hooks/use-toast";
import { Pencil, Trash } from "lucide-react";
// import { AddSuccessForm } from "./AddSuccessForm";

// Define Success Story types
export interface SuccessHeadingModel {
  id: string;
  name: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
  showSequence: number;
  questions: SuccessQuestionModel[];
}

export interface SuccessQuestionModel {
  id: string;
  question: string;
  showSequence: number;
  answer: string | null;
  createdAt: string;
  updatedAt: string;
  isActive: boolean;
}

export interface Tag {
  id: string;
  name: string;
  type: string;
  tagTypeId?: string;
  fColor?: string;
  bColor?: string;
}

export interface SuccessModel {
  id: string;
  name: string;
  isActive: boolean;
  description: string;
  headings: SuccessHeadingModel[];
  createdAt: string;
  updatedAt: string;
  companyName?: string;
  IndustryId?: string;
  whatWasBuilt?: string;
  whatWasAchieved?: string;
  wonOn?: string;
  dealStatus?: string;
  contactNames?: string;
  tags?: Tag[];
  documentUrl?: string;
  amount?: string;
  pipeline?: string;
}

interface SuccessListProps {
  selectedMenu: string;
  handleSuccessClick: (success: SuccessModel) => void;
  handleEditClick: (success: SuccessModel) => void;
  handleDeleteClick: (successId: string) => void;
  selectedSuccess: SuccessModel | null;
  successes?: SuccessModel[];
  className?: string;
  selectedSecondaryItem: string | null;
  onAddSuccess?: (successData: {
    successName: string;
    headings: SuccessHeadingModel[];
    companyName?: string;
    industry?: string;
  }) => void;
  setSelectedSecondaryItem: (item: string | null) => void;
  isLoading?: boolean;
  hasMore?: boolean;
  onLoadMore?: () => void;
  onRefresh?: () => void;
  totalCount?: number;
  currentPage?: number;
  pageSize?: number;
}

export function SuccessList({
  selectedSecondaryItem,
  selectedMenu,
  selectedSuccess,
  handleSuccessClick,
  handleEditClick,
  handleDeleteClick,
  successes = [],
  className,
  onAddSuccess,
  setSelectedSecondaryItem,
  isLoading = false,
  hasMore = false,
  onLoadMore,
  onRefresh,
  totalCount = 0,
  currentPage = 1,
  pageSize = 10,
}: SuccessListProps) {
  const [searchValue, setSearchValue] = useState("");
  const { toast } = useToast();
  const containerRef = useRef<HTMLDivElement>(null);
  const loadingRef = useRef<HTMLDivElement>(null);
  const observerRef = useRef<IntersectionObserver | null>(null);
  
  // Track success stories page view
  useEffect(() => {
    trackEvent('success_stories_page_viewed', {
      success_stories_count: successes.length,
      timestamp: new Date().toISOString()
    });
  }, [successes.length]);

  const filteredSuccesses = successes?.filter((success) =>
    (success?.name || "").toLowerCase().includes(searchValue.toLowerCase()) ||
    (success?.companyName || "").toLowerCase().includes(searchValue.toLowerCase()) ||
    (success?.IndustryId || "").toLowerCase().includes(searchValue.toLowerCase())
  );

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
        if (entry.isIntersecting && hasMore && !isLoading && onLoadMore) {
          console.log('Loading more success stories...');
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
  }, [onLoadMore, hasMore, isLoading, successes.length]);

  return (
    <>
      <div
        className={cn(
          "w-80 h-full bg-teams border-r border-teams-divider flex flex-col",
          className
        )}
      >
        <div className="p-4 flex justify-between items-center border-b border-teams-divider">
          <h2 className="text-xl font-semibold">Success Stories</h2>
          <div className="flex gap-2">
            <button
              onClick={() => {
                const handleRefreshClick = () => {
                  console.log('Refresh button clicked');
                  if (onRefresh) {
                    console.log('Calling onRefresh handler');
                    onRefresh();
                    trackEvent('refresh_success_stories', {
                      timestamp: new Date().toISOString()
                    });
                  } else {
                    console.error('onRefresh handler is not defined');
                  }
                };
                handleRefreshClick();
              }}
              disabled={isLoading}
              className={`w-8 h-8 rounded-md flex items-center justify-center ${isLoading ? 'opacity-50 cursor-not-allowed' : 'hover:bg-teams-hover teams-transition'}`}
              title="Refresh success stories"
            >
              <RefreshCw className={`w-4 h-4 ${isLoading ? 'animate-spin' : ''}`} />
            </button>
            {/* <button
              onClick={() => {
                // Track add success story click
                trackEvent('add_success_story_clicked', {
                  timestamp: new Date().toISOString()
                });
                setSelectedSecondaryItem("add");
              }}
              className="w-8 h-8 rounded-md flex items-center justify-center bg-teams-hover teams-transition"
            >
              <Plus className="w-5 h-5 text-foreground" />
            </button> */}
          </div>
        </div>

        <div className="px-4 py-3">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <input
              type="text"
              placeholder="Search success stories..."
              value={searchValue}
              onChange={(e) => {
                setSearchValue(e.target.value);
                // Track search after a short delay
                if (e.target.value.length > 2) {
                  setTimeout(() => {
                    trackEvent('success_story_search', {
                      search_term: e.target.value,
                      results_count: filteredSuccesses.length,
                      timestamp: new Date().toISOString()
                    });
                  }, 500);
                }
              }}
              className="w-full h-9 pl-9 pr-4 rounded-md bg-teams-input text-sm border-0 focus:outline-none focus:ring-1 focus:ring-primary"
            />
          </div>
        </div>

        <div ref={containerRef} className="flex-1 overflow-y-auto">
          {isLoading && successes.length === 0 ? (
            <div className="flex justify-center items-center h-40">
              <Loader2 className="w-6 h-6 text-primary animate-spin" />
            </div>
          ) : filteredSuccesses.length > 0 ? (
            filteredSuccesses.map((success) => (
              <div
                key={success?.id}
                className={cn(
                  "px-4 py-3 cursor-pointer teams-transition border-b border-teams-divider",
                  selectedSuccess?.id === success?.id
                    ? "bg-teams-hover"
                    : "hover:bg-teams-hover"
                )}
              >
                <div className="flex items-start gap-3">
                  <div
                    className="flex-1 min-w-0"
                    onClick={(e) => {
                      console.log('Button click event:', e);
                      // Track success story selection
                      trackEvent('success_story_selected', {
                        success_id: success.id,
                        success_name: success.name,
                        company_name: success.companyName,
                        headings_count: success.headings?.length || 0,
                        timestamp: new Date().toISOString()
                      });
                      handleSuccessClick(success);
                      setSelectedSecondaryItem("details");
                    }}
                  >
                    <div className="flex justify-between items-center">
                      <h3 className="text-sm font-medium truncate">
                        {success?.name}
                      </h3>
                    </div>
                    {success.companyName && (
                      <p className="text-xs text-muted-foreground truncate mt-1">
                        {success.companyName}
                      </p>
                    )}
                    
                    {/* Display tags if available */}
                    {success.tags && success.tags.length > 0 && (
                      <div className="flex flex-wrap gap-1 mt-1">
                        {success.tags.slice(0, 3).map(tag => (
                          <span 
                            key={tag.id} 
                            className="inline-flex items-center px-1.5 py-0.5 rounded-sm text-xs"
                            style={{
                              backgroundColor: tag.bColor || '#6264A7',
                              color: tag.fColor || '#ffffff'
                            }}
                          >
                            <span className="truncate max-w-[80px]">
                              {/* Display clean tag name without any ID */}
                              {tag.name.includes('tag-') ? tag.name.split('-')[1] : tag.name}
                            </span>
                          </span>
                        ))}
                        {success.tags.length > 3 && (
                          <span className="text-xs text-muted-foreground">+{success.tags.length - 3} more</span>
                        )}
                      </div>
                    )}
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        // Track success story edit click
                        trackEvent('success_story_edit_clicked', {
                          success_id: success.id,
                          success_name: success.name,
                          timestamp: new Date().toISOString()
                        });
                        handleEditClick(success);
                      }}
                      className="w-8 h-8 rounded-md flex items-center justify-center bg-teams-hover teams-transition"
                    >
                      <Pencil className="w-4 h-4 text-foreground" />
                    </button>
                    {/* <button
                      onClick={(e) => {
                        e.stopPropagation();
                        // Track success story delete click
                        trackEvent('success_story_delete_clicked', {
                          success_id: success.id,
                          success_name: success.name,
                          timestamp: new Date().toISOString()
                        });
                        handleDeleteClick(success?.id || "");
                        toast({
                          description: `Success story "${success.name}" has been deleted`,
                          variant: "destructive",
                        });
                      }}
                      className="w-8 h-8 rounded-md flex items-center justify-center bg-teams-hover teams-transition"
                    >
                      <Trash className="w-4 h-4 text-foreground" />
                    </button> */}
                  </div>
                </div>
              </div>
            ))
          ) : (
            <div className="p-4 text-center text-muted-foreground">
              No success stories found
            </div>
          )}
          
          {/* Loading indicator for infinite scroll */}
          {filteredSuccesses.length > 0 && (
            <div className="p-4 border-t border-teams-divider">
              <div className="text-xs text-muted-foreground mb-2">
                Showing {successes.length} of {totalCount} success stories
              </div>
            </div>
          )}
          
          {/* Invisible loading sentinel for intersection observer */}
          {hasMore && (
            <div 
              ref={loadingRef} 
              className="h-20 w-full flex items-center justify-center"
            >
              {isLoading ? (
                <div className="flex items-center">
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  <span className="text-sm text-muted-foreground">Loading more stories...</span>
                </div>
              ) : (
                <div className="h-10 w-full" /> 
              )}
            </div>
          )}
        </div>
      </div>

      {/* {selectedSecondaryItem === "add" && (
        <div className="flex-1">
          <AddSuccessForm
            onClose={() => setSelectedSecondaryItem(null)}
            onSubmit={async (data) => {
              if (onAddSuccess) {
                await onAddSuccess(data);
              }
              setSelectedSecondaryItem(null);
            }}
          />
        </div>
      )} */}
    </>
  );
}