import React, { useState } from 'react';
import { X } from 'lucide-react';

interface AddCustomerFormProps {
  onClose: () => void;
  onSubmit: (customerData: { name: string; email: string; phone: string }) => void;
}

export default function AddCustomerForm({ onClose, onSubmit }: AddCustomerFormProps) {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: ''
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit(formData);
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-background w-full max-w-md rounded-lg shadow-lg">
        <div className="flex justify-between items-center p-4 border-b border-teams-divider">
          <h2 className="text-lg font-semibold text-foreground">Add New Customer</h2>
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
            <label className="block text-sm font-medium mb-1 text-foreground">Email</label>
            <input
              type="email"
              value={formData.email}
              onChange={(e) => setFormData(prev => ({ ...prev, email: e.target.value }))}
              className="w-full h-9 px-3 rounded-md bg-teams-input text-foreground text-sm border border-input focus:outline-none focus:ring-1 focus:ring-ring"
              required
            />
          </div>
          
          <div>
            <label className="block text-sm font-medium mb-1 text-foreground">Phone</label>
            <input
              type="number"
              value={formData.phone}
              onChange={(e) => setFormData(prev => ({ ...prev, phone: e.target.value }))}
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
              Add Customer
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
