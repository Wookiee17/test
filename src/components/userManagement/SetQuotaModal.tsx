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

function toDateInput(d: Date) {
  return d.toISOString().split('T')[0];
}

// Compute the Period To date from a start date + period type.
// 0 = Weekly, 1 = Monthly, 2 = Quarterly, 3 = Yearly
function computePeriodTo(periodFrom: string, periodType: number): string {
  if (!periodFrom) return '';
  const start = new Date(periodFrom + 'T00:00:00');
  if (isNaN(start.getTime())) return '';
  const end = new Date(start);
  switch (periodType) {
    case 0: // Weekly — 7 day span (inclusive)
      end.setDate(end.getDate() + 6);
      break;
    case 1: // Monthly
      end.setMonth(end.getMonth() + 1);
      end.setDate(end.getDate() - 1);
      break;
    case 2: // Quarterly
      end.setMonth(end.getMonth() + 3);
      end.setDate(end.getDate() - 1);
      break;
    case 3: // Yearly
      end.setFullYear(end.getFullYear() + 1);
      end.setDate(end.getDate() - 1);
      break;
    default:
      end.setMonth(end.getMonth() + 1);
      end.setDate(end.getDate() - 1);
  }
  return toDateInput(end);
}

export default function SetQuotaModal({ userId, userName, initialData, onSubmit, onClose, isLoading = false }: SetQuotaModalProps) {
  const defaultFrom = toDateInput(new Date());
  const initialFrom = initialData?.periodFrom ?? defaultFrom;
  const initialType = initialData?.periodType ?? 1;
  const [formData, setFormData] = useState({
    quotaTarget: initialData ? String(initialData.quotaTarget) : '',
    currency: initialData?.currency ?? 'USD',
    periodType: initialType,
    periodFrom: initialFrom,
    periodTo: computePeriodTo(initialFrom, initialType),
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
              onChange={(e) => {
                const periodType = parseInt(e.target.value);
                setFormData(prev => ({
                  ...prev,
                  periodType,
                  periodTo: computePeriodTo(prev.periodFrom, periodType),
                }));
              }}
              className="w-full h-9 px-3 rounded-md bg-teams-input text-foreground text-sm border border-input focus:outline-none focus:ring-1 focus:ring-ring"
              disabled={isLoading}
            >
              {PERIOD_TYPES.map(p => <option key={p.value} value={p.value}>{p.label}</option>)}
            </select>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="block text-sm font-medium text-foreground">Period From</label>
                <button
                  type="button"
                  onClick={() => {
                    const today = toDateInput(new Date());
                    setFormData(prev => ({
                      ...prev,
                      periodFrom: today,
                      periodTo: computePeriodTo(today, prev.periodType),
                    }));
                  }}
                  disabled={isLoading}
                  className="px-2 py-0.5 rounded-full text-xs bg-teams-hover text-foreground hover:bg-teams-icon-hover hover:text-white teams-transition disabled:opacity-50"
                >
                  Today
                </button>
              </div>
              <input
                type="date"
                value={formData.periodFrom}
                onChange={(e) => setFormData(prev => ({
                  ...prev,
                  periodFrom: e.target.value,
                  periodTo: computePeriodTo(e.target.value, prev.periodType),
                }))}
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
                readOnly
                disabled
                title="Auto-calculated from Period Type and Period From"
                className="w-full h-9 px-3 rounded-md bg-teams-input text-foreground text-sm border border-input focus:outline-none focus:ring-1 focus:ring-ring opacity-70 cursor-not-allowed"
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
