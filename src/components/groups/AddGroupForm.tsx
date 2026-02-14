import React, { useState } from 'react';
import { X } from 'lucide-react';

interface AddGroupFormProps {
  onClose: () => void;
  onSubmit: (groupData: { name: string; description: string; showSequence: number }) => void;
}

export default function AddGroupForm({ onClose, onSubmit }: AddGroupFormProps) {
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    showSequence: 0
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit(formData);
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-background w-full max-w-md rounded-lg shadow-lg">
        <div className="flex justify-between items-center p-4 border-b border-teams-divider">
          <h2 className="text-xs font-semibold text-foreground">Add New Group</h2>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-md flex items-center justify-center hover:bg-teams-hover teams-transition"
          >
            <X className="w-5 h-5 text-muted-foreground" />
          </button>
        </div>
        
        <form onSubmit={handleSubmit} className="p-4 space-y-4">
          <div>
            <label className="block text-sm font-medium mb-1 text-foreground">Name</label>
            <input
              type="text"
              value={formData.name}
              onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
              className="w-full h-9 px-3 rounded-md bg-teams-input text-foreground text-sm border border-input focus:outline-none focus:ring-1 focus:ring-ring"
              required
            />
          </div>
          
          <div>
            <label className="block text-sm font-medium mb-1 text-foreground">Description</label>
            <textarea
              value={formData.description}
              onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
              className="w-full h-24 px-3 py-2 rounded-md bg-teams-input text-foreground text-sm border border-input focus:outline-none focus:ring-1 focus:ring-ring resize-none"
              required
            />
          </div>
          
          <div>
            <label className="block text-sm font-medium mb-1 text-foreground">Show Sequence</label>
            <input
              type="number"
              value={formData.showSequence}
              onChange={(e) => setFormData(prev => ({ ...prev, showSequence: parseInt(e.target.value) || 0 }))}
              className="w-full h-9 px-3 rounded-md bg-teams-input text-foreground text-sm border border-input focus:outline-none focus:ring-1 focus:ring-ring"
              required
            />
          </div>
          
          <div className="flex justify-end gap-3 mt-6">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-md text-sm text-foreground bg-teams-hover teams-transition"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 rounded-md text-sm bg-teams-icon-hover text-white teams-transition"
            >
              Add Group
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

