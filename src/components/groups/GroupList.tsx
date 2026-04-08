import { useState } from "react";
import { Search, Plus, Pencil, Trash2 } from "lucide-react";
import { cn, API_BASE_URL } from "@/lib/utils";
import { GroupQuestionModel } from "@/types";
import AddGroupForm from "./AddGroupForm";
import { toast } from "@/components/ui/use-toast";
import { SyncLoader } from "react-spinners";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";

type SecondaryNavProps = {
  selectedMenu: string;
  handleGroupClick: (group: GroupQuestionModel) => void;
  handleEditClick: (group: GroupQuestionModel) => void;
  selectedGroup: string;
  groups?: GroupQuestionModel[];
  isLoading?: boolean;
  className?: string;
  selectedSecondaryItem: string | null;
  onAddGroup?: (groupData: { name: string; description: string; showSequence: number }) => void;
  onDeleteGroup?: (groupId: string) => void;
};

export default function GroupList({
  selectedSecondaryItem,
  selectedMenu,
  selectedGroup,
  handleGroupClick,
  handleEditClick,
  groups,
  isLoading = false,
  className,
  onAddGroup,
  onDeleteGroup,
}: SecondaryNavProps) {
  const [searchValue, setSearchValue] = useState("");
  const [showAddForm, setShowAddForm] = useState(false);
  const [deleteGroupId, setDeleteGroupId] = useState<string | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const handleAddGroup = (groupData: { name: string; description: string; showSequence: number }) => {
    onAddGroup?.(groupData);
    setShowAddForm(false);
  };

  const handleDeleteConfirm = async () => {
    if (!deleteGroupId) return;
    setIsDeleting(true);
    try {
      const response = await fetch(`${API_BASE_URL}/3B5EBA48/${deleteGroupId}`, {
        method: "DELETE",
        headers: {
          "Content-Type": "application/json",
          authToken: localStorage.getItem("authToken") || "",
        },
      });
      if (!response.ok) throw new Error("Failed to delete group");
      toast({ title: "Group deleted", description: `"${groupToDelete?.name}" has been removed.` });
      onDeleteGroup?.(deleteGroupId);
    } catch (error) {
      console.error("Error deleting group:", error);
      toast({ title: "Failed to delete group", variant: "destructive" });
    } finally {
      setIsDeleting(false);
      setDeleteGroupId(null);
    }
  };

  const filteredGroups = groups?.filter(group =>
    group.name.toLowerCase().includes(searchValue.toLowerCase()) ||
    group.description.toLowerCase().includes(searchValue.toLowerCase())
  );

  const groupToDelete = groups?.find(g => g.id === deleteGroupId);

  return (
    <div className="w-80 h-full bg-teams border-r border-teams-divider flex flex-col">
      <div className="p-4 flex justify-between items-center border-b border-teams-divider">
        <h2 className="text-xs font-semibold">Groups</h2>
        <div className="flex gap-2">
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
        {isLoading ? (
          <div className="flex flex-col items-center justify-center py-8 h-full">
            <SyncLoader
              color="#4F46E5"
              size={10}
              loading={isLoading}
              margin={2}
            />
            <span className="text-xs text-muted-foreground mt-5">
              Loading groups...
            </span>
          </div>
        ) : filteredGroups?.length ? filteredGroups.map((group) => (
          <div
            key={group.id}
            className={cn(
              "px-4 py-3 cursor-pointer teams-transition",
              selectedGroup === group.name
                ? "bg-teams-hover"
                : "hover:bg-teams-hover"
            )}
          >
            <div className="flex items-start gap-3">
              <div className="flex-1 min-w-0" onClick={() => handleGroupClick(group)}>
                <div className="flex justify-between items-center">
                  <h3 className={cn("text-sm font-medium truncate")}>
                    {group.name}
                  </h3>
                </div>
                <p className={cn("text-xs text-muted-foreground truncate mt-1")}>
                  {group.questions.length} Questions
                </p>
              </div>
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  handleEditClick(group);
                }}
                className="w-8 h-8 rounded-md flex items-center justify-center hover:bg-teams-hover teams-transition"
              >
                <Pencil className="w-4 h-4 text-muted-foreground" />
              </button>
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  setDeleteGroupId(group.id);
                }}
                className="w-8 h-8 rounded-md flex items-center justify-center hover:bg-teams-hover teams-transition"
              >
                <Trash2 className="w-4 h-4 text-red-500" />
              </button>
            </div>
          </div>
        )) : (
          <div className="h-full flex items-center justify-center text-muted-foreground text-sm">
            No groups found
          </div>
        )}
      </div>

      {showAddForm && (
        <AddGroupForm
          onClose={() => setShowAddForm(false)}
          onSubmit={handleAddGroup}
        />
      )}

      <AlertDialog open={!!deleteGroupId} onOpenChange={(open) => { if (!open) setDeleteGroupId(null); }}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Group?</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete <strong>"{groupToDelete?.name}"</strong>? This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel onClick={() => setDeleteGroupId(null)} disabled={isDeleting}>
              Cancel
            </AlertDialogCancel>
            <AlertDialogAction onClick={handleDeleteConfirm} disabled={isDeleting} className="bg-red-500 text-white hover:bg-red-600">
              {isDeleting ? "Deleting…" : "Delete"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
