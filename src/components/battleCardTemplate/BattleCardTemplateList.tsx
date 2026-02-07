import { useState, useEffect } from "react";
import { Search, Filter, Plus, MoreHorizontal, Pencil, Trash2, Loader2 } from "lucide-react";
import { format } from "date-fns";
import { API_BASE_URL, cn } from "@/lib/utils";
import { BattleCardTemplateModel } from "@/types";
import AddBattleCardTemplateForm from "./AddBattleCardTemplateForm";

type SecondaryNavProps = {
  selectedMenu: string;
  handleBattleCardTemplateClick: (battleCardTemplate: BattleCardTemplateModel) => void;
  handleEditClick: (battleCardTemplate: BattleCardTemplateModel) => void;
  selectedBattleCardTemplate: BattleCardTemplateModel | null;
  battleCardTemplates?: BattleCardTemplateModel[]; 
  className?: string;
  selectedSecondaryItem: string | null; 
  onAddBattleCardTemplate?: (battleCardTemplateData: { name: string; description: string; showSequence: number }) => void;
  onDeleteBattleCardTemplate?: (templateId: string) => void;
  loadingAction?: string | null;
};

export default function BattleCardTemplateList({
  selectedSecondaryItem,
  selectedMenu,
  selectedBattleCardTemplate,
  handleBattleCardTemplateClick,
  handleEditClick,
  battleCardTemplates = [],
  className,
  onAddBattleCardTemplate,
  onDeleteBattleCardTemplate,
  loadingAction,
}: SecondaryNavProps) {
  const [searchValue, setSearchValue] = useState("");
  const [showAddForm, setShowAddForm] = useState(false);
  const [deleteConfirmation, setDeleteConfirmation] = useState<{
    templateId: string;
    templateName: string;
  } | null>(null);

  const handleAddBattleCardTemplate = (battleCardTemplateData: { name: string; description: string; showSequence: number }) => {
    onAddBattleCardTemplate?.(battleCardTemplateData);
    setShowAddForm(false);
  };

  const handleDeleteClick = (template: BattleCardTemplateModel) => {
    setDeleteConfirmation({ templateId: template.id!, templateName: template.templateName || 'Untitled Template' });
  };

  const handleConfirmDelete = () => {
    if (deleteConfirmation && onDeleteBattleCardTemplate) {
      onDeleteBattleCardTemplate(deleteConfirmation.templateId);
      setDeleteConfirmation(null);
    }
  };

  const filteredBattleCardTemplates = battleCardTemplates.filter(battleCardTemplate => 
    (battleCardTemplate.templateName || "").toLowerCase().includes(searchValue.toLowerCase())
  );

  return (
    <div className="w-80 h-full bg-teams border-r border-teams-divider flex flex-col">
      <div className="p-4 flex justify-between items-center border-b border-teams-divider">
        <h2 className="text-[20px] font-semibold">Templates</h2>
        <div className="flex gap-2">
          <button className="w-8 h-8 rounded-md flex items-center justify-center hover:bg-teams-hover teams-transition">
            <MoreHorizontal className="w-5 h-5 text-muted-foreground" />
          </button>
          <button className="w-8 h-8 rounded-md flex items-center justify-center hover:bg-teams-hover teams-transition">
            <Filter className="w-5 h-5 text-muted-foreground" />
          </button>
          <button 
            onClick={() => setShowAddForm(true)}
            className="w-8 h-8 rounded-md flex items-center justify-center hover:bg-teams-hover teams-transition"
          >
            <Plus className="w-5 h-5 text-muted-foreground" />
          </button>
        </div>
      </div>

      <div className="px-4 mb-3">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <input
            type="text"
            placeholder="Filter by name"
            value={searchValue}
            onChange={(e) => setSearchValue(e.target.value)}
            className="w-full h-9 pl-9 pr-4 rounded-md bg-teams-input text-sm border-0 focus:outline-none focus:ring-1 focus:ring-primary"
          />
        </div>
      </div>

      <div className="flex-1 overflow-y-auto">
        {filteredBattleCardTemplates.map((battleCardTemplate) => (
          <div
            key={battleCardTemplate.id}
            className={cn(
              "px-4 py-3 cursor-pointer teams-transition",
              selectedBattleCardTemplate?.id === battleCardTemplate.id
                ? "bg-teams-hover"
                : "hover:bg-teams-hover"
            )}
          >
            <div className="flex items-start gap-3">
              <div className="flex-1 min-w-0" onClick={() => handleBattleCardTemplateClick(battleCardTemplate)}>
                <div className="flex flex-col">
                  <h3 className={cn("text-sm font-medium truncate")}>
                    {battleCardTemplate.templateName}
                  </h3>
                  {!battleCardTemplate.isActive && (
                    <div className="mt-1">
                      <span className="inline-flex items-center px-2 py-0.5 rounded text-xs bg-muted text-muted-foreground">
                        Inactive
                      </span>
                    </div>
                  )}
                </div>
              </div>
              <div className="flex">
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    handleEditClick(battleCardTemplate);
                  }}
                  className="w-8 h-8 rounded-md flex items-center justify-center hover:bg-teams-hover teams-transition"
                  disabled={loadingAction === "delete"}
                >
                  <Pencil className="w-4 h-4 text-muted-foreground" />
                </button>
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    handleDeleteClick(battleCardTemplate);
                  }}
                  className="w-8 h-8 rounded-md flex items-center justify-center hover:bg-red-500 teams-transition"
                  disabled={loadingAction === "delete"}
                >
                  <Trash2 className="w-4 h-4 text-muted-foreground hover:text-white" />
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {showAddForm && (
        <AddBattleCardTemplateForm
          onClose={() => setShowAddForm(false)}
          onSubmit={handleAddBattleCardTemplate}
        />
      )}

      {/* Delete Confirmation Dialog */}
      {deleteConfirmation && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-background w-full max-w-md rounded-lg shadow-lg overflow-hidden">
            <div className="p-4 border-b border-teams-divider">
              <h2 className="text-xs font-semibold text-foreground">Confirm Delete</h2>
            </div>
            <div className="p-4">
              <p className="text-xs text-foreground mb-4">
                Are you sure you want to delete the template <span className="font-semibold">{deleteConfirmation.templateName}</span>? This action cannot be undone.
              </p>
              <div className="flex justify-end gap-3">
                <button
                  onClick={() => setDeleteConfirmation(null)}
                  disabled={loadingAction === "delete"}
                  className="px-4 py-2 rounded-md text-sm text-foreground bg-teams-hover teams-transition"
                >
                  Cancel
                </button>
                <button
                  onClick={handleConfirmDelete}
                  disabled={loadingAction === "delete"}
                  className="px-4 py-2 rounded-md text-sm text-white bg-red-500 hover:bg-red-600 teams-transition flex items-center"
                >
                  {loadingAction === "delete" ? (
                    <>
                      <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                      Deleting...
                    </>
                  ) : (
                    "Delete"
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

