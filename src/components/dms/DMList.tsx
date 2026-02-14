import { useState, useEffect, useMemo } from "react";
import { trackEvent } from "@/utils/analytics";
import { Search, Plus, Filter } from "lucide-react";
import { SyncLoader } from "react-spinners";
import { cn } from "@/lib/utils";
import { useToast } from "@/hooks/use-toast";
import { Pencil, Trash, ChevronDown, ChevronRight } from "lucide-react";
import { DMTemplate } from "@/types";

interface DMListProps {
  selectedMenu: string;
  handleDMClick: (dm: DMTemplate) => void;
  handleEditClick: (dm: DMTemplate) => void;
  handleDeleteClick: (dmId: string) => void;
  selectedDM: DMTemplate | null;
  dmTemplates?: DMTemplate[];
  className?: string;
  selectedSecondaryItem: string | null;
  onAddDM?: (dmData: {
    title: string;
    content: string;
    industry: string;
    industryId: string;
    showSequence: number;
  }) => void;
  setSelectedSecondaryItem: (item: string | null) => void;
  isLoading?: boolean;
}

export function DMList({
  selectedSecondaryItem,
  selectedMenu,
  selectedDM,
  handleDMClick,
  handleEditClick,
  handleDeleteClick,
  dmTemplates = [],
  className,
  onAddDM,
  setSelectedSecondaryItem,
  isLoading = false,
}: DMListProps) {
  const [searchValue, setSearchValue] = useState("");
  const { toast } = useToast();
  const [showIndustryFilter, setShowIndustryFilter] = useState(false);
  const [selectedIndustry, setSelectedIndustry] = useState<string | null>(null);
  const [deleteConfirm, setDeleteConfirm] = useState<DMTemplate | null>(null);
  const [isConnectExpanded, setIsConnectExpanded] = useState(true);
  const [isDMExpanded, setIsDMExpanded] = useState(true);

  // Track DM templates page view
  useEffect(() => {
    trackEvent('dm_templates_page_viewed', {
      dm_templates_count: dmTemplates.length,
      timestamp: new Date().toISOString()
    });
  }, [dmTemplates.length]);

  const industries = useMemo(() => {
    const set = new Set<string>();
    dmTemplates.forEach(dm => {
      const ind = (dm?.industry || '').trim();
      if (ind) set.add(ind);
    });
    return Array.from(set).sort((a, b) => a.localeCompare(b));
  }, [dmTemplates]);

  const filteredDMTemplates = dmTemplates?.filter((dm) => {
    const matchesText =
      (dm?.title || "").toLowerCase().includes(searchValue.toLowerCase()) ||
      (dm?.content || "").toLowerCase().includes(searchValue.toLowerCase()) ||
      (dm?.industry || "").toLowerCase().includes(searchValue.toLowerCase());

    const matchesIndustry = selectedIndustry
      ? (dm?.industry || '').trim() === selectedIndustry
      : true;

    return matchesText && matchesIndustry;
  })?.slice().sort((a, b) => {
    const aSeq = typeof a?.showSequence === 'number' ? a.showSequence : parseInt(String(a?.showSequence || 0), 10) || 0;
    const bSeq = typeof b?.showSequence === 'number' ? b.showSequence : parseInt(String(b?.showSequence || 0), 10) || 0;
    return aSeq - bSeq;
  });

  return (
    <>
      <div
        className={cn(
          "w-80 h-full bg-teams border-r border-teams-divider flex flex-col",
          className
        )}
      >
        <div className="p-4 flex justify-between items-center border-b border-teams-divider relative">
          <h2 className="text-[20px] font-semibold">DM Templates</h2>
          <div className="flex gap-2">
            <div className="relative">
              <button
                onClick={() => setShowIndustryFilter((v) => !v)}
                className="w-8 h-8 rounded-md flex items-center justify-center bg-teams-hover teams-transition"
                aria-label="Filter by industry"
                title={selectedIndustry ? `Industry: ${selectedIndustry}` : "Filter by industry"}
              >
                <Filter className="w-5 h-5 text-foreground" />
              </button>
              {showIndustryFilter && (
                <div className="absolute right-0 mt-2 w-56 max-h-72 overflow-auto rounded-md border border-teams-divider bg-teams shadow-lg z-50">
                  <div className="py-2">
                    <button
                      className={cn(
                        "w-full text-left px-3 py-2 text-sm hover:bg-teams-hover",
                        !selectedIndustry && "bg-teams-hover"
                      )}
                      onClick={() => {
                        setSelectedIndustry(null);
                        setShowIndustryFilter(false);
                        trackEvent('dm_filter_industry_cleared', { timestamp: new Date().toISOString() });
                      }}
                    >
                      All industries
                    </button>
                    <div className="my-1 h-px bg-teams-divider" />
                    {industries.length === 0 ? (
                      <div className="px-3 py-2 text-xs text-muted-foreground">No industries available</div>
                    ) : (
                      industries.map((ind) => (
                        <button
                          key={ind}
                          className={cn(
                            "w-full text-left px-3 py-2 text-sm hover:bg-teams-hover",
                            selectedIndustry === ind && "bg-teams-hover"
                          )}
                          onClick={() => {
                            setSelectedIndustry(ind);
                            setShowIndustryFilter(false);
                            trackEvent('dm_filter_industry_selected', { industry: ind, timestamp: new Date().toISOString() });
                          }}
                        >
                          {ind}
                        </button>
                      ))
                    )}
                  </div>
                </div>
              )}
            </div>
            <button
              onClick={() => {
                // Track add DM template click
                trackEvent('add_dm_template_clicked', {
                  timestamp: new Date().toISOString()
                });
                setSelectedSecondaryItem("add");
              }}
              title="Add new template"
              className="w-8 h-8 rounded-md flex items-center justify-center bg-teams-hover teams-transition"
            >
              <Plus className="w-5 h-5 text-foreground" />
            </button>
          </div>
        </div>

        <div className="px-4 py-3">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <input
              type="text"
              placeholder="Search DM templates..."
              value={searchValue}
              onChange={(e) => {
                setSearchValue(e.target.value);
                // Track search after a short delay
                if (e.target.value.length > 2) {
                  setTimeout(() => {
                    trackEvent('dm_template_search', {
                      search_term: e.target.value,
                      results_count: filteredDMTemplates.length,
                      timestamp: new Date().toISOString()
                    });
                  }, 500);
                }
              }}
              className="w-full h-9 pl-9 pr-4 rounded-md bg-teams-input text-sm border-0 focus:outline-none focus:ring-1 focus:ring-primary"
            />
          </div>
        </div>

        <div className="flex-1 overflow-y-auto">
          {isLoading ? (
            <div className="flex flex-col items-center justify-center h-full py-8">
              <SyncLoader
                color="#4F46E5"
                size={10}
                margin={2}
              />
              <p className="text-xs text-muted-foreground mt-2">Loading DM templates...</p>
            </div>
          ) : filteredDMTemplates.length > 0 ? (
            <>
              {/* Connect Templates Section */}
              {filteredDMTemplates.filter(dm => dm.isConnectTemplate).length > 0 && (
                <div>
                  <div
                    className="px-4 py-2 bg-teams-hover/50 text-xs font-semibold text-muted-foreground uppercase tracking-wider sticky top-0 backdrop-blur-sm z-10 flex items-center gap-2 cursor-pointer select-none"
                    onClick={() => setIsConnectExpanded(!isConnectExpanded)}
                  >
                    {isConnectExpanded ? <ChevronDown className="w-3 h-3" /> : <ChevronRight className="w-3 h-3" />}
                    Connect Templates
                  </div>
                  {isConnectExpanded && filteredDMTemplates.filter(dm => dm.isConnectTemplate).map((dm) => (
                    <div
                      key={dm?.id}
                      className={cn(
                        "px-4 py-3 cursor-pointer teams-transition border-b border-teams-divider last:border-b-0",
                        selectedDM?.id === dm?.id
                          ? "bg-teams-hover"
                          : "hover:bg-teams-hover"
                      )}
                    >
                      <div className="flex items-start gap-3">
                        <div
                          className="flex-1 min-w-0"
                          onClick={() => {
                            // Track DM template selection
                            trackEvent('dm_template_selected', {
                              dm_id: dm.id,
                              dm_title: dm.title,
                              industry: dm.industry,
                              timestamp: new Date().toISOString()
                            });
                            handleDMClick(dm);
                            setSelectedSecondaryItem("details");
                          }}
                        >
                          <div className="flex justify-between items-center">
                            <h3 className="text-xs font-medium truncate">
                              {dm?.title}
                            </h3>
                            {/* Show default pill for templates without industry ID or name */}
                            {!(dm?.industryId?.trim() || dm?.industry?.trim()) && (
                              <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-teams-icon-hover text-white">
                                Default
                              </span>
                            )}
                          </div>
                          <p className="text-xs text-muted-foreground truncate mt-1">
                            {dm?.industry}
                          </p>
                          <p className="text-xs text-muted-foreground truncate mt-1 line-clamp-2">
                            {dm?.content}
                          </p>
                        </div>
                        {/* Only show edit and delete buttons if template has industry ID or name */}
                        {(dm?.industryId?.trim() || dm?.industry?.trim()) && (
                          <div className="flex items-center gap-2">
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                // Track DM template edit click
                                trackEvent('dm_template_edit_clicked', {
                                  dm_id: dm.id,
                                  dm_title: dm.title,
                                  timestamp: new Date().toISOString()
                                });
                                handleEditClick(dm);
                              }}
                              className="w-8 h-8 rounded-md flex items-center justify-center bg-teams-hover teams-transition"
                            >
                              <Pencil className="w-4 h-4 text-foreground" />
                            </button>
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                // Track DM template delete click
                                trackEvent('dm_template_delete_clicked', {
                                  dm_id: dm.id,
                                  dm_title: dm.title,
                                  timestamp: new Date().toISOString()
                                });
                                setDeleteConfirm(dm);
                              }}
                              className="w-8 h-8 rounded-md flex items-center justify-center bg-teams-hover teams-transition"
                            >
                              <Trash className="w-4 h-4 text-foreground" />
                            </button>
                          </div>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {/* Other DM Templates Section */}
              {filteredDMTemplates.filter(dm => !dm.isConnectTemplate).length > 0 && (
                <div>
                  <div
                    className="px-4 py-2 bg-teams-hover/50 text-xs font-semibold text-muted-foreground uppercase tracking-wider sticky top-0 backdrop-blur-sm z-10 flex items-center gap-2 cursor-pointer select-none"
                    onClick={() => setIsDMExpanded(!isDMExpanded)}
                  >
                    {isDMExpanded ? <ChevronDown className="w-3 h-3" /> : <ChevronRight className="w-3 h-3" />}
                    DM Templates
                  </div>
                  {isDMExpanded && filteredDMTemplates.filter(dm => !dm.isConnectTemplate).map((dm) => (
                    <div
                      key={dm?.id}
                      className={cn(
                        "px-4 py-3 cursor-pointer teams-transition border-b border-teams-divider last:border-b-0",
                        selectedDM?.id === dm?.id
                          ? "bg-teams-hover"
                          : "hover:bg-teams-hover"
                      )}
                    >
                      <div className="flex items-start gap-3">
                        <div
                          className="flex-1 min-w-0"
                          onClick={() => {
                            // Track DM template selection
                            trackEvent('dm_template_selected', {
                              dm_id: dm.id,
                              dm_title: dm.title,
                              industry: dm.industry,
                              timestamp: new Date().toISOString()
                            });
                            handleDMClick(dm);
                            setSelectedSecondaryItem("details");
                          }}
                        >
                          <div className="flex justify-between items-center">
                            <h3 className="text-xs font-medium truncate">
                              {dm?.title}
                            </h3>
                            {/* Show default pill for templates without industry ID or name */}
                            {!(dm?.industryId?.trim() || dm?.industry?.trim()) && (
                              <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-teams-icon-hover text-white">
                                Default
                              </span>
                            )}
                          </div>
                          <p className="text-xs text-muted-foreground truncate mt-1">
                            {dm?.industry}
                          </p>
                          <p className="text-xs text-muted-foreground truncate mt-1 line-clamp-2">
                            {dm?.content}
                          </p>
                        </div>
                        {/* Only show edit and delete buttons if template has industry ID or name */}
                        {(dm?.industryId?.trim() || dm?.industry?.trim()) && (
                          <div className="flex items-center gap-2">
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                // Track DM template edit click
                                trackEvent('dm_template_edit_clicked', {
                                  dm_id: dm.id,
                                  dm_title: dm.title,
                                  timestamp: new Date().toISOString()
                                });
                                handleEditClick(dm);
                              }}
                              className="w-8 h-8 rounded-md flex items-center justify-center bg-teams-hover teams-transition"
                            >
                              <Pencil className="w-4 h-4 text-foreground" />
                            </button>
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                // Track DM template delete click
                                trackEvent('dm_template_delete_clicked', {
                                  dm_id: dm.id,
                                  dm_title: dm.title,
                                  timestamp: new Date().toISOString()
                                });
                                setDeleteConfirm(dm);
                              }}
                              className="w-8 h-8 rounded-md flex items-center justify-center bg-teams-hover teams-transition"
                            >
                              <Trash className="w-4 h-4 text-foreground" />
                            </button>
                          </div>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </>
          ) : (
            <div className="flex flex-col items-center justify-center h-64 py-8">
              <p className="text-xs text-muted-foreground">
                {searchValue ? "No DM templates found matching your search" : "No DM templates found"}
              </p>
            </div>
          )}
        </div>
        {/* Delete Confirmation Modal */}
        {deleteConfirm && (
          <div className="fixed inset-0 z-50 flex items-center justify-center">
            <div className="absolute inset-0 bg-black/50" onClick={() => setDeleteConfirm(null)} />
            <div className="relative z-10 w-full max-w-md rounded-lg border border-teams-divider bg-teams p-6 shadow-xl">
              <h3 className="text-xs font-semibold mb-2">Delete DM Template</h3>
              <p className="text-xs text-muted-foreground mb-4">
                Are you sure you want to delete "{deleteConfirm.title}"? This action cannot be undone.
              </p>
              <div className="flex justify-end gap-2">
                <button
                  onClick={() => setDeleteConfirm(null)}
                  className="px-4 h-9 rounded-md bg-teams-hover teams-transition"
                >
                  Cancel
                </button>
                <button
                  onClick={() => {
                    handleDeleteClick(deleteConfirm.id);
                    setDeleteConfirm(null);
                  }}
                  className="px-4 h-9 rounded-md bg-red-600/80 hover:bg-red-600 text-white teams-transition"
                >
                  Delete
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </>
  );
}

