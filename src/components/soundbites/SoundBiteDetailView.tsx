import React, { useState } from 'react';
import { Loader2, AudioLines, Edit, Save, X, Trash2, AlertCircle } from 'lucide-react';
import { API_BASE_URL } from '@/lib/utils';
import { SoundBite } from './SoundBiteList';
import { toast } from '@/components/ui/use-toast';

interface SoundBiteDetailViewProps {
  soundBite: SoundBite | null;
  onUpdate?: () => void;
}

export default function SoundBiteDetailView({ soundBite, onUpdate }: SoundBiteDetailViewProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [editedData, setEditedData] = useState<{
    phrase: string;
    context: string;
  }>({ 
    phrase: soundBite?.phrase || '',
    context: soundBite?.context || ''
  });

  React.useEffect(() => {
    if (soundBite) {
      setEditedData({
        phrase: soundBite.phrase,
        context: soundBite.context
      });
    }
  }, [soundBite]);

  const handleSave = async () => {
    if (!soundBite) return;
    
    setIsLoading(true);
    setError(null);
    
    try {
      const response = await fetch(`${API_BASE_URL}/BD49696E/${soundBite.id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'authToken': localStorage.getItem('authToken') || ''
        },
        body: JSON.stringify({
          phrase: editedData.phrase,
          context: editedData.context
        })
      });

      if (!response.ok) {
        throw new Error('Failed to update sound bite');
      }

      const data = await response.json();
      if (data.success) {
        toast({
          title: 'Success',
          description: 'Sound bite updated successfully',
          duration: 3000
        });
        setIsEditing(false);
        
        // Call onUpdate to refresh the list
        if (onUpdate) {
          onUpdate();
        }
      } else {
        throw new Error(data.message || 'Failed to update sound bite');
      }
    } catch (error) {
      console.error('Error updating sound bite:', error);
      setError(error instanceof Error ? error.message : 'An unknown error occurred');
      toast({
        title: 'Error',
        description: error instanceof Error ? error.message : 'Failed to update sound bite',
        variant: 'destructive',
        duration: 3000
      });
    } finally {
      setIsLoading(false);
    }
  };
  
  const [isDeleting, setIsDeleting] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  
  const handleDelete = async () => {
    if (!soundBite) return;
    
    setIsDeleting(true);
    setError(null);
    
    try {
      const response = await fetch(`${API_BASE_URL}/A75BE9F4/${soundBite.id}`, {
        method: 'DELETE',
        headers: {
          'authToken': localStorage.getItem('authToken') || ''
        }
      });

      if (!response.ok) {
        throw new Error('Failed to delete sound bite');
      }

      const data = await response.json();
      if (data.success) {
        toast({
          title: 'Success',
          description: 'Sound bite deleted successfully',
          duration: 3000
        });
        setShowDeleteConfirm(false);
        if (onUpdate) {
          onUpdate();
        }
      } else {
        throw new Error(data.message || 'Failed to delete sound bite');
      }
    } catch (error) {
      console.error('Error deleting sound bite:', error);
      setError(error instanceof Error ? error.message : 'An unknown error occurred');
      toast({
        title: 'Error',
        description: error instanceof Error ? error.message : 'Failed to delete sound bite',
        variant: 'destructive',
        duration: 3000
      });
    } finally {
      setIsDeleting(false);
    }
  };

  if (!soundBite) {
    return (
      <div className="w-full h-full flex flex-col bg-teams overflow-hidden">
        <div className="flex-1 flex items-center justify-center">
          <div className="text-center p-8">
            <div className="flex flex-col items-center justify-center gap-4">
              <AudioLines className="w-12 h-12 text-muted-foreground opacity-50" />
              <h3 className="text-xs font-medium">No Sound Bite Selected</h3>
              <p className="text-muted-foreground max-w-md">
                Select a sound bite to view details.
              </p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full h-full p-6 overflow-y-auto bg-teams">
      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-md text-sm mb-4">
          {error}
        </div>
      )}
      
      <div className="flex justify-between items-center mb-6">
        <h2 className="font-semibold flex items-center gap-3">
          <AudioLines className="w-6 h-6 text-teams-primary" />
          {isEditing ? 'Edit Sound Bite' : 'Sound Bite Details'}
        </h2>
        
        {isEditing ? (
          <div className="flex gap-2">
            <button
              onClick={() => setIsEditing(false)}
              className="px-3 py-2 rounded-md text-sm bg-teams-hover text-foreground teams-transition flex items-center gap-1"
              disabled={isLoading}
            >
              <X className="w-4 h-4" />
              Cancel
            </button>
            <button
              onClick={handleSave}
              className="px-3 py-2 rounded-md text-sm bg-teams-primary text-white teams-transition flex items-center gap-1 disabled:opacity-50"
              disabled={isLoading}
            >
              {isLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
              {isLoading ? 'Saving...' : 'Save'}
            </button>
          </div>
        ) : (
          <div className="flex gap-2">
            <button
              onClick={() => setShowDeleteConfirm(true)}
              className="px-3 py-2 rounded-md text-sm bg-teams-hover text-muted-foreground hover:text-foreground teams-transition flex items-center gap-1"
            >
              <Trash2 className="w-4 h-4" />
              Delete
            </button>
            <button
              onClick={() => setIsEditing(true)}
              className="px-3 py-2 rounded-md text-sm bg-teams-hover text-muted-foreground hover:text-foreground teams-transition flex items-center gap-1"
            >
              <Edit className="w-4 h-4" />
              Edit
            </button>
          </div>
        )}
      </div>
      
      <div className="bg-teams-card rounded-lg p-6 shadow-sm">
        <div className="grid gap-6">
          {/* Status section removed as requested */}
          
          <div>
            <label className="block text-sm font-medium mb-2 text-foreground">
              Phrase
            </label>
            {isEditing ? (
              <input
                type="text"
                value={editedData.phrase}
                onChange={(e) => setEditedData(prev => ({ ...prev, phrase: e.target.value }))}
                className="w-full h-9 px-3 rounded-md bg-teams-input text-foreground text-sm border border-input focus:outline-none focus:ring-1 focus:ring-ring"
                disabled={isLoading}
              />
            ) : (
              <p className="text-foreground">{soundBite.phrase}</p>
            )}
          </div>
          
          <div>
            <label className="block text-sm font-medium mb-2 text-foreground">
              Context
            </label>
            {isEditing ? (
              <textarea
                value={editedData.context}
                onChange={(e) => setEditedData(prev => ({ ...prev, context: e.target.value }))}
                className="w-full min-h-[100px] p-3 rounded-md bg-teams-input text-foreground text-sm border border-input focus:outline-none focus:ring-1 focus:ring-ring resize-y"
                disabled={isLoading}
              />
            ) : (
              <p className="text-foreground whitespace-pre-wrap">{soundBite.context}</p>
            )}
          </div>
          
          {/* ID field removed as requested */}
        </div>
      </div>

      {/* Delete Confirmation Dialog */}
      {showDeleteConfirm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-background w-full max-w-md rounded-lg shadow-lg p-6">
            <div className="flex items-center gap-3 mb-4 text-red-600">
              <AlertCircle className="w-6 h-6" />
              <h3 className="text-xs font-semibold">Delete Sound Bite</h3>
            </div>
            
            <p className="mb-6 text-muted-foreground">
              Are you sure you want to delete the sound bite <span className="font-medium text-foreground">'{soundBite.phrase}'</span>? This action cannot be undone.
            </p>
            
            <div className="flex justify-end gap-3">
              <button
                onClick={() => setShowDeleteConfirm(false)}
                className="px-4 py-2 rounded-md text-sm text-foreground bg-teams-hover teams-transition"
                disabled={isDeleting}
              >
                Cancel
              </button>
              <button
                onClick={handleDelete}
                className="px-4 py-2 rounded-md text-sm bg-red-600 text-white teams-transition flex items-center gap-2 disabled:opacity-50"
                disabled={isDeleting}
              >
                {isDeleting && <Loader2 className="w-4 h-4 animate-spin" />}
                {isDeleting ? 'Deleting...' : 'Delete'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

