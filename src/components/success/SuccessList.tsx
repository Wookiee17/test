import { useState, useEffect, useRef } from "react";
import { trackEvent } from "@/utils/analytics";
import { Search, Plus, RefreshCw } from "lucide-react";
import { SyncLoader } from "react-spinners";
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
  dealName: string;
  dealDescription: string;
  companyId: string;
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
  setSelectedSecondaryItem: (item: string | null) => void;
  isLoading?: boolean;
  hasMore?: boolean;
  onLoadMore?: () => void;
  onRefresh?: () => void;
  totalCount?: number;
  currentPage?: number;
  pageSize?: number;
  // New props for search handling
  searchValue: string;
  onSearchChange: (value: string) => void;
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
  setSelectedSecondaryItem,
  isLoading = false,
  hasMore = false,
  onLoadMore,
  onRefresh,
  totalCount = 0,
  currentPage = 1,
  pageSize = 10,
  searchValue: controlledSearchValue,
  onSearchChange,
}: SuccessListProps) {
  // Local state mirrors controlled value for immediate UI feedback
  const [searchValue, setSearchValue] = useState(controlledSearchValue);
  // Keep local state in sync when parent updates
  useEffect(() => {
    setSearchValue(controlledSearchValue);
  }, [controlledSearchValue]);
  const { toast } = useToast();
  const containerRef = useRef<HTMLDivElement>(null);
  const loadingRef = useRef<HTMLDivElement>(null);
  const observerRef = useRef<IntersectionObserver | null>(null);
  
  // Track success stories page view
  useEffect(() => {
    console.log("successes.length", successes.length);
    trackEvent('success_stories_page_viewed', {
      success_stories_count: successes.length,
      timestamp: new Date().toISOString()
    });
  }, [successes.length]);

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
          <h2 className="font-semibold">Success Stories</h2>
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
                const val = e.target.value;
                setSearchValue(val);
                onSearchChange(val);
              }}
              className="w-full h-9 pl-9 pr-4 rounded-md bg-teams-input text-sm border-0 focus:outline-none focus:ring-1 focus:ring-primary"
            />
          </div>
        </div>

        <div ref={containerRef} className="flex-1 overflow-y-auto">
          {isLoading && successes.length === 0 ? (
            <div className="flex justify-center items-center h-40">
              <div className="flex flex-col items-center gap-2 text-sm text-muted-foreground">
                <SyncLoader color="#4F46E5" size={8} margin={2} />
                <span>Loading success stories...</span>
              </div>
            </div>
          ) : successes.length > 0 ? (
            successes.map((success, index) => (
              <div
                key={`${success?.id}-${index}`}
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
                      <h3 className="text-xs font-medium truncate">
                        {success?.dealName || success?.name}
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
                        {success.tags.slice(0, 3).map((tag, tagIndex) => (
                          <span 
                            key={`${tag.id}-${tagIndex}`} 
                            className="inline-flex items-center px-1.5 py-0.5 rounded-sm text-xs"
                            style={{
                              backgroundColor: tag.bColor ? (tag.bColor.startsWith('#') ? tag.bColor : `#${tag.bColor}`) : '#444791',
                              color: tag.fColor ? (tag.fColor.startsWith('#') ? tag.fColor : `#${tag.fColor}`) : '#ffffff'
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
          <div
            ref={loadingRef}
            className="py-4 flex flex-col items-center justify-center"
            style={{ minHeight: '80px' }}
          >
            {isLoading && successes.length > 0 && (
              <div className="flex flex-col items-center gap-2 text-sm text-muted-foreground">
                <SyncLoader color="#4F46E5" size={8} margin={2} />
                <span>Loading more stories...</span>
              </div>
            )}
            {!isLoading && hasMore && successes.length > 0 && (
              <div className="text-xs text-muted-foreground">
                Scroll for more
              </div>
            )}
            {!hasMore && successes.length > 0 && (
              <div className="text-xs text-muted-foreground">
                No more success stories
              </div>
            )}
          </div>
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
