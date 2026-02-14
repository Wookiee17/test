import { useState, useEffect } from "react";
import { trackEvent } from "@/utils/analytics";
import { Search, Filter, Plus, X, Loader2 } from "lucide-react";
import { GridLoader, SyncLoader } from "react-spinners";
import { cn } from "@/lib/utils";
import { useToast } from "@/hooks/use-toast";
import { Pencil, Trash } from "lucide-react";
import {
  PlaybookHeadingModel,
  PlaybookModel,
} from "@/types";
import { AddPlaybookForm } from "./AddPlaybookForm";


interface PlaybookListProps {
  selectedMenu: string;
  handlePlaybookClick: (playbook: PlaybookModel) => void;
  handleEditClick: (playbook: PlaybookModel) => void;
  handleDeleteClick: (playbook: PlaybookModel) => void;
  selectedPlaybook: PlaybookModel | null;
  playbooks?: PlaybookModel[];
  className?: string;
  selectedSecondaryItem: string | null;
  onAddPlaybook?: (playbookData: {
    playbookName: string;
    stages: Array<{
      id: string;
      stage: string;
      isActive: boolean;
      showSequence: number;
      headings: PlaybookHeadingModel[];
    }>;
  }) => void;
  setSelectedSecondaryItem: (item: string | null) => void;
  isLoading?: boolean;
}

