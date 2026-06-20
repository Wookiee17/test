import React, { useState } from 'react';
import { X } from 'lucide-react';

export interface ExistingQuota {
  quotaTarget: number;
  currency: string;
  periodType: number;
  periodFrom: string;
  periodTo: string;
}

interface SetQuotaModalProps {
  userId: string;
  userName: string;
  initialData?: ExistingQuota;
  onSubmit: (quotaData: {
    userId: string;
    quotaTarget: number;
    currency: string;
    periodType: number;
    periodFrom: string;
    periodTo: string;
  }) => Promise<void>;
  onClose: () => void;
  isLoading?: boolean;
}

const PERIOD_TYPES = [
  { value: 0, label: 'Weekly' },
  { value: 1, label: 'Monthly' },
  { value: 2, label: 'Quarterly' },
  { value: 3, label: 'Yearly' },
];

const CURRENCIES = ['USD', 'EUR', 'GBP', 'INR', 'CAD', 'AUD'];

function getMonthBounds() {
  const now = new Date();
  const from = new Date(now.getFullYear(), now.getMonth(), 1);
  const to = new Date(now.getFullYear(), now.getMonth() + 1, 0);
  return {
    from: from.toISOString().split('T')[0],
    to: to.toISOString().split('T')[0],
  };
}

export default function SetQuotaModal({ userId, userName, initialData, onSubmit, onClose, isLoading = false }: SetQuotaModalProps) {
  const { from, to } = getMonthBounds();
  const [formData, setFormData] = useState({
    quotaTarget: initialData ? String(initialData.quotaTarget) : '',
    currency: initialData?.currency ?? 'USD',
    periodType: initialData?.periodType ?? 1,
    periodFrom: (initialData?.periodFrom && !initialData.periodFrom.startsWith('0001')) ? initialData.periodFrom.split('T')[0] : from,
    periodTo: (initialData?.periodTo && !initialData.periodTo.startsWith('0001')) ? initialData.periodTo.split('T')[0] : to,
  });
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    const target = parseFloat(formData.quotaTarget);
    if (!target || target <= 0) {
      setError('Quota target must be greater than 0');
      return;
    }
    if (new Date(formData.periodFrom) >= new Date(formData.periodTo)) {
      setError('Period start must be before period end');
      return;
    }
    await onSubmit({
      userId,
      quotaTarget: target,
      currency: formData.currency,
      periodType: formData.periodType,
      periodFrom: new Date(formData.periodFrom).toISOString(),
      periodTo: new Date(formData.periodTo + 'T23:59:59').toISOString(),
    });
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-60 flex items-center justify-center z-[1100]">
      <div className="bg-background w-full max-w-sm rounded-lg shadow-lg pointer-events-auto" role="dialog" aria-modal="true">
        <div className="flex justify-between items-center p-4 border-b border-teams-divider">
          <h2 className="font-semibold text-foreground">Set Quota — {userName}</h2>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-md flex items-center justify-center hover:bg-teams-hover teams-transition"
          >
            <X className="w-5 h-5 text-muted-foreground" />
          </button>
        </div>
        <form onSubmit={handleSubmit} className="p-4 space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium mb-1 text-foreground">Quota Target</label>
              <input
                type="number"
                min="1"
                step="any"
                value={formData.quotaTarget}
                onChange={(e) => setFormData(prev => ({ ...prev, quotaTarget: e.target.value }))}
                className="w-full h-9 px-3 rounded-md bg-teams-input text-foreground text-sm border border-input focus:outline-none focus:ring-1 focus:ring-ring"
                placeholder="100000"
                required
                disabled={isLoading}
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1 text-foreground">Currency</label>
              <select
                value={formData.currency}
                onChange={(e) => setFormData(prev => ({ ...prev, currency: e.target.value }))}
                className="w-full h-9 px-3 rounded-md bg-teams-input text-foreground text-sm border border-input focus:outline-none focus:ring-1 focus:ring-ring"
                disabled={isLoading}
              >
                {CURRENCIES.map(c => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium mb-1 text-foreground">Period Type</label>
            <select
              value={formData.periodType}
              onChange={(e) => setFormData(prev => ({ ...prev, periodType: parseInt(e.target.value) }))}
              className="w-full h-9 px-3 rounded-md bg-teams-input text-foreground text-sm border border-input focus:outline-none focus:ring-1 focus:ring-ring"
              disabled={isLoading}
            >
              {PERIOD_TYPES.map(p => <option key={p.value} value={p.value}>{p.label}</option>)}
            </select>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium mb-1 text-foreground">Period From</label>
              <input
                type="date"
                value={formData.periodFrom}
                onChange={(e) => setFormData(prev => ({ ...prev, periodFrom: e.target.value }))}
                className="w-full h-9 px-3 rounded-md bg-teams-input text-foreground text-sm border border-input focus:outline-none focus:ring-1 focus:ring-ring"
                required
                disabled={isLoading}
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1 text-foreground">Period To</label>
              <input
                type="date"
                value={formData.periodTo}
                onChange={(e) => setFormData(prev => ({ ...prev, periodTo: e.target.value }))}
                className="w-full h-9 px-3 rounded-md bg-teams-input text-foreground text-sm border border-input focus:outline-none focus:ring-1 focus:ring-ring"
                required
                disabled={isLoading}
              />
            </div>
          </div>
          {error && <p className="text-xs text-red-500">{error}</p>}
          <div className="flex justify-end gap-3 mt-2">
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
              disabled={isLoading}
              className="px-4 py-2 rounded-md text-sm bg-teams-icon-hover text-white teams-transition disabled:opacity-50"
            >
              {isLoading ? 'Saving...' : 'Set Quota'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
