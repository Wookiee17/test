import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { Sheet, SheetContent, SheetHeader, SheetTitle } from '@/components/ui/sheet';
import { cn } from '@/lib/utils';
import { useAuditLog, type AuditLogEntry } from './hooks/useAuditLog';

interface AuditLogPanelProps {
  open: boolean;
  onClose: () => void;
}

const ENTITY_COLORS: Record<string, string> = {
  Contact: 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200',
  Company: 'bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-200',
  Deal: 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200',
  Meeting: 'bg-orange-100 text-orange-800 dark:bg-orange-900 dark:text-orange-200',
};

function formatTimestamp(dateStr: string): string {
  if (!dateStr) return '—';
  const date = new Date(dateStr);
  if (isNaN(date.getTime())) return dateStr;
  return date.toLocaleString(undefined, {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

function EntityBadge({ entityType }: { entityType: string }) {
  const colorClass = ENTITY_COLORS[entityType] ?? 'bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-200';
  return (
    <span className={cn('inline-flex items-center px-2 py-0.5 rounded text-xs font-medium', colorClass)}>
      {entityType}
    </span>
  );
}

function AuditLogEntry({ entry }: { entry: AuditLogEntry }) {
  return (
    <div className="px-4 py-3 border-b border-teams-divider hover:bg-teams-hover transition-colors">
      <div className="flex items-center gap-2 mb-1">
        <EntityBadge entityType={entry.entityType} />
        <span className="text-sm font-medium text-teams-foreground">{entry.action}</span>
      </div>
      <div className="flex flex-col gap-0.5">
        <span
          className="text-xs text-muted-foreground font-mono truncate"
          title={entry.userId}
        >
          {entry.userId}
        </span>
        <span className="text-xs text-muted-foreground">{formatTimestamp(entry.createdDate)}</span>
      </div>
    </div>
  );
}

export function AuditLogPanel({ open, onClose }: AuditLogPanelProps) {
  const location = useLocation();
  const { data, isLoading, isError } = useAuditLog(open);

  // Close panel on route navigation
  useEffect(() => {
    if (open) {
      onClose();
    }
  }, [location.pathname]);

  return (
    <Sheet open={open} onOpenChange={(isOpen) => { if (!isOpen) onClose(); }}>
      <SheetContent side="right" className="w-[400px] sm:w-[440px] p-0 flex flex-col bg-teams border-teams-divider">
        <SheetHeader className="px-4 py-3 border-b border-teams-divider bg-teams-header shrink-0">
          <SheetTitle className="text-sm font-semibold text-teams-foreground">Audit Log</SheetTitle>
        </SheetHeader>

        <div className="flex-1 overflow-y-auto">
          {isLoading && (
            <div className="flex flex-col gap-2 p-4">
              {[...Array(5)].map((_, i) => (
                <div key={i} className="animate-pulse">
                  <div className="h-4 bg-teams-hover rounded w-3/4 mb-1" />
                  <div className="h-3 bg-teams-hover rounded w-1/2" />
                </div>
              ))}
            </div>
          )}

          {isError && !isLoading && (
            <div className="flex flex-col items-center justify-center h-full px-6 py-12 text-center">
              <p className="text-sm text-muted-foreground">Unable to load audit log. Please try again.</p>
            </div>
          )}

          {!isLoading && !isError && data && data.length === 0 && (
            <div className="flex flex-col items-center justify-center h-full px-6 py-12 text-center">
              <p className="text-sm text-muted-foreground">No audit log entries found.</p>
            </div>
          )}

          {!isLoading && !isError && data && data.length > 0 && (
            <div>
              {data.map((entry, index) => (
                <AuditLogEntry key={index} entry={entry} />
              ))}
            </div>
          )}
        </div>
      </SheetContent>
    </Sheet>
  );
}