export function PlaybookList({
  selectedSecondaryItem,
  selectedMenu,
  selectedPlaybook,
  handlePlaybookClick,
  handleEditClick,
  handleDeleteClick,
  playbooks = [],
  className,
  onAddPlaybook,
  setSelectedSecondaryItem,
  isLoading = false,
}: PlaybookListProps) {
  const [searchValue, setSearchValue] = useState("");
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [selectedPlaybookForDelete, setSelectedPlaybookForDelete] = useState<PlaybookModel | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const { toast } = useToast();
  
  // Track playbooks page view
  useEffect(() => {
    trackEvent('playbooks_page_viewed', {
      playbooks_count: playbooks.length,
      timestamp: new Date().toISOString()
    });
  }, [playbooks.length]);

  const filteredPlaybooks = playbooks?.filter((playbook) =>
    (playbook?.name || "").toLowerCase().includes(searchValue.toLowerCase())
  );

  return (
    <>
      <div
        className={cn(
          "w-80 h-full bg-teams border-r border-teams-divider flex flex-col",
          className
        )}
      >
        <div className="p-4 flex justify-between items-center border-b border-teams-divider">
          <h2 className="text-[20px] font-semibold">Playbooks</h2>
          <div className="flex gap-2">
            {/* <button className="w-8 h-8 rounded-md flex items-center justify-center bg-teams-hover teams-transition">
              <Filter className="w-5 h-5 text-foreground" />
            </button> */}
            <button
              onClick={() => {
                // Track add playbook click
                trackEvent('add_playbook_clicked', {
                  timestamp: new Date().toISOString()
                });
                setSelectedSecondaryItem("add");
              }}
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
              placeholder="Search playbooks..."
              value={searchValue}
              onChange={(e) => {
              setSearchValue(e.target.value);
              // Track search after a short delay
              if (e.target.value.length > 2) {
                setTimeout(() => {
                  trackEvent('playbook_search', {
                    search_term: e.target.value,
                    results_count: filteredPlaybooks.length,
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
              <p className="text-xs text-muted-foreground mt-2">Loading playbooks...</p>
            </div>
          ) : filteredPlaybooks.length > 0 ? (
            filteredPlaybooks?.map((playbook) => (
              <div
                key={playbook?.id}
                className={cn(
                  "px-4 py-3 cursor-pointer teams-transition border-b border-teams-divider last:border-b-0",
                  selectedPlaybook?.id === playbook?.id
                    ? "bg-teams-hover"
                    : "hover:bg-teams-hover"
                )}
              >
                <div className="flex items-start gap-3">
                  <div
                    className="flex-1 min-w-0"
                    onClick={() => {
                      // Track playbook selection
                      trackEvent('playbook_selected', {
                        playbook_id: playbook.id,
                        playbook_name: playbook.name,
                        headings_count: playbook.headings?.length || 0,
                        timestamp: new Date().toISOString()
                      });
                      handlePlaybookClick(playbook);
                      setSelectedSecondaryItem("details");
                    }}
                  >
                    <div className="flex justify-between items-center">
                      <h2 className="text-[20px] font-medium truncate">
                        {playbook?.name}
                      </h2>
                    </div>
                    <p className="text-xs text-muted-foreground truncate mt-1">
                      {playbook?.headings?.length} headings
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        // Track playbook edit click
                        trackEvent('playbook_edit_clicked', {
                          playbook_id: playbook.id,
                          playbook_name: playbook.name,
                          timestamp: new Date().toISOString()
                        });
                        handleEditClick(playbook);
                      }}
                      className="w-8 h-8 rounded-md flex items-center justify-center bg-teams-hover teams-transition"
                    >
                      <Pencil className="w-4 h-4 text-foreground" />
                    </button>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        // Track playbook delete click
                        trackEvent('playbook_delete_clicked', {
                          playbook_id: playbook.id,
                          playbook_name: playbook.name,
                          timestamp: new Date().toISOString()
                        });
                        setSelectedPlaybookForDelete(playbook);
                        setShowDeleteConfirm(true);
                      }}
                      className="w-8 h-8 rounded-md flex items-center justify-center bg-teams-hover teams-transition"
                    >
                      <Trash className="w-4 h-4 text-foreground" />
                    </button>
                  </div>
                </div>
              </div>
            ))
          ) : (
            <div className="flex flex-col items-center justify-center h-64 py-8">
              <p className="text-xs text-muted-foreground">
                {searchValue ? "No playbooks found matching your search" : "No playbooks found"}
              </p>
            </div>
          )}
        </div>
      </div>

      {selectedSecondaryItem === "add" && (
        <div className="flex-1">
          <AddPlaybookForm
            onClose={() => setSelectedSecondaryItem(null)}
            onSubmit={async (data) => {
              if (onAddPlaybook) {
                await onAddPlaybook(data);
              }
              setSelectedSecondaryItem(null);
            }}
          />
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {showDeleteConfirm && selectedPlaybookForDelete && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-start sm:items-center justify-center p-4 sm:p-6 overflow-y-auto z-50">
          <div className="bg-teams rounded-lg w-full max-w-[95vw] sm:max-w-[480px] md:max-w-[640px] p-4 sm:p-6 max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-[20px] font-semibold">Delete Playbook</h2>
              <button
                onClick={() => {
                  setShowDeleteConfirm(false);
                  setSelectedPlaybookForDelete(null);
                }}
                className="w-8 h-8 rounded-md flex items-center justify-center bg-teams-hover teams-transition"
                disabled={isDeleting}
              >
                <X className="w-5 h-5 text-foreground" />
              </button>
            </div>
            <p className="text-xs mb-6">
              Are you sure you want to delete the playbook <strong>"{selectedPlaybookForDelete.name}"</strong>? 
              <br /><br />
              This action cannot be undone and will permanently remove all headings and questions associated with this playbook.
            </p>
            <div className="flex justify-end gap-3">
              <button
                onClick={() => {
                  setShowDeleteConfirm(false);
                  setSelectedPlaybookForDelete(null);
                }}
                className="px-4 py-2 rounded-md bg-teams-hover teams-transition"
                disabled={isDeleting}
              >
                Cancel
              </button>
              <button
                onClick={async () => {
                  if (!selectedPlaybookForDelete) return;

                  setIsDeleting(true);

                  try {
                    await handleDeleteClick(selectedPlaybookForDelete);
                    setShowDeleteConfirm(false);
                    setSelectedPlaybookForDelete(null);
                  } catch (error) {
                    console.error("Error deleting playbook:", error);
                  } finally {
                    setIsDeleting(false);
                  }
                }}
                className="px-4 py-2 rounded-md bg-red-500 text-white teams-transition flex items-center gap-2"
                disabled={isDeleting}
              >
                {isDeleting && <Loader2 className="w-4 h-4 animate-spin" />}
                Delete Playbook
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

