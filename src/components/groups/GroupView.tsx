import { useState, useEffect } from "react";
import { Trash2, Save } from "lucide-react";
import { Group, GroupQuestionModel } from "@/types";
import { API_BASE_URL } from "@/lib/utils";

interface GroupViewProps {  
  group: GroupQuestionModel | null;
  onToggleDetails: () => void;
  onUpdate: (group: GroupQuestionModel) => void;
  onDelete: (groupId: string) => void;
}

export default function GroupView({ group, onToggleDetails, onUpdate, onDelete }: GroupViewProps) {
  const [editedGroup, setEditedGroup] = useState<GroupQuestionModel | null>(null);
  const [isEditing, setIsEditing] = useState(false);

  useEffect(() => {
    setEditedGroup(group);
    setIsEditing(false);
  }, [group]);

  if (!group || !editedGroup) {
    return (
      <div className="flex-1 bg-teams flex items-center justify-center text-muted-foreground">
        Select a group to view details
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
      setIsEditing(false);
    } catch (error) {
      console.error('Error updating group:', error);
    }
  };

  const handleDelete = async () => {
    if (!window.confirm('Are you sure you want to delete this group?')) {
      return;
    }

    try {
      const response = await fetch(`${API_BASE_URL}/3B5EBA48?id=${group.id}`, {
        method: 'DELETE',
        headers: {
          'Content-Type': 'application/json',
          'authToken': localStorage.getItem('authToken') || ''
        }
      });

      if (!response.ok) {
        throw new Error('Failed to delete group');
      }

      onDelete(group.id);
    } catch (error) {
      console.error('Error deleting group:', error);
    }
  };

  return (
    <div className="flex-1 bg-teams p-6">
      <div className="max-w-2xl mx-auto">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-2xl font-semibold">Group Details</h2>
          <div className="flex gap-2">
            {isEditing ? (
              <button
                onClick={handleUpdate}
                className="px-4 py-2 bg-teams-accent text-white rounded-md hover:bg-teams-accent-hover teams-transition flex items-center gap-2"
              >
                <Save className="w-4 h-4" />
                Save
              </button>
            ) : (
              <button
                onClick={handleDelete}
                className="px-4 py-2 bg-red-500 text-white rounded-md hover:bg-red-600 teams-transition flex items-center gap-2"
              >
                <Trash2 className="w-4 h-4" />
                Delete
              </button>
            )}
          </div>
        </div>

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
            <label className="block text-sm font-medium mb-1">Show Sequence</label>
            <input
              type="number"
              value={editedGroup.showSequence}
              onChange={(e) => {
                setIsEditing(true);
                setEditedGroup({ ...editedGroup, showSequence: parseInt(e.target.value) || 0 });
              }}
              className="w-full h-9 px-3 rounded-md bg-teams-input text-sm border border-teams-border focus:outline-none focus:ring-1 focus:ring-teams-accent"
            />
          </div>

          {/* <div>
            <label className="block text-sm font-medium mb-1">Status</label>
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
              <span className="text-sm">Active</span>
            </div>
          </div> */}

          {/* <div className="pt-4 border-t border-teams-divider">
            <div className="text-sm text-muted-foreground">
              <p>Created: {new Date(editedGroup.createdDate).toLocaleString()}</p>
              <p>Last Modified: {new Date(editedGroup.modifiedDate).toLocaleString()}</p>
            </div>
          </div> */}
        </div>
      </div>
    </div>
  );
}
