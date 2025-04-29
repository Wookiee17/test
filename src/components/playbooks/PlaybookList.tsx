import { useState } from "react";
import { Search, Filter, Plus, Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { useToast } from "@/hooks/use-toast";
import { Pencil, Trash } from "lucide-react";
import {
  PlaybookHeadingModel,
  PlaybookModel,
  SampleTemplateModel,
} from "@/types";
import { AddPlaybookForm } from "./AddPlaybookForm";


interface PlaybookListProps {
  selectedMenu: string;
  handlePlaybookClick: (playbook: PlaybookModel) => void;
  handleEditClick: (playbook: PlaybookModel) => void;
  handleDeleteClick: (playbookId: string) => void;
  selectedPlaybook: PlaybookModel | null;
  playbooks?: PlaybookModel[];
  className?: string;
  selectedSecondaryItem: string | null;
  onAddPlaybook?: (playbookData: {
    playbookName: string;
    headings: PlaybookHeadingModel[];
  }) => void;
  setSelectedSecondaryItem: (item: string | null) => void;
  sampleTemplates: SampleTemplateModel[];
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
  sampleTemplates = [],
  isLoading = false,
}: PlaybookListProps) {
  const [searchValue, setSearchValue] = useState("");
  const { toast } = useToast();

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
          <h2 className="text-xl font-semibold">Playbooks</h2>
          <div className="flex gap-2">
            {/* <button className="w-8 h-8 rounded-md flex items-center justify-center bg-teams-hover teams-transition">
              <Filter className="w-5 h-5 text-foreground" />
            </button> */}
            <button
              onClick={() => setSelectedSecondaryItem("add")}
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
              onChange={(e) => setSearchValue(e.target.value)}
              className="w-full h-9 pl-9 pr-4 rounded-md bg-teams-input text-sm border-0 focus:outline-none focus:ring-1 focus:ring-primary"
            />
          </div>
        </div>

        <div className="flex-1 overflow-y-auto">
          {isLoading ? (
            <div className="flex flex-col items-center justify-center h-full py-8">
              <Loader2 className="w-8 h-8 text-primary animate-spin mb-2" />
              <p className="text-sm text-muted-foreground">Loading playbooks...</p>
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
                      handlePlaybookClick(playbook);
                      setSelectedSecondaryItem("details");
                    }}
                  >
                    <div className="flex justify-between items-center">
                      <h3 className="text-sm font-medium truncate">
                        {playbook?.name}
                      </h3>
                    </div>
                    <p className="text-xs text-muted-foreground truncate mt-1">
                      {playbook?.headings?.length} headings
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        handleEditClick(playbook);
                      }}
                      className="w-8 h-8 rounded-md flex items-center justify-center bg-teams-hover teams-transition"
                    >
                      <Pencil className="w-4 h-4 text-foreground" />
                    </button>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        handleDeleteClick(playbook?.id || "");
                        toast({
                          description: `Playbook "${playbook.name}" has been deleted`,
                          variant: "destructive",
                        });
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
              <p className="text-sm text-muted-foreground">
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
            sampleTemplates={sampleTemplates}
          />
        </div>
      )}
    </>
  );
}
