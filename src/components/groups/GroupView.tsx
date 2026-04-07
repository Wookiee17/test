import { useState, useEffect } from "react";
import { Trash2, Save } from "lucide-react";
import { Group, GroupQuestionModel } from "@/types";
import { API_BASE_URL } from "@/lib/utils";
import ChatHeader from "@/components/ChatHeader";
import { toast } from "@/components/ui/use-toast";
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

interface GroupViewProps {
  group: GroupQuestionModel | null;
  onToggleDetails: () => void;
  onUpdate: (group: GroupQuestionModel) => void;
  onDelete: (groupId: string) => void;
  onRefetch?: () => void;
}

export default function GroupView({ group, onToggleDetails, onUpdate, onDelete, onRefetch }: GroupViewProps) {
  const [editedGroup, setEditedGroup] = useState<GroupQuestionModel | null>(null);
  const [isEditing, setIsEditing] = useState(false);
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  useEffect(() => {
    setEditedGroup(group);
    setIsEditing(false);
  }, [group]);

  if (!group || !editedGroup) {
    return (
      <div className="flex-1 flex flex-col h-full bg-teams overflow-hidden">
        <ChatHeader chatName="Groups" />
        <div className="flex-1 bg-teams flex items-center justify-center text-muted-foreground">
          Select a group to view details
        </div>
      </div>
    );
  }

  const handleUpdate = async () => {
    try {
      const utcNow = new Date("2025-03-08T07:52:59Z").toISOString(); // Converting local time to UTC
      const response = await fetch(`${API_BASE_URL}/7D90DED5/${editedGroup.id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'authToken': localStorage.getItem('authToken') || ''
        },
        body: JSON.stringify({
          Id: editedGroup.id,
          Name: editedGroup.name,
          Description: editedGroup.description,
          CreatedDate: utcNow,
          ModifiedDate: utcNow,
          IsActive: true,
          ShowSequence: editedGroup.showSequence
        })
      });

      if (!response.ok) {
        throw new Error('Failed to update group');
      }

      const updatedGroup = { ...editedGroup, modifiedDate: utcNow };
      onUpdate(updatedGroup);
      toast({ title: "Group updated" });
      onRefetch?.();
      setIsEditing(false);
    } catch (error) {
      console.error('Error updating group:', error);
      toast({ title: "Failed to update group", variant: "destructive" });
    }
  };

  const handleDeleteConfirm = async () => {
    setIsDeleting(true);
    try {
      const response = await fetch(`${API_BASE_URL}/3B5EBA48/${group.id}`, {
        method: 'DELETE',
        headers: {
          'Content-Type': 'application/json',
          'authToken': localStorage.getItem('authToken') || ''
        }
      });

      if (!response.ok) {
        throw new Error('Failed to delete group');
      }

      toast({ title: "Group deleted", description: `"${group.name}" has been removed.` });
      onDelete(group.id);
    } catch (error) {
      console.error('Error deleting group:', error);
      toast({ title: "Failed to delete group", variant: "destructive" });
    } finally {
      setIsDeleting(false);
      setShowDeleteDialog(false);
    }
  };

  return (
    <>
      <div className="flex-1 flex flex-col h-full bg-teams overflow-hidden">
        <ChatHeader
          chatName={editedGroup.name || "Group"}
          rightContent={
            <div className="flex items-center gap-2">
              {isEditing ? (
                <button
                  onClick={handleUpdate}
                  className="flex items-center px-3 py-1.5 text-xs font-medium rounded-md bg-teams-icon-hover text-white hover:bg-teams-icon-hover/90 transition-colors whitespace-nowrap"
                >
                  Save
                </button>
              ) : (
                <button
                  onClick={() => setShowDeleteDialog(true)}
                  className="flex items-center px-3 py-1.5 text-xs font-medium rounded-md bg-red-500 text-white hover:bg-red-600 transition-colors whitespace-nowrap"
                >
                  Delete
                </button>
              )}
            </div>
          }
        />
        <div className="flex-1 overflow-y-auto bg-teams p-6">
          <div className="max-w-2xl mx-auto">

          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium mb-1">Name</label>
              <input
                type="text"
                value={editedGroup.name}
                onChange={(e) => {
                  setIsEditing(true);
                  setEditedGroup({ ...editedGroup, name: e.target.value });
                }}
                className="w-full h-9 px-3 rounded-md bg-teams-input text-sm border border-teams-border focus:outline-none focus:ring-1 focus:ring-teams-accent"
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-1">Sequence</label>
              <input
                type="number"
                value={editedGroup.showSequence ?? 0}
                onChange={(e) => {
                  setIsEditing(true);
                  setEditedGroup({ ...editedGroup, showSequence: parseInt(e.target.value) || 0 });
                }}
                className="w-full h-9 px-3 rounded-md bg-teams-input text-sm border border-teams-border focus:outline-none focus:ring-1 focus:ring-teams-accent"
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-1">Description</label>
              <textarea
                value={editedGroup.description}
                onChange={(e) => {
                  setIsEditing(true);
                  setEditedGroup({ ...editedGroup, description: e.target.value });
                }}
                className="w-full h-24 px-3 py-2 rounded-md bg-teams-input text-sm border border-teams-border focus:outline-none focus:ring-1 focus:ring-teams-accent resize-none"
              />
            </div>

            <div>
              <div className="flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={editedGroup.isActive}
                  onChange={(e) => {
                    setIsEditing(true);
                    setEditedGroup({ ...editedGroup, isActive: e.target.checked });
                  }}
                  className="rounded border-teams-border text-teams-accent focus:ring-teams-accent"
                />
                <span className="text-xs">Active</span>
              </div>
            </div>

            {/* <div className="pt-4 border-t border-teams-divider">
              <div className="text-xs text-muted-foreground">
                <p>Created: {new Date(editedGroup.createdDate).toLocaleString()}</p>
                <p>Last Modified: {new Date(editedGroup.modifiedDate).toLocaleString()}</p>
              </div>
            </div> */}
          </div>
        </div>
      </div>
      </div>

      <AlertDialog open={showDeleteDialog} onOpenChange={(open) => { if (!open) setShowDeleteDialog(false); }}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Group?</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete <strong>"{group.name}"</strong>? This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel onClick={() => setShowDeleteDialog(false)} disabled={isDeleting}>
              Cancel
            </AlertDialogCancel>
            <AlertDialogAction onClick={handleDeleteConfirm} disabled={isDeleting} className="bg-red-500 text-white hover:bg-red-600">
              {isDeleting ? 'Deleting…' : 'Delete'}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
