import React, { useState } from 'react';
import { Loader2, X } from 'lucide-react';
import { API_BASE_URL } from '@/lib/utils';

interface AddSoundBiteFormProps {
  onClose: () => void;
  onSuccess?: () => void;
}

export default function AddSoundBiteForm({ onClose, onSuccess }: AddSoundBiteFormProps) {
  const [formData, setFormData] = useState({
    phrase: '',
    context: ''
  });
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError(null);
    
    try {
      const response = await fetch(`${API_BASE_URL}/35C8BEAF`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'authToken': localStorage.getItem('authToken') || ''
        },
        body: JSON.stringify({
          phrase: formData.phrase,
          context: formData.context
        })
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || 'Failed to add sound bite');
      }

      const data = await response.json();
      if (data.success) {
        if (onSuccess) {
          onSuccess();
        }
        onClose();
      } else {
        throw new Error(data.message || 'Failed to add sound bite');
      }
    } catch (error) {
      console.error('Error adding sound bite:', error);
      setError(error instanceof Error ? error.message : 'An unknown error occurred');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-background w-full max-w-md rounded-lg shadow-lg">
        <div className="flex justify-between items-center p-4 border-b border-teams-divider">
          <h2 className="text-xs font-semibold text-foreground">Add New Sound Bite</h2>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-md flex items-center justify-center hover:bg-teams-hover teams-transition"
            disabled={isLoading}
          >
            <X className="w-5 h-5 text-muted-foreground" />
          </button>
        </div>
        
        <form onSubmit={handleSubmit} className="p-4 space-y-4">
          {error && (
            <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-md text-sm">
              {error}
            </div>
          )}
          
          <div>
            <label className="block text-sm font-medium mb-1 text-foreground">Phrase</label>
            <input
              type="text"
              value={formData.phrase}
              onChange={(e) => setFormData(prev => ({ ...prev, phrase: e.target.value }))}
              className="w-full h-9 px-3 rounded-md bg-teams-input text-foreground text-sm border border-input focus:outline-none focus:ring-1 focus:ring-ring"
              required
              disabled={isLoading}
              placeholder="Enter the phrase or sound bite"
            />
          </div>
          
          <div>
            <label className="block text-sm font-medium mb-1 text-foreground">Context</label>
            <textarea
              value={formData.context}
              onChange={(e) => setFormData(prev => ({ ...prev, context: e.target.value }))}
              className="w-full min-h-[100px] p-3 rounded-md bg-teams-input text-foreground text-sm border border-input focus:outline-none focus:ring-1 focus:ring-ring resize-y"
              required
              disabled={isLoading}
              placeholder="Provide context for when this sound bite should be used"
            />
          </div>
          
          <div className="flex justify-end gap-3 mt-6">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-md text-sm text-foreground bg-teams-hover teams-transition"
              disabled={isLoading}
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 rounded-md text-sm bg-teams-icon-hover text-white teams-transition flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
              disabled={isLoading}
            >
              {isLoading && <Loader2 className="w-4 h-4 animate-spin" />}
              {isLoading ? 'Adding...' : 'Add Sound Bite'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
