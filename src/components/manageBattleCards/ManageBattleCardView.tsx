import { useState, useRef, useEffect } from "react";
import { BattleCardModel, TemplateContentReturnModel } from "@/types";
import { cn } from "@/lib/utils";
import { useToast } from "@/hooks/use-toast";
import { Pencil, Trash2, X, Check, Loader2 } from "lucide-react";
import ChatHeader from "@/components/ChatHeader";

interface ManageBattleCardViewProps {
  selectedBattleCard: BattleCardModel | null;
  className?: string;
  onEdit: (battleCard: BattleCardModel) => void;
  onDelete: (battleCard: BattleCardModel) => void;
  isEditing: boolean;
  onEditCancel: () => void;
  setSelectedSecondaryItem: (item: string | null) => void;
  templates?: TemplateContentReturnModel[];
}

export function ManageBattleCardView({
  selectedBattleCard,
  className,
  onEdit,
  onDelete,
  isEditing,
  onEditCancel,
  setSelectedSecondaryItem,
  templates = [],
}: ManageBattleCardViewProps) {
  const contentRef = useRef<HTMLDivElement>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [editedData, setEditedData] = useState<BattleCardModel | null>(null);
  const { toast } = useToast();

  useEffect(() => {
    if (selectedBattleCard) {
      // If we have templates and we're in edit mode, we need to ensure all active templates are included
      if (isEditing && templates && templates.length > 0) {
        // Get the existing template IDs from the battle card
        const existingTemplateIds = selectedBattleCard.templateContentReturnModels.map(
          (template) => template.templateId
        );

        // Filter active templates that are not already in the battle card
        const activeTemplatesNotInCard = templates
          .filter((template) => template.isActive)
          .filter(
            (template) => !existingTemplateIds.includes(template.templateId)
          )
          .map((template) => ({
            ...template,
            content: "", // Initialize with empty content
          }));

        // Create a new battle card with all templates
        const updatedBattleCard = {
          ...selectedBattleCard,
          templateContentReturnModels: [
            ...selectedBattleCard.templateContentReturnModels,
            ...activeTemplatesNotInCard,
          ],
        };

        setEditedData(updatedBattleCard);
      } else {
        setEditedData(selectedBattleCard);
      }
    }
  }, [selectedBattleCard, isEditing, templates]);

  useEffect(() => {
    if (selectedBattleCard && contentRef.current) {
      contentRef.current.scrollIntoView({ behavior: "smooth" });
    }
  }, [selectedBattleCard]);

  if (!selectedBattleCard || !editedData) {
    return (
      <div
        className={cn("flex-1 p-8 flex items-center justify-center", className)}
      >
        <p className="text-muted-foreground">
          Select a battle card to view its details
        </p>
      </div>
    );
  }

  const handleSave = async () => {
    if (!editedData) return;
    
    setIsSaving(true);
    try {
      await onEdit(editedData);
      toast({
        description: "Battle card updated successfully",
        variant: "default",
      });
    } catch (error) {
      console.error("Error saving battle card:", error);
      toast({
        description: "Failed to update battle card",
        variant: "destructive",
      });
    } finally {
      setIsSaving(false);
    }
  };

  const handleDelete = () => {
    if (window.confirm("Are you sure you want to delete this battle card?")) {
      try {
        onDelete(selectedBattleCard);
        toast({
          description: `Battle card "${selectedBattleCard.compititorName}" has been deleted`,
          variant: "destructive",
        });
      } catch (error) {
        toast({
          description: "Failed to delete battle card",
          variant: "destructive",
        });
      }
    }
  };

  return (
    <div className={cn("flex-1 flex flex-col h-full bg-teams overflow-hidden", className)}>
      <ChatHeader
        chatName={editedData?.compititorName || "Battle Card"}
        rightContent={
          <div className="flex items-center gap-2">
            {isEditing ? (
              <>
                <button
                  onClick={handleSave}
                  className="flex items-center px-3 py-1.5 text-xs font-medium rounded-md bg-teams-icon-hover text-white hover:bg-teams-icon-hover/90 transition-colors whitespace-nowrap"
                  disabled={isSaving}
                >
                  {isSaving ? "Saving..." : "Save"}
                </button>
                <button
                  onClick={onEditCancel}
                  className="flex items-center px-3 py-1.5 text-xs font-medium rounded-md bg-teams-hover hover:bg-teams-hover/80 transition-colors whitespace-nowrap"
                  disabled={isSaving}
                >
                  Cancel
                </button>
              </>
            ) : (
              <>
                <button
                  onClick={() => setSelectedSecondaryItem("edit")}
                  className="flex items-center px-3 py-1.5 text-xs font-medium rounded-md bg-teams-hover hover:bg-teams-hover/80 transition-colors whitespace-nowrap"
                >
                  Edit
                </button>
                <button
                  onClick={handleDelete}
                  className="flex items-center px-3 py-1.5 text-xs font-medium rounded-md bg-red-500 text-white hover:bg-red-600 transition-colors whitespace-nowrap"
                >
                  Delete
                </button>
              </>
            )}
          </div>
        }
      />
      <div className="flex-1 overflow-y-auto bg-background p-8">
        <div ref={contentRef}>
          <div className="max-w-3xl mx-auto space-y-8">
          {/* Header with Actions */}
          <div className="flex justify-between items-start">
            <h1 className="text-xs font-medium">Battle Card Details</h1>
            <div className="flex gap-2">
              {isEditing ? (
                <>
                  <button
                    onClick={handleSave}
                    className="px-4 py-2 rounded-md bg-teams-icon-hover teams-transition text-sm text-white flex items-center gap-2"
                    disabled={isSaving}
                  >
                    {isSaving ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" />
                        Saving...
                      </>
                    ) : (
                      "Save"
                    )}
                  </button>
                  <button
                    onClick={onEditCancel}
                    className="px-4 py-2 rounded-md text-sm font-medium hover:bg-teams-hover teams-transition flex items-center gap-2"
                    disabled={isSaving}
                  >
                    <X className="w-4 h-4" />
                    Cancel
                  </button>
                </>
              ) : (
                <>
                  <button
                    onClick={() => setSelectedSecondaryItem("edit")}
                    className="px-4 py-2 rounded-md text-sm font-medium hover:bg-teams-hover teams-transition flex items-center gap-2"
                  >
                    <Pencil className="w-4 h-4" />
                    Edit
                  </button>
                  <button
                    onClick={handleDelete}
                    className="px-4 py-2 rounded-md text-sm font-medium text-red-500 hover:bg-red-500/10 teams-transition flex items-center gap-2"
                  >
                    <Trash2 className="w-4 h-4" />
                    Delete
                  </button>
                </>
              )}
            </div>
          </div>

          {/* Competitor Info */}
          <div className="space-y-4">
            <h2 className="text-xs font-medium">Competitor Information</h2>
            <div
              className={cn(
                "grid grid-cols-3 gap-4",
                isEditing && "bg-teams-hover rounded-lg p-4"
              )}
            >
              <div className="space-y-2">
                <label className="text-xs font-medium text-muted-foreground">Name</label>
                {isEditing ? (
                  <div className="bg-teams rounded-lg">
                    <input
                      type="text"
                      value={editedData.compititorName}
                      onChange={(e) =>
                        setEditedData({
                          ...editedData,
                          compititorName: e.target.value,
                        })
                      }
                      className="w-full h-9 px-3 rounded-md bg-teams text-sm border-0 focus:outline-none focus:ring-1 focus:ring-primary"
                      placeholder="Enter competitor name"
                    />
                  </div>
                ) : (
                  <p className="text-muted-foreground">
                    {selectedBattleCard.compititorName}
                  </p>
                )}
              </div>
              <div className="space-y-2">
                <label className="text-xs font-medium text-muted-foreground">Domain</label>
                {isEditing ? (
                  <div className="bg-teams rounded-lg">
                    <input
                      type="text"
                      value={editedData.compititorDomain}
                      onChange={(e) =>
                        setEditedData({
                          ...editedData,
                          compititorDomain: e.target.value,
                        })
                      }
                      className="w-full h-9 px-3 rounded-md bg-teams text-sm border-0 focus:outline-none focus:ring-1 focus:ring-primary"
                      placeholder="Enter competitor domain"
                    />
                  </div>
                ) : (
                  <p className="text-muted-foreground">
                    {selectedBattleCard.compititorDomain}
                  </p>
                )}
              </div>
              <div className="space-y-2">
                <label className="text-xs font-medium text-muted-foreground">AKA</label>
                {isEditing ? (
                  <div className="bg-teams rounded-lg">
                    <input
                      type="text"
                      value={editedData.aka || ""}
                      onChange={(e) =>
                        setEditedData({
                          ...editedData,
                          aka: e.target.value,
                        })
                      }
                      className="w-full h-9 px-3 rounded-md bg-teams text-sm border-0 focus:outline-none focus:ring-1 focus:ring-primary"
                      placeholder="Enter competitor AKA"
                    />
                  </div>
                ) : (
                  <p className="text-muted-foreground">
                    {selectedBattleCard.aka || ""}
                  </p>
                )}
              </div>
            </div>
          </div>

          {/* Template Content */}
          <div className="space-y-6">
            <h2 className="text-xs font-medium">Battle Card Content</h2>
            {(isEditing ? editedData : selectedBattleCard).templateContentReturnModels
              // Sort templates by name for consistency
              .sort((a, b) => a.templateName.localeCompare(b.templateName))
              .map((template, index) => {
                // Find the corresponding template from the templates list to get additional info if needed
                const templateInfo = templates.find(t => t.templateId === template.templateId);
                
                return (
                  <div
                    key={template.templateId}
                    className={cn(
                      "space-y-4 pb-6",
                      isEditing
                        ? "bg-teams-hover rounded-lg p-4"
                        : "border-b border-teams-divider last:border-b-0"
                    )}
                  >
                    <h3 className="text-xs font-medium">
                      {template.templateName}
                    </h3>
                    {isEditing ? (
                      <div className="bg-teams rounded-lg">
                        <textarea
                          value={template.content}
                          onChange={(e) => {
                            const updatedTemplates = [
                              ...editedData.templateContentReturnModels,
                            ];
                            const templateIndex = updatedTemplates.findIndex(
                              t => t.templateId === template.templateId
                            );
                            if (templateIndex !== -1) {
                              updatedTemplates[templateIndex] = {
                                ...template,
                                content: e.target.value,
                              };
                              setEditedData({
                                ...editedData,
                                templateContentReturnModels: updatedTemplates,
                              });
                            }
                          }}
                          className="w-full min-h-[200px] p-4 rounded-md bg-teams text-sm border-0 focus:outline-none focus:ring-1 focus:ring-primary resize-none"
                          placeholder={`Enter content for ${template.templateName}`}
                        />
                      </div>
                    ) : (
                      <div className="w-full p-3 rounded-md bg-teams-input text-sm text-muted-foreground border border-teams-border">
                        {template.content}
                      </div>
                    )}
                  </div>
                );
              })}
          </div>
        </div>
      </div>
    </div>
    </div>
  );
}

